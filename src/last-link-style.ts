/**
 * 最終クリックリンクの強調表示の見た目。
 *
 * リンクの文字色はテーマのものを維持するため、読みにくくならないよう背景色と線の色の側を調整する。
 * 明るいテーマ用と暗いテーマ用の値を CSS 変数として要素に渡し、どちらを使うかは styles.css が決める。
 */

export type LastLinkStyle = "background" | "underline" | "outline" | "background-underline" | "background-outline";
export const LAST_LINK_STYLES: LastLinkStyle[] = ["background", "underline", "outline", "background-underline", "background-outline"];
/** 淡い黄色 */
export const DEFAULT_LAST_LINK_COLOR = "#fff3a3";

export const LAST_LINK_CLASS = "clickedit-last-link";

type RGB = [number, number, number];
const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [0, 0, 0];
/** Obsidian 標準の暗いテーマの背景色 */
const DARK: RGB = [30, 30, 30];

export function normalizeColor(value: unknown): string {
	return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : DEFAULT_LAST_LINK_COLOR;
}

export function normalizeStyle(value: unknown): LastLinkStyle {
	return LAST_LINK_STYLES.includes(value as LastLinkStyle) ? (value as LastLinkStyle) : "background";
}

const parse = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
/** a に b を ratio の割合で混ぜる */
const mix = (a: RGB, b: RGB, ratio: number): RGB => a.map((v, i) => Math.round(v + (b[i] - v) * ratio)) as RGB;

/** 相対輝度（WCAG） */
export function luminance(rgb: number[]): number {
	const [r, g, b] = rgb.map((v) => {
		const c = v / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return r * 0.2126 + g * 0.7152 + b * 0.0722;
}

const contrast = (a: RGB, b: RGB) => {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};

/** 重ねた結果がリンクの文字を妨げない明るさになるまで、背景色を透過させる */
function background(color: RGB, base: RGB, readable: (l: number) => boolean): string {
	let alpha = 1;
	while (alpha > 0.1 && !readable(luminance(mix(base, color, alpha)))) alpha -= 0.05;
	return `rgba(${color.join(", ")}, ${alpha.toFixed(2)})`;
}

/** 下線・枠線が背景に埋もれないよう、十分な差が付くまで濃く（暗いテーマでは明るく）する */
function lineColor(color: RGB, base: RGB, toward: RGB): string {
	let c = color;
	for (let r = 0.05; r <= 1 && contrast(c, base) < 3; r += 0.05) c = mix(color, toward, r);
	return `rgb(${c.join(", ")})`;
}

/** 要素に設定する CSS 変数 */
export function highlightVars(hex: string): Record<string, string> {
	const color = parse(normalizeColor(hex));
	return {
		"--clickedit-link-bg-light": background(color, WHITE, (l) => l >= 0.75),
		"--clickedit-link-bg-dark": background(color, DARK, (l) => l <= 0.055),
		"--clickedit-link-line-light": lineColor(color, WHITE, BLACK),
		"--clickedit-link-line-dark": lineColor(color, DARK, WHITE),
	};
}

export function highlightClasses(style: LastLinkStyle): string[] {
	return [LAST_LINK_CLASS, ...style.split("-").map((part) => `${LAST_LINK_CLASS}-${part}`)];
}
