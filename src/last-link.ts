/**
 * ノートごとに、最後にクリックしたリンクを強調表示する。
 *
 * - クリックの検出は main.ts が登録する 1 つのイベント処理から handleClick を呼ぶ。ここでは登録しない
 * - 閲覧ビューは MarkdownPostProcessor が描画したセクション単位で、a 要素にクラスを付ける
 * - エディタは CodeMirror の Decoration で表示し、編集中の位置のずれには変更のマッピングで追従する
 * - 記録は Markdown に書き込まず、プラグインの data.json に保存する（保存処理は main.ts が行う）
 *
 * Last Clicked Link v1.1.0（cozy51）を統合し、このプラグイン用に再構成したもの。
 * https://github.com/cozy51/obsidian-last-clicked-link
 */
import {
	App,
	editorInfoField,
	editorLivePreviewField,
	getLinkpath,
	MarkdownPostProcessorContext,
	MarkdownRenderChild,
	Plugin,
	TAbstractFile,
	TFile,
} from "obsidian";
import { Extension, StateEffect } from "@codemirror/state";
import { Decoration, DecorationSet, EditorView, ViewPlugin, ViewUpdate } from "@codemirror/view";
import { LINK_ICON } from "./dom";
import {
	createRecord,
	LinkRecord,
	normalizeNewlines,
	NoteLink,
	pairRendered,
	parseLinks,
	resolveRecord,
	sameRecord,
	targetKey,
} from "./last-link-parse";
import { DEFAULT_LAST_LINK_COLOR, highlightClasses, highlightVars, LAST_LINK_STYLES, LastLinkStyle } from "./last-link-style";

export interface LastLinkSettings {
	highlightLastLink: boolean;
	lastLinkInternal: boolean;
	lastLinkExternal: boolean;
	lastLinkAttachment: boolean;
	/** 再起動後も記録を保持する */
	lastLinkPersist: boolean;
	lastLinkColor: string;
	lastLinkStyle: LastLinkStyle;
}

export const DEFAULT_LAST_LINK_SETTINGS: LastLinkSettings = {
	highlightLastLink: true,
	lastLinkInternal: true,
	lastLinkExternal: true,
	lastLinkAttachment: true,
	lastLinkPersist: true,
	lastLinkColor: DEFAULT_LAST_LINK_COLOR,
	lastLinkStyle: "background",
};

export type LinkRecords = Record<string, LinkRecord>;

/** 保存する記録の最大数。超えた分は古いものから削除する */
export const MAX_RECORDS = 2000;
/** ファイルが見つからない記録を残す期間 (ms)。同期の途中でまだ届いていないノートの記録を消さないため */
const MISSING_GRACE = 30 * 24 * 60 * 60 * 1000;
/** 編集が止まってから記録を更新するまでの時間 (ms) */
const SYNC_DELAY = 500;
/** 記録の変更をまとめて保存するまでの時間 (ms) */
const SAVE_DELAY = 1000;
/** 解析結果を保持するノートの数 */
const CACHE_SIZE = 16;

const READING_LINK = "a.internal-link, a.external-link";
const EDITOR_LINK = `.cm-hmd-internal-link, .cm-link, .cm-url, ${READING_LINK}`;
/** 本文のリンクではない、または別のノートの内容である部分 */
const NOT_OWN_LINK = ".internal-embed, .markdown-embed, .metadata-container, .frontmatter-container, .footnote-backref";
/** Obsidian がノートと同じように扱う形式。これ以外のファイルを添付ファイルとみなす */
const NOTE_EXTENSIONS = ["md", "canvas", "base"];
/** リンク先のファイルがまだない場合に、添付ファイルとみなす拡張子 */
const ATTACHMENT_EXTENSION =
	/\.(pdf|docx?|docm|xlsx?|xlsm|pptx?|pptm|csv|txt|rtf|zip|7z|png|jpe?g|gif|bmp|svg|webp|avif|heic|mp3|wav|m4a|ogg|flac|3gp|mp4|webm|ogv|mov|mkv|dwg|dxf|epub)$/i;

