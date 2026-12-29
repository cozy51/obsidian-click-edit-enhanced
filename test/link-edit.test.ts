import { JSDOM } from "jsdom";
import { EditorSelection, EditorState } from "@codemirror/state";
import { StreamLanguage, StringStream } from "@codemirror/language";
import { clipboardText, concealedLinks, concealExtension, linkAt, setPressedTail } from "../src/link-edit-state";
import { formatDestination, isValidReplacement, LinkEditor, normalizeHoverDelay, DEFAULT_LINK_EDIT_SETTINGS } from "../src/link-edit";
import { parseLinks } from "../src/last-link-parse";
import { editorLivePreviewField } from "./obsidian-stub";

let failed = 0;
function eq(name: string, actual: unknown, expected: unknown) {
	const ok = JSON.stringify(actual) === JSON.stringify(expected);
	if (!ok) failed++;
	console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : ` -> got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`}`);
}

// Obsidian の構文木（ノード名が "link" や "math" を含む）を模した、最小限の言語
const lang = StreamLanguage.define<{ fence: boolean; math: boolean }>({
	startState: () => ({ fence: false, math: false }),
	token(s: StringStream, st) {
		if (s.sol() && s.match("```")) return (st.fence = !st.fence), "code";
		if (st.fence) return s.skipToEnd(), "code";
		if (s.eat("$")) return (st.math = !st.math), "math";
		s.next();
		return st.math ? "math" : "link";
	},
});
// テスト用の種類名のため、CodeMirror が出す「未知のタグ」の警告は抑える
console.warn = () => undefined;

const URL1 = "](https://e.com/a)";
/** 本文の ‸ をカーソル、« » を選択範囲として状態を作る */
function make(text: string, wiki = false, live = true): EditorState {
	const a = text.search(/[‸«]/);
	const doc = text.replace(/[‸«]/, "");
	const b = doc.indexOf("»");
	return EditorState.create({
		doc: doc.replace("»", ""),
		selection: EditorSelection.single(Math.max(0, a), b < 0 ? Math.max(0, a) : b),
		extensions: [lang, editorLivePreviewField.init(() => live), concealExtension(wiki)],
	});
}
function show(s: EditorState): string {
	const { from, to } = s.selection.main;
	const d = s.doc.toString();
	return from === to ? d.slice(0, from) + "‸" + d.slice(from) : d.slice(0, from) + "«" + d.slice(from, to) + "»" + d.slice(to);
}
const type = (s: EditorState, t: string, ev = "input.type") => s.update({ ...s.replaceSelection(t), userEvent: ev }).state;
/** CodeMirror 標準の Backspace / Delete と同じ、1 文字（または選択範囲）の削除 */
function del(s: EditorState, forward: boolean): EditorState {
	const { from, to, empty } = s.selection.main;
	const changes = !empty ? { from, to } : forward ? { from, to: Math.min(s.doc.length, from + 1) } : { from: Math.max(0, from - 1), to: from };
	return s.update({ changes, userEvent: forward ? "delete.forward" : "delete.backward" }).state;
}
const typed = (text: string, t: string, wiki = false) => show(type(make(text, wiki), t));
const back = (text: string, wiki = false) => show(del(make(text, wiki), false));
const fwd = (text: string, wiki = false) => show(del(make(text, wiki), true));

// ---- 対象の判定 ----
const names = (text: string, wiki = false, live = true) => {
	const s = make(text, wiki, live);
	return concealedLinks(s, s.doc.line(1)).map((l) => s.sliceDoc(l.text.from, l.text.to));
};
eq("Markdown リンクの記号を隠す", names("[a](https://e.com) [b](B.md) [c](mailto:a@e.com) [d](<a b.md>)"), ["a", "b", "c", "d"]);
eq("ソースモードでは隠さない", names("[a](https://e.com)", false, false), []);
eq("画像・埋め込み・表示名のないリンクは対象外", names("![a](https://e.com/a.png) ![[N]] [](https://e.com) [ ](https://e.com) [![i](a.png)](https://e.com)", true), []);
eq("数式の中は対象外", names("$[a](b)$ [c](d)"), ["c"]);
eq("Wiki リンクは設定がオンのときだけ、表示名付きのものを隠す", [names("[[B|別名]] [[B]]"), names("[[B|別名]] [[B#見出し|見]] [[B]]", true)], [[], ["別名", "見"]]);
{
	const s = make("```\n[a](https://e.com)\n```\n");
	eq("コードブロックの中は対象外", concealedLinks(s, s.doc.line(2)).length, 0);
}
{
	const s = make('x [a](https://e.com/\\(1\\) "題") y [[B]]');
	eq("カーソル位置のリンク", [linkAt(s, 2, false)?.target, linkAt(s, 0, false), linkAt(s, s.doc.length, false), linkAt(s, s.doc.length, true)?.target], ["https://e.com/(1)", null, null, "B"]);
}

