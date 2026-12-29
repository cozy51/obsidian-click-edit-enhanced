import type { App, MarkdownView, Plugin as ObsidianPlugin } from "obsidian";
import { DEFAULT_FOLD_SETTINGS, FoldController, FoldSettings } from "../src/fold";
import { applyOp, foldNote, NoteFoldOp, parseOutline, sectionAt } from "../src/fold-note";
import { excludeMatcher } from "../src/fold-panel";
import { TFolder } from "./obsidian-stub";

let failed = 0;
function eq(name: string, actual: unknown, expected: unknown) {
	const ok = JSON.stringify(actual) === JSON.stringify(expected);
	if (!ok) failed++;
	console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : ` -> got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`}`);
}

// ---- 見出し・箇条書きの検出 ----
const heads = (text: string) => parseOutline(text).headings.map((h) => [h.line, h.level]);
const lists = (text: string) => parseOutline(text).lists;
eq("見出し", heads("# a\n\n### b\n#tag\n####### x\n#\n"), [[0, 1], [2, 3], [5, 1]]);
eq("フロントマターは対象外", heads("---\n# x\n---\n# a"), [[3, 1]]);
eq("閉じていない --- はフロントマターではない", heads("---\n# a"), [[1, 1]]);
eq("コードブロックの中は対象外", heads("```md\n# x\n~~~\n```\n# a\n~~~\n# y\n```\n~~~\n# b"), [[4, 1], [9, 1]]);
eq("長いフェンスは短いフェンスで閉じない", heads("````\n```\n# x\n````\n# a"), [[4, 1]]);
eq("1 行のインラインコードはコードブロックではない", heads("```x```\n# a"), [[1, 1]]);
eq("コメント・数式の中は対象外", heads("%%\n# x\n%%\n$$\n# y\n$$\n# a\n%% 1行 %%\n$$x$$\n# b"), [[6, 1], [9, 1]]);
eq("下線形式の見出し", heads("題\n===\n\n節\n---\n\n---\n- a\n---\n"), [[0, 1], [3, 2]]);
eq("表の区切りは見出しではない", heads("| a |\n---\n"), []);
eq("子のある箇条書きだけ", lists("- a\n  - b\n    - c\n  - d\n- e\n"), [0, 1]);
eq("タブ・番号付き・チェックリスト", lists("1. a\n\t2) b\n\n* [ ] c\n\t+ d"), [0, 3]);
eq("空行を挟んでも同じ箇条書き", lists("- a\n\n  - b"), [0]);
eq("段落・見出しで区切られる", lists("- a\n\n段落\n  - b\n- c\n# h\n  - d"), []);
eq("水平線は箇条書きではない", lists("- a\n  * * *\n"), []);
eq("箇条書き内のコードブロック", lists("- ```\n  - x\n  ```\n- a"), []);
eq("空のノート", parseOutline(""), { headings: [], lists: [] });

// ---- 操作 ----
const text = "# A\n## A1\n### A1a\n- x\n  - y\n## A2\n# B\n## B1";
const outline = parseOutline(text);
const op = (o: NoteFoldOp, folded: number[] = []) => {
	const r = applyOp(outline, folded, o);
	return r && [...r].sort((a, b) => a - b);
};
eq("見出しを折りたたむ", op({ type: "fold", headings: true, lists: false }), [0, 1, 2, 5, 6, 7]);
eq("見出しだけ展開し、箇条書きとほかの折りたたみは残す", op({ type: "unfold", headings: true, lists: false }, [0, 3, 4]), [3, 4]);
eq("箇条書きだけ", op({ type: "fold", headings: false, lists: true }, [0]), [0, 3]);
eq("H1 まで", op({ type: "level", level: 1 }), [0, 1, 2, 5, 6, 7]);
eq("H2 まで: H1 を開き、H2 以下は閉じる", op({ type: "level", level: 2 }, [0, 6]), [1, 2, 5, 7]);
eq("H6 まで", op({ type: "level", level: 6 }, [0, 1, 2]), []);
eq("範囲: 次の同じ階層まで", sectionAt(outline.headings, 4), { from: 2, to: 4 });
eq("現在の見出しを折りたたむ", op({ type: "fold-section", line: 1 }), [1, 2]);
eq("現在の見出しを展開（配下の箇条書きも）", op({ type: "unfold-section", line: 1 }, [0, 1, 2, 3, 7]), [0, 7]);
eq("見出しより前の行", applyOp(parseOutline("a\n# b"), [], { type: "fold-section", line: 0 }), null);