const isRecord = (v: unknown): v is LinkRecord => {
	const r = v as LinkRecord | null;
	return (
		!!r &&
		typeof r === "object" &&
		[r.raw, r.before, r.after].every((s) => typeof s === "string") &&
		[r.nth, r.same, r.index, r.total, r.time].every((n) => Number.isFinite(n))
	);
};

interface Parsed {
	text: string;
	links: NoteLink[];
}

export class LastLinkHighlighter {
	private records = new Map<string, LinkRecord>();
	private parsed = new Map<string, Parsed>();
	private sections = new Map<HTMLElement, ReadingSection>();
	/** エディタの要素と、その強調表示 */
	readonly editors = new Map<HTMLElement, LiveEditor>();
	private saveTimer: number | null = null;
	private active = false;

	/**
	 * @param save 記録を保存する処理
	 */
	constructor(
		private app: App,
		private getSettings: () => LastLinkSettings,
		private save: () => Promise<void>
	) {}

	attach(plugin: Plugin): void {
		this.active = true;
		plugin.registerEditorExtension(editorExtension(this));

		const { vault, workspace, metadataCache } = this.app;
		plugin.registerEvent(metadataCache.on("changed", (file, data) => this.onModified(file.path, data)));
		plugin.registerEvent(vault.on("rename", (file, oldPath) => this.onRename(file, oldPath)));
		plugin.registerEvent(vault.on("delete", (file) => this.onDelete(file)));
		plugin.registerEvent(
			workspace.on("active-leaf-change", (leaf) => {
				const file = (leaf?.view as { file?: TFile | null } | undefined)?.file;
				if (file) this.refresh(file.path);
			})
		);
		plugin.registerEvent(workspace.on("quit", (tasks) => tasks.add(() => this.flush())));
		workspace.onLayoutReady(() => this.active && this.removeMissing());
		plugin.register(() => {
			void this.flush();
			this.active = false;
			for (const section of this.sections.values()) section.clear();
			this.sections.clear();
			this.parsed.clear();
		});
	}

	// ------------------------------------------------------------------
	// 記録
	// ------------------------------------------------------------------

	/** 保存データから記録を読み込む。merge の場合は、同じノートについて新しい方を残す */
	load(data: unknown, merge = false): void {
		this.replaceTracking();
		if (!merge) this.records.clear();
		if (data && typeof data === "object" && this.getSettings().lastLinkPersist) {
			for (const [path, rec] of Object.entries(data)) {
				if (!isRecord(rec)) continue;
				const current = this.records.get(path);
				if (!current || current.time < rec.time) this.records.set(path, rec);
			}
		}
		if (merge) this.refresh();
	}

	/** 保存する記録。保持しない設定の場合は undefined */
	serialize(): LinkRecords | undefined {
		if (!this.getSettings().lastLinkPersist) return undefined;
		if (this.records.size > MAX_RECORDS) {
			const old = [...this.records].sort((a, b) => a[1].time - b[1].time).slice(0, this.records.size - MAX_RECORDS);
			for (const [path] of old) this.records.delete(path);
		}
		return Object.fromEntries(this.records);
	}

	hasRecord(path: string): boolean {
		return this.records.has(path);
	}

	get recordCount(): number {
		return this.records.size;
	}

	/** 記録を消す。path を省略するとすべてのノートが対象 */
	async clear(path?: string): Promise<void> {
		if (path === undefined) this.records.clear();
		else this.records.delete(path);
		this.refresh(path);
		this.requestSave();
		await this.flush();
	}

	/** 保留中の保存をすぐに行う */
	async flush(): Promise<void> {
		for (const editor of this.editors.values()) editor.sync();
		if (this.saveTimer === null) return;
		window.clearTimeout(this.saveTimer);
		this.saveTimer = null;
		await this.runSave();
	}

	private async runSave(): Promise<void> {
		try {
			await this.save();
		} catch (e) {
			console.error("ClickEdit: failed to save the last clicked links", e);
		}
	}

