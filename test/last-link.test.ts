import { JSDOM } from "jsdom";
import { EditorState } from "@codemirror/state";
import { createRecord, NoteLink, pairRendered, parseLinks, resolveRecord } from "../src/last-link-parse";
import { DEFAULT_LAST_LINK_COLOR, highlightClasses, highlightVars, normalizeColor, normalizeStyle } from "../src/last-link-style";
import { DEFAULT_LAST_LINK_SETTINGS, LastLinkHighlighter, LastLinkSettings, mapRange, MAX_RECORDS } from "../src/last-link";
import { Plugin, TFile } from "./obsidian-stub";

let failed = 0;
function eq(name: string, actual: unknown, expected: unknown) {
	const ok = JSON.stringify(actual) === JSON.stringify(expected);
	if (!ok) failed++;
	console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : ` -> got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`}`);
}
const raws = (text: string) => parseLinks(text).map((l) => l.raw);

// ---- リンクの抽出 ----
eq("Wiki リンク", parseLinks("a [[B|別名]] [[C#見出し]] [[#^id]]").map((l) => [l.target, l.label]), [["B", "別名"], ["C#見出し", "C>見出し"], ["#^id", "^id"]]);
eq("表の中の別名", parseLinks("| [[B\\|別名]] |").map((l) => [l.target, l.label]), [["B", "別名"]]);
eq("Markdown リンク", parseLinks("[x](a%20b.md) [y](<a b.md>) [z](p_(1).pdf \"題\")").map((l) => l.target), ["a%20b.md", "a b.md", "p_(1).pdf"]);
eq("外部リンク", parseLinks("[x](https://e.com/a) <https://e.com/b> https://e.com/c。(https://e.com/d).").map((l) => [l.target, l.web]).slice(0, 2), [["https://e.com/a", true], ["https://e.com/b", true]]);
eq("URL の末尾の句読点と括弧", raws("(https://e.com/d). https://e.com/x_(y)"), ["https://e.com/d", "https://e.com/x_(y)"]);
eq("埋め込み・画像・ほかのスキームは対象外", raws("![[a.png]] ![x](https://e.com/a.png) [m](mailto:a@e.com) [o](obsidian://open)"), []);
eq("画像を使ったリンク", raws("[![alt](a.png)](https://e.com)"), ["[![alt](a.png)](https://e.com)"]);
eq("コード・コメント・プロパティは対象外", raws("---\nup: \"[[P]]\"\n---\n`[[A]]` %%[[B]]%% <!-- [[C]] -->\n```\n[[D]]\n```\n- ```js\n  [[E]]\n  ```\n\\[[F]]\n[[G]]"), ["[[G]]"]);
eq("コードブロック内の %% は、後の本文に影響しない", raws("```mermaid\n%% memo\n```\n[[A]] %%x%%"), ["[[A]]"]);
eq("行番号と位置（CRLF）", parseLinks("a\r\n\r\n[[B]]").map((l) => [l.line, l.from]), [[2, 3]]);
{
	const start = Date.now();
	parseLinks("[".repeat(3000) + "\n" + "`a ".repeat(3000) + "\n" + "[[N]] text [x](https://e.com/a) ".repeat(20000));
	eq("大きなノートでも短時間で解析する", Date.now() - start < 1500, true);
}

