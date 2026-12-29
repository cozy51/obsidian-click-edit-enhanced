/**
 * リンク編集の拡張：記号の非表示、リンクのメニュー（表示・コピー・開く・編集）、編集コマンド。
 *
 * 機能の構成は Link Hover Reveal v0.2.4 を参考にし、このプラグイン用に書き直している。
 * https://github.com/mat-paradela/link-hover-reveal （MIT License, © 2026 Matías Paradela）
 */
import { App, Editor, editorInfoField, Keymap, Notice, Plugin, setIcon } from "obsidian";
import { Extension } from "@codemirror/state";
import { EditorView, ViewPlugin, ViewUpdate } from "@codemirror/view";
import { LINK_ICON } from "./dom";
import { t } from "./i18n";
import { concealedLinks, concealExtension, EditorLink, isLivePreview, linkAt } from "./link-edit-state";
import { parseLinks } from "./last-link-parse";

export interface LinkEditSettings {
	linkEditEnabled: boolean;
	linkEditConceal: boolean;
	linkEditHover: boolean;
	linkEditWiki: boolean;
	/** メニューを表示するまでの時間 (ms) */
	linkEditHoverDelay: number;
}

export const DEFAULT_LINK_EDIT_SETTINGS: LinkEditSettings = {
	linkEditEnabled: false,
	linkEditConceal: true,
	linkEditHover: true,
	linkEditWiki: false,
	linkEditHoverDelay: 300,
};

export const HOVER_DELAY_MAX = 2000;

export function normalizeHoverDelay(value: unknown): number {
	if (typeof value !== "number" || !Number.isFinite(value)) return DEFAULT_LINK_EDIT_SETTINGS.linkEditHoverDelay;
	return Math.min(HOVER_DELAY_MAX, Math.max(0, Math.round(value)));
}

/** 同じ処理を行うプラグイン。有効な場合は、二重に動作しないようこちらを止める */
const CONFLICTING_PLUGIN = "link-hover-reveal";
const LINK_ELEMENT = ".cm-link, .cm-hmd-internal-link, .cm-url, .clickedit-link-text";
/** マウスがリンクから離れて、メニューを閉じるまでの時間 (ms) */
const HIDE_DELAY = 250;
/** スクリプトを実行できる URL は開かない */
const UNSAFE_URL = /^\s*(javascript|data|vbscript):/i;

/** 入力されたリンク先を、Markdown の表記にする */
export function formatDestination(value: string, link: Pick<EditorLink, "wiki">): string {
	const v = value.replace(/[\r\n]+/g, "").trim();
	if (link.wiki) return v;
	if (/^[a-z][a-z0-9+.-]*:/i.test(v)) {
		return v.replace(/[\s<>]/g, (c) => encodeURIComponent(c)).replace(/[()]/g, (c, i, s) => (balanced(s) ? c : c === "(" ? "%28" : "%29"));
	}
	return /[\s()]/.test(v) ? `<${v.replace(/[<>]/g, (c) => encodeURIComponent(c))}>` : v;
}

function balanced(s: string): boolean {
	let depth = 0;
	for (const c of s) {
		if (c === "(") depth++;
		if (c === ")" && --depth < 0) return false;
	}
	return depth === 0;
}

/** 書き換えた後も、同じ位置にリンクとして残るか */
export function isValidReplacement(line: string, link: { from: number; dest: { from: number; to: number } }, insert: string): boolean {
	const next = line.slice(0, link.dest.from) + insert + line.slice(link.dest.to);
	const parsed = parseLinks(next, true).find((l) => l.from === link.from);
	return !!parsed?.dest && parsed.dest.from === link.dest.from && next.slice(parsed.dest.from, parsed.dest.to) === insert;
}

export class LinkEditor {
	/** 登録済みの拡張。設定に合わせて中身を入れ替える */
	private extension: Extension[] = [];
	private popup: LinkPopup | null = null;
	private showTimer: number | null = null;
	/** 文字の編集のために、記号を隠したリンクを押したか */
	private caretPress = false;
	/** 登録済みの拡張が、有効な状態で作られたか */
	private built = false;

	constructor(
		private app: App,
		private getSettings: () => LinkEditSettings,
		/** リンクのメニューからリンクを開いたときに呼ぶ */
		private onOpen: (view: EditorView, pos: number) => void
	) {}

	attach(plugin: Plugin): void {
		this.build();
		plugin.registerEditorExtension(this.extension);
		plugin.registerEvent(this.app.workspace.on("active-leaf-change", () => this.close()));
		// Link Hover Reveal が途中で有効・無効になった場合に追従する
		plugin.registerEvent(
			this.app.workspace.on("layout-change", () => {
				if (this.built !== this.isActive()) this.refresh();
			})
		);
		plugin.register(() => this.close());
		plugin.addCommand({
			id: "edit-link-at-cursor",
			name: t().linkEditCommand,
			editorCheckCallback: (checking, editor) => {
				const view = (editor as Editor & { cm?: EditorView }).cm;
				const link = view && this.isActive() ? linkAt(view.state, view.state.selection.main.head, this.getSettings().linkEditWiki) : null;
				if (!view || !link) return false;
				if (!checking) this.editAtCursor(view, link);
				return true;
			},
		});
	}