	private requestSave(): void {
		if (this.saveTimer !== null) return;
		this.saveTimer = window.setTimeout(() => {
			this.saveTimer = null;
			void this.runSave();
		}, SAVE_DELAY);
	}

	private remember(path: string, text: string, links: NoteLink[], link: NoteLink): void {
		if (!this.isTarget(path, link)) return;
		this.replaceTracking(path);
		this.records.set(path, createRecord(text, links, link, Date.now()));
		this.refresh(path);
		if (this.getSettings().lastLinkPersist) this.requestSave();
	}

	/**
	 * 記録を別のリンクに置き換える前に呼ぶ。編集直後のエディタは古いリンクの範囲を追っているため、
	 * そのままにすると、後から行う反映で新しい記録が上書きされてしまう。
	 */
	private replaceTracking(path?: string): void {
		for (const editor of this.editors.values()) if (path === undefined || editor.path === path) editor.stopTracking();
	}

	/** 編集で位置や表記が変わったリンクの記録を更新する */
	follow(path: string, text: string, links: NoteLink[], link: NoteLink): void {
		const rec = this.records.get(path);
		if (!rec) return;
		const next = createRecord(text, links, link, rec.time);
		if (sameRecord(rec, next)) return;
		// 同期先の古い記録より優先されるよう、日時も更新する
		next.time = Date.now();
		this.records.set(path, next);
		if (this.getSettings().lastLinkPersist) this.requestSave();
	}

	private onModified(path: string, data: string): void {
		if (!this.active || !this.records.has(path)) return;
		// 編集中のエディタがある場合は、位置を正確に追っているエディタ側の結果を優先する
		for (const editor of this.editors.values()) if (editor.path === path) editor.sync();
		const { text, links } = this.parse(path, data);
		const link = resolveRecord(text, links, this.records.get(path)!);
		if (link) this.follow(path, text, links, link);
		this.refreshReading(path);
	}

	private onRename(file: TAbstractFile, oldPath: string): void {
		this.parsed.delete(oldPath);
		let moved = false;
		for (const [path, rec] of [...this.records]) {
			if (path !== oldPath && !path.startsWith(`${oldPath}/`)) continue;
			this.records.delete(path);
			this.records.set(file.path + path.slice(oldPath.length), rec);
			moved = true;
		}
		for (const section of this.sections.values()) section.rename(oldPath, file.path);
		if (!moved) return;
		this.requestSave();
		this.refresh();
	}

	private onDelete(file: TAbstractFile): void {
		this.parsed.delete(file.path);
		let removed = false;
		for (const path of [...this.records.keys()]) {
			if (path === file.path || path.startsWith(`${file.path}/`)) removed = this.records.delete(path) || removed;
		}
		if (removed) this.requestSave();
	}

	/** Obsidian の終了中に削除されたノートの記録を整理する */
	private removeMissing(): void {
		let removed = false;
		for (const [path, rec] of [...this.records]) {
			if (Date.now() - rec.time < MISSING_GRACE || this.app.vault.getAbstractFileByPath(path)) continue;
			removed = this.records.delete(path) || removed;
		}
		if (removed) this.requestSave();
	}

	// ------------------------------------------------------------------
	// リンクの判定
	// ------------------------------------------------------------------

	private isTarget(path: string, link: NoteLink): boolean {
		const s = this.getSettings();
		if (!this.active || !s.highlightLastLink) return false;
		if (link.web) return s.lastLinkExternal;
		return this.isAttachment(path, link) ? s.lastLinkAttachment : s.lastLinkInternal;
	}

	private isAttachment(path: string, link: NoteLink): boolean {
		const target = (targetKey(link.target, false) ?? "").replace(/^note:/, "");
		const linkpath = getLinkpath(target);
		// 同じノートの見出し・ブロックへのリンク
		if (!linkpath) return false;
		const file = this.app.metadataCache.getFirstLinkpathDest(linkpath, path);
		return file ? !NOTE_EXTENSIONS.includes(file.extension.toLowerCase()) : ATTACHMENT_EXTENSION.test(linkpath);
	}

