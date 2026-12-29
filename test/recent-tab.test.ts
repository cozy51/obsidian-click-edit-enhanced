import type { App, Plugin as ObsidianPlugin } from "obsidian";
import { normalizeHistoryLimit, RecentTabSettings, RecentTabSwitcher } from "../src/recent-tab";
import { WorkspaceLeaf } from "./obsidian-stub";

let failed = 0;
function eq(name: string, actual: unknown, expected: unknown) {
	const ok = JSON.stringify(actual) === JSON.stringify(expected);
	if (!ok) failed++;
	console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : ` -> got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`}`);
}

// ---- 設定値 ----
eq("履歴保持数: 旧バージョンのデータでは初期値", normalizeHistoryLimit(undefined), 30);
eq("履歴保持数: 数値以外は初期値", [normalizeHistoryLimit("5"), normalizeHistoryLimit(NaN), normalizeHistoryLimit(null)], [30, 30, 30]);
eq("履歴保持数: 範囲内に丸める", [0, 1, 2.6, 100, 999].map(normalizeHistoryLimit), [1, 1, 3, 100, 100]);

// ---- Obsidian のタブ・タブグループ・ワークスペースを模したもの ----
class Leaf extends WorkspaceLeaf {
	pinned = false;
	constructor(public name: string) {
		super();
	}
	getRoot(): unknown {
		return (this.parent as unknown as Group | null)?.root ?? this;
	}
	getViewState() {
		return { type: "markdown", pinned: this.pinned };
	}
	setPinned(v: boolean) {
		this.pinned = v;
	}
}

class Group {
	children: Leaf[] = [];
	currentTab = 0;
	constructor(public root: object) {}
	add(name: string): Leaf {
		const leaf = new Leaf(name);
		leaf.parent = this as unknown as Leaf["parent"];
		this.children.push(leaf);
		return leaf;
	}
	/** 本体と同じく、表示中のタブを閉じたら隣のタブを選ぶ */
	removeChild(leaf: Leaf) {
		const index = this.children.indexOf(leaf);
		const shown = this.children[this.currentTab];
		this.children.splice(index, 1);
		leaf.parent = null;
		this.currentTab = shown === leaf ? Math.max(0, Math.min(index, this.children.length - 1)) : this.children.indexOf(shown);
	}
	selectTab(leaf: Leaf) {
		this.currentTab = this.children.indexOf(leaf);
	}
	get shown(): string | undefined {
		return this.children[this.currentTab]?.name;
	}
}

type Command = { id: string; checkCallback(checking: boolean): boolean };

function env(over: Partial<RecentTabSettings> = {}, before?: (left: Group) => void) {
	const main = {};
	const side = {};
	const left = new Group(main);
	const right = new Group(main);
	const sidebar = new Group(side);
	const groups = [left, right, sidebar];
	before?.(left);
	const settings: RecentTabSettings = { returnToRecentTab: true, tabHistoryLimit: 30, ...over };
	const listeners = new Set<(leaf: Leaf | null) => void>();
	const workspace = {
		rootSplit: main,
		leftSplit: side,
		rightSplit: {},
		activeLeaf: null as Leaf | null,
		recentMain: left.children[left.currentTab] ?? null,
		on: (_: string, cb: (leaf: Leaf | null) => void) => {
			listeners.add(cb);
			return cb;
		},
		onLayoutReady: (cb: () => void) => cb(),
		iterateAllLeaves: (cb: (leaf: Leaf) => void) => groups.forEach((g) => g.children.forEach((l) => cb(l))),
		getMostRecentLeaf: () => workspace.recentMain,
	};
	const cleanups: (() => void)[] = [];
	const commands: Command[] = [];
	const plugin = {
		register: (cb: () => void) => cleanups.push(cb),
		registerEvent: (ref: (leaf: Leaf | null) => void) => cleanups.push(() => listeners.delete(ref)),
		addCommand: (c: Command) => commands.push(c),
	};
	new RecentTabSwitcher({ workspace } as unknown as App, () => settings).attach(plugin as unknown as ObsidianPlugin);
	const use = (...leaves: Leaf[]) => {
		for (const leaf of leaves) {
			(leaf.parent as unknown as Group).selectTab(leaf);
			workspace.activeLeaf = leaf;
			if (leaf.getRoot() === main) workspace.recentMain = leaf;
			listeners.forEach((cb) => cb(leaf));
		}
	};
	const unload = () => cleanups.forEach((c) => c());
	return { left, right, sidebar, settings, workspace, use, unload, listeners, command: commands[0] };
}

const nativeDetach = WorkspaceLeaf.prototype.detach;

{
	const e = env();
	const [a, b, c] = ["A", "B", "C"].map((n) => e.left.add(n));
	e.use(a, b, a, c);
	c.detach();
	eq("A→B→A→C で C を閉じると A", e.left.shown, "A");
	e.use(a);
	a.detach();
	eq("続けて閉じると B", e.left.shown, "B");
	b.detach();
	eq("最後の 1 タブを閉じてもエラーにならない", e.left.children.length, 0);
	e.unload();
}
{
	const e = env();
	const [a, b, c, d] = ["A", "B", "C", "D"].map((n) => e.left.add(n));
	e.use(d, b, a, c);
	b.detach();
	eq("背後のタブを閉じても表示は変わらない", e.left.shown, "C");
	c.detach();
	eq("閉じたタブは履歴から除かれている", e.left.shown, "A");
	a.detach();
	eq("アクティブ化の通知前に続けて閉じても順序どおり", e.left.shown, "D");
	e.unload();
}
{
	const e = env();
	const [a1, b, a2, c] = ["A", "B", "A", "C"].map((n) => e.left.add(n));
	e.use(a1, b, a2, c);
	c.detach();
	eq("同じファイルでもタブごとに区別する", e.left.children[e.left.currentTab] === a2, true);
	e.unload();
}
{
	const e = env();
	const [a, , c] = ["A", "B", "C"].map((n) => e.left.add(n));
	const [d, x, f] = ["D", "X", "F"].map((n) => e.right.add(n));
	e.use(d, f, a, x, c);
	c.detach();
	eq("同じグループの履歴を優先し、ほかのペインは変えない", [e.left.shown, e.right.shown], ["A", "X"]);
	x.detach();
	eq("別ペインで表示中のタブを閉じたときも、そのペインの中で戻る", [e.left.shown, e.right.shown, e.workspace.activeLeaf === c], ["A", "F", true]);
	e.unload();
}
{
	const e = env();
	const [, b, , d] = ["A", "B", "C", "D"].map((n) => e.left.add(n));
	e.use(d);
	e.left.selectTab(b);
	e.use(b);
	d.detach();
	b.detach();
	eq("履歴がなければ標準の動作（隣のタブ）", e.left.shown, "C");
	e.unload();
}
{
	const e = env({ tabHistoryLimit: 1 });
	const [b, a, x, c] = ["B", "A", "X", "C"].map((n) => e.left.add(n));
	const s = e.sidebar.add("検索");
	e.use(b, a, s, c, s, c);
	c.detach();
	eq("保持数 1 でも直前に戻る（サイドバーは履歴に含めない）", e.left.shown, "A");
	a.detach();
	eq("保持数を超えた履歴は使わない", e.left.children[e.left.currentTab] === x, true);
	e.unload();
}
{
	const e = env({ tabHistoryLimit: 2 });
	const [a, , , d] = ["A", "B", "C", "D"].map((n) => e.left.add(n));
	const r = e.right.add("R");
	const r2 = e.right.add("R2");
	e.use(a, r, r2, d);
	d.detach();
	eq("保持数はタブ全体で数える", e.left.shown, "C");
	e.unload();
}
{
	const e = env({ returnToRecentTab: false });
	const [a, , c, d] = ["A", "B", "C", "D"].map((n) => e.left.add(n));
	e.use(a, d);
	d.detach();
	eq("オフでは標準の動作", e.left.shown, "C");
	e.use(c);
	eq("コマンドは実行前の確認では閉じない", [e.command.checkCallback(true), e.left.children.length], [true, 3]);
	e.command.checkCallback(false);
	eq("オフでも専用コマンドは直前のタブに戻る", e.left.shown, "A");
	e.settings.returnToRecentTab = true;
	const [x, y] = [e.left.add("X"), e.left.add("Y")];
	e.use(a, x, a, y);
	y.detach();
	eq("オンに戻すとすぐに反映される", e.left.shown, "A");
	e.unload();
}
{
	const e = env();
	const [a, , c] = ["A", "B", "C"].map((n) => e.left.add(n));
	eq("閉じるタブがなければコマンドは使えない", e.command.checkCallback(true), false);
	const s = e.sidebar.add("検索");
	e.use(a, c, s);
	e.command.checkCallback(false);
	eq("サイドバーの操作中は、メイン領域のタブを閉じる", [e.left.shown, e.sidebar.shown], ["A", "検索"]);
	e.use(a);
	a.pinned = true;
	e.command.checkCallback(false);
	eq("ピン留めしたタブは閉じずに外す", [e.left.shown, a.pinned], ["A", false]);
	e.unload();
}
{
	let shown!: Leaf;
	const e = env({}, (g) => {
		shown = g.add("A");
		g.add("B");
	});
	const c = e.left.add("C");
	e.use(c);
	c.detach();
	eq("有効化した時点で表示中のタブにも戻る", e.left.children[e.left.currentTab] === shown, true);
	e.unload();
}
{
	const e = env();
	const [a, , c] = ["A", "B", "C"].map((n) => e.left.add(n));
	e.use(a, c);
	Object.defineProperty(e.left, "selectTab", { value: undefined });
	c.detach();
	eq("内部の仕組みが変わった場合は標準の動作", e.left.shown, "B");
	e.unload();
}

// ---- 無効化・再有効化 ----
eq("無効化で detach が元に戻る", WorkspaceLeaf.prototype.detach === nativeDetach, true);
{
	const e = env();
	const wrapped = WorkspaceLeaf.prototype.detach;
	const other = function (this: WorkspaceLeaf) {
		wrapped.call(this);
	};
	WorkspaceLeaf.prototype.detach = other;
	const [a, , c] = ["A", "B", "C"].map((n) => e.left.add(n));
	e.use(a, c);
	e.unload();
	eq("後から差し替えた他のプラグインの処理は壊さない", WorkspaceLeaf.prototype.detach === other, true);
	c.detach();
	eq("無効化後は素通しになる", [e.left.shown, e.listeners.size], ["B", 0]);
	const again = env();
	const [d, , f] = ["D", "E", "F"].map((n) => again.left.add(n));
	again.use(d, f);
	f.detach();
	eq("再有効化で再び動作する", again.left.shown, "D");
	again.unload();
	WorkspaceLeaf.prototype.detach = nativeDetach;
}

console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
