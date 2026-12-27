import { JSDOM } from "jsdom";
import {
	DEFAULT_EXTENSIONS,
	defaultExtensionMap,
	FileOpener,
	FileOpenSettings,
	isTargetExtension,
	openWithDefaultApp,
	loadExtensionMap,
	parseExtensions,
} from "../src/file-open";
import { notices, Platform, Plugin, TFile } from "./obsidian-stub";

let failed = 0;
function eq(name: string, actual: unknown, expected: unknown) {
	const ok = JSON.stringify(actual) === JSON.stringify(expected);
	if (!ok) failed++;
	console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : ` -> got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`}`);
}

// ---- 拡張子の設定 ----
const base = (over: Partial<FileOpenSettings> = {}): FileOpenSettings => ({
	openFileOnDoubleClick: true,
	openAllNonMarkdown: false,
	openFileExtensions: defaultExtensionMap(),
	...over,
});
for (const ext of DEFAULT_EXTENSIONS) eq(`初期状態で対象: ${ext}`, isTargetExtension(ext, base()), true);
eq("大文字の拡張子", isTargetExtension("PDF", base()), true);
eq("Markdown は初期状態で対象外", isTargetExtension("md", base()), false);
eq("一覧にない拡張子は対象外", isTargetExtension("dwg", base()), false);
eq("プロトタイプのプロパティ名は対象外", isTargetExtension("constructor", base()), false);
eq("すべての非 Markdown", ["dwg", "", "canvas", "md"].map((e) => isTargetExtension(e, base({ openAllNonMarkdown: true }))), [true, true, true, false]);
eq("すべて対象のときは個別のオフより優先", isTargetExtension("pdf", base({ openAllNonMarkdown: true, openFileExtensions: { pdf: false } })), true);
eq("個別にオフ", isTargetExtension("pdf", base({ openFileExtensions: { pdf: false } })), false);
eq("md を明示的に追加", isTargetExtension("md", base({ openFileExtensions: { md: true } })), true);

eq("入力の正規化", parseExtensions(".PDF, *.dwg、ｔｘｔ  pdf"), { valid: ["pdf", "dwg", "txt"], invalid: [] });
eq("使えない入力", parseExtensions("a/b tar.gz . ok"), { valid: ["ok"], invalid: ["a/b", "tar.gz", "."] });

eq("旧バージョンのデータでは初期値", loadExtensionMap(undefined), defaultExtensionMap());
eq("壊れたデータでは初期値", loadExtensionMap(["pdf"]), defaultExtensionMap());
eq("削除・オフの状態を復元（初期値で上書きしない）", loadExtensionMap({ pdf: false, ".DWG": true }), { pdf: false, dwg: true });
const shared = defaultExtensionMap();
loadExtensionMap(shared).pdf = false;
eq("読み込みは初期値のオブジェクトを共有しない", shared.pdf, true);

// ---- クリック操作 ----
const dom = new JSDOM(`<body>
<div class="workspace-leaf-content" data-type="file-explorer"><div id="list"></div></div>
<div class="workspace-leaf-content" data-type="bookmarks"><div class="nav-file-title" data-path="資料/手順書 V2.pdf" id="other">x</div></div>
</body>`, { url: "http://localhost/" });
const doc = dom.window.document;
Object.assign(globalThis, { document: doc, window: dom.window });

const PDF = "資料/手順書 V2.pdf";
const XLSX = "資料/生産 計画.xlsx";
const MD = "メモ.md";
const files = new Map([PDF, XLSX, MD].map((p) => [p, new TFile(p)]));
const list = doc.getElementById("list")!;
/** 一覧を描画し直す（並べ替え系プラグインの動作を模す） */
function render(paths = [PDF, XLSX, MD]) {
	list.innerHTML =
		`<div class="nav-folder"><div class="nav-folder-title" data-path="資料"><span>資料</span></div></div>` +
		paths.map((p) => `<div class="nav-file"><div class="nav-file-title" data-path="${p}"><span class="nav-file-title-content">${p}</span></div></div>`).join("");
}
const el = (path: string) => list.querySelector(`[data-path="${path}"] > span`) as HTMLElement;

let settings = base();
let opened: string[] = [];
let native: string[] = [];
let explorerClicks = 0;
let openError: string | null = null;
let now = 100000;
Date.now = () => now;

const originalOpen = (path: string) => void native.push(path);
const app: Record<string, unknown> = {
	workspace: { on: () => ({}) },
	vault: { getAbstractFileByPath: (p: string) => files.get(p) ?? null },
	openWithDefaultApp: originalOpen,
};
/** 未対応の形式を開く、Obsidian 標準のクリック処理の代わり */
let unsupported: string[] = [];
list.addEventListener("click", (evt) => {
	explorerClicks++;
	const path = (evt.target as HTMLElement).closest("[data-path]")!.getAttribute("data-path")!;
	if (unsupported.includes(path)) (app.openWithDefaultApp as (p: string) => void)(path);
});

function attach(): Plugin {
	const plugin = new Plugin();
	const open = async (_app: unknown, file: { path: string }) => {
		opened.push(file.path);
		if (openError) throw new Error(openError);
	};
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	new FileOpener(app as any, () => settings, open as any).attach(plugin as any);
	return plugin;
}
function reset() {
	settings = base();
	opened = [];
	native = [];
	explorerClicks = 0;
	unsupported = [];
	now += 10000;
	render();
}
function click(target: Element, detail: number, init: MouseEventInit = {}) {
	now += 100;
	target.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true, cancelable: true, detail, button: 0, ...init }));
}
function dbl(path: string, init: MouseEventInit = {}) {
	click(el(path), 1, init);
	click(el(path), 2, init);
}

async function run() {
	let plugin = attach();

	reset();
	click(el(PDF), 1);
	eq("シングルクリックでは開かず、標準の処理に渡す", [opened, explorerClicks], [[], 1]);

	reset();
	dbl(PDF);
	eq("ダブルクリックで開く（日本語・空白を含むパス）", [opened, explorerClicks], [[PDF], 1]);
	click(el(PDF), 3);
	click(el(PDF), 4);
	eq("連打しても 1 回だけ", [opened, explorerClicks], [[PDF], 1]);
	dbl(PDF);
	eq("直後のダブルクリックでは重複して開かない", opened, [PDF]);
	now += 2000;
	dbl(PDF);
	eq("時間をおけば再び開ける", opened, [PDF, PDF]);

	reset();
	unsupported = [XLSX];
	dbl(XLSX);
	eq("Obsidian が 1 回目のクリックで外部起動した場合は重複しない", [native, opened], [[XLSX], []]);

	reset();
	dbl(XLSX);
	eq("ビューアープラグインがある xlsx", [native, opened], [[], [XLSX]]);

	reset();
	dbl(MD);
	eq("Markdown は標準の動作のまま", [opened, explorerClicks], [[], 2]);

	reset();
	dbl("資料");
	eq("フォルダは標準の動作のまま", [opened, explorerClicks], [[], 2]);

	for (const key of ["ctrlKey", "metaKey", "shiftKey", "altKey"] as const) {
		reset();
		dbl(PDF, { [key]: true });
		eq(`${key} 付きのクリックは標準の動作のまま`, [opened, explorerClicks], [[], 2]);
	}
	reset();
	dbl(PDF, { button: 2 });
	eq("右ボタンは対象外", opened, []);

	reset();
	click(el(PDF), 1);
	click(el(XLSX), 2);
	eq("1 回目と 2 回目で別のファイルなら開かない", [opened, explorerClicks], [[], 2]);

	reset();
	click(el(PDF), 1);
	render([MD, XLSX, PDF]);
	click(el(PDF), 2);
	eq("クリックの間に一覧が再描画されても開く", opened, [PDF]);

	reset();
	el(PDF).parentElement!.classList.add("is-being-renamed");
	el(PDF).setAttribute("contenteditable", "true");
	dbl(PDF);
	eq("ファイル名の変更中は対象外", [opened, explorerClicks], [[], 2]);

	reset();
	click(doc.getElementById("other")!, 1);
	click(doc.getElementById("other")!, 2);
	eq("ファイルエクスプローラー以外は対象外", opened, []);

	reset();
	settings.openFileOnDoubleClick = false;
	dbl(PDF);
	eq("設定オフでは標準の動作のまま", [opened, explorerClicks], [[], 2]);

	reset();
	openError = "関連付けなし $&";
	dbl(PDF);
	await new Promise((r) => setTimeout(r, 0));
	openError = null;
	eq("失敗時は通知する", [notices.length, notices[0]?.includes("手順書 V2.pdf"), notices[0]?.includes("関連付けなし $&")], [1, true, true]);

	reset();
	plugin.unload();
	dbl(PDF);
	eq("無効化後は動作しない", [opened, explorerClicks], [[], 2]);
	eq("無効化後は差し替えたメソッドを元に戻す", app.openWithDefaultApp === originalOpen, true);

	plugin = attach();
	const other = (p: string) => originalOpen(p);
	app.openWithDefaultApp = other;
	plugin.unload();
	eq("他のプラグインによる差し替えは壊さない", app.openWithDefaultApp === other, true);

	const calls: unknown[][] = [];
	const fake = (exists: boolean) =>
		({ vault: { adapter: { exists: async () => exists } }, openWithDefaultApp: (...a: unknown[]) => void calls.push(a) }) as never;
	await openWithDefaultApp(fake(true), new TFile(PDF) as never);
	eq("メニューと同じ引数で本体の処理を呼ぶ", calls, [[PDF, true]]);
	const err = await openWithDefaultApp(fake(false), new TFile(PDF) as never).catch((e: Error) => e);
	eq("ファイルがなければ失敗として扱う", [err instanceof Error, calls.length], [true, 1]);

	app.openWithDefaultApp = (...a: unknown[]) => void calls.push(a);
	plugin = attach();
	(app.openWithDefaultApp as (...a: unknown[]) => void)(PDF, true);
	eq("記録用の差し替えは引数をすべて渡す", calls[1], [PDF, true]);
	plugin.unload();

	reset();
	Platform.isDesktopApp = false;
	plugin = attach();
	dbl(PDF);
	eq("モバイル版では動作しない", [opened, explorerClicks], [[], 2]);

	if (failed) {
		console.error(`${failed} test(s) failed`);
		process.exit(1);
	}
	console.log("all passed");
}
void run();
