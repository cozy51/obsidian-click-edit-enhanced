import { Extension, Prec } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";

/** Esc で閉じる対象になる、Obsidian の一時的な UI（検索バーは本文と共存するので別扱い） */
const POPUP_SELECTOR = ".suggestion-container, .modal-container, .menu";
/** 閉じたことを検知する対象 */
const CLOSABLE_SELECTOR = `${POPUP_SELECTOR}, .document-search-container`;

/**
 * エディタ内の Esc を、ほかの Esc の処理がすべて見送ったときだけ受け取る拡張。
 *
 * Obsidian のエディタには、強調表示を消すための Esc の割り当てが preventDefault: true で登録されており、
 * 何もしなかった場合でも keydown は必ず defaultPrevented になる。そのため document の keydown からは、
 * 「ほかの機能が Esc を使った」のか「誰も使っていない」のかを区別できない。
 * CodeMirror のキー割り当ては、優先度順に true を返すものが出るまで呼ばれるので、最低の優先度で登録すれば、
 * 補完候補・複数カーソルや選択の解除・検索パネルなどが Esc を使わなかったときだけ呼ばれる。
 */
export function escapeExtension(onEscape: (view: EditorView) => boolean): Extension {
	return Prec.lowest(keymap.of([{ key: "Escape", run: onEscape }]));
}

/**
 * 「いま処理中の Esc で、検索バーやメニューなどが閉じられたか」を判定する。
 *
 * Obsidian は window のキャプチャ段階でこれらを閉じるが、版によってはその後も keydown を止めないため、
 * 同じ Esc がエディタにも届く。届いた時点では既に閉じているので、要素が取り除かれたことを監視して判定する。
 */
export class EscapeGuard {
	private event: KeyboardEvent | null = null;
	private closedAt = -Infinity;
	private readonly observer: MutationObserver;
	private readonly win: Window & typeof globalThis;

	constructor(private readonly doc: Document) {
		this.win = doc.defaultView as Window & typeof globalThis;
		this.observer = new this.win.MutationObserver((records) => this.check(records));
		this.observer.observe(doc.body, { childList: true, subtree: true });
	}

	disconnect(): void {
		this.observer.disconnect();
	}

	/** keydown のキャプチャ段階（エディタより先）で呼ぶ */
	begin(evt: KeyboardEvent): void {
		this.event = evt.key === "Escape" ? evt : null;
	}

	/** この Esc を、閲覧モードに戻る操作として扱ってよいか */
	allows(evt: KeyboardEvent | null = this.event): boolean {
		if (!evt || evt.key !== "Escape") return false;
		// IME 変換中の Esc は変換の取り消しなので無視
		if (evt.isComposing || evt.keyCode === 229) return false;
		if (evt.shiftKey || evt.ctrlKey || evt.metaKey || evt.altKey) return false;
		// 補完候補などが開いている場合はそちらを優先
		if (this.doc.querySelector(POPUP_SELECTOR)) return false;
		this.check(this.observer.takeRecords());
		return this.closedAt < evt.timeStamp;
	}

	private check(records: MutationRecord[]): void {
		for (const record of records) {
			for (const node of Array.from(record.removedNodes)) {
				if (node.nodeType === 1 && (node as Element).matches(CLOSABLE_SELECTOR)) {
					this.closedAt = this.win.performance.now();
					return;
				}
			}
		}
	}
}
