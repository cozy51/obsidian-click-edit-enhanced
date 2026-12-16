import { JSDOM } from "jsdom";
import { itemRange, renderedText } from "../src/dom";
import { locateNear } from "../src/locate";

let failed = 0;
function eq(name: string, actual: unknown, expected: unknown) {
	const ok = JSON.stringify(actual) === JSON.stringify(expected);
	if (!ok) failed++;
	console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : ` -> got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`}`);
}

// スクリーンショットのノートを模した Markdown
const md = [
	"### 🔷 ブッシュ変更範囲", // 0
	"", // 1
	"- [[📩_岩井 俊憲_2024-02-06_1500]]", // 2
	"", // 3
	"### 🔷 Gシリーズと比較 > ハンドチャック速度", // 4
	"", // 5
	"- [[📩_岩井 俊憲_2024-02-06_1500]]", // 6
	"", // 7
	"### 🔷 イグスブッシュ変更経緯", // 8
	"", // 9
	"- [和田（栄）@CFA第1技術部1課](https://example.com/a)", // 10
	"\t- [樹脂ブッシュ　オイレス→IGUS.xlsx](https://example.com/b)", // 11
	"\t\t- ガタ測定", // 12
	"", // 13
	"### 🔷 ブッシュ抜け荷重 測定結果", // 14
	"", // 15
	"- [岩井さん](https://example.com/c)", // 16
];

const dom = new JSDOM(`<div id="sec">
<ul>
  <li data-line="0"><a>和田（栄）@CFA第1技術部1課</a>
    <ul>
      <li data-line="1"><a>樹脂ブッシュ　オイレス→IGUS.xlsx</a>
        <ul><li data-line="2" id="gata">ガタ測定</li></ul>
      </li>
    </ul>
  </li>
</ul>
</div>`);
const doc = dom.window.document;
const sec = doc.getElementById("sec") as unknown as HTMLElement;
const lis = Array.from(doc.querySelectorAll("li")) as unknown as HTMLElement[];

// セクションは 10〜12 行目
eq("1つ目の項目", pick(itemRange(sec, lis[0], 10, 12)), { rangeStart: 10, rangeEnd: 10 });
eq("2つ目の項目（ネスト）", pick(itemRange(sec, lis[1], 10, 12)), { rangeStart: 11, rangeEnd: 11 });
eq("3つ目の項目（ネスト2段）", pick(itemRange(sec, lis[2], 10, 12)), { rangeStart: 12, rangeEnd: 12 });
// セクションの行範囲に後続の空行が含まれていても項目の行は変わらない
eq("後続の空行を含むセクション", pick(itemRange(sec, lis[2], 10, 13)), { rangeStart: 12, rangeEnd: 13 });

// 親項目の描画テキストには子項目を含めない
const r0 = itemRange(sec, lis[0], 10, 12);
eq("親項目のテキスト", renderedText(r0.textRoot, doc.body, 0).all.trim(), "和田（栄）@CFA第1技術部1課");

// クリックした文字（「技」）から位置を求める
const link0 = lis[0].querySelector("a")!.firstChild!;
const ofs = link0.nodeValue!.indexOf("技");
const t0 = renderedText(r0.textRoot, link0, ofs);
eq(
	"親項目の「技」",
	locateNear(md, r0.rangeStart, r0.rangeEnd, t0.before, t0.all, false, 0),
	{ line: 10, ch: md[10].indexOf("技") }
);

// 段落・見出し（data-line なし）はセクション全体
const dom2 = new JSDOM(`<div id="h"><h3 data-heading="x">🔷 イグスブッシュ変更経緯</h3></div>`);
const h = dom2.window.document.getElementById("h") as unknown as HTMLElement;
const h3 = h.querySelector("h3") as unknown as HTMLElement;
eq("見出し", pick(itemRange(h, h3, 8, 8)), { rangeStart: 8, rangeEnd: 8 });

// コールアウト内のリストはセクション全体を使う
const dom3 = new JSDOM(`<div id="c"><div class="callout"><ul><li data-line="0">a</li></ul></div></div>`);
const c = dom3.window.document.getElementById("c") as unknown as HTMLElement;
eq("コールアウト内", pick(itemRange(c, c.querySelector("li") as unknown as HTMLElement, 20, 23)), { rangeStart: 20, rangeEnd: 23 });

function pick(r: { rangeStart: number; rangeEnd: number }) {
	return { rangeStart: r.rangeStart, rangeEnd: r.rangeEnd };
}

if (failed) {
	console.error(`${failed} test(s) failed`);
	process.exit(1);
}
console.log("all passed");
