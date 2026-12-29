/**
 * ノート内の見出し・箇条書きの折りたたみ。
 *
 * MarkdownView の現在のモード（currentMode）が持つ getFoldInfo / applyFoldInfo を使う。
 * Obsidian 自身が編集モードと閲覧モードの間で折りたたみ状態を引き継ぐための仕組みで、
 * どちらのモードも「折りたたむ行番号の一覧」という同じ形式で扱える。本文の書き換えは伴わない。
 * 非公開 API のため、存在しない場合は何もせず false を返す。
 */
import { App, MarkdownView, TFile } from "obsidian";

export interface Heading {
	line: number;
	level: number;
}

export interface NoteOutline {
	headings: Heading[];
	/** 子の箇条書きを持つ項目の行 */
	lists: number[];
}

export type NoteFoldOp =
	| { type: "fold" | "unfold"; headings: boolean; lists: boolean }
	/** level より浅い見出しを展開し、level 以下の見出しを折りたたむ（H2 なら H2 の見出しまで見える） */
	| { type: "level"; level: number }
	/** line を含む見出しとその配下 */
	| { type: "fold-section" | "unfold-section"; line: number };

/** Markdown の見出しと箇条書きの行を調べる。編集直後でも正確になるよう、キャッシュではなく本文から求める */
export function parseOutline(text: string): NoteOutline {
	const lines = text.split("\n");
	const headings: Heading[] = [];
	const lists: number[] = [];
	/** 現在の箇条書きの階層（インデント幅と行番号） */
	let stack: { indent: number; line: number; added?: boolean }[] = [];
	let fence: string | null = null;
	let comment = false;
	let math = false;
	let start = 0;

	if (/^---\s*$/.test(lines[0])) {
		const end = lines.findIndex((l, i) => i > 0 && /^---\s*$/.test(l));
		if (end > 0) start = end + 1;
	}
	/** 直前の行が段落の 1 行目なら、下線形式（=== / ---）の見出しになりうる */
	let paragraph = -1;
	for (let i = start; i < lines.length; i++) {
		const line = lines[i];
		const mark = /^\s*(?:(?:[-*+]|\d+[.)])\s+)?(`{3,}|~{3,})(.*)$/.exec(line);
		if (fence) {
			if (mark && mark[1].startsWith(fence) && !mark[2].trim()) fence = null;
			continue;
		}
		if (comment || math) {
			const token = comment ? "%%" : "$$";
			if (line.includes(token)) comment = math = false;
			continue;
		}
		if (mark && !(mark[1][0] === "`" && mark[2].includes("`"))) {
			fence = mark[1];
			paragraph = -1;
			continue;
		}
		if (/^\s*%%/.test(line) && line.split("%%").length % 2 === 0) {
			comment = true;
			continue;
		}
		if (/^\s*\$\$/.test(line) && line.split("$$").length % 2 === 0) {
			math = true;
			continue;
		}

		const atx = /^ {0,3}(#{1,6})(?:\s|$)/.exec(line);
		if (atx) {
			headings.push({ line: i, level: atx[1].length });
			stack = [];
			paragraph = -1;
			continue;
		}
		const setext = /^ {0,3}(=+|-+)\s*$/.exec(line);
		if (setext && paragraph === i - 1 && paragraph >= 0) {
			headings.push({ line: paragraph, level: setext[1][0] === "=" ? 1 : 2 });
			paragraph = -1;
			continue;
		}
		const item = /^(\s*)(?:[-*+]|\d+[.)])(?:\s|$)/.exec(line);
		if (item && !/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
			const indent = width(item[1]);
			while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop();
			const parent = stack[stack.length - 1];
			if (parent && !parent.added) {
				parent.added = true;
				lists.push(parent.line);
			}
			stack.push({ indent, line: i });
			paragraph = -1;
			continue;
		}
		if (!line.trim()) {
			paragraph = -1;
			continue;
		}
		// インデントのない段落で箇条書きは終わる
		if (stack.length && !/^\s/.test(line)) stack = [];
		const plain = !stack.length && paragraph === -1 && !/^(\s{4}|\t|\s*[>|])/.test(line) && (i === start || !lines[i - 1].trim() || lastIsHeading(headings, i - 1));
		paragraph = plain ? i : -1;
	}
	return { headings, lists: lists.sort((a, b) => a - b) };
}

function lastIsHeading(headings: Heading[], line: number): boolean {
	return headings.length > 0 && headings[headings.length - 1].line === line;
}

function width(indent: string): number {
	let n = 0;
	for (const c of indent) n += c === "\t" ? 4 - (n % 4) : 1;
	return n;
}

/** line を含む見出しの範囲（次の同じ階層以上の見出しの直前まで）。見出しより前の行なら null */
export function sectionAt(headings: Heading[], line: number): { from: number; to: number } | null {
	let index = -1;
	headings.forEach((h, i) => {
		if (h.line <= line) index = i;
	});
	if (index === -1) return null;
	const next = headings.slice(index + 1).find((h) => h.level <= headings[index].level);
	return { from: headings[index].line, to: next ? next.line - 1 : Infinity };
}

/** 折りたたまれている行の一覧に操作を適用した結果を返す。対象の見出しがない場合は null */
export function applyOp(outline: NoteOutline, folded: Iterable<number>, op: NoteFoldOp): Set<number> | null {
	const result = new Set(folded);
	const { headings, lists } = outline;
	const set = (line: number, fold: boolean) => (fold ? result.add(line) : result.delete(line));
	switch (op.type) {
		case "fold":
		case "unfold":
			if (op.headings) headings.forEach((h) => set(h.line, op.type === "fold"));
			if (op.lists) lists.forEach((line) => set(line, op.type === "fold"));
			return result;
		case "level":
			headings.forEach((h) => set(h.line, h.level >= op.level));
			return result;
		default: {
			const section = sectionAt(headings, op.line);
			if (!section) return null;
			const inside = (line: number) => line >= section.from && line <= section.to;
			headings.forEach((h) => inside(h.line) && set(h.line, op.type === "fold-section"));
			// 展開するときは、配下の箇条書きもすべて見えるようにする
			if (op.type === "unfold-section") lists.forEach((line) => inside(line) && set(line, false));
			return result;
		}
	}
}

interface FoldInfo {
	folds: { from: number; to: number }[];
	lines: number;
}

interface FoldableMode {
	getFoldInfo(): FoldInfo | null;
	applyFoldInfo(info: FoldInfo): void;
}

function foldableMode(view: MarkdownView): FoldableMode | null {
	const mode = view.currentMode as unknown as Partial<FoldableMode> | undefined;
	return typeof mode?.getFoldInfo === "function" && typeof mode.applyFoldInfo === "function" ? (mode as FoldableMode) : null;
}

/** 操作対象の行。編集モードではカーソルの行、閲覧モードでは画面の一番上に表示されている行 */
export function currentLine(view: MarkdownView, headings: Heading[]): number {
	if (view.getMode() === "source") return view.editor.getCursor().line;
	const line = Math.floor((view.previewMode.getScroll() ?? 0) + 0.01);
	// ノートの先頭を表示していて、まだ見出しがない場合は最初の見出しを対象にする
	return Math.max(line, headings[0]?.line ?? 0);
}

/** Obsidian の設定（エディタ → 見出しの折りたたみ／インデントの折りたたみ）が両方の対象でオフなら true */
function foldingDisabled(app: App, op: NoteFoldOp): boolean {
	const vault = app.vault as unknown as { getConfig?: (key: string) => unknown } | undefined;
	if (typeof vault?.getConfig !== "function" || op.type === "unfold" || op.type === "unfold-section") return false;
	const off = (key: string) => vault.getConfig?.(key) === false;
	const [headings, lists] = op.type === "fold" ? [op.headings, op.lists] : [true, false];
	return (!headings || off("foldHeading")) && (!lists || off("foldIndent"));
}

export type NoteFoldResult = "done" | "no-heading" | "disabled" | "unsupported";

export function foldNote(app: App, view: MarkdownView, makeOp: (outline: NoteOutline) => NoteFoldOp): NoteFoldResult {
	const mode = foldableMode(view);
	if (!mode) return "unsupported";
	const text = view.getViewData();
	const outline = parseOutline(text);
	const current = mode.getFoldInfo();
	const before = current?.folds ?? [];
	const op = makeOp(outline);
	if (foldingDisabled(app, op)) return "disabled";
	const after = applyOp(outline, before.map((f) => f.from), op);
	if (!after) return "no-heading";
	if (after.size === before.length && before.every((f) => after.has(f.from))) return "done";

	const kept = before.filter((f) => after.has(f.from));
	const known = new Set(kept.map((f) => f.from));
	// 折りたたむ範囲の終わりは Obsidian が行から求めるため、開始行だけを渡す
	const added = [...after].filter((line) => !known.has(line)).map((line) => ({ from: line, to: line }));
	const info: FoldInfo = {
		folds: [...kept, ...added].sort((a, b) => a.from - b.from),
		lines: current?.lines ?? text.split("\n").length,
	};
	mode.applyFoldInfo(info);
	// 編集モードでは Obsidian が自動で状態を保存する。閲覧モードでは手動の折りたたみと同じように保存する
	if (view.getMode() === "preview") saveFolds(app, view.file, info);
	return "done";
}

function saveFolds(app: App, file: TFile | null, info: FoldInfo): void {
	const manager = (app as unknown as { foldManager?: { save?: (file: TFile, info: FoldInfo) => void } }).foldManager;
	if (file && typeof manager?.save === "function") manager.save(file, info);
}