	hasConflict(): boolean {
		const { plugins } = this.app as unknown as { plugins?: { enabledPlugins?: Set<string> } };
		return plugins?.enabledPlugins?.has(CONFLICTING_PLUGIN) ?? false;
	}

	private isActive(): boolean {
		return this.getSettings().linkEditEnabled && !this.hasConflict();
	}

	/** 設定の変更を、開いているエディタに反映する */
	refresh(): void {
		this.close();
		this.build();
		this.app.workspace.updateOptions();
	}

	private build(): void {
		const s = this.getSettings();
		this.extension.length = 0;
		this.built = this.isActive();
		if (!this.built) return;
		if (s.linkEditConceal) this.extension.push(concealExtension(s.linkEditWiki));
		this.extension.push(this.popupExtension());
	}

	// ------------------------------------------------------------------
	// クリック（main.ts が登録する共通のイベント処理から呼ばれる）
	// ------------------------------------------------------------------

	/** 記号を隠したリンクの通常のクリックを、文字の編集のためのクリックにする */
	handleMouseDown(evt: MouseEvent): void {
		this.caretPress = false;
		if (!this.isActive()) return;
		const target = evt.target as HTMLElement | null;
		if (!target || typeof target.closest !== "function") return;
		if (this.popup && !this.popup.el.contains(target)) this.close();
		// アイコンには編集する文字がないため、Obsidian の処理に任せてリンクを開く
		if (target.closest(LINK_ICON)) return;
		if (!this.getSettings().linkEditConceal || evt.button !== 0 || evt.ctrlKey || evt.metaKey) return;
		const hit = this.linkFrom(target);
		if (!hit || !concealedLinks(hit.view.state, hit.view.state.doc.lineAt(hit.link.from)).some((l) => l.from === hit.link.from)) return;
		this.caretPress = true;
		// ドラッグできる要素では CodeMirror がカーソルを動かさないため、属性を外す
		target.closest("[draggable]")?.removeAttribute("draggable");
	}

	/** リンクを開かずに終えるクリックか。true の場合、呼び出し元が Obsidian の処理を止める */
	isCaretClick(evt: MouseEvent): boolean {
		return this.caretPress && evt.button === 0;
	}

	private linkFrom(target: HTMLElement): { view: EditorView; link: EditorLink; el: HTMLElement } | null {
		const el = target.closest<HTMLElement>(LINK_ELEMENT);
		const editor = el?.closest<HTMLElement>(".cm-editor");
		const view = editor && EditorView.findFromDOM(editor);
		if (!el || !view || !view.contentDOM.contains(el) || el.closest(".cm-embed-block")) return null;
		const link = linkAt(view.state, view.posAtDOM(el), this.getSettings().linkEditWiki);
		return link ? { view, link, el } : null;
	}

	// ------------------------------------------------------------------
	// メニュー
	// ------------------------------------------------------------------

	private popupExtension(): Extension {
		const owner = this;
		const hover = this.getSettings().linkEditHover;
		return ViewPlugin.fromClass(
			class {
				// 表などのウィジェットの上では CodeMirror がイベントを渡さないため、DOM に直接登録する
				private readonly onOver = (evt: MouseEvent) => {
					// 表のセルなど、入れ子のエディタの中は、そのエディタ側で処理する
					if ((evt.target as HTMLElement).closest(".cm-editor") === this.view.dom) owner.onMouseOver(evt);
				};
				private readonly onLeave = () => owner.onLeave();
				private readonly onScroll = () => {
					owner.cancelShow();
					if (!owner.popup?.editing) owner.close();
				};
				constructor(readonly view: EditorView) {
					if (!hover) return;
					view.dom.addEventListener("mouseover", this.onOver);
					view.dom.addEventListener("mouseleave", this.onLeave);
					view.scrollDOM.addEventListener("scroll", this.onScroll, { passive: true });
				}
				update(u: ViewUpdate): void {
					if (owner.popup?.view === this.view) owner.popup.update(u);
					if (u.docChanged) owner.cancelShow();
					else if (u.selectionSet) owner.onSelect(this.view);
				}
				destroy(): void {
					this.view.dom.removeEventListener("mouseover", this.onOver);
					this.view.dom.removeEventListener("mouseleave", this.onLeave);
					this.view.scrollDOM.removeEventListener("scroll", this.onScroll);
					owner.cancelShow();
					if (owner.popup?.view === this.view) owner.close();
				}
			}
		);
	}