	parse(path: string, source: string): Parsed {
		const text = normalizeNewlines(source);
		const cached = this.parsed.get(path);
		if (cached && cached.text === text) return cached;
		const entry = { text, links: parseLinks(text) };
		this.parsed.delete(path);
		this.parsed.set(path, entry);
		if (this.parsed.size > CACHE_SIZE) this.parsed.delete(this.parsed.keys().next().value as string);
		return entry;
	}

	/** 強調表示するリンク。記録がない・対象外の場合は null */
	linkToShow(path: string, source: string): NoteLink | null {
		const rec = this.active && this.getSettings().highlightLastLink ? this.records.get(path) : undefined;
		if (!rec) return null;
		const { text, links } = this.parse(path, source);
		const link = resolveRecord(text, links, rec);
		return link && this.isTarget(path, link) ? link : null;
	}

	/** 描画された a 要素と、行範囲内の Markdown 上のリンクとの対応 */
	pairs(root: HTMLElement, links: NoteLink[], lineStart: number, lineEnd: number): Map<HTMLElement, NoteLink> {
		const anchors = ownAnchors(root);
		const paired = pairRendered(
			anchors.map((a) => ({ ...anchorTarget(a), label: a.textContent ?? "" })),
			links.filter((l) => l.line >= lineStart && l.line <= lineEnd)
		);
		const map = new Map<HTMLElement, NoteLink>();
		anchors.forEach((a, i) => {
			const link = paired[i];
			if (link) map.set(a, link);
		});
		return map;
	}

	// ------------------------------------------------------------------
	// クリック
	// ------------------------------------------------------------------

	/** マウスを押した時点のエディタの状態を控える（クリック後はカーソルが動いてしまうため） */
	handleMouseDown(evt: MouseEvent): void {
		if (!this.getSettings().highlightLastLink) return;
		this.editorOf(evt.target as HTMLElement | null)?.noteSelection();
	}

	/**
	 * リンクのクリック（左・中ボタン）を記録する。Obsidian がリンク先へ移動する前に呼ぶ必要がある。
	 * イベントには手を加えない。
	 */
	handleClick(evt: MouseEvent): void {
		if (!this.active || !this.getSettings().highlightLastLink) return;
		if (evt.type === "auxclick" ? evt.button !== 1 : evt.button !== 0) return;
		const target = evt.target as HTMLElement | null;
		if (!target || typeof target.closest !== "function") return;
		const el = target.closest<HTMLElement>(EDITOR_LINK);
		if (!el) return;
		try {
			if (el.matches(READING_LINK) && this.clickReading(el)) return;
			const editor = this.editorOf(el);
			const hit = editor?.linkAt(el, evt);
			if (editor?.path && hit) this.remember(editor.path, hit.text, hit.links, hit.link);
		} catch (e) {
			// 記録に失敗しても、リンクを開く操作は妨げない
			console.warn("ClickEdit: failed to record the clicked link", e);
		}
	}

	/** クリック以外の操作（リンクのメニューなど）で開いたリンクを記録する */
	rememberAt(view: EditorView, pos: number): void {
		const editor = this.editorOf(view.dom);
		if (!this.active || !editor?.path) return;
		const { text, links } = this.parse(editor.path, editor.view.state.doc.toString());
		const link = editor.view === view ? links.find((l) => l.from === pos) : undefined;
		if (link) this.remember(editor.path, text, links, link);
	}

	private clickReading(anchor: HTMLElement): boolean {
		for (let n: HTMLElement | null = anchor; n; n = n.parentElement) {
			const section = this.sections.get(n);
			const hit = section?.linkOf(anchor);
			if (!section || !hit) continue;
			this.remember(section.path, hit.text, hit.links, hit.link);
			return true;
		}
		return false;
	}