function note(mode: "source" | "preview", folds: number[] | null, supported = true) {
	const applied: unknown[] = [];
	const saved: unknown[] = [];
	const view = {
		file: {},
		getMode: () => mode,
		getViewData: () => text,
		currentMode: supported
			? {
					getFoldInfo: () => folds && { folds: folds.map((f) => ({ from: f, to: f + 1 })), lines: 8 },
					applyFoldInfo: (i: unknown) => applied.push(i),
			  }
			: {},
	};
	const app = { foldManager: { save: (_: unknown, i: unknown) => saved.push(i) } };
	const run = (o: NoteFoldOp) => foldNote(app as unknown as App, view as unknown as MarkdownView, () => o);
	return { run, applied, saved };
}
{
	const n = note("source", null);
	n.run({ type: "level", level: 3 });
	eq("折りたたみがない状態（null）から適用", n.applied, [{ folds: [{ from: 2, to: 2 }], lines: 8 }]);
	eq("編集モードの保存は Obsidian に任せる", n.saved.length, 0);
}
{
	const n = note("preview", [0, 3]);
	n.run({ type: "unfold", headings: true, lists: false });
	eq("閲覧モードは状態を保存する", [n.applied, n.saved], [[{ folds: [{ from: 3, to: 4 }], lines: 8 }], [{ folds: [{ from: 3, to: 4 }], lines: 8 }]]);
	n.run({ type: "fold", headings: false, lists: true });
	eq("変化がなければ何もしない", n.applied.length, 1);
}
{
	const off = { vault: { getConfig: (k: string) => k !== "foldHeading" } } as unknown as App;
	const view = { getMode: () => "source", getViewData: () => text, currentMode: { getFoldInfo: () => null, applyFoldInfo: () => undefined } } as unknown as MarkdownView;
	const run = (o: NoteFoldOp) => foldNote(off, view, () => o);
	eq("Obsidian の見出しの折りたたみがオフ", [
		run({ type: "fold", headings: true, lists: false }),
		run({ type: "level", level: 2 }),
		run({ type: "fold", headings: true, lists: true }),
		run({ type: "unfold", headings: true, lists: false }),
	], ["disabled", "disabled", "done", "done"]);
}
eq("内部の仕組みがない場合", note("source", null, false).run({ type: "level", level: 1 }), "unsupported");

// ---- 対象外フォルダ ----
{
	const m = excludeMatcher(" Attachments/ \n資料/画像\n/top\n\n");
	eq("名前はどの階層にも一致", ["attachments", "a/attachments", "attachments2", "a/attachments/x"].map(m), [true, true, false, false]);
	eq("パスは完全一致", ["資料/画像", "x/資料/画像", "画像", "top", "a/top"].map(m), [true, false, false, true, false]);
	eq("空の指定", excludeMatcher("\n \n/")("a"), false);
}

// ---- コマンド ----
class Item {
	collapsed = true;
	constructor(public file: TFolder) {}
	setCollapsed(v: boolean) {
		this.collapsed = v;
	}
}
type Command = { id: string; name: string; hotkeys?: unknown; checkCallback(checking: boolean): boolean };

