/**
 * 右クリックメニューの自動逆順表示で使う、Obsidian に依存しない処理。
 * （DOM と数値だけを扱うので、jsdom で単体テストできる）
 */

/** メニューの展開方向。判定できない場合は "unknown"（＝通常の並び順） */
export type MenuDirection = "up" | "down" | "unknown";

export interface RectLike {
	top: number;
	bottom: number;
	height: number;
}

/**
 * 右クリックした Y 座標と、表示されたメニューの位置から展開方向を判定する。
 *
 * - メニュー全体がカーソルより上にある → "up"
 * - メニュー全体がカーソルより下にある → "down"
 * - カーソルをまたいでいる（画面に収まらず位置が補正された等）・大きさがない → "unknown"
 *
 * tolerance はズーム率や小数点の丸めによる誤差の許容量（CSS ピクセル）。
 */
export function decideDirection(clickY: number, rect: RectLike, tolerance = 4): MenuDirection {
	if (!Number.isFinite(clickY) || !(rect.height > 0)) return "unknown";
	if (rect.bottom <= clickY + tolerance && rect.top < clickY - tolerance) return "up";
	if (rect.top >= clickY - tolerance && rect.bottom > clickY + tolerance) return "down";
	return "unknown";
}

/** メニューの表示位置が、右クリックした位置から出たものとみなせるか */
export function isNearPosition(
	a: { x: number; y: number },
	b: { x: number; y: number },
	maxDistance = 24
): boolean {
	return Math.abs(a.x - b.x) <= maxDistance && Math.abs(a.y - b.y) <= maxDistance;
}

const ITEM_CLASS = "menu-item";

function elementChildren(el: Element): Element[] {
	return Array.from(el.children);
}

function hasDirectItems(el: Element): boolean {
	return elementChildren(el).some((c) => c.classList.contains(ITEM_CLASS));
}

/**
 * メニュー項目（.menu-item）と区切り線が並んでいる要素を探す。
 * Obsidian のバージョンによって、メニュー直下に並ぶ場合と、
 * スクロール用の要素（.menu-scroll など）や項目グループ（.menu-group）で包まれる場合がある。
 * 想定した構造でなければ null を返す（＝並べ替えない）。
 */
export function findListContainer(menuEl: Element): Element | null {
	let el: Element = menuEl;
	for (let depth = 0; depth < 4; depth++) {
		const children = elementChildren(el);
		if (!children.length) return null;
		// 項目が直接並んでいる、またはグループ（項目を直接持つ要素）が並んでいる
		if (children.some((c) => c.classList.contains(ITEM_CLASS) || hasDirectItems(c))) return el;
		// 項目を含む子要素が 1 つだけなら、その中へ降りる（スクロール用の包み要素など）
		const holders = children.filter((c) => c.querySelector("." + ITEM_CLASS));
		if (holders.length !== 1) return null;
		el = holders[0];
	}
	return null;
}

/**
 * メニュー内の項目の並び順を反転する。グループの順序と、各グループ内の項目の順序の両方を反転するので、
 * 区切り線の位置も正しく入れ替わる。2 回実行すると元の並びに戻る。
 * 要素自体は移動するだけなので、アイコン・色・無効状態・クリック動作などはそのまま保たれる。
 * サブメニューは別の .menu 要素として表示されるため、ここでは変更されない。
 *
 * @returns 並べ替えた場合 true。想定した構造でない場合は何もせず false
 */
export function reverseMenuDom(menuEl: Element): boolean {
	const list = findListContainer(menuEl);
	if (!list) return false;
	reverseChildren(list);
	for (const child of elementChildren(list)) {
		if (!child.classList.contains(ITEM_CLASS) && hasDirectItems(child)) reverseChildren(child);
	}
	return true;
}

function reverseChildren(el: Element): void {
	// テキストノードなども含めて逆順に付け直す（要素を移動するだけで作り直さない）
	const nodes = Array.from(el.childNodes);
	for (let i = nodes.length - 1; i >= 0; i--) el.appendChild(nodes[i]);
}

/** メニュー内の項目要素（サブメニューは別要素なので含まれない） */
export function menuItemElements(menuEl: Element): Element[] {
	return Array.from(menuEl.querySelectorAll("." + ITEM_CLASS));
}

/**
 * 項目オブジェクトの配列を、DOM 上の表示順に並べ替えた新しい配列を返す。
 * キーボードの上下キーは項目配列の順で選択が移動するため、表示順と一致させるのに使う。
 * 配列には区切り線のオブジェクトが含まれていてもよい（それぞれの dom の位置で並べる）。
 * 配列の項目と DOM の項目が対応しない場合は null を返す（＝並べ替えを取りやめる）。
 */