	/** 要素を含むノート本文のエディタ。表のセルの編集中に作られる内側のエディタは飛ばす */
	private editorOf(el: HTMLElement | null): LiveEditor | null {
		if (!el || typeof el.closest !== "function") return null;
		for (let dom = el.closest<HTMLElement>(".cm-editor"); dom; ) {
			const editor = this.editors.get(dom);
			if (editor && !editor.isNested()) return editor;
			dom = dom.parentElement?.closest<HTMLElement>(".cm-editor") ?? null;
		}
		return null;
	}

	// ------------------------------------------------------------------
	// 表示
	// ------------------------------------------------------------------

	/** 閲覧ビューのセクションを登録する。main.ts の MarkdownPostProcessor から呼ぶ */
	processSection(el: HTMLElement, ctx: MarkdownPostProcessorContext): void {
		if (!this.active || !el.querySelector(READING_LINK)) return;
		ctx.addChild(new ReadingSection(el, ctx, this, this.sections));
	}

	/** 表示を更新する。path を省略するとすべてのノートが対象 */
	refresh(path?: string): void {
		this.refreshReading(path);
		for (const editor of this.editors.values()) if (path === undefined || editor.path === path) editor.requestRefresh();
	}

	private refreshReading(path?: string): void {
		for (const section of this.sections.values()) if (path === undefined || section.path === path) section.refresh();
	}

	mark(el: HTMLElement): void {
		const s = this.getSettings();
		el.classList.add(...highlightClasses(s.lastLinkStyle));
		for (const [name, value] of Object.entries(highlightVars(s.lastLinkColor))) el.style.setProperty(name, value);
	}

	decoration(): Decoration {
		const s = this.getSettings();
		const style = Object.entries(highlightVars(s.lastLinkColor))
			.map(([name, value]) => `${name}: ${value}`)
			.join("; ");
		return Decoration.mark({ class: highlightClasses(s.lastLinkStyle).join(" "), attributes: { style } });
	}
}

function unmark(el: HTMLElement): void {
	for (const style of LAST_LINK_STYLES) el.classList.remove(...highlightClasses(style));
	for (const name of Object.keys(highlightVars(DEFAULT_LAST_LINK_COLOR))) el.style.removeProperty(name);
	if (!el.getAttribute("style")) el.removeAttribute("style");
}

/** root 直下のノートに属するリンク。root 自体が埋め込みの中にある場合も扱えるよう、root より内側だけを調べる */
function ownAnchors(root: HTMLElement): HTMLElement[] {
	return Array.from(root.querySelectorAll<HTMLElement>(READING_LINK)).filter((a) => {
		const other = a.closest(NOT_OWN_LINK);
		return !other || other === root || !root.contains(other);
	});
}

function anchorTarget(a: HTMLElement): { target: string; web: boolean } {
	return {
		target: a.getAttribute("data-href") || a.getAttribute("href") || "",
		web: a.classList.contains("external-link"),
	};
}

/** 閲覧ビューの 1 セクション。Obsidian がセクションを破棄すると自動的に unload される */
class ReadingSection extends MarkdownRenderChild {
	path: string;
	private marked: HTMLElement | null = null;

	constructor(
		el: HTMLElement,
		private ctx: MarkdownPostProcessorContext,
		private owner: LastLinkHighlighter,
		private registry: Map<HTMLElement, ReadingSection>
	) {
		super(el);
		this.path = ctx.sourcePath;
	}

	onload(): void {
		this.registry.set(this.containerEl, this);
		this.refresh();
	}

	onunload(): void {
		this.clear();
		if (this.registry.get(this.containerEl) === this) this.registry.delete(this.containerEl);
	}

	rename(oldPath: string, newPath: string): void {
		if (this.path === oldPath || this.path.startsWith(`${oldPath}/`)) this.path = newPath + this.path.slice(oldPath.length);
	}

	clear(): void {
		if (this.marked) unmark(this.marked);
		this.marked = null;
	}

	linkOf(anchor: HTMLElement): (Parsed & { link: NoteLink }) | null {
		const info = this.ctx.getSectionInfo(this.containerEl);
		if (!info) return null;
		const { text, links } = this.owner.parse(this.path, info.text);
		const link = this.owner.pairs(this.containerEl, links, info.lineStart, info.lineEnd).get(anchor);
		return link ? { text, links, link } : null;
	}