	/**
	 * Obsidian 標準の右クリックメニュー「リンクを編集」は、リンク先の部分を選択する。
	 * 記号を隠していると選択した場所が見えないため、代わりに編集欄を開く。
	 */
	private onSelect(view: EditorView): void {
		const { main } = view.state.selection;
		if (main.empty) return;
		const find = () => concealedLinks(view.state, view.state.doc.lineAt(main.from)).find((l) => l.dest.from === main.from && l.dest.to === main.to);
		if (!find()) return;
		// 更新の処理中は表示位置を測れない。検索バーなどからの選択では、フォーカスを奪わない
		view.dom.ownerDocument.defaultView!.setTimeout(() => {
			const link = view.state.selection.main.eq(main) && view.hasFocus ? find() : undefined;
			if (!link) return;
			view.dispatch({ selection: { anchor: link.text.to } });
			this.editAtCursor(view, link);
		}, 0);
	}

	private onMouseOver(evt: MouseEvent): void {
		const hit = evt.buttons === 0 ? this.linkFrom(evt.target as HTMLElement) : null;
		if (!hit || !isLivePreview(hit.view.state)) return this.onLeave();
		const { view, link, el } = hit;
		if (this.popup?.view === view && this.popup.link.from === link.from) return this.popup.keep();
		if (this.popup?.editing) return;
		this.popup?.closeLater();
		this.cancelShow();
		const { clientX: x, clientY: y } = evt;
		this.showTimer = view.dom.ownerDocument.defaultView!.setTimeout(() => {
			this.showTimer = null;
			if (!el.isConnected) return;
			// 折り返したリンクでは、マウスがある行を基準にする
			const rects = Array.from(el.getClientRects());
			this.show(view, link, rects.find((r) => y >= r.top - 2 && y <= r.bottom + 2 && x >= r.left - 2 && x <= r.right + 2) ?? el.getBoundingClientRect());
		}, this.getSettings().linkEditHoverDelay);
	}

	private onLeave(): void {
		this.cancelShow();
		this.popup?.closeLater();
	}

	private cancelShow(): void {
		if (this.showTimer !== null) window.clearTimeout(this.showTimer);
		this.showTimer = null;
	}

	private editAtCursor(view: EditorView, link: EditorLink): void {
		const { head } = view.state.selection.main;
		const open = () => {
			const rect = view.coordsAtPos(head) ?? view.coordsAtPos(link.text?.from ?? link.dest.from);
			if (rect) this.show(view, link, rect).edit();
		};
		const scroller = view.scrollDOM.getBoundingClientRect();
		const rect = view.coordsAtPos(head);
		if (rect && rect.top >= scroller.top && rect.bottom <= scroller.bottom) return open();
		view.dispatch({ effects: EditorView.scrollIntoView(head, { y: "center" }) });
		view.dom.ownerDocument.defaultView!.setTimeout(open, 50);
	}

	private show(view: EditorView, link: EditorLink, rect: { left: number; top: number; bottom: number }): LinkPopup {
		this.close();
		return (this.popup = new LinkPopup(view, link, rect, {
			open: (l, evt) => this.open(view, l, evt),
			close: () => this.close(),
		}));
	}

	close(): void {
		this.cancelShow();
		const popup = this.popup;
		this.popup = null;
		popup?.destroy();
	}

	private open(view: EditorView, link: EditorLink, evt: MouseEvent): void {
		if (UNSAFE_URL.test(link.target)) {
			new Notice(t().linkEditUnsafe);
			return;
		}
		this.onOpen(view, link.from);
		this.close();
		if (link.url) {
			window.open(link.target, "_blank");
			return;
		}
		let target = link.target;
		if (!link.wiki) {
			try {
				target = decodeURIComponent(target);
			} catch {
				/* % を含むファイル名 */
			}
		}
		const source = view.state.field(editorInfoField, false)?.file?.path ?? "";
		void this.app.workspace.openLinkText(target, source, Keymap.isModEvent(evt));
	}
}

interface PopupActions {
	open(link: EditorLink, evt: MouseEvent): void;
	close(): void;
}

/** リンクの近くに表示する小さなメニュー。本文の配置に影響しないよう body に追加する */
class LinkPopup {
	readonly el: HTMLElement;
	editing = false;
	private readonly doc: Document;
	private timer: number | null = null;

	constructor(
		readonly view: EditorView,
		public link: EditorLink,
		private anchor: { left: number; top: number; bottom: number },
		private actions: PopupActions
	) {
		this.doc = view.dom.ownerDocument;
		this.el = this.doc.body.createDiv({ cls: "clickedit-link-popup" });
		this.el.addEventListener("mouseenter", () => this.keep());
		this.el.addEventListener("mouseleave", () => this.closeLater());
		this.renderActions();
	}

