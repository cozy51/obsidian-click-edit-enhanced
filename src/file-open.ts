/**
 * ファイルエクスプローラーのファイルをダブルクリックしたとき、OS のデフォルトアプリで開く。
 *
 * シングルクリックには手を加えない。クリックの判定は document のキャプチャ段階で行い、
 * 要素ではなく data-path で比べるため、並べ替え系プラグインが一覧を再描画しても動作する。
 */
import { App, FileSystemAdapter, Notice, Platform, Plugin, TFile } from "obsidian";
import { t } from "./i18n";

/** 拡張子（小文字・ドットなし）→ 対象にするか */
export type ExtensionMap = Record<string, boolean>;

export interface FileOpenSettings {
	openFileOnDoubleClick: boolean;
	/** すべての非 Markdown ファイルを対象にする（個別設定より優先） */
	openAllNonMarkdown: boolean;
	openFileExtensions: ExtensionMap;
}

/** 初期状態で対象にする拡張子 */
export const DEFAULT_EXTENSIONS = [
	"pdf",
	"xlsx", "xlsm", "xls", "csv",
	"docx", "docm", "doc",
	"pptx", "pptm", "ppt",
	"png", "jpg", "jpeg", "gif", "bmp", "webp", "svg", "tif", "tiff",
];

export function defaultExtensionMap(): ExtensionMap {
	const map: ExtensionMap = {};
	for (const ext of DEFAULT_EXTENSIONS) map[ext] = true;
	return map;
}

/** 保存データの拡張子設定を読み込む。未保存（旧バージョンのデータ）や壊れた値の場合は初期値を使う */
export function loadExtensionMap(saved: unknown): ExtensionMap {
	if (!saved || typeof saved !== "object" || Array.isArray(saved)) return defaultExtensionMap();
	const map: ExtensionMap = {};
	for (const [key, value] of Object.entries(saved)) {
		const ext = normalizeExtension(key);
		if (ext) map[ext] = value === true;
	}
	return map;
}

