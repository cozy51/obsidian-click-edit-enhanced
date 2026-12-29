/**
 * テスト用の最小限の obsidian モジュール。Menu の表示処理と、Plugin のイベント登録だけを模す。
 * 実際の Obsidian と同様に、メニュー項目は .menu > .menu-group > .menu-item の構造で、
 * セクションの切れ目に .menu-separator が入る。キーボードの上下キーは items 配列の順で選択が移動する。
 */
import { StateField } from "@codemirror/state";

export const Platform = { isMacOS: false, isDesktopApp: true, isPhone: false };

export class TFile {
	name: string;
	extension: string;
	constructor(public path: string) {
		this.name = path.split("/").pop()!;
		this.extension = this.name.includes(".") ? this.name.split(".").pop()! : "";
	}
}

export class TFolder {
	children: (TFile | TFolder)[] = [];
	name: string;
	constructor(public path: string, public parent: TFolder | null = null) {
		this.name = path.split("/").pop()!;
		parent?.children.push(this);
	}
	isRoot(): boolean {
		return this.path === "/";
	}
}

export class FileSystemAdapter {}

/** 表示した通知の記録 */
export const notices: string[] = [];
export class Notice {
	constructor(message: string) {
		notices.push(message);
	}
}

export interface MenuPositionDef {
	x: number;
	y: number;
}

export class MenuItem {
	dom: HTMLElement;
	section = "";
	clicked = 0;
	constructor(doc: Document) {
		this.dom = doc.createElement("div");
		this.dom.className = "menu-item";
		this.dom.addEventListener("click", () => this.clicked++);
	}
	setTitle(title: string): this {
		this.dom.textContent = title;
		return this;
	}
	setSection(section: string): this {
		this.section = section;
		return this;
	}
	setDisabled(v: boolean): this {
		this.dom.classList.toggle("is-disabled", v);
		return this;
	}
}

/** テストから差し替えるための、メニュー表示位置の計算（既定はカーソルの下） */
export const layout = {
	place(_menu: HTMLElement, pos: MenuPositionDef, height: number): { top: number } {
		return { top: pos.y };
	},
	itemHeight: 20,
};

export class Menu {
	static doc: Document;
	dom: HTMLElement;
	items: MenuItem[] = [];
	selected = -1;
	parentMenu: Menu | null = null;
	/** OS のネイティブメニューとして表示する（DOM を使わない） */
	native = false;
	constructor() {
		this.dom = Menu.doc.createElement("div");
		this.dom.className = "menu";
	}
	addItem(cb: (item: MenuItem) => unknown): this {
		const item = new MenuItem(Menu.doc);
		cb(item);
		this.items.push(item);
		return this;
	}
	showAtMouseEvent(evt: MouseEvent): this {
		return this.showAtPosition({ x: evt.clientX, y: evt.clientY });
	}
	showAtPosition(pos: MenuPositionDef, doc: Document = Menu.doc): this {
		if (this.native) return this;
		// セクションごとにグループ化して描画
		let group: HTMLElement | null = null;
		let section: string | null = null;
		for (const item of this.items) {
			if (item.section !== section) {
				if (group) this.dom.appendChild(doc.createElement("div")).className = "menu-separator";
				group = this.dom.appendChild(doc.createElement("div"));
				group.className = "menu-group";
				section = item.section;
			}
			group!.appendChild(item.dom);
		}
		const height = this.items.length * layout.itemHeight;
		doc.body.appendChild(this.dom);
		const { top } = layout.place(this.dom, pos, height);
		this.dom.getBoundingClientRect = () =>
			({ top, bottom: top + height, height, left: pos.x, right: pos.x + 100, width: 100, x: pos.x, y: top }) as DOMRect;
		return this;
	}
	hide(): this {
		this.dom.remove();
		return this;
	}
	/** 実際の Obsidian と同様、items 配列の順に選択を移動する */
	onArrowDown(): void {
		this.selected = Math.min(this.selected + 1, this.items.length - 1);
	}
	onArrowUp(): void {
		this.selected = Math.max(this.selected - 1, 0);
	}
	onEnter(): void {
		this.items[this.selected]?.dom.click();
	}
}

export class Plugin {
	private cleanups: (() => void)[] = [];
	app = { workspace: { on: () => ({}) } };
	registerDomEvent(el: EventTarget, type: string, cb: (evt: Event) => void, options?: boolean): void {
		el.addEventListener(type, cb, options);
		this.cleanups.push(() => el.removeEventListener(type, cb, options));
	}
	registerEvent(): void {}
	register(cb: () => void): void {
		this.cleanups.push(cb);
	}
	unload(): void {
		for (const c of this.cleanups) c();
		this.cleanups = [];
	}
}

export type WorkspaceWindow = { win: Window };

/**
 * タブ（WorkspaceLeaf）。実際の Obsidian と同様、detach は親のタブグループから自身を取り除く。
 * タブグループ側の動作は test/recent-tab.test.ts で模している。
 */
export class WorkspaceLeaf {
	parent: { removeChild(leaf: WorkspaceLeaf): void } | null = null;
	detach(): void {
		this.parent?.removeChild(this);
	}
}

/** src/main.ts を読み込むために必要な最小限の代替 */
export class MarkdownView {}
export class MarkdownRenderChild {
	constructor(public containerEl: HTMLElement) {}
}
export const editorInfoField = {};
export const editorLivePreviewField = StateField.define<boolean>({ create: () => true, update: (v) => v });
export const Keymap = { isModEvent: () => false };
export const setIcon = () => undefined;
export const getLinkpath = (link: string) => link.split("#")[0];
export class Modal {}
export class PluginSettingTab {}
export class FuzzySuggestModal {}
export class Setting {}
export const getLanguage = () => "ja";