	refresh(): void {
		this.clear();
		if (!this.owner.hasRecord(this.path)) return;
		const info = this.ctx.getSectionInfo(this.containerEl);
		if (!info) return;
		const link = this.owner.linkToShow(this.path, info.text);
		if (!link || link.line < info.lineStart || link.line > info.lineEnd) return;
		const { links } = this.owner.parse(this.path, info.text);
		for (const [anchor, paired] of this.owner.pairs(this.containerEl, links, info.lineStart, info.lineEnd)) {
			if (paired !== link) continue;
			this.owner.mark(anchor);
			this.marked = anchor;
			return;
		}
	}
}

interface Span {
	from: number;
	to: number;
}

const refreshEffect = StateEffect.define<null>();

function editorExtension(owner: LastLinkHighlighter): Extension {
	const plugin = ViewPlugin.define((view) => new LiveEditor(view, owner));
	const decorations = (view: EditorView) => view.plugin(plugin)?.decorations ?? Decoration.none;
	// 通常の decorations では、強調表示がリンクの記号と文字ごとに分割され、枠線が途切れて見える。
	// 全体を外側から囲む outerDecorations を使い、それがない古い Obsidian では通常の方法で表示する
	return [plugin, (EditorView.outerDecorations ?? EditorView.decorations).of(decorations)];
}

/** 1 つのエディタ（ライブプレビュー・ソースモード） */
class LiveEditor {
	decorations: DecorationSet = Decoration.none;
	path: string | null = null;
	/** 強調表示するリンクの現在の範囲 */
	private range: Span | null = null;
	/** 範囲を変更に合わせて動かした後、まだ記録に反映していない */
	private dirty = false;
	private syncTimer: number | null = null;
	private refreshTimer: number | null = null;
	private destroyed = false;
	/** マウスを押した時点のカーソル・選択範囲。フォーカスがなかった場合は空 */
	private pressed: { from: number; to: number }[] = [];
	/** 表・コールアウトとして描画されたリンク（Decoration が効かないため直接クラスを付ける） */
	private widgetLink: HTMLElement | null = null;
	private widgetObserver: MutationObserver | null = null;
	private widgetTimer: number | null = null;

	constructor(readonly view: EditorView, private owner: LastLinkHighlighter) {
		owner.editors.set(view.dom, this);
		this.resolve();
		this.requestRefresh();
	}

	destroy(): void {
		this.sync();
		this.destroyed = true;
		if (this.syncTimer !== null) window.clearTimeout(this.syncTimer);
		if (this.refreshTimer !== null) window.clearTimeout(this.refreshTimer);
		this.watchWidgets(false);
		if (this.owner.editors.get(this.view.dom) === this) this.owner.editors.delete(this.view.dom);
	}

	/** 表のセルなど、本文のエディタの中に作られたエディタか */
	isNested(): boolean {
		return !!this.view.dom.parentElement?.closest(".cm-editor");
	}

	private currentPath(): string | null {
		return this.view.state.field(editorInfoField, false)?.file?.path ?? null;
	}

	update(update: ViewUpdate): void {
		const forced = update.transactions.some((tr) => tr.effects.some((e) => e.is(refreshEffect)));
		if (forced || this.currentPath() !== this.path || (update.docChanged && isReplaced(update))) {
			this.resolve();
			return;
		}
		if (update.docChanged) {
			if (this.range) {
				this.range = mapRange(this.range, update);
				this.dirty = true;
				this.show();
			}
			if (this.path && this.owner.hasRecord(this.path)) this.scheduleSync();
		}
	}

	/** 記録をもとに、強調表示する範囲を求め直す（update の中から呼ばれるため、DOM は変更しない） */
	private resolve(): void {
		this.path = this.isNested() ? null : this.currentPath();
		this.dirty = false;
		const link = this.path ? this.owner.linkToShow(this.path, docText(this.view, this.owner.hasRecord(this.path))) : null;
		this.range = link && { from: link.from, to: link.to };
		this.show();
	}