// ---- 記録と再特定 ----
const record = (text: string, n: number) => {
	const links = parseLinks(text);
	return createRecord(text, links, links[n], 1);
};
const find = (text: string, rec: ReturnType<typeof record>): number | null => {
	const links = parseLinks(text);
	const link = resolveRecord(text, links, rec);
	return link ? links.indexOf(link as NoteLink) : null;
};
const same = "- [[B]]\n- [[B]]\n- [[B]]\n- [[B]]\n- [[B]]\n- [[B]]\n- [[B]]\n- [[B]]\n- [[B]]\n- [[B]]\n- [[B]]\n";
eq("前後も同じリンクを出現順で区別", [0, 5, 10].map((n) => find(same, record(same, n))), [0, 5, 10]);
const base = "朝の予定は [[B]] を確認する\n\n昼の予定は [[B]] を確認する\n\n夜の予定は [[B]] を確認する\n";
eq("前に同じリンクが増えても追従", find("[[B]] 追加\n\n" + base, record(base, 1)), 2);
eq("段落の入れ替えに追従", find("夜の予定は [[B]] を確認する\n\n朝の予定は [[B]] を確認する\n\n昼の予定は [[B]] を確認する\n", record(base, 2)), 0);
eq("クリックしたリンクが削除されたら、別の箇所を選ばない", find("x [[B]] y\n\nz [[B]] w", record(base, 1)), null);
eq("リンク先の名称変更に追従", find(base.replace(/\[\[B\]\]/g, "[[新しい名前]]"), record(base, 1)), 1);
eq("別名の編集に追従", find(base.replace("昼の予定は [[B]]", "昼の予定は [[B|別名]]"), record(base, 1)), 1);
eq("似た文にある同じリンクだけが残った場合も、別の箇所を選ばない", find("朝の予定は [[B]] を確認する\n\n夜の予定は [[B]] を確認する\n", record("朝の予定は [[B]] を確認する\n\n以前から決まっている昼の大事な打ち合わせは [[B]] に書いた\n\n夜の予定は [[B]] を確認する\n", 1)), null);
eq("リンクがなくなった場合", find("本文だけ", record(base, 0)), null);

// ---- 描画されたリンクとの対応 ----
{
	const links = parseLinks("[[B]] [[B|別]] [x](https://e.com) [[a b]]");
	const r = (target: string, label: string, web = false) => ({ target, label, web });
	const at = (list: ReturnType<typeof r>[]) => pairRendered(list, links).map((l) => (l ? links.indexOf(l) : null));
	eq("出現順に対応", at([r("B", "B"), r("B", "別"), r("https://e.com/", "x", true), r("a%20b", "a b")]), [0, 1, 2, 3]);
	eq("数が合わない場合は表示文字列で対応", at([r("B", "ほかの追加分"), r("B", "B"), r("B", "別")]), [null, 0, 1]);
	eq("区別できない場合は対応なし", at([r("B", "B"), r("B", "B"), r("B", "別")]), [null, null, 1]);
}

// ---- 見た目 ----
eq("不正な色は初期値", [normalizeColor("red"), normalizeColor(undefined), normalizeColor("#ABCDEF")], [DEFAULT_LAST_LINK_COLOR, DEFAULT_LAST_LINK_COLOR, "#abcdef"]);
eq("不正な方式は初期値", [normalizeStyle("x"), normalizeStyle("outline")], ["background", "outline"]);
eq("淡い黄色は、明るいテーマではそのまま表示", highlightVars(DEFAULT_LAST_LINK_COLOR)["--clickedit-link-bg-light"], "rgba(255, 243, 163, 1.00)");
const alpha = (hex: string, key: string) => Number(/([\d.]+)\)$/.exec(highlightVars(hex)[key])![1]);
eq("暗いテーマでは明るい色を透過", alpha("#ffffff", "--clickedit-link-bg-dark") < 0.3, true);
eq("明るいテーマでは暗い色を透過", alpha("#000080", "--clickedit-link-bg-light") < 0.3, true);
eq("方式ごとのクラス", highlightClasses("background-underline"), ["clickedit-last-link", "clickedit-last-link-background", "clickedit-last-link-underline"]);
eq("背景色＋枠線のクラス", highlightClasses(normalizeStyle("background-outline")), ["clickedit-last-link", "clickedit-last-link-background", "clickedit-last-link-outline"]);

