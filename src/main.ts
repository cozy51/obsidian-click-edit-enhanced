import { Editor, MarkdownPostProcessorContext, MarkdownView, Menu, MenuItem, Plugin } from "obsidian";
import { EditorView } from "@codemirror/view";
import { ClickEditSettings, ClickEditSettingTab, DEFAULT_SETTINGS } from "./settings";
import { locateNear, SourcePos } from "./locate";
import { itemRange, renderedText } from "./dom";
import { t } from "./i18n";

/** ダブルクリック時点で取得しておくクリック情報 */
interface ClickInfo {
	/** クリックした文字の Markdown 上の位置（特定できない場合は null） */
	pos: SourcePos | null;
	/** pos が文字単位で特定できたか（false の場合は行のみ推定） */
	exact: boolean;
	/**
	 * スクロール位置合わせの基準となる Y 座標（ビュー上端から）。
	 * クリックした文字の行の中心。文字が特定できない場合はブロック先頭行の中心、またはクリック位置。
	 */
	anchorY: number;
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

		// プラグイン読み込み前に描画済みの閲覧モードは行情報が取れないため、描画し直す
		this.app.workspace.onLayoutReady(() => {
			this.app.workspace.iterateAllLeaves((leaf) => {
				const view = leaf.view;
				if (view instanceof MarkdownView && view.getMode() === "preview") {
					view.previewMode.rerender(true);
				}
			});
		});

		this.registerDocument(document);
		this.registerEvent(
			this.app.workspace.on("window-open", (win) => this.registerDocument(win.doc))
		);

		// 右クリックメニューの先頭に「編集モードを終了」を追加
		this.registerEvent(
			this.app.workspace.on("editor-menu", (menu, editor, info) => {
				if (!this.settings.exitMenuItem && !this.settings.deleteLineMenuItem) return;
				if (!(info instanceof MarkdownView) || info.getMode() !== "source") return;
				this.addTopMenuItems(menu, editor, info);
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

	/**
	 * クリックされた位置を Markdown 上の行・列に変換する。
	 *
	 * 行は公開 API getSectionInfo で得たブロックの先頭行と、リスト項目の data-line
	 * （リスト先頭からの行オフセット）から決める。列は、その行範囲の中だけで
	 * 描画テキストとソースを照合して求める。
	 */
	private captureClick(view: MarkdownView, evt: MouseEvent): ClickInfo {
		const contentTop = view.contentEl.getBoundingClientRect().top;
		const info: ClickInfo = { pos: null, exact: false, anchorY: evt.clientY - contentTop };
		const target = evt.target as HTMLElement;

		try {
			const found = this.findSection(view, target);
			if (!found) {
				console.debug("ClickEdit: section info not found");
				return info;
			}
			const { el: sectionEl } = found;
			const allLines = found.text.split("\n");
			const last = allLines.length - 1;
			const clamp = (n: number) => Math.max(0, Math.min(n, last));
			const sectionStart = clamp(found.lineStart);
			const sectionEnd = Math.max(sectionStart, clamp(found.lineEnd));

			const { rangeStart, rangeEnd, textRoot } = itemRange(sectionEl, target, sectionStart, sectionEnd);

			// まずは行だけ確定させておく（列が求まらなくても行は正しい）
			info.pos = { line: rangeStart, ch: 0 };

			const caret = this.caretFromPoint(target.ownerDocument, evt.clientX, evt.clientY);
			if (caret && textRoot.contains(caret.node)) {
				const { before, all } = renderedText(textRoot, caret.node, caret.offset);
				const pos = locateNear(allLines, rangeStart, rangeEnd, before, all, caret.after, 0);
				if (pos && pos.line >= rangeStart && pos.line <= rangeEnd) {
					info.pos = pos;
					info.exact = true;
					if (caret.rect) info.anchorY = (caret.rect.top + caret.rect.bottom) / 2 - contentTop;
				}
			}
			if (!info.exact) {
				// 行頭を基準にスクロールするので、ブロックの先頭行の高さに合わせる
				const first = this.firstLineRect(textRoot);
				if (first) info.anchorY = (first.top + first.bottom) / 2 - contentTop;
			}
			console.debug(
				"ClickEdit: section",
				sectionStart,
				"-",
				sectionEnd,
				"range",
				rangeStart,
				"-",
				rangeEnd,
				"-> cursor",
				info.pos,
				info.exact ? "(exact)" : "(line only)"
			);
		} catch (e) {
			console.warn("ClickEdit: failed to locate click position", e);
		}
		return info;
	}

	/**
	 * クリックした要素を含む閲覧モードのセクションと、その行範囲を
	 * 公開 API（MarkdownPostProcessorContext.getSectionInfo）で求める。
	 */
	private findSection(
		view: MarkdownView,
		target: HTMLElement
	): { el: HTMLElement; lineStart: number; lineEnd: number; text: string } | null {
		const container = view.previewMode.containerEl;
		const path = view.file?.path;
		for (let n: HTMLElement | null = target; n && n !== container; n = n.parentElement) {
			const ctx = this.sectionContexts.get(n);
			if (!ctx) continue;
			// 埋め込みノートの中のブロックは、表示中のノートの行ではないので飛ばす
			if (path && ctx.sourcePath !== path) continue;
			const sec = ctx.getSectionInfo(n);
			if (!sec) continue;
			if (path && sec.text !== view.data) continue;
			return { el: n, lineStart: sec.lineStart, lineEnd: sec.lineEnd, text: sec.text };
		}
		return null;
	}

	/**
	 * 座標にある文字を求める。
	 * offset はクリックした文字の直前、after は文字の右半分をクリックしたかどうか。
	 */
	private caretFromPoint(
		doc: Document,
		x: number,
		y: number
	): { node: Node; offset: number; after: boolean; rect?: DOMRect } | null {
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
					return { node, offset: i, after: x > rect.left + rect.width / 2, rect };
				}
			}
		}
		if (offset >= len && len > 0) return { node, offset: len - 1, after: true };
		return { node, offset, after: false };
	}

