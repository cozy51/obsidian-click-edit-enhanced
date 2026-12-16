import { locateInSection, locateNear, nearestContentLine, stripMarkdownLine } from "../src/locate";

let failed = 0;
function eq(name: string, actual: unknown, expected: unknown) {
	const ok = JSON.stringify(actual) === JSON.stringify(expected);
	if (!ok) failed++;
	console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : ` -> got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`}`);
}

/** rendered 内の marker の位置を「クリックした文字」として locate する */
function click(lines: string[], first: number, rendered: string, marker: string, after = false) {
	const i = rendered.indexOf(marker);
	return locateInSection(lines, first, rendered.slice(0, i), rendered, after);
}

// 段落（ソフト改行で複数行）
{
	const src = ["これは **太字** の行です。", "二行目には [[リンク|別名]] があります。", "三行目 `code` 終わり"];
	const rendered = "これは 太字 の行です。\n二行目には 別名 があります。\n三行目 code 終わり";
	eq("1行目の太字", click(src, 10, rendered, "字"), { line: 10, ch: 7 });
	eq("2行目のエイリアス", click(src, 10, rendered, "名"), { line: 11, ch: 13 });
	eq("2行目の末尾付近", click(src, 10, rendered, "す。\n三"), { line: 11, ch: 21 });
	eq("3行目", click(src, 10, rendered, "終"), { line: 12, ch: 11 });
	eq("右半分クリック", click(src, 10, rendered, "終", true), { line: 12, ch: 12 });
}

// 見出し
{
	const src = ["## Gシリーズと比較 > ハンドチャック速度"];
	const rendered = "Gシリーズと比較 > ハンドチャック速度";
	eq("見出し", click(src, 3, rendered, "速"), { line: 3, ch: 21 });
}

// リスト
{
	const src = ["- item one", "- item **two**", "    - nested [x](http://a.b)", "1. num"];
	const rendered = "item one\nitem two\nnested x\nnum";
	eq("リスト2", click(src, 0, rendered, "two"), { line: 1, ch: 9 });
	eq("ネスト", click(src, 0, rendered, "nested"), { line: 2, ch: 6 });
	eq("番号付き", click(src, 0, rendered, "num"), { line: 3, ch: 3 });
}

// 表
{
	const src = ["| a | b |", "|---|---|", "| foo | bar |"];
	const rendered = "ab\nfoobar";
	eq("表", click(src, 0, rendered, "bar"), { line: 2, ch: 8 });
}

// 繰り返しテキスト
{
	const src = ["abc", "abc", "abc"];
	const rendered = "abc\nabc\nabc";
	eq("同一行の繰り返し(2行目)", click(src, 0, rendered.slice(0), "c\nabc\nabc".slice(0)), { line: 0, ch: 2 });
	const i = 5; // 2行目の "b"
	eq("同一行の繰り返し(位置)", locateInSection(src, 0, rendered.slice(0, i), rendered), { line: 1, ch: 1 });
}

// コールアウト
{
	const src = ["> [!note] タイトル", "> 本文です"];
	const rendered = "タイトル\n本文です";
	eq("コールアウト本文", click(src, 0, rendered, "文"), { line: 1, ch: 3 });
}

// 描画と大きく異なる場合（数式など）でも近傍で一致
{
	const src = ["式 $x^2$ の後ろの文字列"];
	const rendered = "式 x2 の後ろの文字列";
	eq("数式の後ろ", click(src, 0, rendered, "列"), { line: 0, ch: 14 });
}

// セクションの行範囲がずれている場合（スクリーンショットの構成）
{
	const doc = [
		"### 🔷 大分への確認",
		"",
		"- [岩井@CFA第1技術部1課](https://example.com)",
		"",
		"### 🔷 MMC大分依頼 ==済==",
		"",
		"- [額田@MMC大分品質](https://example.com)",
		"\t- [[HH1-50230-61_レバー_ブッシュ圧入口写真_20221103]]",
	];
	const rendered = "🔷 MMC大分依頼 済";
	const before = (m: string) => rendered.slice(0, rendered.indexOf(m));
	eq("見出し: 正しい範囲", locateNear(doc, 4, 4, before("依"), rendered), { line: 4, ch: 12 });
	eq("見出し: 前の空行を含む範囲", locateNear(doc, 3, 4, before("依"), rendered), { line: 4, ch: 12 });
	eq("見出し: 1行前にずれた範囲", locateNear(doc, 3, 3, before("依"), rendered), { line: 4, ch: 12 });
	eq("見出し: 1行後ろにずれた範囲", locateNear(doc, 5, 5, before("依"), rendered), { line: 4, ch: 12 });
	eq("見出し: 行末の右側をクリック", locateNear(doc, 3, 4, rendered, rendered), { line: 4, ch: 18 });

	const list = "額田@MMC大分品質\nHH1-50230-61_レバー_ブッシュ圧入口写真_20221103";
	const lb = (m: string) => list.slice(0, list.indexOf(m));
	eq("リスト1行目", locateNear(doc, 5, 7, lb("品質"), list), { line: 6, ch: 11 });
	eq("リスト2行目", locateNear(doc, 5, 7, lb("写真"), list), { line: 7, ch: 29 });

	eq("推定: 空行を避ける", nearestContentLine(doc, 3, 4, 3), 4);
	eq("推定: 内容行はそのまま", nearestContentLine(doc, 2, 4, 2), 2);
}

eq("strip heading", stripMarkdownLine("# Title", false).text, "Title");
eq("strip task", stripMarkdownLine("- [ ] task", false).text, "task");
eq("strip snake_case", stripMarkdownLine("snake_case_word", false).text, "snake_case_word");

if (failed) {
	console.error(`${failed} test(s) failed`);
	process.exit(1);
}
console.log("all passed");
