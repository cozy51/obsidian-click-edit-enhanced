/**
 * ライブプレビューでリンクの記号を隠したまま、表示名を通常の文字と同じように編集するための CodeMirror の拡張。
 *
 * - リンクの検出は parseLinks で行い、Obsidian の構文情報（コード・コメント・数式など）で確認する
 * - 記号は、カーソルの位置によらず隠す。文字と外部リンクのアイコンの表示は Obsidian 標準のまま
 * - 記号は見えないため、記号の一部だけが消える編集を、見た目どおりの編集に直す（guardEdit）
 * - 入力途中のリンクは、カーソルが離れるまで記号を表示したままにする（authoringField）
 *
 * 「記号を常に隠し、カーソルの位置と削除を補正する」という考え方は、Link Hover Reveal v0.2.4 を参考にしている。
 * https://github.com/mat-paradela/link-hover-reveal （MIT License, © 2026 Matías Paradela）
 */
import { syntaxTree } from "@codemirror/language";
import {
	EditorSelection,
	EditorState,
	Extension,
	Facet,
	findClusterBreak,
	Line,
	Prec,
	SelectionRange,
	StateField,
	Transaction,
	TransactionSpec,
} from "@codemirror/state";
import { Decoration, DecorationSet, EditorView, ViewPlugin, ViewUpdate } from "@codemirror/view";
import { editorLivePreviewField } from "obsidian";
import { parseLinks, SCHEME } from "./last-link-parse";

type Span = { from: number; to: number };

/** エディタ上のリンク（位置は文書全体での位置） */
export interface EditorLink extends Span {
	wiki: boolean;
	/** http: や mailto: などの URL か（false の場合は Vault 内へのリンク） */
	url: boolean;
	/** リンク先（<> とエスケープを除いた値） */
	target: string;
	dest: Span;
	/** 表示名。表示名のない Wiki リンクでは null */
	text: Span | null;
}

/** Wiki リンクにも適用するか。拡張が有効なときだけ値を持つ */
const wikiFacet = Facet.define<boolean, boolean>({ combine: (values) => values.some(Boolean) });

export const isLivePreview = (state: EditorState): boolean => state.field(editorLivePreviewField, false) === true;

const NOT_LINK = /comment|image|code|math|frontmatter/;

