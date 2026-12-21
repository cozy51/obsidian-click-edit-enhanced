import { JSDOM } from "jsdom";
import {
	decideDirection,
	findListContainer,
	isNearPosition,
	isAdaptiveMenuTarget,
	isRightClickPress,
	menuItemElements,
	OWN_ITEM_CLASS,
	parsePinnedTitles,
	pinItemsNearCursor,
	placeOwnItems,
	reverseMenuDom,
	sortItemsByDom,
} from "../src/menu-order";
import { AdaptiveMenuOrder, REVERSED_CLASS, syncItemsToDom } from "../src/adaptive-menu";
// esbuild の alias により src 側の "obsidian" も同じ代替モジュールを指す
import { layout, Menu, Platform, Plugin } from "./obsidian-stub";

let failed = 0;
function eq(name: string, actual: unknown, expected: unknown) {
	const ok = JSON.stringify(actual) === JSON.stringify(expected);
	if (!ok) failed++;
	console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : ` -> got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`}`);
}

const dom = new JSDOM(
	`<body>
	<div class="workspace-split mod-root">
		<div class="workspace-tab-header-container"><div id="tab">tab</div></div>
		<div class="workspace-leaf-content" data-type="markdown">
			<div class="view-header"><div id="header">title</div></div>
			<div class="view-content">
				<div class="markdown-source-view"><div class="cm-line" id="note">text</div></div>
				<div class="markdown-reading-view"><p id="reading">text</p></div>
			</div>
		</div>
	</div>
	<div class="workspace-split mod-sidedock mod-left-split">
		<div class="workspace-tab-header-container"><div id="ltab">tab</div></div>
		<div class="workspace-leaf-content" data-type="file-explorer">
			<div class="nav-header"><div id="lnav">nav</div></div>
			<div class="view-content"><div class="nav-files-container"><div id="files">file</div></div></div>
		</div>
		<div class="workspace-leaf-content" data-type="markdown">
			<div class="view-header"><div id="lheader">title</div></div>
			<div class="view-content"><div class="markdown-reading-view"><p id="lnote">text</p></div></div>
		</div>
	</div>
	<div class="workspace-split mod-sidedock mod-right-split">
		<div class="workspace-leaf-content" data-type="outline"><div class="view-content"><div id="outline">h1</div></div></div>
		<div class="workspace-leaf-content" data-type="markdown"><div class="markdown-reading-view"><p id="rnote">text</p></div></div>
	</div>
	<div class="modal-container"><div class="markdown-preview-view"><p id="modal">readme</p></div></div>
	</body>`,
	{ pretendToBeVisual: true }
);
const win = dom.window as unknown as Window & typeof globalThis;
const doc = win.document;
const g = globalThis as unknown as Record<string, unknown>;
g.window = win;
g.document = doc;
Menu.doc = doc;
const $ = (id: string) => doc.getElementById(id)!;

// ------------------------------------------------------------------
// 判定・並べ替えの単体テスト
// ------------------------------------------------------------------

const rect = (top: number, height: number) => ({ top, bottom: top + height, height });
eq("下方向に展開", decideDirection(300, rect(300, 200)), "down");
eq("上方向に展開", decideDirection(300, rect(100, 200)), "up");
eq("丸め誤差（上方向で 1px はみ出し）", decideDirection(300, rect(101, 200)), "up");
eq("丸め誤差（下方向で 1px 上）", decideDirection(300, rect(299.5, 200)), "down");
eq("カーソルをまたぐ（画面に収まらず補正）", decideDirection(300, rect(0, 800)), "unknown");
eq("大きさのないメニュー", decideDirection(300, rect(300, 0)), "unknown");
eq("座標が不明", decideDirection(NaN, rect(100, 200)), "unknown");
eq("近い位置", isNearPosition({ x: 10, y: 10 }, { x: 20, y: 30 }), true);
eq("離れた位置", isNearPosition({ x: 10, y: 10 }, { x: 10, y: 100 }), false);

eq("右ボタン", isRightClickPress({ button: 2, ctrlKey: false }, false), true);
eq("左ボタン", isRightClickPress({ button: 0, ctrlKey: false }, false), false);
eq("macOS の Ctrl+クリック", isRightClickPress({ button: 0, ctrlKey: true }, true), true);
eq("Windows の Ctrl+クリックは対象外", isRightClickPress({ button: 0, ctrlKey: true }, false), false);
eq("タッチの長押しは対象外", isRightClickPress({ button: 2, ctrlKey: false, pointerType: "touch" }, false), false);

eq("ソースモード・ライブプレビュー", isAdaptiveMenuTarget($("note")), true);
eq("閲覧モード", isAdaptiveMenuTarget($("reading")), true);
eq("左サイドバーのファイルエクスプローラー", isAdaptiveMenuTarget($("files")), true);
eq("左サイドバーのナビゲーションボタン", isAdaptiveMenuTarget($("lnav")), true);
eq("左サイドバーで開いたノート", isAdaptiveMenuTarget($("lnote")), true);
eq("左サイドバーのタブ見出しは対象外", isAdaptiveMenuTarget($("ltab")), false);
eq("左サイドバーのビューのヘッダーは対象外", isAdaptiveMenuTarget($("lheader")), false);
eq("右サイドバーは対象外", isAdaptiveMenuTarget($("outline")), false);
eq("右サイドバーで開いたノートは対象外", isAdaptiveMenuTarget($("rnote")), false);
eq("タブ見出しは対象外", isAdaptiveMenuTarget($("tab")), false);
eq("ビューのヘッダーは対象外", isAdaptiveMenuTarget($("header")), false);
eq("設定画面などのモーダルは対象外", isAdaptiveMenuTarget($("modal")), false);
eq("要素なし", isAdaptiveMenuTarget(null), false);

function build(html: string): HTMLElement {
	const el = doc.createElement("div");
	el.className = "menu";
	el.innerHTML = html.replace(/\s*\n\s*/g, "");
	return el;
}
const shape = (el: Element) =>
	Array.from(findListContainer(el)!.children).map((c) =>
		c.classList.contains("menu-separator") ? "|" : c.classList.contains("menu-item") ? c.textContent : `[${Array.from(c.children).map((i) => i.textContent).join(",")}]`
	);

const layoutOf2 = (el: Element) =>
	Array.from(el.children).map((c) => (c.classList.contains("menu-separator") ? "|" : Array.from(c.children).map((i) => i.textContent).join(",")));

// 項目がメニュー直下に並ぶ構造
const flat = build(`<div class="menu-item">A</div><div class="menu-item">B</div><div class="menu-separator"></div><div class="menu-item">C</div>`);
eq("直下構造：反転", [reverseMenuDom(flat), shape(flat)], [true, ["C", "|", "B", "A"]]);
eq("直下構造：2 回で元に戻る", [reverseMenuDom(flat), shape(flat)], [true, ["A", "B", "|", "C"]]);

// グループ化 + スクロール用の包み要素
const grouped = build(`<div class="menu-scroll">
	<div class="menu-group"><div class="menu-item">A</div><div class="menu-item">B</div></div>
	<div class="menu-separator"></div>
	<div class="menu-group"><div class="menu-item">C</div><div class="menu-item is-disabled">D</div></div>
	<div class="menu-separator"></div>
	<div class="menu-group"><div class="menu-item">E</div></div>
