import { MarkdownPostProcessorContext, MarkdownView, Menu, MenuItem, Plugin } from "obsidian";
import { EditorView } from "@codemirror/view";
import { ClickEditSettings, ClickEditSettingTab, DEFAULT_SETTINGS } from "./settings";
import { locateNear, nearestContentLine, SourcePos } from "./locate";
import { t } from "./i18n";

/** ダブルクリック時点で取得しておくクリック情報 */
interface ClickInfo {
	/** クリックした文字の Markdown 上の位置（特定できない場合は null） */
	pos: SourcePos | null;
	/** pos が文字単位で特定できたか（false の場合は行のみ推定） */
	exact: boolean;
	/** クリック位置の、ビュー上端からの Y 座標（スクロール維持用） */
	offsetY: number;
}

/** 閲覧モードの描画セクション（Obsidian の非公開 API） */
interface PreviewSection {
	el: HTMLElement;
	lineStart: number;
	lineEnd: number;
}

/** トリプルクリック判定のためにダブルクリック動作を保留する時間 (ms) */
const TRIPLE_CLICK_WAIT = 350;

/** 「操作用の要素」とみなす要素 */
const INTERACTIVE_SELECTOR = [
	"a",
	"button",
	"input",
	"textarea",
	"select",
	"option",
	"label",
	"summary",
	"iframe",
	"video",
	"audio",
	"[contenteditable='true']",
	"[role='button']",
	".clickable-icon",
	".collapse-indicator",
	".heading-collapse-indicator",
	".list-collapse-indicator",
	".callout-fold",
	".task-list-item-checkbox",
	".copy-code-button",
	".metadata-container",
	".frontmatter-container",
	".internal-query",
	".block-language-dataview",
	".footnote-backref",
].join(",");

const CODE_SELECTOR = "code, pre, .HyperMD-codeblock";

export default class ClickEditPlugin extends Plugin {
	settings: ClickEditSettings = { ...DEFAULT_SETTINGS };

	private pendingTimer: number | null = null;
	private pendingClick: ClickInfo | null = null;
	/** 閲覧モードの各セクション要素と、その描画コンテキスト（行番号の取得に使う） */
	private sectionContexts = new WeakMap<HTMLElement, MarkdownPostProcessorContext>();

	async onload(): Promise<void> {
		await this.loadSettings();
		this.addSettingTab(new ClickEditSettingTab(this.app, this));

		// 閲覧モードの各セクションについて、公開 API getSectionInfo で行番号を取得できるよう記録する
		this.registerMarkdownPostProcessor((el, ctx) => {
			this.sectionContexts.set(el, ctx);
		});

		this.registerDocument(document);
		this.registerEvent(
			this.app.workspace.on("window-open", (win) => this.registerDocument(win.doc))
		);

		// 右クリックメニューの先頭に「編集モードを終了」を追加
		this.registerEvent(
			this.app.workspace.on("editor-menu", (menu, _editor, info) => {
				if (!this.settings.exitMenuItem) return;
				if (!(info instanceof MarkdownView) || info.getMode() !== "source") return;
				this.addExitMenuItem(menu, info);
			})
		);
	}

	onunload(): void {
		this.clearPending();
	}

	async loadSettings(): Promise<void> {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	private registerDocument(doc: Document): void {
		this.registerDomEvent(doc, "click", (evt) => this.onClick(evt));
		this.registerDomEvent(doc, "keydown", (evt) => this.onKeyDown(evt));
	}

	// ------------------------------------------------------------------
	// 閲覧モード → 編集モード
	// ------------------------------------------------------------------

	private onClick(evt: MouseEvent): void {
		if (evt.button !== 0 || evt.detail < 2) return;
		if (evt.shiftKey || evt.ctrlKey || evt.metaKey || evt.altKey) return;

		const s = this.settings;
		if (!s.doubleClickToEdit && !s.tripleClickForSource) return;

		const target = evt.target as HTMLElement | null;
		if (!target || typeof target.closest !== "function") return;

		const view = this.findPreviewView(target);
		if (!view) {
			this.clearPending();
			return;
		}
		if (s.ignoreInteractive && target.closest(INTERACTIVE_SELECTOR)) return;
		if (s.ignoreCodeBlocks && target.closest(CODE_SELECTOR)) return;

		if (evt.detail === 2) {
			// DOM が切り替わる前に、クリック位置を取得しておく
			const click = this.captureClick(view, evt);
			if (s.tripleClickForSource) {
				// 3 回目のクリックを待ってから動作を決める
				this.clearPending();
				this.pendingClick = click;
				this.pendingTimer = window.setTimeout(() => {
					this.pendingTimer = null;
					this.pendingClick = null;
					if (s.doubleClickToEdit) void this.enterEdit(view, click, s.editMode === "source");
				}, TRIPLE_CLICK_WAIT);
			} else {
				void this.enterEdit(view, click, s.editMode === "source");
			}
		} else if (evt.detail === 3 && s.tripleClickForSource) {
			const click = this.pendingClick ?? this.captureClick(view, evt);
			this.clearPending();
			void this.enterEdit(view, click, true);
		}
	}

	private clearPending(): void {
		if (this.pendingTimer !== null) window.clearTimeout(this.pendingTimer);
		this.pendingTimer = null;
		this.pendingClick = null;
	}

	/** target を含む、閲覧モードの MarkdownView を探す */
	private findPreviewView(target: HTMLElement): MarkdownView | null {
		for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
			const view = leaf.view;
			if (!(view instanceof MarkdownView)) continue;
			if (view.getMode() !== "preview") continue;
			if (view.previewMode.containerEl.contains(target)) return view;
		}
		return null;
	}