/** 入力された拡張子を整える（".PDF" "*.pdf" "ｐｄｆ" → "pdf"）。拡張子として使えない場合は null */
export function normalizeExtension(input: string): string | null {
	const ext = input.normalize("NFKC").trim().replace(/^\*?\.+/, "").toLowerCase();
	return ext && !/[\s.\\/:*?"<>|]/.test(ext) ? ext : null;
}

/** カンマ・読点・空白で区切られた入力を、拡張子の一覧と使えない値に分ける */
export function parseExtensions(input: string): { valid: string[]; invalid: string[] } {
	const valid: string[] = [];
	const invalid: string[] = [];
	for (const part of input.split(/[\s,、，]+/)) {
		if (!part) continue;
		const ext = normalizeExtension(part);
		if (!ext) invalid.push(part);
		else if (!valid.includes(ext)) valid.push(ext);
	}
	return { valid, invalid };
}

/** この拡張子のファイルをダブルクリックで開く対象にするか */
export function isTargetExtension(extension: string, s: FileOpenSettings): boolean {
	const ext = extension.toLowerCase();
	if (s.openAllNonMarkdown && ext !== "md") return true;
	return Object.prototype.hasOwnProperty.call(s.openFileExtensions, ext) && s.openFileExtensions[ext] === true;
}

const FILE_SELECTOR = '.workspace-leaf-content[data-type="file-explorer"] .nav-file-title[data-path]';
/** 同じファイルを続けて開かない時間 (ms) */
const REOPEN_GUARD = 1000;

/** 右クリックメニューの「デフォルトアプリで開く」が使う非公開メソッド */
type AppWithOpener = App & { openWithDefaultApp?: (path: string, ...rest: unknown[]) => unknown };

export class FileOpener {
	/** 直前の 1 回目のクリック */
	private firstClick: { path: string; time: number } | null = null;
	/** 最後に外部アプリで開いたファイル（Obsidian 自身が開いた場合も含む） */
	private lastOpened: { path: string; time: number } | null = null;

	constructor(
		private app: App,
		private getSettings: () => FileOpenSettings,
		private open: (app: App, file: TFile) => Promise<void> = openWithDefaultApp
	) {}

	/** プラグインの onload から呼ぶ。後始末は plugin の unload で自動的に行われる */
	attach(plugin: Plugin): void {
		if (!Platform.isDesktopApp) return;
		this.watchNativeOpen(plugin);
		this.registerDocument(plugin, document);
		plugin.registerEvent(this.app.workspace.on("window-open", (win) => this.registerDocument(plugin, win.doc)));
	}

	private registerDocument(plugin: Plugin, doc: Document): void {
		plugin.registerDomEvent(doc, "click", (evt) => this.onClick(evt), true);
	}

	/**
	 * 表示できるビューがない形式（標準状態の xlsx など）は、シングルクリックで Obsidian 自身が
	 * デフォルトアプリを開く。ダブルクリックで重複して開かないよう、その呼び出しを記録する。
	 */
	private watchNativeOpen(plugin: Plugin): void {
		const app = this.app as AppWithOpener;
		const original = app.openWithDefaultApp;
		if (typeof original !== "function") return;
		const hadOwn = Object.prototype.hasOwnProperty.call(app, "openWithDefaultApp");
		const wrapper = (path: string, ...rest: unknown[]) => {
			this.lastOpened = { path, time: Date.now() };
			return original.call(app, path, ...rest);
		};
		app.openWithDefaultApp = wrapper;
		plugin.register(() => {
			// 後から他のプラグインが差し替えている場合は、それを壊さないようそのままにする
			if (app.openWithDefaultApp !== wrapper) return;
			if (hadOwn) app.openWithDefaultApp = original;
			else delete app.openWithDefaultApp;
		});
	}

	private onClick(evt: MouseEvent): void {
		const file = this.clickedFile(evt);
		if (evt.detail < 2) {
			this.firstClick = file ? { path: file.path, time: Date.now() } : null;
			return;
		}
		// 1 回目のクリックで一覧が動き、別のファイルを 2 回目にクリックした場合は開かない
		const first = this.firstClick;
		if (!file || !first || first.path !== file.path) return;

		// 2 回目以降のクリックで、Obsidian や他のプラグインが同じファイルを開き直さないようにする
		evt.stopPropagation();
		if (evt.detail > 2) return;

		const last = this.lastOpened;
		const now = Date.now();
		if (last && last.path === file.path && (last.time >= first.time || now - last.time < REOPEN_GUARD)) return;
		this.lastOpened = { path: file.path, time: now };
		this.open(this.app, file).catch((e) => {
			console.error("ClickEdit: failed to open file with default app", e);
			const reason = e instanceof Error ? e.message : String(e);
			new Notice(t().openFileFailed.replace("{file}", () => file.name).replace("{reason}", () => reason));
		});
	}

	/** 修飾キーなしの左クリックで選ばれた、対象のファイル。対象外の操作なら null */
	private clickedFile(evt: MouseEvent): TFile | null {
		const s = this.getSettings();
		if (!s.openFileOnDoubleClick) return null;
		// 複数選択（Shift・Alt）や新しいタブで開く操作（Ctrl・Cmd）は対象外
		if (evt.button !== 0 || evt.shiftKey || evt.ctrlKey || evt.metaKey || evt.altKey) return null;
		const target = evt.target as HTMLElement | null;
		if (!target || typeof target.closest !== "function") return null;
		const title = target.closest<HTMLElement>(FILE_SELECTOR);
		// ファイル名の変更中は、文字の選択を妨げない
		if (!title || title.classList.contains("is-being-renamed") || target.closest("[contenteditable='true']")) return null;
		const file = this.app.vault.getAbstractFileByPath(title.getAttribute("data-path") ?? "");
		return file instanceof TFile && isTargetExtension(file.extension, s) ? file : null;
	}
}

/**
 * 右クリックメニューの「デフォルトアプリで開く」と同じ処理でファイルを開く。失敗した場合は例外を投げる。
 *
 * 新しい Obsidian は実行ファイルを開く前に確認を表示するため、それを迂回しないよう本体の処理を優先する。
 */
export async function openWithDefaultApp(app: App, file: TFile): Promise<void> {
	const adapter = app.vault.adapter;
	if (!(await adapter.exists(file.path))) throw new Error(t().openFileNotFound);

	const opener = (app as AppWithOpener).openWithDefaultApp;
	if (typeof opener === "function") {
		// 2 番目の引数はメニューからの操作と同じ扱いにする指定（古い Obsidian では無視される）
		await opener.call(app, file.path, true);
		return;
	}
	// 本体の処理がなくなった場合の代替。パスのまま渡すので、日本語や空白のエスケープは不要
	if (!(adapter instanceof FileSystemAdapter)) throw new Error("unsupported vault adapter");
	// モバイル版には electron がないため、使うときに読み込む
	const { shell } = require("electron") as { shell: { openPath(path: string): Promise<string> } };
	const error = await shell.openPath(adapter.getFullPath(file.path));
	if (error) throw new Error(error);
}