// ---- 編集中の範囲の追跡 ----
{
	const L = "[リンク](https://e.com)";
	/** text の [from, to) を insert に置き換えた直後に、強調表示する文字列 */
	const after = (text: string, from: number, to: number, insert: string) => {
		const startState = EditorState.create({ doc: text });
		const tr = startState.update({ changes: { from, to, insert } });
		const at = text.indexOf(L);
		const r = mapRange({ from: at, to: at + L.length }, { changes: tr.changes, startState, state: tr.state });
		return r && tr.state.sliceDoc(r.from, r.to);
	};
	const text = `- ${L}`;
	const end = text.length;
	eq("リストのリンクの後で Enter を押しても、次の行を強調表示しない", after(text, end - 1, end, ")\n- "), L);
	eq("行末の空白を除く Enter", after(`${text}  \nx`, end - 1, end + 2, ")\n- "), L);
	eq("通常の改行", after(text, end, end, "\n"), L);
	eq("リンクの前で Enter", after(text, 1, 2, " \n- "), L);
	eq("リンクの途中で Enter", after(text, 4, 5, "ン\n- "), "[リン");
	eq("前後への入力は含めず、表示名の編集には追従", [after(text, end, end, "あ"), after(text, 2, 2, "あ"), after(text, 4, 4, "あ")], [L, L, "[リあンク](https://e.com)"]);
	eq("リンクの削除", after(text, 2, end, ""), null);
}

