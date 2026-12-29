/**
 * Markdown からリンクを取り出し、「最後にクリックしたリンク」の記録と対応付ける純粋関数群。
 * DOM や Obsidian API には依存しない。
 *
 * リンクの表記・リンク先の正規化・URL の抽出規則は、Last Clicked Link v1.1.0（cozy51）の実装をもとにしている。
 * https://github.com/cozy51/obsidian-last-clicked-link
 */

/** Markdown 上のリンク 1 か所 */
export interface NoteLink {
	/** Markdown の表記そのもの（[[ノート|別名]] など） */
	raw: string;
	/** リンク先（パス・見出し・URL） */
	target: string;
	/** 閲覧ビューで表示される文字列（おおよその値。空白と装飾記号を除く） */
	label: string;
	web: boolean;
	/** ノート先頭からの文字位置（改行は 1 文字として数える） */
	from: number;
	to: number;
	/** 0 始まりの行番号 */
	line: number;
	/** 表示名の範囲。表示名を持たない形式（[[ノート]]・URL の直接記述）では undefined */
	text?: { from: number; to: number };
	/** リンク先の範囲。<> で囲まれている場合は、それも含む。URL の直接記述では undefined */
	dest?: { from: number; to: number };
}

/** 保存する記録。同じ表記が複数あっても区別でき、編集で位置が変わっても探し直せる情報を持つ */
export interface LinkRecord {
	raw: string;
	/** 直前・直後の文字列 */
	before: string;
	after: string;
	/** 同じ表記のリンクの中で何番目か（0 始まり）と、その総数 */
	nth: number;
	same: number;
	/** すべてのリンクの中で何番目か（0 始まり）と、その総数 */
	index: number;
	total: number;
	/** 記録した日時 */
	time: number;
}

/** 記録する前後の文字数 */
const CONTEXT = 32;
/** 出現順が同じリンクを同じ箇所とみなすために必要な、前後の一致文字数 */
const STRONG_MATCH = 12;

const WEB = /^https?:\/\//i;
export const SCHEME = /^[a-z][a-z0-9+.-]*:/i;