	private show(): void {
		this.decorations = this.range ? Decoration.set(this.owner.decoration().range(this.range.from, this.range.to)) : Decoration.none;
	}

	/** 次のタイミングで表示を更新する。クリックやエディタの更新の処理中には行わない */
	requestRefresh(): void {
		if (this.refreshTimer !== null) return;
		this.refreshTimer = window.setTimeout(() => {
			this.refreshTimer = null;
			if (this.destroyed) return;
			// 日本語入力の変換中に表示を変えると、変換が中断されることがある
			if (this.view.composing) return this.requestRefreshLater();
			this.sync();
			const path = this.isNested() ? null : this.currentPath();
			// 表示するものも消すものもない場合は、エディタを更新しない
			if (path === this.path && !this.range && !this.widgetLink && !(path && this.owner.hasRecord(path))) return;
			this.view.dispatch({ effects: refreshEffect.of(null) });
			this.refreshWidgets();
		}, 0);
	}

	private requestRefreshLater(): void {
		this.refreshTimer = window.setTimeout(() => {
			this.refreshTimer = null;
			this.requestRefresh();
		}, SYNC_DELAY);
	}

	private scheduleSync(): void {
		if (this.syncTimer !== null) window.clearTimeout(this.syncTimer);
		this.syncTimer = window.setTimeout(() => {
			this.syncTimer = null;
			this.requestRefresh();
		}, SYNC_DELAY);
	}

	/** 編集で動いた範囲にあるリンクを、記録に反映する */
	sync(): void {
		if (!this.dirty) return;
		this.dirty = false;
		const { path, range } = this;
		if (!path || !range || path !== this.currentPath()) return;
		const { text, links } = this.owner.parse(path, this.view.state.doc.toString());
		const link = links.find((l) => l.from < range.to && l.to > range.from);
		if (link) this.owner.follow(path, text, links, link);
	}

	/** ここまでの編集を記録に反映し、追跡をやめる。次の表示の更新で、新しい記録をもとに追跡し直す */
	stopTracking(): void {
		this.sync();
		this.range = null;
	}

	// ---- クリック ----

	noteSelection(): void {
		this.pressed = this.view.hasFocus ? this.view.state.selection.ranges.map(({ from, to }) => ({ from, to })) : [];
	}

	/** クリックした要素に対応するリンク。リンクを開く操作でない場合（文字の編集のためのクリック）は null */
	linkAt(el: HTMLElement, evt: MouseEvent): (Parsed & { link: NoteLink }) | null {
		const path = this.currentPath();
		if (!path || !this.view.contentDOM.contains(el) || el.closest(NOT_OWN_LINK)) return null;
		const { text, links } = this.owner.parse(path, this.view.state.doc.toString());
		const widget = el.matches(READING_LINK) ? el.closest<HTMLElement>(".cm-embed-block") : null;
		let link: NoteLink | undefined;
		if (widget) {
			link = this.widgetPairs(widget, links).get(el);
		} else {
			const pos = this.view.posAtDOM(el);
			// アイコンは、隠れた記号の後ろ（リンクの終わりの位置）に表示される
			const icon = el.matches(LINK_ICON);
			link = links.find((l) => (icon ? l.from < pos && pos <= l.to : l.from <= pos && pos < l.to));
			const opens = icon || evt.type === "auxclick" || evt.ctrlKey || evt.metaKey;
			if (link && !opens) {
				// ソースモードの通常のクリックと、カーソルが入って表記が見えているリンクのクリックは、編集のための操作
				const { from, to } = link;
				if (!this.view.state.field(editorLivePreviewField, false)) return null;
				if (this.pressed.some((r) => r.from <= to && r.to >= from)) return null;
			}
		}
		return link ? { text, links, link } : null;
	}

	// ---- ライブプレビューの表・コールアウト ----

