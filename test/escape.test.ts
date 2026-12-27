import { JSDOM } from "jsdom";
import type { Extension } from "@codemirror/state";

let failed = 0;
function eq(name: string, actual: unknown, expected: unknown) {
	const ok = JSON.stringify(actual) === JSON.stringify(expected);
	if (!ok) failed++;
	console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : ` -> got ${JSON.stringify(actual)}, expected ${JSON.stringify(expected)}`}`);
}

const dom = new JSDOM("<!doctype html><body></body>", { pretendToBeVisual: true });
const { window } = dom;
const { document } = window;
// CodeMirror は読み込み時にブラウザのグローバル変数を参照するため、先に用意してから読み込む
for (const key of ["window", "document", "navigator", "MutationObserver", "Node", "HTMLElement", "requestAnimationFrame", "cancelAnimationFrame", "getComputedStyle"]) {
	Object.defineProperty(globalThis, key, { value: (window as unknown as Record<string, unknown>)[key], configurable: true });
}

async function main() {
	const { EditorSelection, EditorState } = await import("@codemirror/state");
	const { EditorView, keymap } = await import("@codemirror/view");
	const { MarkdownView } = await import("./obsidian-stub");
	const { escapeExtension } = await import("../src/escape");
	const { default: ClickEditPlugin } = await import("../src/main");

	/** Obsidian 本体の Esc の割り当て。何もしなくても必ず preventDefault される（1.7.7 / 1.12.7 / 1.16.2 で同じ） */
	const obsidianKeymap = keymap.of([{ key: "Escape", run: () => false, preventDefault: true }]);
	/** 複数カーソルの解除（@codemirror/commands の simplifySelection 相当） */
	const simplify = keymap.of([
		{
			key: "Escape",
			run: (v) => {
				if (v.state.selection.ranges.length < 2) return false;
				v.dispatch({ selection: EditorSelection.single(v.state.selection.main.head) });
				return true;
			},
		},
	]);

	const setup = (extra: Extension = [], vim = false) => {
		document.body.innerHTML = "";
		const contentEl = document.body.appendChild(document.createElement("div"));
		const view = Object.assign(new MarkdownView(), {
			mode: "source",
			contentEl,
			getMode() {
				return this.mode;
			},
			leaf: {
				getViewState: () => ({ type: "markdown", state: { mode: "source" } }),
				setViewState: async (s: { state: { mode: string } }) => void (view.mode = s.state.mode),
			},
		});
		const plugin = new (ClickEditPlugin as unknown as new () => any)();
		const cleanups: (() => void)[] = [];
		plugin.app = {
			workspace: { getActiveViewOfType: () => view },
			vault: { getConfig: (k: string) => k === "vimMode" && vim },
		};
		plugin.register = (cb: () => void) => cleanups.push(cb);
		plugin.registerDomEvent = (el: EventTarget, type: string, cb: EventListener, opt?: AddEventListenerOptions) => {
			el.addEventListener(type, cb, opt);
			cleanups.push(() => el.removeEventListener(type, cb, opt));
		};
		plugin.registerDocument(document);
		const cm = new EditorView({
			parent: contentEl,
			state: EditorState.create({
				doc: "one\ntwo",
				extensions: [
					// 登録順が先でも、ほかの Esc の処理が優先されること
					escapeExtension((v) => plugin.onEditorEscape(v)),
					EditorState.allowMultipleSelections.of(true),
					obsidianKeymap,
					simplify,
					extra,
				],
			}),
		});
		const press = (init: KeyboardEventInit = {}, target: Element = cm.contentDOM) => {
			const evt = new window.KeyboardEvent("keydown", { key: "Escape", keyCode: 27, bubbles: true, cancelable: true, ...init });
			// jsdom の timeStamp は Date.now() なので、ブラウザと同じ performance.now() 基準にそろえる
			Object.defineProperty(evt, "timeStamp", { value: window.performance.now() });
			target.dispatchEvent(evt);
			return evt;
		};
		const add = (cls: string) => {
			const el = document.body.appendChild(document.createElement("div"));
			el.className = cls;
			return el;
		};
		const done = () => {
			cm.destroy();
			cleanups.forEach((c) => c());
		};
		return { view, plugin, cm, contentEl, press, add, done };
	};

	{
		const t = setup();
		const evt = t.press();
		eq("本体が preventDefault していても Esc で閲覧モードに戻る", [t.view.mode, evt.defaultPrevented], ["preview", true]);
		t.done();
	}
	{
		const t = setup();
		t.plugin.settings.escapeToReading = false;
		t.press();
		eq("設定がオフなら戻らない", t.view.mode, "source");
		t.done();
	}
	{
		const t = setup();
		t.cm.dispatch({ selection: EditorSelection.create([EditorSelection.cursor(0), EditorSelection.cursor(5)]) });
		t.press();
		eq("複数カーソルは解除だけ行う", [t.cm.state.selection.ranges.length, t.view.mode], [1, "source"]);
		t.press();
		eq("解除後の Esc で戻る", t.view.mode, "preview");
		t.done();
	}
	{
		let open = true;
		const t = setup(keymap.of([{ key: "Escape", run: () => open && !(open = false) }]));
		t.press();
		eq("エディタ内の検索パネルなどを閉じる Esc では戻らない", [open, t.view.mode], [false, "source"]);
		t.done();
	}
	{
		const t = setup([], true);
		t.press();
		eq("Vim モードでは戻らない", t.view.mode, "source");
		t.done();
	}
	for (const init of [{ isComposing: true }, { keyCode: 229 }, { shiftKey: true }, { ctrlKey: true }, { altKey: true }, { metaKey: true }]) {
		const t = setup();
		t.press(init);
		eq(`戻らない: ${JSON.stringify(init)}`, t.view.mode, "source");
		t.done();
	}
	for (const cls of ["suggestion-container", "modal-container", "menu"]) {
		const t = setup();
		const el = t.add(cls);
		t.press();
		eq(`表示中は戻らない: ${cls}`, t.view.mode, "source");
		el.remove();
		await new Promise((r) => setTimeout(r, 5));
		t.press();
		eq(`閉じた後の Esc で戻る: ${cls}`, t.view.mode, "preview");
		t.done();
	}
	for (const cls of ["document-search-container", "modal-container", "menu"]) {
		const t = setup();
		const el = t.add(cls);
		// Obsidian は window のキャプチャ段階で閉じるが、keydown を止めない版がある
		const close = () => el.remove();
		window.addEventListener("keydown", close, { capture: true, once: true });
		t.press();
		eq(`同じ Esc で閉じたときは戻らない: ${cls}`, [el.isConnected, t.view.mode], [false, "source"]);
		await new Promise((r) => setTimeout(r, 5));
		t.press();
		eq(`次の Esc で戻る: ${cls}`, t.view.mode, "preview");
		t.done();
	}
	{
		const t = setup();
		const field = t.contentEl.appendChild(document.createElement("div"));
		const evt = t.press({}, field);
		eq("エディタ以外の要素からの Esc でも戻る", [t.view.mode, evt.defaultPrevented], ["preview", true]);
		t.done();
	}
	{
		const t = setup();
		const field = t.contentEl.appendChild(document.createElement("input"));
		field.addEventListener("keydown", (e) => e.preventDefault());
		t.press({}, field);
		eq("入力欄が Esc を使ったときは戻らない", t.view.mode, "source");
		t.done();
	}

	console.log(failed ? `${failed} failed` : "all passed");
	process.exit(failed ? 1 : 0);
}
void main();