const TOKENS = new RegExp(
	[
		// Wiki リンク・埋め込み
		/(?<wikiEmbed>!)?\[\[(?<wiki>[^[\]\n]+)\]\]/,
		// Markdown リンク・画像
		/(?<image>!)?\[(?<text>(?:\\.|[^[\]\\\n]|\[[^[\]\n]*\])*)\]\([ \t]*(?:<(?<angled>[^<>\n]+)>|(?<dest>(?:\\.|[^\s()<>\\]|\([^()\s<>]*\))+))(?:[ \t]+(?:"[^"\n]*"|'[^'\n]*'|\([^()\n]*\)))?[ \t]*\)/,
		// <https://…>
		/<(?<auto>https?:\/\/[^<>\s]+)>/,
		// 直接記述の URL
		/(?<bare>https?:\/\/[^\s<>`"|[\]]+)/,
	]
		.map((r) => r.source)
		.join("|"),
	"gi"
);

const blank = (s: string) => s.replace(/[^\n]/g, " ");

/** リンクとして表示されない部分（プロパティ・コード・コメント）を、文字位置を保ったまま空白にする */
function maskHidden(text: string): string {
	const lines = text.split("\n");
	let i = 0;
	if (/^---\s*$/.test(lines[0])) {
		const end = lines.findIndex((l, n) => n > 0 && /^---\s*$/.test(l));
		for (; i <= end; i++) lines[i] = blank(lines[i]);
	}
	let fence = "";
	for (; i < lines.length; i++) {
		const m = lines[i].match(/^(?:\s|>|[-*+]\s|\d+[.)]\s)*(`{3,}|~{3,})(.*)$/);
		if (fence) {
			if (m && m[1][0] === fence[0] && m[1].length >= fence.length && !m[2].trim()) fence = "";
			lines[i] = blank(lines[i]);
		} else if (m && !(m[1][0] === "`" && m[2].includes("`"))) {
			fence = m[1];
			lines[i] = blank(lines[i]);
		}
	}
	return lines.join("\n").replace(/(`+)(?!`)[^\n]*?[^`\n]\1(?!`)|<!--[\s\S]*?-->|%%[\s\S]*?%%/g, blank);
}

/** 直接記述の URL の末尾から、URL に含まれない句読点と閉じ括弧を取り除く */
function trimBareUrl(url: string): string {
	let extra = (url.match(/\)/g) ?? []).length - (url.match(/\(/g) ?? []).length;
	url = url.replace(/[.,;:!?]+$/, "");
	while (extra > 0 && url.endsWith(")")) {
		url = url.slice(0, -1).replace(/[.,;:!?]+$/, "");
		extra--;
	}
	return url;
}

/** 表示文字列の比較用に、空白と装飾記号を取り除く */
export function normalizeLabel(s: string): string {
	return s.replace(/[\s*_~=`\\]/g, "");
}

export function normalizeNewlines(text: string): string {
	return text.includes("\r") ? text.replace(/\r\n?/g, "\n") : text;
}

/**
 * ノート内のリンクを、出現順に返す。埋め込みと画像は含まない。
 * @param anyScheme mailto: など、HTTP(S) 以外の URL も含める
 */
export function parseLinks(source: string, anyScheme = false): NoteLink[] {
	const text = normalizeNewlines(source);
	const links: NoteLink[] = [];
	if (!text.includes("[") && !/https?:\/\//i.test(text)) return links;
	const masked = maskHidden(text);
	let line = 0;
	let counted = 0;
	TOKENS.lastIndex = 0;
	for (let m = TOKENS.exec(masked); m; m = TOKENS.exec(masked)) {
		const g = m.groups!;
		const from = m.index;
		const prev = masked[from - 1] ?? "";
		if (prev === "\\") {
			TOKENS.lastIndex = from + 1;
			continue;
		}
		if (g.wikiEmbed || g.image) continue;

		let to = from + m[0].length;
		let target: string;
		let label: string;
		let nameRange: NoteLink["text"];
		let dest: NoteLink["dest"];
		if (g.wiki !== undefined) {
			const pipe = g.wiki.search(/\\?\|/);
			target = (pipe < 0 ? g.wiki : g.wiki.slice(0, pipe)).trim();
			label = pipe < 0 ? target.replace(/^#/, "").replace(/#/g, ">") : g.wiki.slice(pipe).replace(/^\\?\|/, "");
			const start = from + 2 + (g.wiki.length - g.wiki.trimStart().length);
			dest = { from: start, to: start + target.length };
			if (pipe >= 0) nameRange = { from: from + 2 + g.wiki.indexOf("|") + 1, to: to - 2 };
		} else if (g.text !== undefined) {
			target = g.angled ?? g.dest;
			// コードを含む表示名もそのまま比較できるよう、元の文字列から取り出す
			nameRange = { from: from + 1, to: from + 1 + g.text.length };
			label = text.slice(nameRange.from, nameRange.to);
			const start = nameRange.to + 2 + /^[ \t]*/.exec(masked.slice(nameRange.to + 2, to))![0].length;
			dest = { from: start, to: start + target.length + (g.angled ? 2 : 0) };
		} else if (g.auto) {
			target = label = g.auto;
		} else {
			// HTML の属性値や単語の一部は対象外
			if (/[=\w"'/]/.test(prev)) continue;
			target = label = trimBareUrl(g.bare);
			to = from + target.length;
		}
		const web = g.wiki === undefined && WEB.test(target);
		if (!target || (!anyScheme && !web && g.wiki === undefined && SCHEME.test(target))) continue;

		for (; counted < from; counted++) if (text[counted] === "\n") line++;
		links.push({ raw: text.slice(from, to), target, label: normalizeLabel(label), web, from, to, line, text: nameRange, dest });
	}
	return links;
}

/** 表記の違い（エスケープ・URL エンコード・Unicode の正規化）を吸収した、リンク先の比較用の値 */
export function targetKey(target: string, web: boolean): string | null {
	const s = target.trim().replace(/\\([|()[\]])/g, "$1");
	if (web) {
		try {
			const url = new URL(s.replace(/&amp;/gi, "&"));
			return url.protocol === "http:" || url.protocol === "https:" ? "web:" + url.href : null;
		} catch {
			return null;
		}
	}
	let path = s;
	try {
		path = decodeURIComponent(s);
	} catch {
		/* % を含むファイル名 */
	}
	return "note:" + path.normalize("NFC");
}

export function createRecord(text: string, links: NoteLink[], link: NoteLink, time: number): LinkRecord {
	const same = links.filter((l) => l.raw === link.raw);
	return {
		raw: link.raw,
		before: text.slice(Math.max(0, link.from - CONTEXT), link.from),
		after: text.slice(link.to, link.to + CONTEXT),
		nth: same.indexOf(link),
		same: same.length,
		index: links.indexOf(link),
		total: links.length,
		time,
	};
}

/** 同じ箇所を指す記録か（日時は比較しない） */
export function sameRecord(a: LinkRecord, b: LinkRecord): boolean {
	return (
		a.raw === b.raw &&
		a.before === b.before &&
		a.after === b.after &&
		a.nth === b.nth &&
		a.same === b.same &&
		a.index === b.index &&
		a.total === b.total
	);
}

/** 記録の前後の文字列が、リンクの前後とどれだけ一致するか */
function contextScore(text: string, link: NoteLink, rec: LinkRecord): number {
	let score = 0;
	const { before, after } = rec;
	for (let i = 1; i <= before.length && before[before.length - i] === text[link.from - i]; i++) score++;
	for (let i = 0; i < after.length && after[i] === text[link.to + i]; i++) score++;
	return score;
}

/**
 * 記録したリンクを現在のノートから探す。
 *
 * 同じ表記のリンクのうち、前後の文字列が最もよく一致するものを選び、同点なら出現順が近いものを選ぶ。
 * 同じ表記の数が減っている場合は、別名の編集やリンク先の名称変更で表記が変わったリンクも候補にする。
 */
export function resolveRecord(source: string, links: NoteLink[], rec: LinkRecord): NoteLink | null {
	const text = normalizeNewlines(source);
	const best = (items: NoteLink[], order: number) => {
		let found: NoteLink | null = null;
		let score = -1;
		let distance = 0;
		items.forEach((link, i) => {
			const s = contextScore(text, link, rec);
			const d = Math.abs(i - order);
			if (s > score || (s === score && d < distance)) [found, score, distance] = [link, s, d];
		});
		return { link: found as NoteLink | null, score };
	};

	const same = links.filter((l) => l.raw === rec.raw);
	const nearest = best(same, rec.nth);
	if (same.length && same.length >= rec.same) return nearest.link;

	// 同じ表記の数が減った場合は、記録したリンク自体が書き換えられたか、削除された可能性がある。
	// 表記の異なる候補も含めて比べ、前後の半分以上が一致するものだけを採用する
	const half = (rec.before.length + rec.after.length) / 2;
	const [old] = parseLinks(rec.raw);
	const key = old && targetKey(old.target, old.web);
	const edited = best(key ? links.filter((l) => l.raw !== rec.raw && targetKey(l.target, l.web) === key) : [], rec.nth);
	const found = edited.score > nearest.score ? edited : nearest;
	if (found.link && found.score >= half) return found.link;

	// リンク先の名称変更では、前後にある同じリンクも書き換わるため、出現順と前後の一部の一致で判断する
	const at = links.length === rec.total && !same.length ? links[rec.index] : undefined;
	return at && contextScore(text, at, rec) >= Math.min(STRONG_MATCH, half * 2) ? at : null;
}

/** 描画されたリンク（a 要素）の情報 */
export interface RenderedLink {
	target: string;
	label: string;
	web: boolean;
}

/**
 * 描画されたリンクと Markdown 上のリンクを、同じリンク先どうしで出現順に対応付ける。
 * 数が合わない場合（ほかのプラグインが追加したリンクなど）は、表示文字列も同じものどうしで対応付け、
 * それでも合わなければ、誤った箇所を選ばないよう対応なし（null）とする。
 */
export function pairRendered(rendered: RenderedLink[], links: NoteLink[]): (NoteLink | null)[] {
	const result: (NoteLink | null)[] = rendered.map(() => null);
	const group = <T>(items: T[], key: (item: T) => string | null) => {
		const map = new Map<string, T[]>();
		for (const item of items) {
			const k = key(item);
			if (k === null) continue;
			const list = map.get(k);
			if (list) list.push(item);
			else map.set(k, [item]);
		}
		return map;
	};
	const indexes = rendered.map((_, i) => i);
	const sources = group(links, (l) => targetKey(l.target, l.web));
	for (const [key, items] of group(indexes, (i) => targetKey(rendered[i].target, rendered[i].web))) {
		const candidates = sources.get(key) ?? [];
		if (candidates.length === items.length) {
			items.forEach((i, n) => (result[i] = candidates[n]));
			continue;
		}
		const byLabel = group(candidates, (l) => l.label);
		for (const [label, sub] of group(items, (i) => normalizeLabel(rendered[i].label))) {
			const matches = byLabel.get(label);
			if (matches?.length === sub.length) sub.forEach((i, n) => (result[i] = matches[n]));
		}
	}
	return result;
}