	/** 要素内の最初のテキスト行の矩形 */
	private firstLineRect(root: HTMLElement): DOMRect | null {
		const doc = root.ownerDocument;
		const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
		for (let n = walker.nextNode(); n; n = walker.nextNode()) {
			if (!(n.nodeValue ?? "").trim()) continue;
			const range = doc.createRange();
			range.selectNodeContents(n);
			const rect = Array.from(range.getClientRects()).find((r) => r.height > 0);
			if (rect) return rect;
		}
		return null;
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

		const cmOf = () => {
			const cm = (editor as unknown as { cm?: EditorView }).cm;
			return cm && cm.state && cm.state.doc.lines > line ? cm : null;
		};
		const positions = (cm: EditorView) => {
			const lineInfo = cm.state.doc.line(line + 1);
			return {
				head: lineInfo.from + Math.min(ch, lineInfo.length),
				anchor: lineInfo.from + Math.min(anchorCh, lineInfo.length),
			};
		};

		const apply = (scroll: boolean): void => {
			const cm = cmOf();
			if (cm) {
				const { head, anchor } = positions(cm);
				// まずはおおよその位置へスクロールし（画面外の行は高さが推定値のため）、後で実測して補正する
				const margin = Math.max(0, click.anchorY - this.scrollerOffset(view, cm) - cm.defaultLineHeight / 2);
				cm.dispatch({
					selection: { anchor: head },
					effects: scroll ? EditorView.scrollIntoView(anchor, { y: "start", yMargin: margin }) : [],
				});
				if (!cm.hasFocus) cm.focus();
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

		// 描画後の実際の座標を測り、クリックした文字が切り替え前と同じ高さに来るよう scrollTop を補正する。
		// 補正すると周辺の行が描画されて高さの推定値が実測値に置き換わるため、ずれが収まるまで繰り返す。
		let corrections = 0;
		let headChecked = false;
		const align = (): void => {
			const cm = cmOf();
			// カーソルを見せるためにスクロールした後は、位置合わせで戻さない
			if (!cm || done || headChecked) return;
			cm.requestMeasure({
				read: (v) => {
					const { head, anchor } = positions(v);
					const a = v.coordsAtPos(anchor, 1) ?? v.coordsAtPos(anchor, -1);
					const h = v.coordsAtPos(head, 1) ?? v.coordsAtPos(head, -1);
					return {
						a,
						h,
						contentTop: view.contentEl.getBoundingClientRect().top,
						scroller: v.scrollDOM.getBoundingClientRect(),
					};
				},
				write: ({ a, h, contentTop, scroller }, v) => {
					if (done) return;
					if (!a) {
						// 基準の文字が描画範囲外：おおよその位置へスクロールし直してから再計測
						if (corrections++ < 8) {
							apply(true);
							window.requestAnimationFrame(align);
						}
						return;
					}
					const delta = (a.top + a.bottom) / 2 - contentTop - click.anchorY;
					if (Math.abs(delta) >= 1) {
						const before = v.scrollDOM.scrollTop;
						v.scrollDOM.scrollTop = before + delta;
						// スクロールできた（文書の先頭・末尾で止まっていない）場合は再計測
						if (v.scrollDOM.scrollTop !== before && corrections++ < 8) {
							window.requestAnimationFrame(align);
							return;
						}
					}
					// カーソルが画面外になる場合（長い折り返し行の行末など）は最小限スクロール
					if (!headChecked && h && (h.top < scroller.top || h.bottom > scroller.bottom)) {
						headChecked = true;
						const { head } = positions(v);
						v.dispatch({ effects: EditorView.scrollIntoView(head, { y: "nearest", yMargin: 24 }) });
					}
				},
			});
		};

		// モード切り替え直後は、Obsidian が前回のカーソル位置やスクロール位置を遅れて復元したり、
		// 画像・埋め込みの読み込みで行の高さが後から変わったりする。
		// ユーザーが操作するまでの短い間、位置を監視して確実に反映する。
		const doc = view.containerEl.ownerDocument;
		let done = false;
		let observer: ResizeObserver | null = null;
		const stopEvents = ["keydown", "mousedown", "wheel", "touchstart"];
		const stop = () => {
			done = true;
			observer?.disconnect();
			observer = null;
			for (const type of stopEvents) doc.removeEventListener(type, stop, true);
		};
		for (const type of stopEvents) doc.addEventListener(type, stop, true);

		apply(true);
		align();

		const check = () => {
			if (done) return;
			if (view.getMode() !== "source") return stop();
			if (!isPlaced()) apply(true);
			corrections = 0;
			align();
		};
		window.requestAnimationFrame(check);
		for (const ms of [50, 120, 250, 400, 600, 900, 1300, 1800]) window.setTimeout(check, ms);

		// 画像などの読み込みで内容の高さが変わったら、その都度位置を合わせ直す
		const cm = cmOf();
		const RO = (doc.defaultView as (Window & typeof globalThis) | null)?.ResizeObserver;
		if (cm && RO) {
			observer = new RO(() => check());
			observer.observe(cm.contentDOM);
		}
		window.setTimeout(stop, 2500);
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

	/** 右クリックメニューの先頭に「編集モードを終了」「行を削除」を追加する */
	private addTopMenuItems(menu: Menu, editor: Editor, view: MarkdownView): void {
		const s = t();
		const items: MenuItem[] = [];
		if (this.settings.exitMenuItem) {
			menu.addItem((item) => {
				items.push(item);
				item.setTitle(s.exitMenuItem)
					.setIcon("book-open")
					.setSection("clickedit")
					.onClick(() => void this.exitEdit(view));
			});
		}
		if (this.settings.deleteLineMenuItem) {
			menu.addItem((item) => {
				items.push(item);
				item.setTitle(s.deleteLineMenuItem)
					.setIcon("trash-2")
					// 削除操作なので、文字とアイコンを赤（警告色）で表示する
					.setWarning(true)
					.setSection("clickedit")
					.onClick(() => this.deleteLines(editor));
			});
		}
		if (!items.length) return;

		// メニュー項目の並びの先頭へ移動（非公開 API のため存在確認しながら行う）
		const m = menu as unknown as { items?: unknown[]; sections?: string[] };
		if (Array.isArray(m.items)) {
			const list = m.items;
			for (const item of items) {
				const i = list.indexOf(item);
				if (i >= 0) list.splice(i, 1);
			}
			list.unshift(...items);
		}
		if (Array.isArray(m.sections) && !m.sections.includes("clickedit")) {
			m.sections.unshift("clickedit");
		}

		// メニュー表示後、DOM 上でも先頭に順番どおり配置し、区切り線を入れる
		window.setTimeout(() => {
			const doms = items
				.map((item) => (item as unknown as { dom?: HTMLElement }).dom)
				.filter((d): d is HTMLElement => !!d && !!d.parentElement);
			if (!doms.length) return;
			const parent = doms[0].parentElement as HTMLElement;
			let ref: Element | null = parent.firstElementChild;
			for (const d of doms) {
				if (d !== ref) parent.insertBefore(d, ref);
				ref = d.nextElementSibling;
			}
			const lastDom = doms[doms.length - 1];
			const next = lastDom.nextElementSibling;
			if (next && !next.classList.contains("menu-separator")) {
				const sep = lastDom.ownerDocument.createElement("div");
				sep.className = "menu-separator";
				parent.insertBefore(sep, next);
			}
			// 押し間違いを防ぐため、自分の項目の間にも区切り線を入れる
			for (let i = 0; i < doms.length - 1; i++) {
				const between = doms[i].nextElementSibling;
				if (between === doms[i + 1]) {
					const sep = doms[i].ownerDocument.createElement("div");
					sep.className = "menu-separator";
					parent.insertBefore(sep, doms[i + 1]);
				}
			}
			// 移動により末尾に残った区切り線を取り除く
			const last = parent.lastElementChild;
			if (last && !doms.includes(last as HTMLElement) && last.classList.contains("menu-separator")) last.remove();
		}, 0);
	}

	/**
	 * カーソル（または選択範囲）がある行を削除する。
	 * Ctrl+Shift+K と同じ Obsidian のコマンドを実行し、無ければ自前で削除する。
	 */
	private deleteLines(editor: Editor): void {
		const commands = (this.app as unknown as {
			commands?: { executeCommandById?: (id: string) => boolean };
		}).commands;
		if (commands?.executeCommandById?.("editor:delete-paragraph")) {
			this.moveCursorToLineEnd(editor);
			return;
		}

		const sels = editor.listSelections();
		const ranges = sels
			.map((sel) => {
				const a = Math.min(sel.anchor.line, sel.head.line);
				const b = Math.max(sel.anchor.line, sel.head.line);
				return { from: a, to: b };
			})
			.sort((x, y) => y.from - x.from);
		const last = editor.lastLine();
		for (const { from, to } of ranges) {
			if (to < last) {
				editor.replaceRange("", { line: from, ch: 0 }, { line: to + 1, ch: 0 });
			} else if (from > 0) {
				editor.replaceRange(
					"",
					{ line: from - 1, ch: editor.getLine(from - 1).length },
					{ line: to, ch: editor.getLine(to).length }
				);
			} else {
				editor.replaceRange("", { line: 0, ch: 0 }, { line: to, ch: editor.getLine(to).length });
			}
		}
		this.moveCursorToLineEnd(editor);
	}

	/**
	 * 削除後、カーソルがある行の行末へカーソルを移動する。
	 * その行が空行の場合は、すぐ上の内容がある行の行末へ移動する。
	 */
	private moveCursorToLineEnd(editor: Editor): void {
		let line = Math.min(editor.getCursor().line, editor.lastLine());
		const isBlank = (l: number) => editor.getLine(l).trim() === "";
		if (isBlank(line)) {
			let prev = line - 1;
			while (prev >= 0 && isBlank(prev)) prev--;
			if (prev >= 0) line = prev;
		}
		editor.setCursor({ line, ch: editor.getLine(line).length });
		editor.focus();
	}
}
