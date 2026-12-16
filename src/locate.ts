/**
 * 閲覧モードで描画されたテキスト上のクリック位置を、
 * Markdownソース上の (行, 列) に対応付けるための純粋関数群。
 *
 * DOM や Obsidian API には依存しないため、単体テストが可能。
 */

export interface SourcePos {
	/** 0 始まりの行番号（ノート全体での行番号） */
	line: number;
	/** 0 始まりの列（行内の文字オフセット） */
	ch: number;
}

/** 描画テキストとして表示される文字と、元の Markdown 上の位置の対応 */
interface PlainChar {
	c: string;
	line: number;
	ch: number;
}

const WS = /\s/;

/**
 * Markdown の 1 行から、閲覧モードで表示されるであろう文字列を近似的に取り出す。
 * 各文字について元の列位置を保持する。
 *
 * 完全な Markdown パーサではない。照合は文脈検索で行うため、
 * 多少のずれがあっても大きな問題にはならない。
 */
export function stripMarkdownLine(src: string, inCode: boolean): { text: string; cols: number[] } {
	const out: string[] = [];
	const cols: number[] = [];
	const push = (s: string, col: number) => {
		for (let k = 0; k < s.length; k++) {
			out.push(s[k]);
			cols.push(col + k);
		}
	};

	if (inCode) {
		push(src, 0);
		return { text: out.join(""), cols };
	}

	let i = 0;

	// 行頭の構文（引用・コールアウト・見出し・リスト・タスク）
	for (;;) {
		const rest = src.slice(i);
		let m: RegExpMatchArray | null;
		if ((m = rest.match(/^\s*>\s?/))) {
			i += m[0].length;
			continue;
		}
		if ((m = rest.match(/^\[![^\]]*\][+-]?\s*/))) {
			i += m[0].length;
			continue;
		}
		if ((m = rest.match(/^\s{0,3}#{1,6}\s+/))) {
			i += m[0].length;
			break;
		}
		if ((m = rest.match(/^\s*(?:[-*+]|\d+[.)])\s+(?:\[.\]\s+)?/))) {
			i += m[0].length;
			continue;
		}
		break;
	}

	// 表の区切り行・水平線は表示文字なし
	if (/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(src.slice(i))) {
		return { text: "", cols: [] };
	}
	if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(src.slice(i))) {
		return { text: "", cols: [] };
	}

	while (i < src.length) {
		const rest = src.slice(i);
		let m: RegExpMatchArray | null;

		// エスケープ文字
		if (rest[0] === "\\" && rest.length > 1 && /[!-/:-@[-`{-~]/.test(rest[1])) {
			push(rest[1], i + 1);
			i += 2;
			continue;
		}
		// 画像・埋め込み（テキストとしては表示されない）
		if ((m = rest.match(/^!\[\[[^\]]*\]\]/)) || (m = rest.match(/^!\[[^\]]*\]\([^)]*\)/))) {
			i += m[0].length;
			continue;
		}
		// ウィキリンク [[target|alias]] / [[target]]
		if ((m = rest.match(/^\[\[([^\]|]*)(?:\|([^\]]*))?\]\]/))) {
			if (m[2] !== undefined) {
				push(m[2], i + 2 + m[1].length + 1);
			} else {
				push(m[1], i + 2);
			}
			i += m[0].length;
			continue;
		}
		// 脚注参照 [^1]
		if ((m = rest.match(/^\[\^([^\]]+)\]/))) {
			push(m[1], i + 2);
			i += m[0].length;
			continue;
		}
		// Markdown リンク [text](url)
		if ((m = rest.match(/^\[([^\]]*)\]\([^)]*\)/))) {
			push(m[1], i + 1);
			i += m[0].length;
			continue;
		}
		// HTML タグ
		if ((m = rest.match(/^<\/?[A-Za-z][^>]*>/))) {
			i += m[0].length;
			continue;
		}
		// 強調・取り消し線・ハイライト・インラインコードの記号
		if ((m = rest.match(/^(\*+|_+|~~|==|`+)/))) {
			// 単語中の "_" は強調ではなく文字として扱う
			if (m[1][0] === "_" && i > 0 && /\w/.test(src[i - 1]) && /\w/.test(src[i + m[1].length] ?? "")) {
				push(m[1], i);
			}
			i += m[1].length;
			continue;
		}
		// 表のセル区切り
		if (rest[0] === "|") {
			i += 1;
			continue;
		}
		push(rest[0], i);
		i += 1;
	}

	return { text: out.join(""), cols };
}