	/** クリックされた位置を Markdown 上の行・列に変換する */
	private captureClick(view: MarkdownView, evt: MouseEvent): ClickInfo {
		const offsetY = evt.clientY - view.contentEl.getBoundingClientRect().top;
		const info: ClickInfo = { pos: null, exact: false, offsetY };
		const target = evt.target as HTMLElement;

		try {
			const found = this.findSection(view, target);
			if (!found) return info;
			const { el: sectionEl, text } = found;
			const allLines = text.split("\n");
			const last = allLines.length - 1;
			const lineStart = Math.max(0, Math.min(found.lineStart, last));
			const lineEnd = Math.max(lineStart, Math.min(found.lineEnd, last));
			const section = { el: sectionEl };

			// 1. クリックした文字から、文字単位で特定する
			const caret = this.caretFromPoint(target.ownerDocument, evt.clientX, evt.clientY);
			if (caret && section.el.contains(caret.node)) {
				const range = target.ownerDocument.createRange();
				range.setStart(section.el, 0);
				range.setEnd(caret.node, caret.offset);
				const pos = locateNear(
					allLines,
					lineStart,
					lineEnd,
					range.toString(),
					section.el.textContent ?? "",
					caret.after
				);
				if (pos) {
					console.debug("ClickEdit:", found.source, "lines", lineStart, "-", lineEnd, "-> cursor", pos);
					info.pos = pos;
					info.exact = true;
					return info;
				}
			}

			// 2. 特定できない場合は、セクション内の縦位置から行を推定する（空行は避ける）
			const rect = section.el.getBoundingClientRect();
			const ratio = rect.height > 0 ? (evt.clientY - rect.top) / rect.height : 0;
			const n = lineEnd - lineStart + 1;
			const estimate = lineStart + Math.floor(Math.max(0, Math.min(0.999, ratio)) * n);
			info.pos = { line: nearestContentLine(allLines, lineStart, lineEnd, estimate), ch: 0 };
			console.debug("ClickEdit:", found.source, "lines", lineStart, "-", lineEnd, "-> estimated line", info.pos.line);
		} catch (e) {
			console.warn("ClickEdit: failed to locate click position", e);
		}
		return info;
	}

	/**
	 * クリックした要素を含む閲覧モードのセクションと、その行範囲を求める。
	 * 公開 API（MarkdownPostProcessorContext.getSectionInfo）を優先し、
	 * 取得できない場合のみ内部の renderer.sections を使う。
	 */
	private findSection(
		view: MarkdownView,
		target: HTMLElement
	): { el: HTMLElement; lineStart: number; lineEnd: number; text: string; source: string } | null {
		const container = view.previewMode.containerEl;
		for (let n: HTMLElement | null = target; n && n !== container; n = n.parentElement) {
			const ctx = this.sectionContexts.get(n);
			if (!ctx) continue;
			const sec = ctx.getSectionInfo(n);
			if (sec) {
				return { el: n, lineStart: sec.lineStart, lineEnd: sec.lineEnd, text: sec.text, source: "sectionInfo" };
			}
		}

		const renderer = (view.previewMode as unknown as { renderer?: { sections?: PreviewSection[] } }).renderer;
		const sections = renderer?.sections;
		if (!Array.isArray(sections)) return null;
		const sec = sections.find((x) => x.el && x.el.contains(target) && typeof x.lineStart === "number");
		if (!sec) return null;
		return {
			el: sec.el,
			lineStart: sec.lineStart,
			lineEnd: typeof sec.lineEnd === "number" ? sec.lineEnd : sec.lineStart,
			text: view.data,
			source: "renderer",
		};
	}