	private widgetPairs(widget: HTMLElement, links: NoteLink[]): Map<HTMLElement, NoteLink> {
		const { doc } = this.view.state;
		const first = doc.lineAt(this.view.posAtDOM(widget)).number;
		const quote = /^\s*>/.test(doc.line(first).text);
		let last = first;
		while (last < doc.lines && (quote ? /^\s*>/ : /\S/).test(doc.line(last + 1).text)) last++;
		return this.owner.pairs(widget, links, first - 1, last - 1);
	}

	/** 記録したリンクが描画済みの表・コールアウトの中にある場合に、その a 要素を強調する */
	private refreshWidgets(): void {
		const { path, range } = this;
		const { doc } = this.view.state;
		// 表・コールアウトの行にある場合だけ、再描画を監視する
		const candidate = !!path && !!range && range.to <= doc.length && /^\s*>|\|/.test(doc.lineAt(range.from).text);
		this.watchWidgets(candidate);
		if (!candidate || !path || !range) return;
		const { links } = this.owner.parse(path, doc.toString());
		for (const widget of Array.from(this.view.contentDOM.querySelectorAll<HTMLElement>(".cm-embed-block"))) {
			if (!widget.querySelector(READING_LINK)) continue;
			for (const [anchor, link] of this.widgetPairs(widget, links)) {
				if (link.from !== range.from) continue;
				if (this.widgetLink && this.widgetLink !== anchor) unmark(this.widgetLink);
				if (this.widgetLink === anchor) unmark(anchor);
				this.widgetLink = anchor;
				this.owner.mark(anchor);
				return;
			}
		}
		if (this.widgetLink) unmark(this.widgetLink);
		this.widgetLink = null;
	}

	private watchWidgets(on: boolean): void {
		if (on && !this.widgetObserver) {
			this.widgetObserver = new MutationObserver(() => {
				// 強調した要素が残っている間は何もしない
				if (this.widgetLink?.isConnected || this.widgetTimer !== null) return;
				this.widgetTimer = window.setTimeout(() => {
					this.widgetTimer = null;
					if (!this.destroyed) this.refreshWidgets();
				}, 50);
			});
			this.widgetObserver.observe(this.view.contentDOM, { childList: true, subtree: true });
		} else if (!on) {
			this.widgetObserver?.disconnect();
			this.widgetObserver = null;
			if (this.widgetLink) unmark(this.widgetLink);
			this.widgetLink = null;
		}
	}
}

/** 記録がないノートでは、本文の文字列化を省く */
function docText(view: EditorView, needed: boolean): string {
	return needed ? view.state.doc.toString() : "";
}

/** ファイルの読み込みなどで、本文全体が置き換えられたか */
/** リンクの範囲を、変更に合わせて動かす。リンクがなくなった場合は null */
export function mapRange(range: Span, { changes, startState, state }: Pick<ViewUpdate, "changes" | "startState" | "state">): Span | null {
	const from = changes.mapPos(range.from, 1);
	let to = changes.mapPos(range.to, -1);
	// リストや引用での Enter は、直前の 1 文字を「同じ文字 + 改行 + 行頭の記号」に置き換える編集になる。
	// そのまま動かすと次の行の記号まで範囲に入るため、リンクの末尾が残っていれば、そこで止める
	changes.iterChanges((fromA, toA, fromB, _toB, inserted) => {
		if (fromA >= range.to || toA < range.to) return;
		const tail = startState.doc.sliceString(Math.max(fromA, range.from), range.to);
		const lead = Math.max(0, range.from - fromA);
		if (inserted.sliceString(lead, lead + tail.length) === tail) to = fromB + lead + tail.length;
	}, true);
	// リンクの途中で改行した場合は、最初の行だけを残す
	if (to > from && !startState.doc.sliceString(range.from, range.to).includes("\n")) to = Math.min(to, state.doc.lineAt(from).to);
	return to > from ? { from, to } : null;
}

function isReplaced(update: ViewUpdate): boolean {
	let replaced = false;
	update.changes.iterChanges((from, to) => {
		if (from === 0 && to === update.startState.doc.length) replaced = true;
	});
	return replaced;
}