</div>`);
const disabledBefore = grouped.querySelector(".is-disabled")!;
eq("グループ構造：反転（区切り線も反転）", [reverseMenuDom(grouped), shape(grouped)], [true, ["[E]", "|", "[D,C]", "|", "[B,A]"]]);
eq("グループ構造：項目要素はそのまま（無効状態を維持）", grouped.querySelector(".is-disabled") === disabledBefore, true);
eq("グループ構造：表示順", menuItemElements(grouped).map((e) => e.textContent), ["E", "D", "C", "B", "A"]);

// サブメニューの要素は別の .menu なので、親の反転に含まれない
const unknown = build(`<div class="something"><span>x</span></div><div class="other"></div>`);
eq("想定外の構造は並べ替えない", [reverseMenuDom(unknown), unknown.innerHTML], [false, `<div class="something"><span>x</span></div><div class="other"></div>`]);
eq("空のメニュー", reverseMenuDom(build("")), false);

// 区切り線のオブジェクトを含む項目配列
const flat2 = build(`<div class="menu-item">A</div><div class="menu-separator"></div><div class="menu-item">B</div>`);
const objs = Array.from(flat2.children).map((d) => ({ dom: d, name: d.textContent || "|" }));
reverseMenuDom(flat2);
eq("項目配列を表示順に並べる", sortItemsByDom(objs, flat2)?.map((o) => o.name), ["B", "|", "A"]);
eq("項目配列が DOM と対応しない場合は null", sortItemsByDom(objs.slice(1), flat2), null);
eq("dom のない項目がある場合は null", sortItemsByDom([...objs, { dom: undefined, name: "x" }], flat2), null);

// ClickEdit 自身の項目の配置（main.ts の右クリックメニュー処理）
const seq = (el: Element) => Array.from(el.children).map((c) => (c.classList.contains("menu-separator") ? "|" : c.textContent));
{
	const g = build(`<div class="menu-item">行を削除</div><div class="menu-item">編集モードを終了</div>`);
	const [del, exit] = Array.from(g.children) as HTMLElement[];
	placeOwnItems([exit, del], false);
	eq("自分の項目：通常は先頭から順に区切り線付き", seq(g), ["編集モードを終了", "|", "行を削除"]);
}
{
	// 逆順にした後のグループ（反転で 行を削除, 編集モードを終了 の順になっている）
	const g = build(`<div class="menu-item">行を削除</div><div class="menu-item">編集モードを終了</div>`);
	const [del, exit] = Array.from(g.children) as HTMLElement[];
	placeOwnItems([exit, del], true);
	eq("自分の項目：逆順では「編集モードを終了」が最下部", seq(g), ["行を削除", "|", "編集モードを終了"]);
	placeOwnItems([exit, del], true);
	eq("自分の項目：繰り返しても区切り線が増えない", seq(g), ["行を削除", "|", "編集モードを終了"]);
}
{
	// 項目がメニュー直下に並ぶ構造（逆順済み）
	const f = build(`<div class="menu-item">C</div><div class="menu-separator"></div><div class="menu-item">B</div><div class="menu-item">行を削除</div><div class="menu-item">編集モードを終了</div>`);
	const exit = f.children[4] as HTMLElement;
	const del = f.children[3] as HTMLElement;
	placeOwnItems([exit, del], true);
	eq("自分の項目：直下構造・逆順", seq(f), ["C", "|", "B", "|", "行を削除", "|", "編集モードを終了"]);
	const f2 = build(`<div class="menu-item">B</div><div class="menu-item">編集モードを終了</div><div class="menu-item">行を削除</div><div class="menu-separator"></div><div class="menu-item">C</div>`);
	placeOwnItems([f2.children[1] as HTMLElement, f2.children[2] as HTMLElement], false);
	eq("自分の項目：直下構造・通常", seq(f2), ["編集モードを終了", "|", "行を削除", "|", "B", "|", "C"]);
}


// よく使う項目をカーソルから 2 番目の位置へ移動
eq("項目名の一覧（空行・前後の空白を除く）", parsePinnedTitles("  Add to Claudian \n\n名前を変更\r\n"), ["Add to Claudian", "名前を変更"]);
{
	// タブ見出しのメニュー（下方向に展開）：先頭の「Wikiリンクをコピー」の直下へ
	const tab = build(`<div class="menu-group"><div class="menu-item"><div class="menu-item-icon"></div><div class="menu-item-title">Wikiリンクをコピー</div></div></div>
		<div class="menu-separator"></div>
		<div class="menu-group"><div class="menu-item">閉じる</div><div class="menu-item">他を閉じる</div></div>
		<div class="menu-separator"></div>
		<div class="menu-group"><div class="menu-item"><div class="menu-item-title">Add to Claudian</div></div><div class="menu-item">並べ替えルール</div></div>
		<div class="menu-separator"></div>
		<div class="menu-group"><div class="menu-item">ファイルを削除</div></div>`);
	eq("下方向：移動した", pinItemsNearCursor(tab, ["add to claudian "], false), true);
	eq("下方向：2 番目に配置", layoutOf2(tab), ["Wikiリンクをコピー,Add to Claudian", "|", "閉じる,他を閉じる", "|", "並べ替えルール", "|", "ファイルを削除"]);
	eq("下方向：繰り返しても変わらない", [pinItemsNearCursor(tab, ["Add to Claudian"], false), layoutOf2(tab)][0], false);
}
{
	// ファイルエクスプローラー（逆順済み・上方向）：最下部の「Wikiリンクをコピー」の直上へ。元のグループが空になれば区切り線ごと除去
	const fe = build(`<div class="menu-group"><div class="menu-item">削除</div></div>
		<div class="menu-separator"></div>
		<div class="menu-group"><div class="menu-item">Add to Claudian</div></div>
		<div class="menu-separator"></div>
		<div class="menu-group"><div class="menu-item">新規タブに開く</div><div class="menu-item">Wikiリンクをコピー</div></div>`);
	const sepObj = { dom: fe.children[1] };
	const arr = [sepObj, ...menuItemElements(fe).map((d) => ({ dom: d }))];
	eq("上方向：移動した", pinItemsNearCursor(fe, ["Add to Claudian"], true, arr), true);
	eq("上方向：下から 2 番目に配置", layoutOf2(fe), ["削除", "|", "新規タブに開く,Add to Claudian,Wikiリンクをコピー"]);
	eq("上方向：除去した区切り線を項目配列からも除く", arr.includes(sepObj), false);
}
{
	// 自分の項目は基準から除外。複数指定は指定順
	const ed = build(`<div class="menu-group"><div class="menu-item ${OWN_ITEM_CLASS}">編集モードを終了</div></div>
		<div class="menu-separator"></div>
		<div class="menu-group"><div class="menu-item">切り取り</div><div class="menu-item">コピー</div><div class="menu-item">B</div><div class="menu-item">A</div></div>`);
	pinItemsNearCursor(ed, ["A", "B", "存在しない項目"], false);
	eq("自分の項目を除いた先頭の隣へ、指定順に配置", layoutOf2(ed), ["編集モードを終了", "|", "切り取り,A,B,コピー"]);
	eq("該当なし → 何もしない", pinItemsNearCursor(ed, ["存在しない項目"], false), false);
	eq("指定なし → 何もしない", pinItemsNearCursor(ed, [], false), false);
}

// ------------------------------------------------------------------
// Obsidian の Menu を模した結合テスト
// ------------------------------------------------------------------

const originalShowAtPosition = Menu.prototype.showAtPosition;
const originalShowAtMouseEvent = Menu.prototype.showAtMouseEvent;
const settings = { adaptiveMenuOrder: true };
const plugin = new Plugin();
new AdaptiveMenuOrder(() => settings.adaptiveMenuOrder).attach(plugin as never);

/** "down": カーソルの下に表示、"up": カーソルの上に表示、"overlap": 画面に収まらずカーソルをまたぐ */
function setLayout(mode: "down" | "up" | "overlap") {
	layout.place = (_m, pos, height) => ({ top: mode === "down" ? pos.y : mode === "up" ? pos.y - height : 0 });
	layout.itemHeight = mode === "overlap" ? 200 : 20;
}

function rightClick(target: Element, x: number, y: number, opts: { mousedown?: boolean; button?: number } = {}): MouseEvent {
	const init = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: opts.button ?? 2 };
	if (opts.mousedown !== false) target.dispatchEvent(new win.MouseEvent("mousedown", init));
	const ctx = new win.MouseEvent("contextmenu", init);
	target.dispatchEvent(ctx);
	return ctx;
}

const TITLES = ["編集モードを終了", "行を削除", "リンクを追加", "その他の項目", "お気に入りから挿入"];
function editorMenu(): Menu {
	const menu = new Menu();
	menu.addItem((i) => i.setTitle(TITLES[0]).setSection("clickedit"));
	menu.addItem((i) => i.setTitle(TITLES[1]).setSection("clickedit"));
	menu.addItem((i) => i.setTitle(TITLES[2]).setSection("insert"));
	menu.addItem((i) => i.setTitle(TITLES[3]).setSection("insert").setDisabled(true));
	menu.addItem((i) => i.setTitle(TITLES[4]).setSection("other-plugin"));
	return menu;
}
function openMenu(target: Element, y: number, mode: "down" | "up" | "overlap", opts: { mousedown?: boolean; button?: number } = {}): Menu {
	setLayout(mode);
	const evt = rightClick(target, 100, y, opts);
	return editorMenu().showAtMouseEvent(evt);
}
const visual = (m: Menu) => menuItemElements(m.dom).map((e) => e.textContent);
const layoutOf = (m: Menu) =>
	Array.from(m.dom.children).map((c) => (c.classList.contains("menu-separator") ? "|" : Array.from(c.children).map((i) => i.textContent).join(",")));
/** キーボードの下キーで順に選択したときの項目名 */
function keyboardOrder(m: Menu): string[] {
	const out: string[] = [];
	m.selected = -1;
	for (let i = 0; i < m.items.length; i++) {
		m.onArrowDown();
		out.push(m.items[m.selected].dom.textContent!);
	}
	return out;
}
const REVERSED = [...TITLES].reverse();

// No.1 画面上部（下方向に展開）
let m = openMenu($("note"), 50, "down");
eq("No.1 画面上部で右クリック → 通常順", visual(m), TITLES);
eq("No.1 反転クラスなし", m.dom.classList.contains(REVERSED_CLASS), false);
m.hide();

// No.2 画面下部（上方向に展開）
m = openMenu($("note"), 700, "up");
eq("No.2 画面下部で右クリック → 逆順", visual(m), REVERSED);
eq("No.2 区切り線も反転", layoutOf(m), ["お気に入りから挿入", "|", "その他の項目,リンクを追加", "|", "行を削除,編集モードを終了"]);
eq("No.2 先頭項目がカーソルに最も近い（最下部）", visual(m)[visual(m).length - 1], TITLES[0]);
eq("No.2 反転クラスあり", m.dom.classList.contains(REVERSED_CLASS), true);
eq("No.2 無効状態を維持", m.items.find((i) => i.dom.textContent === TITLES[3])!.dom.classList.contains("is-disabled"), true);
// No.7 キーボード
eq("No.7 キーボードの選択順 = 表示順", keyboardOrder(m), visual(m));
// No.6 クリック動作
m.items.find((i) => i.dom.textContent === TITLES[1])!.dom.click();
eq("No.6 クリックした項目の動作が実行される", m.items.map((i) => i.clicked), [0, 0, 0, 1, 0]);
m.selected = -1;
m.onArrowDown();
m.onEnter();
eq("No.7 Enter で表示上の先頭（お気に入りから挿入）が実行される", m.items[0].dom.textContent + ":" + m.items[0].clicked, "お気に入りから挿入:1");
// 同じメニューを再表示しても二重に反転しない
m.showAtPosition({ x: 100, y: 700 });
eq("再表示で二重反転しない", visual(m), REVERSED);
m.hide();

// 実機で発生した不具合の再現：メニュー表示後（setTimeout）に自分の項目を配置し直す処理が、
// 逆順を打ち消して「編集モードを終了」が最下部にならなかった
for (const mode of ["up", "down"] as const) {
	const mm = openMenu($("note"), mode === "up" ? 700 : 50, mode);
	const own = mm.items.filter((i) => i.dom.textContent === TITLES[0] || i.dom.textContent === TITLES[1]);
	own.sort((a, b) => TITLES.indexOf(a.dom.textContent!) - TITLES.indexOf(b.dom.textContent!));
	const reversed = mm.dom.classList.contains(REVERSED_CLASS);
	placeOwnItems(own.map((i) => i.dom), reversed);
	if (reversed) syncItemsToDom(mm as never, mm.dom);
	const v = visual(mm);
	if (mode === "up") {
		eq("不具合再現 逆順：最下部が「編集モードを終了」", v[v.length - 1], TITLES[0]);
		eq("不具合再現 逆順：その上が「行を削除」", v[v.length - 2], TITLES[1]);
		eq("不具合再現 逆順：区切り線", layoutOf(mm), ["お気に入りから挿入", "|", "その他の項目,リンクを追加", "|", "行を削除,|,編集モードを終了"].map((x) => x.replace(/,\|,/, ",,")));
	} else {
		eq("不具合再現 通常：先頭が「編集モードを終了」", v[0], TITLES[0]);
	}
	eq(`不具合再現 ${mode}：キーボード順 = 表示順`, keyboardOrder(mm), v);
	mm.hide();
}

// No.3 中央：実際の展開方向に従う
m = openMenu($("reading"), 400, "down");
eq("No.3 中央・下方向に展開 → 通常順（閲覧モード）", visual(m), TITLES);
m.hide();
m = openMenu($("reading"), 400, "up");
eq("No.3 中央・上方向に展開 → 逆順（閲覧モード）", visual(m), REVERSED);
m.hide();

// No.4 上下交互
const alt: string[] = [];
for (let i = 0; i < 6; i++) {
	const up = i % 2 === 1;
	m = openMenu($("note"), up ? 700 : 50, up ? "up" : "down");
	alt.push(visual(m)[0] === TITLES[0] ? "通常" : "逆順");
	eq(`No.4 ${i + 1} 回目 キーボード順 = 表示順`, keyboardOrder(m), visual(m));
	m.hide();
}
eq("No.4 上下交互に繰り返し右クリック", alt, ["通常", "逆順", "通常", "逆順", "通常", "逆順"]);

// No.16 / 判定不能：カーソルをまたぐ（大きなメニュー）
m = openMenu($("note"), 400, "overlap");
eq("方向を判定できない場合は通常順", visual(m), TITLES);
m.hide();

// No.5 サブメニュー
m = openMenu($("note"), 700, "up");
const sub = new Menu();
sub.parentMenu = m;
["サブ1", "サブ2", "サブ3"].forEach((t) => sub.addItem((i) => i.setTitle(t)));
sub.showAtPosition({ x: 100, y: 700 });
eq("No.5 サブメニューは通常順を維持", visual(sub), ["サブ1", "サブ2", "サブ3"]);
eq("No.5 親メニューは逆順のまま", visual(m), REVERSED);
// 右クリックの直後に別の位置で表示されたメニュー（サブメニュー判定ができない場合も）は対象外
sub.hide();
m.hide();
setLayout("up");
rightClick($("note"), 100, 700);
const other = editorMenu().showAtPosition({ x: 400, y: 200 });
eq("右クリック位置と無関係な位置のメニューは対象外", visual(other), TITLES);
other.hide();

// No.8 設定 OFF → 即時反映、ON に戻すと即時反映
settings.adaptiveMenuOrder = false;
m = openMenu($("note"), 700, "up");
eq("No.8 設定 OFF → 標準動作", visual(m), TITLES);
m.hide();
settings.adaptiveMenuOrder = true;
m = openMenu($("note"), 700, "up");
eq("No.8 設定 ON に戻す → 即時反映", visual(m), REVERSED);
m.hide();

// 左サイドバー（ファイルエクスプローラー）
m = openMenu($("files"), 700, "up");
eq("左サイドバーのファイル一覧で上方向 → 逆順", visual(m), REVERSED);
m.hide();
m = openMenu($("files"), 100, "down");
eq("左サイドバーのファイル一覧で下方向 → 通常順", visual(m), TITLES);
m.hide();

// No.11 右サイドバー・タブ・モーダル
m = openMenu($("outline"), 700, "up");
eq("No.11 右サイドバーで右クリック → 影響なし", visual(m), TITLES);
m.hide();
m = openMenu($("ltab"), 700, "up");
eq("左サイドバーのタブ見出し → 影響なし", visual(m), TITLES);
m.hide();
m = openMenu($("tab"), 700, "up");
eq("タブの右クリック → 影響なし", visual(m), TITLES);
m.hide();
m = openMenu($("modal"), 700, "up");
eq("設定画面（モーダル）→ 影響なし", visual(m), TITLES);
m.hide();

// 右クリック以外の操作
m = openMenu($("note"), 700, "up", { mousedown: false });
eq("キーボードのメニューキー（右ボタン押下なし）→ 対象外", visual(m), TITLES);
m.hide();
setLayout("up");
$("note").dispatchEvent(new win.MouseEvent("mousedown", { bubbles: true, clientX: 100, clientY: 700, button: 0 }));
m = editorMenu().showAtPosition({ x: 100, y: 700 });
eq("左クリックで表示されたメニュー → 対象外", visual(m), TITLES);
m.hide();
// 右クリック後、メニューが出る前に左クリックした場合
rightClick($("note"), 100, 700);
$("note").dispatchEvent(new win.MouseEvent("mousedown", { bubbles: true, clientX: 100, clientY: 700, button: 0 }));
m = editorMenu().showAtPosition({ x: 100, y: 700 });
eq("右クリック後に別の操作が入った場合 → 対象外", visual(m), TITLES);
m.hide();
// macOS の Ctrl+クリック
Platform.isMacOS = true;
setLayout("up");
{
	const init = { bubbles: true, cancelable: true, clientX: 100, clientY: 700, button: 0, ctrlKey: true };
	$("note").dispatchEvent(new win.MouseEvent("mousedown", init));
	const ctx = new win.MouseEvent("contextmenu", init);
	$("note").dispatchEvent(ctx);
	m = editorMenu().showAtMouseEvent(ctx);
}
eq("macOS の Ctrl+クリック → 逆順", visual(m), REVERSED);
Platform.isMacOS = false;
m.hide();

// 1 回の右クリックで表示されるのは 1 つのメニューだけ（後から出たメニューは対象外）
m = openMenu($("note"), 700, "up");
const second = editorMenu().showAtPosition({ x: 100, y: 700 });
eq("1 回の右クリックで反転するのは最初のメニューのみ", visual(second), TITLES);
second.hide();
m.hide();

// 項目配列が認識できない場合（将来の Obsidian で内部構造が変わった場合）→ 標準動作
setLayout("up");
const evtX = rightClick($("note"), 100, 700);
// items を配列でなくした状態で表示（ラッパーは表示直後に判定する）
const plain = editorMenu();
const realItems = plain.items;
Object.defineProperty(plain, "items", { get: () => (plain.dom.isConnected ? null : realItems), configurable: true });
plain.showAtMouseEvent(evtX);
eq("内部の項目配列を認識できない → 標準動作", visual(plain), TITLES);
plain.hide();

// メニューの DOM を認識できない（ネイティブメニューなど）→ 何もしない
setLayout("up");
const evtN = rightClick($("note"), 100, 700);
const native = editorMenu();
native.native = true;
native.showAtMouseEvent(evtN);
eq("ネイティブメニュー → 何もしない", [native.dom.classList.contains(REVERSED_CLASS), native.items.map((i) => i.dom.textContent)], [false, TITLES]);

async function asyncTests() {
	// 位置が次のフレームで補正された場合（下 → 上）も追従する
	setLayout("down");
	const e = rightClick($("note"), 100, 700);
	const late = editorMenu().showAtMouseEvent(e);
	eq("位置補正前は通常順", visual(late), TITLES);
	const h = late.items.length * 20;
	late.dom.getBoundingClientRect = () => ({ top: 700 - h, bottom: 700, height: h }) as DOMRect;
	await new Promise((r) => win.requestAnimationFrame(r));
	eq("次のフレームで上方向に補正された場合 → 逆順", visual(late), REVERSED);
	eq("補正後もキーボード順 = 表示順", keyboardOrder(late), visual(late));

	// No.10 プラグイン無効化：表示中のメニューも元に戻り、監視・パッチが解除される
	const open = openMenu($("note"), 700, "up");
	eq("No.10 無効化前は逆順", visual(open), REVERSED);
	late.hide();
	plugin.unload();
	eq("No.10 無効化で表示中のメニューが通常順に戻る", visual(open), TITLES);
	eq("No.10 追加したクラスが外れる", open.dom.classList.contains(REVERSED_CLASS), false);
	eq("No.10 無効化後もキーボード順 = 表示順", keyboardOrder(open), visual(open));
	eq("No.10 Menu.showAtPosition が元に戻る", Menu.prototype.showAtPosition === originalShowAtPosition, true);
	eq("No.10 Menu.showAtMouseEvent が元に戻る", Menu.prototype.showAtMouseEvent === originalShowAtMouseEvent, true);
	open.hide();
	m = openMenu($("note"), 700, "up");
	eq("No.10 無効化後は標準動作", visual(m), TITLES);
	m.hide();

	// 他のプラグインが後から同じメソッドを包んだ場合でも、無効化で連鎖を壊さない
	const plugin2 = new Plugin();
	new AdaptiveMenuOrder(() => true).attach(plugin2 as never);
	const ours = Menu.prototype.showAtPosition;
	let otherCalls = 0;
	Menu.prototype.showAtPosition = function (this: Menu, ...a: Parameters<typeof ours>) {
		otherCalls++;
		return ours.apply(this, a);
	};
	plugin2.unload();
	m = openMenu($("note"), 700, "up");
	eq("他プラグインのラッパーは維持される", otherCalls, 1);
	eq("無効化後は素通り（標準動作）", visual(m), TITLES);
	m.hide();

	// よく使う項目の移動（逆順表示の対象外のタブ見出しも含め、右クリックメニュー全般）
	const plugin3 = new Plugin();
	const pinSettings = { adaptive: true, pins: ["その他の項目"] };
	new AdaptiveMenuOrder(() => pinSettings.adaptive, () => pinSettings.pins).attach(plugin3 as never);
	m = openMenu($("tab"), 50, "down");
	eq("タブ見出し・下方向：2 番目へ", visual(m), [TITLES[0], TITLES[3], TITLES[1], TITLES[2], TITLES[4]]);
	eq("タブ見出し：キーボード順 = 表示順", keyboardOrder(m), visual(m));
	m.hide();
	m = openMenu($("files"), 700, "up");
	eq("ファイル一覧・上方向（逆順）：下から 2 番目へ", visual(m), [TITLES[4], TITLES[2], TITLES[1], TITLES[3], TITLES[0]]);
	eq("ファイル一覧・上方向：キーボード順 = 表示順", keyboardOrder(m), visual(m));
	m.hide();
	pinSettings.pins = [TITLES[0]];
	m = openMenu($("tab"), 700, "up");
	eq("タブ見出し・上方向（反転なし）：下から 2 番目へ", visual(m), [TITLES[1], TITLES[2], TITLES[3], TITLES[0], TITLES[4]]);
	eq("タブ見出し・上方向：キーボード順 = 表示順", keyboardOrder(m), visual(m));
	m.hide();
	pinSettings.adaptive = false;
	m = openMenu($("files"), 700, "up");
	eq("逆順表示 OFF でも移動する", visual(m), [TITLES[1], TITLES[2], TITLES[3], TITLES[0], TITLES[4]]);
	m.hide();
	pinSettings.pins = [];
	m = openMenu($("tab"), 50, "down");
	eq("項目の指定なし → 標準動作", visual(m), TITLES);
	m.hide();
	plugin3.unload();

	console.log(failed ? `${failed} failed` : "all passed");
	process.exit(failed ? 1 : 0);
}
void asyncTests();
