/**
 * 閲覧モードの DOM から、クリックしたブロックの行範囲と描画テキストを求める関数群。
 * Obsidian API には依存しないため、jsdom でテストできる。
 */

/** ライブプレビューで、外部リンクの右に表示されるアイコン（文字を含まない要素） */
export const LINK_ICON = ".cm-url.external-link";

/**
 * クリックしたリスト項目の行範囲を求める。
 *
 * Obsidian はリスト項目に data-line 属性（リスト＝セクションの先頭行からの行オフセット）を付ける。
 * リスト項目以外（見出し・段落など）の場合は、セクション全体を範囲とする。
 *
 * @param sectionEl    セクション要素（getSectionInfo が使える要素）
 * @param target       クリックされた要素
 * @param sectionStart セクションの開始行（ノート全体での行番号）
 * @param sectionEnd   セクションの終了行（含む）
 */
export function itemRange(
	sectionEl: HTMLElement,
	target: HTMLElement,
	sectionStart: number,
	sectionEnd: number
): { rangeStart: number; rangeEnd: number; textRoot: HTMLElement } {
	const itemEl = target.closest("[data-line]") as HTMLElement | null;
	if (!itemEl || itemEl === sectionEl || !sectionEl.contains(itemEl)) {
		return { rangeStart: sectionStart, rangeEnd: sectionEnd, textRoot: sectionEl };
	}
	// コールアウト・引用の中のリストは data-line の基準が異なる可能性があるため使わない
	const quote = itemEl.closest(".callout, blockquote");
	if (quote && sectionEl.contains(quote)) {
		return { rangeStart: sectionStart, rangeEnd: sectionEnd, textRoot: sectionEl };
	}
	const offset = Number(itemEl.getAttribute("data-line"));
	if (!Number.isFinite(offset)) {
		return { rangeStart: sectionStart, rangeEnd: sectionEnd, textRoot: sectionEl };
	}

	const rangeStart = Math.min(sectionStart + offset, sectionEnd);
	// 項目の終わり = 次の項目の直前の行（ネストした子項目は含めない）
	let next = Infinity;
	sectionEl.querySelectorAll("[data-line]").forEach((el) => {
		const v = Number(el.getAttribute("data-line"));
		if (Number.isFinite(v) && v > offset && v < next) next = v;
	});
	let rangeEnd = Number.isFinite(next) ? sectionStart + next - 1 : sectionEnd;
	rangeEnd = Math.max(rangeStart, Math.min(rangeEnd, sectionEnd));
	return { rangeStart, rangeEnd, textRoot: itemEl };
}

/**
 * root の描画テキストを返す。ネストしたリスト（子項目）のテキストは含めない。
 * before は root の先頭から (node, offset) までのテキスト。
 */
export function renderedText(root: HTMLElement, node: Node, offset: number): { before: string; all: string } {
	const doc = root.ownerDocument;
	const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
	let before = "";
	let all = "";
	let reached = false;
	for (let n = walker.nextNode(); n; n = walker.nextNode()) {
		const parent = n.parentElement;
		if (parent && parent !== root && root.tagName === "LI") {
			const nested = parent.closest("ul, ol");
			if (nested && nested !== root && root.contains(nested)) continue;
		}
		const text = n.nodeValue ?? "";
		if (n === node) {
			before = all + text.slice(0, offset);
			reached = true;
		}
		all += text;
	}
	if (!reached) before = all;
	return { before, all };
}