	keep(): void {
		if (this.timer !== null) window.clearTimeout(this.timer);
		this.timer = null;
	}

	closeLater(): void {
		if (this.editing || this.timer !== null) return;
		this.timer = window.setTimeout(() => this.actions.close(), HIDE_DELAY);
	}

	destroy(): void {
		this.keep();
		this.editing = false;
		this.el.remove();
	}

	/** 編集中にほかの変更（同期など）があった場合は、リンクの位置を追う */
	update(u: ViewUpdate): void {
		if (!u.docChanged) return;
		if (!this.editing) {
			// 更新の処理中に DOM を変更しない
			window.setTimeout(() => !this.editing && this.actions.close(), 0);
			return;
		}
		const map = (s: { from: number; to: number }) => ({ from: u.changes.mapPos(s.from, 1), to: u.changes.mapPos(s.to, -1) });
		this.link = { ...this.link, ...map(this.link), dest: map(this.link.dest), text: this.link.text && map(this.link.text) };
	}

	private button(icon: string, label: string, onClick: (evt: MouseEvent) => void): void {
		const btn = this.el.createEl("button", { cls: "clickable-icon", attr: { "aria-label": label, type: "button" } });
		setIcon(btn, icon);
		// エディタや入力欄のフォーカスを維持する
		btn.addEventListener("mousedown", (evt) => evt.preventDefault());
		btn.addEventListener("click", onClick);
	}

	private renderActions(): void {
		const s = t();
		const { target } = this.link;
		this.el.empty();
		this.el.createSpan({ cls: "clickedit-link-popup-url", text: target, attr: { title: target } });
		this.button("copy", s.linkEditCopy, () => void this.copy());
		this.button("external-link", s.linkEditOpen, (evt) => this.actions.open(this.link, evt));
		this.button("pencil", s.linkEditEdit, () => this.edit());
		this.place();
	}

	private async copy(): Promise<void> {
		try {
			await (this.doc.defaultView ?? window).navigator.clipboard.writeText(this.link.target);
			new Notice(t().linkEditCopied);
		} catch (e) {
			console.error("ClickEdit: failed to copy the link", e);
			new Notice(t().linkEditCopyFailed);
		}
	}

	edit(): void {
		const s = t();
		this.keep();
		this.editing = true;
		this.el.empty();
		const input = this.el.createEl("input", {
			type: "text",
			cls: "clickedit-link-popup-input",
			attr: { "aria-label": s.linkEditInput, spellcheck: "false" },
		});
		input.value = this.link.target;
		input.addEventListener("keydown", (evt) => {
			// 日本語入力の変換の確定・取り消しでは、保存も終了もしない
			if (evt.isComposing || evt.keyCode === 229) return;
			if (evt.key !== "Enter" && evt.key !== "Escape") return;
			evt.preventDefault();
			evt.stopPropagation();
			if (evt.key === "Enter") this.save(input.value);
			else this.finish();
		});
		// ほかの場所をクリックした場合は、保存せずに閉じる。別のウィンドウへの切り替えでは閉じない
		input.addEventListener("blur", () => {
			if (this.editing && this.doc.hasFocus()) this.actions.close();
		});
		this.button("check", s.linkEditSave, () => this.save(input.value));
		this.button("x", s.cancel, () => this.finish());
		this.place();
		input.focus();
		input.select();
	}

	private save(value: string): void {
		const { state } = this.view;
		const { link } = this;
		if (value.trim() === link.target) return this.finish();
		const current = link.from <= state.doc.length ? linkAt(state, link.from, true) : null;
		if (!current || current.from !== link.from || current.target !== link.target) {
			new Notice(t().linkEditChanged);
			return this.finish();
		}
		const line = state.doc.lineAt(current.from);
		const insert = formatDestination(value, current);
		const local = { from: current.from - line.from, dest: { from: current.dest.from - line.from, to: current.dest.to - line.from } };
		if (!insert || !isValidReplacement(line.text, local, insert)) {
			new Notice(t().linkEditInvalid);
			return;
		}
		this.editing = false;
		// リンク先の部分だけを書き換え、表示名やタイトルには触れない
		this.view.dispatch({ changes: { ...current.dest, insert }, userEvent: "clickedit.link" });
		this.finish();
	}

	private finish(): void {
		this.actions.close();
		this.view.focus();
	}

	/** リンクの上に表示する。上に収まらない場合は下に表示する */
	private place(): void {
		const win = this.doc.defaultView ?? window;
		const { width, height } = this.el.getBoundingClientRect();
		const gap = 4;
		const top = this.anchor.top - height - gap;
		const left = Math.max(gap, Math.min(this.anchor.left, win.innerWidth - width - gap));
		this.el.style.left = `${left}px`;
		this.el.style.top = `${top >= gap ? top : this.anchor.bottom + gap}px`;
	}
}