export function sortItemsByDom<T extends { dom?: unknown }>(items: T[], menuEl: Element): T[] | null {
	const order = new Map<Element, number>();
	Array.from(menuEl.querySelectorAll("*")).forEach((el, i) => order.set(el, i));
	const keyed: { item: T; idx: number }[] = [];
	const seen = new Set<number>();
	let itemCount = 0;
	for (const item of items) {
		const dom = item.dom as Element | undefined;
		const idx = dom ? order.get(dom) : undefined;
		if (idx === undefined || seen.has(idx)) return null;
		seen.add(idx);
		if (dom!.classList.contains(ITEM_CLASS)) itemCount++;
		keyed.push({ item, idx });
	}
	// DOM 上のすべての項目が配列に含まれていること
	if (itemCount !== menuItemElements(menuEl).length) return null;
	keyed.sort((a, b) => a.idx - b.idx);
	return keyed.map((k) => k.item);
}

/** 自動逆順表示の対象とする「ノート内」の要素 */
const NOTE_SELECTOR = ".markdown-source-view, .markdown-reading-view, .markdown-preview-view";
/** 自動逆順表示の対象とする左サイドバー（ファイルエクスプローラー・ブックマーク・検索など）の表示領域 */
const LEFT_SIDEBAR_SELECTOR = ".mod-left-split .workspace-leaf-content";
/** 対象外とする場所（設定画面などのモーダル、タブ見出し、ビューのヘッダー、メニュー自身） */
const COMMON_EXCLUDE_SELECTOR = [
	".modal-container",
	".workspace-tab-header-container",
	".view-header",
	".menu",
].join(",");
/** ノート本文として扱わない場所（サイドバー。左サイドバーは別途判定する） */
const NOTE_EXCLUDE_SELECTOR = ".mod-sidedock";

/**
 * 右クリックした要素が、自動逆順表示の対象か。
 * - ノート本文（閲覧モード・ライブプレビュー・ソースモード）
 * - 左サイドバーのビュー（ファイルエクスプローラーなど）
 */
export function isAdaptiveMenuTarget(target: Element | null): boolean {
	if (!target || typeof target.closest !== "function") return false;
	if (target.closest(COMMON_EXCLUDE_SELECTOR)) return false;
	if (target.closest(LEFT_SIDEBAR_SELECTOR)) return true;
	return !!target.closest(NOTE_SELECTOR) && !target.closest(NOTE_EXCLUDE_SELECTOR);
}

/** マウスボタンの押下が「右クリック」か（macOS の Ctrl+クリックを含む。タッチの長押しは含まない） */
export function isRightClickPress(
	evt: { button: number; ctrlKey: boolean; pointerType?: string },
	isMac: boolean
): boolean {
	if (evt.pointerType === "touch" || evt.pointerType === "pen") return false;
	return evt.button === 2 || (isMac && evt.button === 0 && evt.ctrlKey);
}

function createSeparator(ref: Element): HTMLElement {
	const sep = ref.ownerDocument.createElement("div");
	sep.className = "menu-separator";
	return sep;
}

function isSeparator(el: Element | null): boolean {
	return !!el && el.classList.contains("menu-separator");
}

/**
 * ClickEdit 自身の項目（「編集モードを終了」「行を削除」）を、メニューのカーソル側の端に順番どおり配置し、
 * 区切り線を入れる。
 *
 * - 通常（下方向に展開）: 親要素の先頭に doms[0], 区切り線, doms[1], 区切り線, …その他
 * - 逆順（上方向に展開）: 親要素の末尾に …その他, 区切り線, doms[1], 区切り線, doms[0]
 *   （doms[0] がカーソルに最も近い最下部になる）
 */
export function placeOwnItems(doms: HTMLElement[], reversed: boolean): void {
	const items = doms.filter((d) => !!d.parentElement);
	if (!items.length) return;
	const parent = items[0].parentElement as HTMLElement;
	if (items.some((d) => d.parentElement !== parent)) return;

	// カーソル側の端から順に並べる
	if (reversed) {
		for (let i = items.length - 1; i >= 0; i--) parent.appendChild(items[i]);
	} else {
		let ref: Element | null = parent.firstElementChild;
		for (const d of items) {
			if (d !== ref) parent.insertBefore(d, ref);
			ref = d.nextElementSibling;
		}
	}

	// 自分の項目とその他の項目の境目に区切り線を入れる
	if (reversed) {
		const first = items[items.length - 1];
		const prev = first.previousElementSibling;
		if (prev && !isSeparator(prev)) parent.insertBefore(createSeparator(first), first);
	} else {
		const last = items[items.length - 1];
		const next = last.nextElementSibling;
		if (next && !isSeparator(next)) parent.insertBefore(createSeparator(last), next);
	}

	// 押し間違いを防ぐため、自分の項目の間にも区切り線を入れる
	for (let i = 0; i < items.length - 1; i++) {
		const [upper, lower] = reversed ? [items[i + 1], items[i]] : [items[i], items[i + 1]];
		if (upper.nextElementSibling === lower) parent.insertBefore(createSeparator(upper), lower);
	}

	// 移動によって反対側の端に残った区切り線を取り除く
	const edge = reversed ? parent.firstElementChild : parent.lastElementChild;
	if (edge && !items.includes(edge as HTMLElement) && isSeparator(edge)) edge.remove();
}