/** 行にあるリンク。コードブロックやコメントの中など、リンクとして扱われない箇所は含まない */
export function linksOnLine(state: EditorState, line: Line): EditorLink[] {
	if (!line.text.includes("](") && !line.text.includes("[[")) return [];
	const tree = syntaxTree(state);
	const links: EditorLink[] = [];
	for (const l of parseLinks(line.text, true)) {
		if (!l.dest) continue;
		const shift = (s: Span): Span => ({ from: line.from + s.from, to: line.from + s.to });
		const wiki = l.raw.startsWith("[[");
		const name = tree.resolveInner(line.from + (wiki ? l.dest.from : l.from), 1).name;
		if (NOT_LINK.test(name) || !/link/.test(name)) continue;
		links.push({
			...shift(l),
			wiki,
			url: !wiki && SCHEME.test(l.target),
			target: wiki ? l.target : l.target.replace(/\\([!-/:-@[-`{-~])/g, "$1"),
			dest: shift(l.dest),
			text: l.text ? shift(l.text) : null,
		});
	}
	return links;
}

/** 位置に触れているリンク（両端を含む） */
export function linkAt(state: EditorState, pos: number, wiki: boolean): EditorLink | null {
	return linksOnLine(state, state.doc.lineAt(pos)).find((l) => l.from <= pos && pos <= l.to && (wiki || !l.wiki)) ?? null;
}

type NamedLink = EditorLink & { text: Span };

/** 記号を隠せる、表示名のあるリンク */
function namedLinks(state: EditorState, line: Line): NamedLink[] {
	const wiki = state.facet(wikiFacet);
	return linksOnLine(state, line).filter((l): l is NamedLink => {
		// 表示名が空・画像の場合は、記号を隠すとリンクが見えなくなったり、編集できなくなったりする
		const text = l.text && state.sliceDoc(l.text.from, l.text.to);
		return !!text && !!text.trim() && !text.includes("![") && (wiki || !l.wiki);
	});
}

/** 行にある、記号を隠しているリンク */
export function concealedLinks(state: EditorState, line: Line): NamedLink[] {
	if (!isLivePreview(state)) return [];
	const authoring = state.field(authoringField, false);
	return namedLinks(state, line).filter((l) => !authoring || l.to <= authoring.from || l.from >= authoring.to);
}

/** 入力途中のリンク。書き終えてカーソルが離れるまで、記号を隠さない */
const authoringField = StateField.define<Span | null>({
	create: () => null,
	update(value, tr) {
		if (!tr.docChanged && !tr.selection) return value;
		const { head } = tr.newSelection.main;
		const inside = (s: Span) => s.from < head && head < s.to;
		if (value) {
			const mapped = { from: tr.changes.mapPos(value.from, -1), to: tr.changes.mapPos(value.to, 1) };
			if (inside(mapped)) return mapped;
		}
		// ノートの読み込みや同期による変更は対象外
		if (!tr.docChanged || !tr.isUserEvent("input")) return null;
		const line = tr.newDoc.lineAt(head);
		const link = parseLinks(line.text, true).find((l) => l.text && l.from < head - line.from && head - line.from < l.to);
		if (!link) return null;
		// もともと記号を隠していたリンクの編集は対象外
		const before = tr.startState.selection.main.head;
		const old = namedLinks(tr.startState, tr.startState.doc.lineAt(before));
		if (old.some((l) => l.from <= before && before <= l.to)) return null;
		return { from: line.from + link.from, to: line.from + link.to };
	},
});

// ------------------------------------------------------------------
// 編集とカーソルの補正
// ------------------------------------------------------------------

/** 変更 1 か所と、その後にカーソルを置く位置（変更前の文書での位置 at に、挿入した文字数 offset を足した位置） */
interface Edit {
	changes: { from: number; to: number; insert?: string }[];
	at: number;
	offset: number;
}

/** 隠れている記号を飛ばして、見えている隣の文字を消す */
function deleteVisible(state: EditorState, pos: number, forward: boolean): Edit {
	for (;;) {
		const line = state.doc.lineAt(pos);
		const links = concealedLinks(state, line);
		const link = links.find((l) =>
			forward
				? (l.from <= pos && pos < l.text.from) || (l.text.to <= pos && pos < l.to)
				: (l.from < pos && pos <= l.text.from) || (l.text.to < pos && pos <= l.to)
		);
		if (link) {
			pos = forward ? (pos < link.text.from ? link.text.from : link.to) : pos > link.text.from ? link.text.to : link.from;
			continue;
		}
		if (pos === (forward ? state.doc.length : 0)) return { changes: [], at: pos, offset: 0 };
		let from = pos;
		let to = pos;
		if (forward) to = pos === line.to ? pos + 1 : line.from + findClusterBreak(line.text, pos - line.from, true);
		else from = pos === line.from ? pos - 1 : line.from + findClusterBreak(line.text, pos - line.from, false);
		// 表示名の最後の 1 文字を消す場合は、リンク全体を消す
		const emptied = links.find((l) => from <= l.text.from && l.text.to <= to);
		if (emptied) [from, to] = [emptied.from, emptied.to];
		return { changes: [{ from, to }], at: from, offset: 0 };
	}
}

/** 表示名の中へ文字を挿入するときの調整。リンクが途切れる場合に、分割またはエスケープする */
function insertInto(state: EditorState, link: NamedLink, pos: number, insert: string): Edit | null {
	if (insert.includes("\n")) {
		if (pos === link.text.to) return { changes: [{ from: link.to, to: link.to, insert }], at: link.to, offset: insert.length };
		if (pos === link.text.from) return { changes: [{ from: link.from, to: link.from, insert }], at: link.from, offset: insert.length };
		const head = state.sliceDoc(link.from, link.text.from);
		const tail = state.sliceDoc(link.text.to, link.to);
		return { changes: [{ from: pos, to: pos, insert: tail + insert + head }], at: pos, offset: tail.length + insert.length + head.length };
	}
	if (!link.wiki && /[[\]]/.test(insert) && !/^[^[\]]*(\[[^[\]]*\][^[\]]*)*$/.test(insert)) {
		const escaped = insert.replace(/[[\]]/g, "\\$&");
		return { changes: [{ from: pos, to: pos, insert: escaped }], at: pos, offset: escaped.length };
	}
	return null;
}

/** 変更 1 か所を、隠れている記号を壊さない変更に直す。直す必要がなければ null */
function guardEdit(state: EditorState, from: number, to: number, insert: string, head: number | null, typed: boolean): Edit | null {
	const first = state.doc.lineAt(from);
	const links = concealedLinks(state, first);
	if (to > first.to) links.push(...concealedLinks(state, state.doc.lineAt(to)));

	if (from === to) {
		const link = links.find((l) => l.text.from <= from && from <= l.text.to);
		return link ? insertInto(state, link, from, insert) : null;
	}

	/** 表示名として使える、1 行の文字か */
	const isName = !!insert.trim() && !insert.includes("\n");
	// 表示名をすべて選択すると、Obsidian が選択範囲を記号まで広げる。その状態での入力は、表示名の置き換えとして扱う
	const whole = typed && isName && !/\]\(|\[\[/.test(insert) ? links.find((l) => l.from === from && l.to === to) : undefined;
	if (whole) ({ from, to } = whole.text);

	// 一部だけが範囲に入るリンク
	const partial = links.filter((l) => l.from < to && from < l.to && !(from <= l.from && l.to <= to));
	const kept: Span[] = [];
	let point = from;
	for (const l of partial) {
		if (from <= l.text.from && l.text.to <= to) {
			// 表示名をすべて置き換える場合は新しい表示名にし、それ以外はリンクごと削除する
			if (isName && from >= l.from) {
				point = l.text.from;
				kept.push({ from: l.from, to: l.text.from }, { from: l.text.to, to: l.to });
			} else {
				from = Math.min(from, l.from);
				to = Math.max(to, l.to);
			}
		} else {
			kept.push({ from: l.from, to: l.text.from }, { from: l.text.to, to: l.to });
			// 記号の途中には挿入しない
			if (l.from < from && from < l.text.from) point = l.text.from;
			else if (l.text.to < from) point = l.to;
		}
	}
	if (!partial.length) return null;

	const changes: Edit["changes"] = [];
	let pos = from;
	for (const k of kept.sort((a, b) => a.from - b.from)) {
		if (k.to <= pos || k.from >= to) continue;
		if (k.from > pos) changes.push({ from: pos, to: k.from });
		pos = k.to;
	}
	if (pos < to) changes.push({ from: pos, to });
	// 記号だけを消そうとした（リンクの端での Backspace・Delete）
	if (!changes.length && !insert) return deleteVisible(state, head === from ? from : to, head === from);

	const link = partial.find((l) => l.text.from <= point && point <= l.text.to);
	const inserted = insert ? (link && insertInto(state, link, point, insert)) || { changes: [{ from: point, to: point, insert }], at: point, offset: insert.length } : null;
	if (inserted) changes.push(...inserted.changes);
	return { changes, at: inserted?.at ?? from, offset: inserted?.offset ?? 0 };
}

/** ユーザーの入力・削除を補正する。補正が不要なら null */
function guardTransaction(tr: Transaction): TransactionSpec | null {
	const state = tr.startState;
	if (!tr.docChanged || !(tr.isUserEvent("input") || tr.isUserEvent("delete")) || !isLivePreview(state)) return null;
	const ranges = state.selection.ranges;
	const edits: Edit[] = [];
	let guarded = false;
	tr.changes.iterChanges((from, to, _fromB, _toB, inserted) => {
		const insert = inserted.toString();
		const caret = ranges.find((r) => r.empty && from <= r.head && r.head <= to);
		// リストや引用での Enter は、直前の 1 文字を「同じ文字 + 改行 + 行頭の記号」に置き換える編集になる。変わらない文字は除いて扱う
		let same = 0;
		if (caret && insert.includes("\n")) {
			const old = state.sliceDoc(from, to);
			while (same < old.length && old[same] === insert[same]) same++;
		}
		const edit = guardEdit(state, from + same, to, insert.slice(same), caret ? caret.head : null, tr.isUserEvent("input.type") || tr.isUserEvent("input.paste"));
		if (edit) guarded = true;
		edits.push(edit ?? { changes: [{ from, to, insert }], at: from, offset: insert.length });
	}, true);
	if (!guarded) return null;
	const changes = state.changes(edits.flatMap((e) => e.changes));
	const cursors = edits.map((e) => EditorSelection.cursor(changes.mapPos(e.at, -1) + e.offset));
	return {
		changes,
		selection: ranges.length === cursors.length ? EditorSelection.create(cursors, state.selection.mainIndex) : EditorSelection.single(cursors[0].head),
		effects: tr.effects,
		userEvent: tr.annotation(Transaction.userEvent),
		scrollIntoView: true,
	};
}

/** リンクの文字より右を押している間の、隠れた記号の範囲。マウスは 1 つのため、エディタごとには分けない */
let pressedTail: Span | null = null;

export function setPressedTail(tail: Span | null): void {
	pressedTail = tail;
}

/**
 * Obsidian 1.16 では、リンクの右の空白やアイコンを押した位置が「表示名の末尾」と計算されることがある。
 * 記号を隠していると行末へ移れなくなるため、文字より右を押したかを調べておき、カーソルをリンクの後に置く。
 */
const pressHandler = EditorView.domEventHandlers({
	mousedown(evt, view) {
		setPressedTail(null);
		if (evt.button !== 0) return false;
		const pos = view.posAtCoords({ x: evt.clientX, y: evt.clientY });
		const link = pos === null ? undefined : concealedLinks(view.state, view.state.doc.lineAt(pos)).find((l) => l.text.to === pos);
		const end = link && view.coordsAtPos(link.text.to, -1);
		if (link && end && evt.clientX > end.right) setPressedTail({ from: link.text.to, to: link.to });
		return false;
	},
});

/** 上で調べた範囲をもとに、マウスで置いたカーソル（範囲選択では始点）をリンクの後へ移す */
function movePastTail(tr: Transaction): TransactionSpec | null {
	const tail = pressedTail;
	if (!tail || !tr.selection || tr.docChanged || !tr.isUserEvent("select.pointer")) return null;
	const { ranges, mainIndex } = tr.newSelection;
	if (!ranges.some((r) => r.anchor === tail.from)) return null;
	const moved = ranges.map((r) => (r.anchor !== tail.from ? r : r.empty ? EditorSelection.cursor(tail.to, -1) : EditorSelection.range(tail.to, r.head)));
	return { selection: EditorSelection.create(moved, mainIndex), sequential: true };
}

/** 隠れている記号の途中に置かれたカーソルを、リンクの外側へ移す */
function snapCursor(tr: Transaction): TransactionSpec | null {
	if (!tr.selection && !tr.docChanged) return null;
	const hidden = (l: { from: number; to: number; text?: Span | null }, pos: number) =>
		!!l.text && ((l.from < pos && pos < l.text.from) || (l.text.to < pos && pos < l.to));
	let moved = false;
	const move = (r: SelectionRange): SelectionRange => {
		if (!r.empty) return r;
		const line = tr.newDoc.lineAt(r.head);
		if (!line.text.includes("](") && !line.text.includes("[[")) return r;
		// tr.state の計算は重いため、文字列だけで候補を絞ってから使う
		if (!parseLinks(line.text, true).some((l) => hidden(l, r.head - line.from))) return r;
		const link = concealedLinks(tr.state, tr.state.doc.lineAt(r.head)).find((l) => hidden(l, r.head));
		if (!link) return r;
		moved = true;
		return EditorSelection.cursor(r.head < link.text.from ? link.from : link.to, r.assoc, undefined, r.goalColumn);
	};
	const ranges = tr.newSelection.ranges.map(move);
	return moved ? { selection: EditorSelection.create(ranges, tr.newSelection.mainIndex), sequential: true } : null;
}

const editFilter = EditorState.transactionFilter.of((tr) => {
	const guarded = guardTransaction(tr);
	if (guarded) return guarded;
	const snapped = movePastTail(tr) ?? snapCursor(tr);
	return snapped ? [tr, snapped] : tr;
});

/** コピーする文字列から、途中で切れた記号を取り除く。表示名をすべて含む場合はリンク全体をコピーする */
export function clipboardText(text: string, state: EditorState): string {
	const ranges = state.selection.ranges.filter((r) => !r.empty);
	if (!ranges.length || text !== ranges.map((r) => state.sliceDoc(r.from, r.to)).join(state.lineBreak)) return text;
	return ranges
		.map((r) => {
			let { from, to } = r;
			let head = "";
			let tail = "";
			const last = state.doc.lineAt(to);
			const start = state.doc.lineAt(from);
			for (const l of start.from === last.from ? concealedLinks(state, start) : [...concealedLinks(state, start), ...concealedLinks(state, last)]) {
				if (l.to <= r.from || l.from >= r.to || (r.from <= l.from && l.to <= r.to)) continue;
				const all = r.from <= l.text.from && l.text.to <= r.to;
				// 表示名だけをちょうど選択した場合は、文字としてコピーする
				if (r.from >= l.text.from && r.to <= l.text.to) continue;
				if (all) [from, to] = [Math.min(from, l.from), Math.max(to, l.to)];
				else if (r.from <= l.from) [to, tail] = [l.from, state.sliceDoc(l.text.from, Math.max(l.text.from, r.to))];
				else [from, head] = [l.to, state.sliceDoc(r.from, l.text.to)];
			}
			return head + state.sliceDoc(from, Math.max(from, to)) + tail;
		})
		.join(state.lineBreak);
}

// ------------------------------------------------------------------
// 表示
// ------------------------------------------------------------------

const hide = Decoration.replace({});
// cm-underline は、カーソルが離れているときに Obsidian がリンクに付けるクラス。見た目をそろえるために使う
const nameMark = Decoration.mark({ class: "clickedit-link-text cm-underline" });
const activeMark = Decoration.mark({ class: "clickedit-link-text clickedit-link-active cm-underline" });

class ConcealView {
	decorations: DecorationSet = Decoration.none;
	/** カーソルが途中で止まらない範囲 */
	atomic: DecorationSet = Decoration.none;
	private links: NamedLink[] = [];

	constructor(view: EditorView) {
		this.scan(view);
		this.decorate(view.state);
	}

	update(u: ViewUpdate): void {
		const scan =
			u.docChanged ||
			u.viewportChanged ||
			syntaxTree(u.startState) !== syntaxTree(u.state) ||
			isLivePreview(u.startState) !== isLivePreview(u.state) ||
			u.startState.field(authoringField, false) !== u.state.field(authoringField, false);
		if (scan) this.scan(u.view);
		if (scan || u.selectionSet) this.decorate(u.state);
	}

	private scan(view: EditorView): void {
		this.links = [];
		let end = -1;
		for (const { from, to } of view.visibleRanges) {
			for (let pos = Math.max(from, end + 1); pos <= to; ) {
				const line = view.state.doc.lineAt(pos);
				this.links.push(...concealedLinks(view.state, line));
				end = line.to;
				pos = line.to + 1;
			}
		}
		this.atomic = Decoration.set(
			this.links.flatMap((l) => [hide.range(l.from, l.text.from), hide.range(l.text.to, l.to)])
		);
	}

	private decorate(state: EditorState): void {
		const { ranges } = state.selection;
		// Obsidian は、リンクを囲む太字や隣の要素にカーソルが触れたときにもリンクを展開するため、位置によらず隠す
		this.decorations = Decoration.set(
			this.links
				.flatMap((l) => {
					const active = ranges.some((r) => r.empty && l.text.from <= r.head && r.head <= l.text.to);
					return [hide.range(l.from, l.text.from), (active ? activeMark : nameMark).range(l.text.from, l.text.to), hide.range(l.text.to, l.to)];
				})
		);
	}
}

/** Markdown リンクの記号を隠す拡張 */
export function concealExtension(wiki: boolean): Extension {
	const plugin = ViewPlugin.fromClass(ConcealView, {
		decorations: (v) => v.decorations,
		provide: (p) => EditorView.atomicRanges.of((view) => view.plugin(p)?.atomic ?? Decoration.none),
	});
	return [
		wikiFacet.of(wiki),
		authoringField,
		editFilter,
		Prec.highest(pressHandler),
		Prec.highest(plugin),
		// 古い Obsidian にはないため、存在する場合だけ使う
		EditorView.clipboardOutputFilter?.of(clipboardText) ?? [],
	];
}