// ---- 記録の管理（閲覧ビュー） ----
async function controller() {
	const dom = new JSDOM(`<body><div id="s1"></div><div id="s2"></div></body>`, { url: "http://localhost/" });
	const doc = dom.window.document;
	Object.assign(globalThis, { document: doc, window: dom.window });
	const handlers: Record<string, (...args: never[]) => void> = {};
	const on = (name: string, cb: (...args: never[]) => void) => ((handlers[name] = cb), {});
	const files = new Map(["A.md", "B.md", "f.pdf"].map((p) => [p, new TFile(p)]));
	const app = {
		vault: { on, getAbstractFileByPath: (p: string) => files.get(p) ?? null },
		workspace: { on, onLayoutReady: (cb: () => void) => cb() },
		metadataCache: { on, getFirstLinkpathDest: (p: string) => files.get(p) ?? files.get(`${p}.md`) ?? null },
	};
	const settings: LastLinkSettings = { ...DEFAULT_LAST_LINK_SETTINGS };
	let saves = 0;
	const make = () => new LastLinkHighlighter(app as never, () => settings, async () => void saves++);
	const last = make();
	const plugin = Object.assign(new Plugin(), { registerEditorExtension: () => undefined });
	last.attach(plugin as never);

	let text = "[[B]] と [[B]]\n\n[p](f.pdf) [w](https://e.com)";
	const html = [
		`<p><a class="internal-link" data-href="B">B</a> と <a class="internal-link" data-href="B">B</a></p>`,
		`<p><a class="internal-link" data-href="f.pdf">p</a> <a class="external-link" href="https://e.com">w</a></p>`,
	];
	const children: { onload(): void; onunload(): void }[] = [];
	html.forEach((h, i) => {
		const el = doc.getElementById(`s${i + 1}`)!;
		el.innerHTML = h;
		last.processSection(el, {
			sourcePath: "A.md",
			getSectionInfo: () => ({ text, lineStart: i * 2, lineEnd: i * 2 }),
			addChild: (c: never) => (children.push(c), (c as { onload(): void }).onload()),
		} as never);
	});
	const links = Array.from(doc.querySelectorAll("a"));
	const shown = () => links.map((a, i) => (a.classList.contains("clickedit-last-link") ? i : -1)).filter((i) => i >= 0);
	const click = (i: number, init: MouseEventInit = {}, type = "click") => {
		links[i].addEventListener(type, (e) => last.handleClick(e as MouseEvent), { once: true });
		links[i].dispatchEvent(new dom.window.MouseEvent(type, { bubbles: true, button: 0, ...init }));
		return shown();
	};
	eq("クリックした箇所だけを強調", [click(1), click(0), click(2), click(3)], [[1], [0], [2], [3]]);
	eq("中クリックも記録", click(0, { button: 1 }, "auxclick"), [0]);
	eq("右クリックは記録しない", click(1, { button: 2 }, "auxclick"), [0]);
	{
		// 編集直後で、まだ古いリンク（1 番目）を追っているエディタの代わり
		const parsed = last.parse("A.md", text);
		let tracking = true;
		const sync = () => tracking && last.follow("A.md", parsed.text, parsed.links, parsed.links[0]);
		const editor = { path: "A.md", sync, stopTracking: () => (sync(), (tracking = false)), requestRefresh: () => undefined };
		last.editors.set(doc.body, editor as never);
		click(1);
		sync();
		last.refresh();
		eq("編集直後に別のリンクをクリックしても、新しい記録を残す", shown(), [1]);
		last.editors.delete(doc.body);
		click(0);
	}
	settings.lastLinkAttachment = false;
	eq("対象外の種類は記録しない", click(2), [0]);
	settings.lastLinkInternal = false;
	last.refresh();
	eq("対象から外すと表示も解除", shown(), []);
	settings.lastLinkInternal = settings.lastLinkAttachment = true;
	settings.highlightLastLink = false;
	last.refresh();
	eq("機能をオフにすると解除", shown(), []);
	eq("オフの間は記録しない", click(1), []);
	settings.highlightLastLink = true;
	last.refresh();
	eq("オンに戻すと復元", shown(), [0]);
	settings.lastLinkStyle = "outline";
	last.refresh();
	eq("方式の変更をすぐに反映", links[0].className, "internal-link clickedit-last-link clickedit-last-link-outline");

	await last.flush();
	eq("連続したクリックはまとめて保存", saves, 1);
	const saved = JSON.parse(JSON.stringify(last.serialize()));
	const restored = make();
	restored.load(saved);
	eq("保存データから復元", restored.serialize(), saved);
	restored.load({ "A.md": { raw: 1 }, "B.md": null, x: "y" });
	eq("壊れた記録は無視", restored.recordCount, 0);
	restored.load(undefined);
	eq("以前の版のデータ（記録なし）", restored.serialize(), {});
	restored.load({ "A.md": { ...saved["A.md"], time: 5, raw: "new" } });
	restored.load({ "A.md": { ...saved["A.md"], time: 3, raw: "old" } }, true);
	eq("統合では新しい記録を残す", restored.serialize()!["A.md"].raw, "new");
	restored.load(Object.fromEntries(Array.from({ length: MAX_RECORDS + 5 }, (_, i) => [`${i}.md`, { ...saved["A.md"], time: i }])));
	eq("上限を超えた古い記録を整理", [Object.keys(restored.serialize()!).length, restored.hasRecord("4.md"), restored.hasRecord("5.md")], [MAX_RECORDS, false, true]);
	settings.lastLinkPersist = false;
	eq("保持しない設定では保存データに含めない", last.serialize(), undefined);
	settings.lastLinkPersist = true;

	text = "[[B]] と [[B]]\n\n[p](f.pdf) [w](https://e.com)";
	handlers.rename(new TFile("dir/A.md") as never, "A.md" as never);
	eq("名称変更で記録と表示を引き継ぐ", [last.hasRecord("A.md"), last.hasRecord("dir/A.md"), shown()], [false, true, [0]]);
	handlers.rename({ path: "dir2" } as never, "dir" as never);
	eq("フォルダの名称変更", last.hasRecord("dir2/A.md"), true);
	children[0].onunload();
	eq("セクションの破棄で解除", shown(), []);
	children[0].onload();
	eq("再表示で復元", shown(), [0]);
	plugin.unload();
	eq("無効化で解除", [shown(), links[0].getAttribute("style")], [[], null]);

	last.attach(plugin as never);
	handlers.delete({ path: "dir2" } as never);
	eq("フォルダの削除で記録を整理", last.recordCount, 0);
	const now = Date.now();
	last.load({ "gone.md": { ...saved["A.md"], time: 0 }, "recent.md": { ...saved["A.md"], time: now }, "A.md": { ...saved["A.md"], time: 0 } });
	last.attach(plugin as never);
	eq("見つからない古い記録だけを起動時に整理", Object.keys(last.serialize()!).sort(), ["A.md", "recent.md"]);
	await last.clear("A.md");
	eq("ノート単位のクリア", Object.keys(last.serialize()!), ["recent.md"]);
	await last.clear();
	eq("すべてクリア", last.recordCount, 0);
	plugin.unload();
}

controller().then(() => {
	console.log(failed ? `\n${failed} failed` : "\nall passed");
	process.exit(failed ? 1 : 0);
});