	/**
	 * 座標にある文字を求める。
	 * offset はクリックした文字の直前、after は文字の右半分をクリックしたかどうか。
	 */
	private caretFromPoint(
		doc: Document,
		x: number,
		y: number
	): { node: Node; offset: number; after: boolean } | null {
		let node: Node | null = null;
		let offset = 0;
		const d = doc as Document & {
			caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
		};
		if (typeof d.caretRangeFromPoint === "function") {
			const r = d.caretRangeFromPoint(x, y);
			if (r) {
				node = r.startContainer;
				offset = r.startOffset;
			}
		} else if (typeof d.caretPositionFromPoint === "function") {
			const p = d.caretPositionFromPoint(x, y);
			if (p) {
				node = p.offsetNode;
				offset = p.offset;
			}
		}
		if (!node) return null;
		if (node.nodeType !== Node.TEXT_NODE) return { node, offset, after: false };

		const len = (node as Text).length;
		const range = doc.createRange();
		// キャレットの前後の文字のうち、実際に座標を含む文字を採用する
		for (const i of [offset, offset - 1]) {
			if (i < 0 || i >= len) continue;
			range.setStart(node, i);
			range.setEnd(node, i + 1);
			for (const rect of Array.from(range.getClientRects())) {
				if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
					return { node, offset: i, after: x > rect.left + rect.width / 2 };
				}
			}
		}
		if (offset >= len && len > 0) return { node, offset: len - 1, after: true };
		return { node, offset, after: false };
	}

	/** クリック情報と設定から、カーソルを置く位置を求める */
	private targetCursor(lines: string[], click: ClickInfo): { line: number; ch: number; anchorCh: number } | null {
		const pos = click.pos;
		if (!pos || !lines.length) return null;
		const line = Math.max(0, Math.min(pos.line, lines.length - 1));
		const len = lines[line].length;
		let ch: number;
		switch (this.settings.cursorPosition) {
			case "line-start":
				ch = 0;
				break;
			case "click":
				ch = click.exact ? Math.min(pos.ch, len) : len;
				break;
			case "line-end":
			default:
				// 折り返し表示に関係なく、Markdown 上の論理的な行末
				ch = len;
		}
		// スクロールの基準は「クリックした文字」。クリックした行が同じ高さに来るようにする
		const anchorCh = click.exact ? Math.min(pos.ch, len) : 0;
		return { line, ch, anchorCh };
	}

	/** 編集モードに切り替え、カーソルとスクロール位置を反映する */
	private async enterEdit(view: MarkdownView, click: ClickInfo, source: boolean): Promise<void> {
		if (view.getMode() !== "preview") return;
		// 閲覧モードでのダブルクリックによる単語選択を解除
		view.containerEl.ownerDocument.getSelection()?.removeAllRanges();

		const target = this.targetCursor(view.data.split("\n"), click);
		const leaf = view.leaf;
		const vs = leaf.getViewState();
		// 2 番目の引数（一時状態）でカーソル位置を渡し、
		// Obsidian が前回のカーソル位置を復元するのではなく、この位置を使うようにする
		const eState = target
			? { cursor: { from: { line: target.line, ch: target.ch }, to: { line: target.line, ch: target.ch } } }
			: undefined;
		await leaf.setViewState({ ...vs, state: { ...(vs.state ?? {}), mode: "source", source } }, eState);
		if (leaf.view !== view || view.getMode() !== "source") return;
		this.placeCursor(view, click);
	}

	private placeCursor(view: MarkdownView, click: ClickInfo): void {
		const editor = view.editor;
		const lineCount = () => editor.lineCount();
		const compute = () => {
			const lines: string[] = [];
			for (let i = 0; i < lineCount(); i++) lines.push(editor.getLine(i));
			return this.targetCursor(lines, click);
		};
		const target = compute();
		if (!target) {
			editor.focus();
			return;
		}
		const { line, ch, anchorCh } = target;

		const apply = (scroll: boolean): void => {
			const cm = (editor as unknown as { cm?: EditorView }).cm;
			if (cm && cm.state && cm.state.doc.lines > line) {
				const lineInfo = cm.state.doc.line(line + 1);
				const head = lineInfo.from + Math.min(ch, lineInfo.length);
				const scrollPos = lineInfo.from + Math.min(anchorCh, lineInfo.length);
				const margin = Math.max(0, click.offsetY - this.scrollerOffset(view, cm) - cm.defaultLineHeight / 2);
				cm.dispatch({
					selection: { anchor: head },
					effects: scroll ? EditorView.scrollIntoView(scrollPos, { y: "start", yMargin: margin }) : [],
				});
				if (!cm.hasFocus) cm.focus();
				// カーソルが画面外になる場合（長い折り返し行の行末など）は最小限スクロール
				if (scroll) cm.dispatch({ effects: EditorView.scrollIntoView(head, { y: "nearest", yMargin: 24 }) });
				return;
			}
			editor.setCursor({ line, ch });
			if (scroll) editor.scrollIntoView({ from: { line, ch: 0 }, to: { line, ch } }, true);
			editor.focus();
		};
		const isPlaced = () => {
			const cur = editor.getCursor();
			return cur.line === line && cur.ch === ch;
		};

		apply(true);

		// モード切り替え直後は、Obsidian が前回のカーソル位置やスクロール位置を
		// 遅れて復元することがある。ユーザーが操作するまでの短い間、位置を監視して確実に反映する。
		const doc = view.containerEl.ownerDocument;
		let done = false;
		const stop = () => {
			done = true;
			doc.removeEventListener("keydown", stop, true);
			doc.removeEventListener("mousedown", stop, true);
		};
		doc.addEventListener("keydown", stop, true);
		doc.addEventListener("mousedown", stop, true);

		const check = () => {
			if (done) return;
			if (view.getMode() !== "source") return stop();
			if (!isPlaced()) apply(true);
		};
		window.requestAnimationFrame(check);
		for (const ms of [50, 120, 250, 400, 600]) window.setTimeout(check, ms);
		window.setTimeout(stop, 650);
	}

	/** ビュー上端からエディタのスクロール領域上端までの距離 */
	private scrollerOffset(view: MarkdownView, cm: EditorView): number {
		return cm.scrollDOM.getBoundingClientRect().top - view.contentEl.getBoundingClientRect().top;
	}

	// ------------------------------------------------------------------
	// 編集モード → 閲覧モード
	// ------------------------------------------------------------------

	private onKeyDown(evt: KeyboardEvent): void {
		if (!this.settings.escapeToReading) return;
		if (evt.key !== "Escape" || evt.defaultPrevented) return;
		// IME 変換中の Esc は変換の取り消しなので無視
		if (evt.isComposing || evt.keyCode === 229) return;
		if (evt.shiftKey || evt.ctrlKey || evt.metaKey || evt.altKey) return;

		const view = this.app.workspace.getActiveViewOfType(MarkdownView);
		if (!view || view.getMode() !== "source") return;
		const target = evt.target as Node | null;
		if (!target || !view.contentEl.contains(target)) return;
		// Vim モードでは Esc はノーマルモードへの切り替えに使われる
		if ((this.app.vault as unknown as { getConfig?: (k: string) => unknown }).getConfig?.("vimMode")) return;
		// 補完候補などのポップアップが開いている場合はそちらを優先
		if (view.containerEl.ownerDocument.querySelector(".suggestion-container, .modal-container")) return;

		evt.preventDefault();
		void this.exitEdit(view);
	}

	private async exitEdit(view: MarkdownView): Promise<void> {
		if (view.getMode() !== "source") return;
		const leaf = view.leaf;
		const vs = leaf.getViewState();
		await leaf.setViewState({ ...vs, state: { ...(vs.state ?? {}), mode: "preview" } });
	}

	// ------------------------------------------------------------------
	// 右クリックメニュー
	// ------------------------------------------------------------------

	private addExitMenuItem(menu: Menu, view: MarkdownView): void {
		let added: MenuItem | null = null;
		menu.addItem((item) => {
			added = item;
			item
				.setTitle(t().exitMenuItem)
				.setIcon("book-open")
				.setSection("clickedit")
				.onClick(() => void this.exitEdit(view));
		});
		if (!added) return;
		const item: MenuItem = added;

		// メニュー項目の並びの先頭へ移動（非公開 API のため存在確認しながら行う）
		const m = menu as unknown as { items?: unknown[]; sections?: string[] };
		if (Array.isArray(m.items)) {
			const i = m.items.indexOf(item);
			if (i > 0) {
				m.items.splice(i, 1);
				m.items.unshift(item);
			}
		}
		if (Array.isArray(m.sections) && !m.sections.includes("clickedit")) {
			m.sections.unshift("clickedit");
		}

		// メニュー表示後、DOM 上でも先頭に配置し、区切り線を入れる
		window.setTimeout(() => {
			const dom = (item as unknown as { dom?: HTMLElement }).dom;
			const parent = dom?.parentElement;
			if (!dom || !parent) return;
			if (parent.firstElementChild !== dom) parent.insertBefore(dom, parent.firstElementChild);
			const next = dom.nextElementSibling;
			if (next && !next.classList.contains("menu-separator")) {
				const sep = dom.ownerDocument.createElement("div");
				sep.className = "menu-separator";
				parent.insertBefore(sep, next);
			}
			// 移動により末尾に残った区切り線を取り除く
			const last = parent.lastElementChild;
			if (last && last !== dom && last.classList.contains("menu-separator")) last.remove();
		}, 0);
	}
}