async function main() {
	const root = new TFolder("/");
	const all = ["A", "A/B", "A/B/C", "A/attachments", "A/attachments/x", "D", "D/E"];
	const folders: Record<string, TFolder> = { "/": root };
	for (const p of all) folders[p] = new TFolder(p, folders[p.includes("/") ? p.slice(0, p.lastIndexOf("/")) : "/"]);
	const fileItems: Record<string, Item> = {};
	for (const p of all) fileItems[p] = new Item(folders[p]);
	const tree = { focusedItem: fileItems["A"] };
	const settings: FoldSettings = { ...DEFAULT_FOLD_SETTINGS, foldExcludedFolders: "attachments" };
	const leaves: Record<string, unknown[]> = { "file-explorer": [{ view: { tree, fileItems } }], tag: [{ view: {} }] };
	const events: Record<string, (...args: unknown[]) => void> = {};
	const app = {
		vault: { getRoot: () => root },
		workspace: {
			layoutReady: true,
			getLeavesOfType: (type: string) => leaves[type] ?? [],
			getActiveFile: () => ({ parent: folders["A/B"] }),
			getActiveViewOfType: () => null,
			getMostRecentLeaf: () => null,
			on: (name: string, cb: (...args: unknown[]) => void) => (events[name] = cb),
		},
	};
	const commands: Command[] = [];
	new FoldController(app as unknown as App, () => settings).attach({
		addCommand: (c: Command) => commands.push(c),
		registerEvent: () => undefined,
		register: () => undefined,
	} as unknown as ObsidianPlugin);
	const available = (id: string) => commands.find((c) => c.id === id)!.checkCallback(true);
	const run = async (id: string) => {
		commands.find((c) => c.id === id)!.checkCallback(false);
		await new Promise((r) => setTimeout(r, 0));
		return all.filter((p) => !fileItems[p].collapsed);
	};
	eq("コマンド ID は重複しない", new Set(commands.map((c) => c.id)).size, commands.length);
	eq("コマンド名は日本語で重複せず、ホットキーは割り当てない", [
		new Set(commands.map((c) => c.name)).size === commands.length,
		commands.every((c) => /[ぁ-んァ-ヶ一-龠]/.test(c.name) && !/[{}]/.test(c.name) && !c.hotkeys),
	], [true, true]);
	eq("すべて展開（対象外は中も含めて変えない）", await run("expand-file-explorer"), ["A", "A/B", "A/B/C", "D", "D/E"]);
	fileItems["A/attachments"].collapsed = false;
	eq("現在のノートのフォルダだけ", await run("expand-only-active-folder"), ["A", "A/B", "A/attachments"]);
	fileItems["A/attachments"].collapsed = true;
	eq("階層 1", await run("expand-folders-to-level-1"), ["A", "D"]);
	eq("選択フォルダを展開", await run("expand-selected-folder"), ["A", "A/B", "A/B/C", "D"]);
	eq("選択フォルダを折りたたむ", await run("collapse-selected-folder"), ["D"]);
	eq("切り替え: 一部が開いていれば折りたたむ", await run("toggle-file-explorer"), []);
	eq("対応する仕組みがないパネルがあってもエラーにならない", await run("toggle-panels"), ["A", "A/B", "A/B/C", "D", "D/E"]);
	eq("開いていないパネル・ノートがない場合は使えない", ["collapse-search", "fold-headings", "collapse-tag"].map(available), [false, false, true]);
	settings.foldFileExplorer = false;
	eq("エクスプローラーをオフ", [available("expand-file-explorer"), await run("collapse-panels")], [false, ["A", "A/B", "A/B/C", "D", "D/E"]]);
	settings.foldFileExplorer = true;
	settings.foldEnabled = false;
	eq("機能全体をオフ", commands.some((c) => c.checkCallback(true)), false);
	settings.foldEnabled = true;

	// 右クリックメニュー
	class FakeMenu {
		items: { title: string; click?: () => void; submenu?: FakeMenu }[] = [];
		constructor(private submenus: boolean) {}
		addItem(cb: (item: unknown) => void) {
			const data: FakeMenu["items"][number] = { title: "" };
			const item: Record<string, unknown> = {
				setTitle: (v: string) => ((data.title = v), item),
				setIcon: () => item,
				setSection: () => item,
				setIsLabel: () => item,
				onClick: (f: () => void) => ((data.click = f), item),
			};
			if (this.submenus) item.setSubmenu = () => (data.submenu = new FakeMenu(true));
			cb(item);
			this.items.push(data);
			return this;
		}
	}
	const open = (path: string, source = "file-explorer-context-menu", submenus = true) => {
		const menu = new FakeMenu(submenus);
		events["file-menu"](menu, folders[path], source);
		return menu;
	};
	eq("フォルダのメニューは 1 つにまとめる", [open("A").items.length, open("A").items[0].submenu?.items.length], [1, 4]);
	eq("サブメニューが使えない場合は並べる", open("A", undefined, false).items.length, 5);
	eq("最上位・ほかの場所のメニューには追加しない", [open("/").items.length, open("A", "tab-header").items.length], [0, 0]);
	await run("expand-file-explorer");
	open("A/B").items[0].submenu!.items[3].click!();
	await new Promise((r) => setTimeout(r, 0));
	eq("このフォルダ以外を折りたたむ", all.filter((p) => !fileItems[p].collapsed), ["A", "A/B", "A/B/C"]);
	open("A/attachments").items[0].submenu!.items[1].click!();
	await new Promise((r) => setTimeout(r, 0));
	eq("対象外フォルダも、直接選べば操作できる", [fileItems["A/attachments"].collapsed, fileItems["A/attachments/x"].collapsed], [false, false]);
	settings.foldMenu = false;
	eq("メニューをオフ", open("A").items.length, 0);

	console.log(failed ? `${failed} failed` : "all passed");
	process.exit(failed ? 1 : 0);
}
void main();