// ---- 表示名の編集 ----
eq("表示名の途中に入力", typed(`[リ‸ク${URL1}`, "ン"), `[リン‸ク${URL1}`);
eq("表示名の末尾に入力すると表示名になる", typed(`[リン‸${URL1}`, "ク"), `[リンク‸${URL1}`);
eq("リンクの直後に入力するとリンクの外になる", typed(`[リンク${URL1}‸`, "を"), `[リンク${URL1}を‸`);
eq("表示名をすべて選択して入力すると、URL を保って置き換わる", typed(`x [«リンク»${URL1} y`, "新"), `x [新‸${URL1} y`);
eq("表示名と記号の一部を選択して入力しても、URL は残る", typed(`x [«リンク](https:»//e.com/a) y`, "新"), `x [新‸${URL1} y`);
eq("リンクだけを選択して入力すると、URL を保って置き換わる", typed(`x «[リンク${URL1}» y`, "新"), `x [新‸${URL1} y`);
eq("リンクより広い選択に入力すると、リンクごと置き換わる", typed(`x« [リンク${URL1}» y`, "新"), "x新‸ y");
eq("リンクだけを選択して、改行・空白・別のリンクを入力すると、リンクごと置き換わる", ["\n", " ", "[a](b)"].map((t) => typed(`x«[リンク${URL1}»y`, t)), ["x\n‸y", "x ‸y", "x[a](b)‸y"]);
eq("表示名をすべて選択して改行すると、リンクごと置き換わる", typed(`x[«リンク»${URL1}y`, "\n"), "x\n‸y");
eq("リンクの前から表示名の途中まで選択して入力", typed(`x« [リン»ク${URL1}`, "新"), `x新‸[ク${URL1}`);
eq("表示名の途中からリンクの後まで選択して入力", typed(`[リ«ンク${URL1} y»z`, "新"), `[リ新‸${URL1}z`);
eq("閉じていない括弧はエスケープ", typed(`[リ‸ク${URL1}`, "]"), `[リ\\]‸ク${URL1}`);
eq("対になった括弧はそのまま", typed(`[リ‸ク${URL1}`, "[1]", ), `[リ[1]‸ク${URL1}`);
eq("表示名の途中で改行すると、リンクが 2 つに分かれる", typed(`[リン‸ク${URL1}`, "\n"), `[リン${URL1}\n[‸ク${URL1}`);
eq("表示名の末尾で改行すると、リンクの後で改行する", typed(`[リンク‸${URL1}`, "\n"), `[リンク${URL1}\n‸`);
{
	// Obsidian のリスト・引用での Enter は、カーソルの直前の 1 文字を置き換える編集になる
	const enter = (text: string, marker: string, wiki = false) => {
		const s = make(text, wiki);
		const { head } = s.selection.main;
		const insert = s.sliceDoc(head - 1, head) + "\n" + marker;
		return show(s.update({ changes: { from: head - 1, to: head, insert }, selection: { anchor: head - 1 + insert.length }, userEvent: "input.type" }).state);
	};
	for (const m of ["- ", "1. ", "- [ ] ", "> "]) {
		eq(`「${m}」の行で Enter（リンクの後・表示名の末尾・途中・先頭・リンクの前）`,
			[`[リンク${URL1}‸`, `[リンク‸${URL1}`, `[リ‸ンク${URL1}`, `[‸リンク${URL1}`, `‸[リンク${URL1}`].map((t) => enter(m + t, m)),
			[`[リンク${URL1}\n${m}‸`, `[リンク${URL1}\n${m}‸`, `[リ${URL1}\n${m}[‸ンク${URL1}`, `\n${m}‸[リンク${URL1}`, `\n${m}‸[リンク${URL1}`].map((t) => m + t)
		);
	}
	eq("リストの Wiki リンクの後で Enter", enter("- [[B|別名]]‸", "- ", true), "- [[B|別名]]\n- ‸");
}
eq("Wiki リンクの表示名の編集", typed("[[B|別‸]]", "名", true), "[[B|別名‸]]");