/**
 * 複数行の Markdown ソースを、空白を除いた表示文字の列に変換する。
 */
export function buildPlainChars(lines: string[], firstLine: number): PlainChar[] {
	const result: PlainChar[] = [];
	let inCode = false;
	let fence = "";
	for (let n = 0; n < lines.length; n++) {
		const line = lines[n];
		const fm = line.match(/^\s*(?:>\s*)*(```+|~~~+)/);
		if (fm) {
			if (!inCode) {
				inCode = true;
				fence = fm[1];
				continue;
			} else if (fm[1][0] === fence[0] && fm[1].length >= fence.length) {
				inCode = false;
				continue;
			}
		}
		// Frontmatter / 数式ブロックの区切りは表示されない
		if (!inCode && /^\s*(---|\$\$)\s*$/.test(line)) continue;

		const { text, cols } = stripMarkdownLine(line, inCode);
		for (let k = 0; k < text.length; k++) {
			if (WS.test(text[k])) continue;
			result.push({ c: text[k], line: firstLine + n, ch: cols[k] });
		}
	}
	return result;
}

/** 空白を除去する */
export function normalize(s: string): string {
	return s.replace(/\s+/g, "");
}

function allIndexes(hay: string, needle: string): number[] {
	const res: number[] = [];
	if (!needle) return res;
	let p = hay.indexOf(needle);
	while (p !== -1) {
		res.push(p);
		p = hay.indexOf(needle, p + 1);
	}
	return res;
}

/**
 * 描画テキスト（空白除去済み）内のキャレット位置 caret を、
 * ソースの表示文字列（空白除去済み）内の位置に対応付ける。
 * 見つからない場合は -1。
 */
export function mapCaret(rendered: string, caret: number, source: string): number {
	if (!rendered.length || !source.length) return -1;
	caret = Math.max(0, Math.min(caret, rendered.length));
	if (rendered === source) return caret;

	const expected = rendered.length > 0 ? (caret * source.length) / rendered.length : 0;
	const nearest = (cands: number[]): number =>
		cands.reduce((best, c) => (Math.abs(c - expected) < Math.abs(best - expected) ? c : best), cands[0]);

	for (const w of [32, 20, 12, 8, 5, 3, 2]) {
		const before = rendered.slice(Math.max(0, caret - w), caret);
		const after = rendered.slice(caret, caret + w);

		if (before && after) {
			const occ = allIndexes(source, before + after).map((p) => p + before.length);
			if (occ.length) return nearest(occ);
		}
		if (before.length >= Math.min(w, 2)) {
			const occ = allIndexes(source, before).map((p) => p + before.length);
			if (occ.length) return nearest(occ);
		}
		if (after.length >= Math.min(w, 2)) {
			const occ = allIndexes(source, after);
			if (occ.length) return nearest(occ);
		}
	}
	return -1;
}

/**
 * セクション（閲覧モードの描画単位）のソース行とクリック位置から、
 * Markdown 上の位置を求める。
 *
 * @param lines          セクションに対応するソース行
 * @param firstLine      lines[0] のノート全体での行番号
 * @param renderedBefore セクション先頭から「クリックした文字の直前」までの描画テキスト
 * @param renderedAll    セクション全体の描画テキスト
 * @param afterChar      クリックした文字の右半分をクリックした場合 true（カーソルを文字の後ろに置く）
 * @returns 位置。特定できない場合は null
 */
export function locateInSection(
	lines: string[],
	firstLine: number,
	renderedBefore: string,
	renderedAll: string,
	afterChar = false
): SourcePos | null {
	const chars = buildPlainChars(lines, firstLine);
	if (!chars.length) return null;
	const source = chars.map((c) => c.c).join("");
	const rendered = normalize(renderedAll);
	const caret = normalize(renderedBefore).length;

	const idx = mapCaret(rendered, caret, source);
	if (idx < 0) return null;

	if (idx >= chars.length) {
		const last = chars[chars.length - 1];
		return { line: last.line, ch: last.ch + 1 };
	}
	// idx はクリックした文字そのもの。その文字が属する行を採用する
	const hit = chars[idx];
	return { line: hit.line, ch: hit.ch + (afterChar ? 1 : 0) };
}