// ---- 削除 ----
eq("リンクの直後の Backspace は、表示名の最後の文字を消す", back(`x [リンク${URL1}‸ y`), `x [リン‸${URL1} y`);
eq("リンクの直前の Delete は、表示名の最初の文字を消す", fwd(`x ‸[リンク${URL1} y`), `x [‸ンク${URL1} y`);
eq("表示名の先頭の Backspace は、リンクの前の文字を消す", back(`x [‸リンク${URL1}`), `x‸[リンク${URL1}`);
eq("表示名の末尾の Delete は、リンクの後の文字を消す", fwd(`[リンク‸${URL1} y`), `[リンク${URL1}‸y`);
eq("最後の 1 文字を消すと、リンクごと消える", [back(`x [リ${URL1}‸ y`), fwd(`x ‸[リ${URL1} y`), back(`x [リ‸${URL1} y`)], ["x ‸ y", "x ‸ y", "x ‸ y"]);
eq("絵文字は 1 文字として消す", back(`[a😀${URL1}‸`), `[a‸${URL1}`);
eq("隣り合うリンク", back(`[a${URL1}[‸bc${URL1}`), `‸[bc${URL1}`);
eq("ノートの先頭にあるリンクの前では、何も消さない", back(`[‸リンク${URL1}`).replace("‸", ""), `[リンク${URL1}`);
eq("表示名の一部の選択を削除", back(`[リ«ン»ク${URL1}`), `[リ‸ク${URL1}`);
eq("表示名のすべてを選択して削除", back(`x [«リンク»${URL1} y`), "x ‸ y");
eq("複数行にまたがる選択の削除で、両端のリンクが残る", back(`[ab«c${URL1} x\ny [d»ef${URL1}`), `[ab‸${URL1}[ef${URL1}`);
eq("Wiki リンクの直後の Backspace", back("[[B|別名]]‸", true), "[[B|別‸]]");
eq("Wiki リンクが対象外なら標準の動作", back("[[B|別名]]‸"), "[[B|別名]‸");
eq("ソースモードでは標準の動作", show(del(make(`[リンク${URL1}‸`, false, false), false)), "[リンク](https://e.com/a‸");
{
	// どこで何を消しても、リンクの記法が壊れて記号が現れることはない
	const doc = `あ [bc${URL1}[d](<x y.md>) え\n[[N|名]] お [fg](h_(1).md "t")`;
	let broken = 0;
	for (let a = 0; a <= doc.length; a++)
		for (let b = a; b <= doc.length; b++)
			for (const op of ["back", "fwd", "Z", "\n", " "]) {
				const s0 = make(doc, true).update({ selection: { anchor: a, head: b } }).state;
				const s = op === "back" || op === "fwd" ? del(s0, op === "fwd") : type(s0, op);
				let rest = s.doc.toString();
				for (const l of parseLinks(rest, true).reverse()) rest = rest.slice(0, l.from) + rest.slice(l.to);
				if (/[[\]()|<>]|https|\.md/.test(rest)) {
					// 記号の途中から始まる選択は、マウスやキーでは作れない
					if (!broken) console.log("  例:", op, show(s0), "->", show(s));
					broken++;
				}
			}
	eq("すべての位置・範囲での編集で、記法が壊れない", broken, 0);
}

// ---- カーソル ----
{
	const at = (text: string, pos: number) => make(text).update({ selection: { anchor: pos } }).state.selection.main.head;
	const text = `a [bc${URL1} d`;
	eq("隠れた記号の途中にはカーソルを置かない", [2, 3, 5, 6, 10, 22, 23].map((p) => at(text, p)), [2, 3, 5, 23, 23, 23, 23]);
	eq("選択範囲の端は動かさない", make(text).update({ selection: { anchor: 0, head: 10 } }).state.selection.main.head, 10);
}

{
	const s = make(`- [リンク${URL1}`);
	const [end, after] = [s.doc.toString().indexOf("]"), s.doc.length];
	const select = (anchor: number, head = anchor, userEvent = "select.pointer") => {
		const { main } = s.update({ selection: { anchor, head }, userEvent }).state.selection;
		return [main.anchor, main.head];
	};
	eq("表示名の末尾のクリックは、表示名の中のまま", select(end), [end, end]);
	setPressedTail({ from: end, to: after });
	eq("リンクの右の空白のクリックは、リンクの後に置く", select(end), [after, after]);
	eq("リンクの右から左へのドラッグは、リンクの後から選択する", select(end, 0), [after, 0]);
	eq("ほかの位置とキー操作には影響しない", [select(4), select(end, end, "select")], [[4, 4], [end, end]]);
	setPressedTail(null);
}

// ---- リンクの新規入力 ----
{
	let s = make("‸");
	for (const c of "[リンク](https://e.com/a)") s = type(s, c);
	eq("入力したとおりのリンクになる", show(s), `[リンク${URL1}‸`);
	eq("書き終えると記号を隠す", concealedLinks(s, s.doc.line(1)).length, 1);
	let auto = make("‸");
	// 閉じ括弧の自動補完
	auto = auto.update({ changes: { from: 0, insert: "[x](h)" }, selection: { anchor: 5 }, userEvent: "input.type" }).state;
	eq("URL の入力中は記号を隠さない", concealedLinks(auto, auto.doc.line(1)).length, 0);
	auto = type(auto, "ttps");
	eq("URL の入力を続けられる", show(auto), "[x](https‸)");
	auto = auto.update({ selection: { anchor: auto.doc.length } }).state;
	eq("カーソルが離れると隠す", concealedLinks(auto, auto.doc.line(1)).length, 1);
}

{
	// ノートを開いたとき（空の状態から本文が読み込まれたとき）
	const text = `x [リンク${URL1}`;
	const s = make("").update({ changes: { from: 0, insert: text }, selection: { anchor: 5 } }).state;
	eq("読み込んだ時点でカーソルがリンク内にあっても、記号を隠す", concealedLinks(s, s.doc.line(1)).length, 1);
}

// ---- コピー ----
const copy = (text: string, wiki = false) => {
	const s = make(text, wiki);
	return clipboardText(s.sliceDoc(s.selection.main.from, s.selection.main.to), s);
};
eq("表示名だけの選択は文字としてコピー", copy(`[«リンク»${URL1}`), "リンク");
eq("リンクを含む文章は Markdown のままコピー", copy(`«a [リンク${URL1} b»`), `a [リンク${URL1} b`);
eq("表示名の末尾までの選択でも、リンク全体をコピー", copy(`«a [リンク»${URL1} b`), `a [リンク${URL1}`);
eq("途中までの選択では、記号の切れ端をコピーしない", [copy(`«a [リン»ク${URL1}`), copy(`[リ«ンク${URL1} b»`)], ["a リン", "ンク b"]);

// ---- クリック ----
{
	// Obsidian 1.12.7 のライブプレビューの DOM
	const { document } = new JSDOM(
		`<span class="cm-link"><span class="cm-underline" draggable="true"><span class="clickedit-link-text">リンク</span></span></span><span class="cm-formatting cm-string cm-url external-link"></span>`
	).window;
	const state = make(`[リンク${URL1}`);
	const settings = { ...DEFAULT_LINK_EDIT_SETTINGS, linkEditEnabled: true };
	const editor = new LinkEditor({} as never, () => settings, () => undefined);
	Object.assign(editor, { linkFrom: (el: HTMLElement) => ({ view: { state }, link: linkAt(state, 0, false), el }) });
	const caret = (selector: string) => {
		const evt = { target: document.querySelector(selector), button: 0 } as unknown as MouseEvent;
		editor.handleMouseDown(evt);
		return editor.isCaretClick(evt);
	};
	eq("文字のクリックは編集、アイコンのクリックはリンクを開く操作", [caret(".clickedit-link-text"), caret(".external-link")], [true, false]);
}

// ---- リンク先の編集 ----
const md = { wiki: false };
eq("URL の空白は符号化", formatDestination(" https://e.com/a b ", md), "https://e.com/a%20b");
eq("対になった括弧は保持し、対でない括弧は符号化", [formatDestination("https://e.com/x_(y)", md), formatDestination("https://e.com/x)", md)], ["https://e.com/x_(y)", "https://e.com/x%29"]);
eq("空白を含むファイル名は <> で囲む", [formatDestination("a b.md", md), formatDestination("a.md", md), formatDestination("a b", { wiki: true })], ["<a b.md>", "a.md", "a b"]);
const valid = (line: string, value: string) => {
	const l = parseLinks(line, true)[0];
	return isValidReplacement(line, { from: l.from, dest: l.dest! }, value);
};
eq("リンクとして成り立つ値だけを保存できる", [valid("a [x](B.md)", "C.md"), valid("a [x](B.md)", "C D"), valid("[[B|x]]", "C#見出し"), valid("[[B|x]]", "C]]"), valid("[[B|x]]", "C|y")], [true, false, true, false, false]);

eq("既定値", DEFAULT_LINK_EDIT_SETTINGS, { linkEditEnabled: false, linkEditConceal: true, linkEditHover: true, linkEditWiki: false, linkEditHoverDelay: 300 });
eq("待ち時間の正規化", [normalizeHoverDelay("x"), normalizeHoverDelay(-5), normalizeHoverDelay(1e9), normalizeHoverDelay(450)], [300, 0, 2000, 450]);

console.log(failed ? `${failed} test(s) failed` : "all passed");
process.exit(failed ? 1 : 0);
