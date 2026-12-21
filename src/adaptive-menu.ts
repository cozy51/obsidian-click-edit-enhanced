/**
 * 右クリックメニューの自動逆順表示。
 *
 * ノート内または左サイドバーで右クリックして表示されたメニューが、カーソルより上方向に展開された場合だけ、
 * 項目の並び順を反転して、先頭項目がカーソルの近くに来るようにする。
 *
 * しくみ:
 * 1. 右クリック（mousedown / contextmenu）の位置と対象要素を記録する。常時監視やポーリングはしない。
 * 2. 公開 API の Menu.showAtPosition / showAtMouseEvent の直後に処理を差し込み、
 *    表示されたメニューの実際の位置（getBoundingClientRect）と右クリック位置から展開方向を判定する。
 *    表示処理と同じタイミング（描画前）に並べ替えるので、ちらつかない。
 * 3. 上方向なら DOM の並びと、キーボード操作に使われる項目配列の並びを両方反転する。
 *
 * メニューの内部構造（menu.dom / menu.items）を認識できない場合や、
 * 表示方向がはっきりしない場合は何もせず、Obsidian 標準の並び順のままにする。
 */
import { Menu, MenuPositionDef, Platform, Plugin, WorkspaceWindow } from "obsidian";
import {
	decideDirection,
	isNearPosition,
	isAdaptiveMenuTarget,
	isRightClickPress,
	pinItemsNearCursor,
	reverseMenuDom,
	sortItemsByDom,
} from "./menu-order";

/** 反転したメニューに付けるクラス（テーマなどから識別できるように） */
export const REVERSED_CLASS = "clickedit-menu-reversed";

/** contextmenu からメニュー表示までの許容時間（スペルチェック候補の取得などで遅れる場合がある） */
const SHOW_TIMEOUT = 1500;
/** 右ボタンを押してから離すまで（Windows では離したときに contextmenu が発生する）の許容時間 */
const HOLD_TIMEOUT = 10000;

interface RightClick {
	doc: Document;
	x: number;
	y: number;
	target: Element | null;
	time: number;
	/** contextmenu イベントまで確認できたか */
	contextMenu: boolean;
}

/** Menu の非公開プロパティ（存在しない場合に備えて、すべて任意） */
interface MenuInternals {
	dom?: unknown;
	items?: unknown;
	selected?: unknown;
	parentMenu?: unknown;
}

type MenuItemLike = { dom?: unknown };

export class AdaptiveMenuOrder {
	private active = false;
	private rightClick: RightClick | null = null;
	private restorers: (() => void)[] = [];
	/** 処理済みのメニュー（同じメニューを二重に判定・反転しない） */
	private handled = new WeakSet<Menu>();
	/** 現在反転しているメニュー（プラグイン無効化時に元へ戻す） */
	private reversed = new Set<Menu>();

	/**
	 * @param isEnabled 自動逆順表示が有効か
	 * @param pinnedTitles カーソルから 2 番目の位置に移動する項目名（空なら移動しない）
	 */
	constructor(private isEnabled: () => boolean, private pinnedTitles: () => string[] = () => []) {}

	/** プラグインの onload から呼ぶ。後始末は plugin の unload で自動的に行われる */
	attach(plugin: Plugin): void {
		this.active = true;
		this.patch("showAtPosition", (menu, args) => this.afterShow(menu, args[0] as MenuPositionDef | undefined));
		this.patch("showAtMouseEvent", (menu, args) => {
			const evt = args[0] as MouseEvent | undefined;
			this.afterShow(menu, evt ? { x: evt.clientX, y: evt.clientY } : undefined);
		});

		this.registerWindow(plugin, window);
		plugin.registerEvent(
			plugin.app.workspace.on("window-open", (win: WorkspaceWindow) => this.registerWindow(plugin, win.win))
		);
		plugin.register(() => this.detach());
	}

	private detach(): void {
		this.active = false;
		this.rightClick = null;
		for (const restore of this.restorers) restore();
		this.restorers = [];
		// 表示中のメニューを元の並び順に戻す
		for (const menu of Array.from(this.reversed)) this.setReversed(menu, false);
		this.reversed.clear();
	}

	private registerWindow(plugin: Plugin, win: Window): void {
		// window のキャプチャ段階で受け取り、メニューを表示する他の処理より先に記録する
		plugin.registerDomEvent(win, "mousedown", (evt) => this.onMouseDown(evt), true);
		plugin.registerDomEvent(win, "contextmenu", (evt) => this.onContextMenu(evt), true);
	}

	private onMouseDown(evt: MouseEvent): void {
		const target = asElement(evt.target);
		if (!isRightClickPress(evt as MouseEvent & { pointerType?: string }, Platform.isMacOS)) {
			this.rightClick = null;
			return;
		}
		this.rightClick = {
			doc: target?.ownerDocument ?? document,
			x: evt.clientX,
			y: evt.clientY,
			target,
			time: Date.now(),
			contextMenu: false,
		};
	}

	private onContextMenu(evt: MouseEvent): void {
		const rc = this.rightClick;
		const target = asElement(evt.target);
		// 右ボタンの押下を伴わない contextmenu（キーボードのメニューキーなど）は対象外
		if (!rc || rc.contextMenu || Date.now() - rc.time > HOLD_TIMEOUT || (target && target.ownerDocument !== rc.doc)) {
			this.rightClick = null;
			return;
		}
		rc.x = evt.clientX;
		rc.y = evt.clientY;
		rc.target = target ?? rc.target;
		rc.time = Date.now();
		rc.contextMenu = true;
	}

	/** Menu.prototype のメソッドの直後に処理を差し込む。無効化時には元に戻す */
	private patch(name: "showAtPosition" | "showAtMouseEvent", after: (menu: Menu, args: unknown[]) => void): void {
		const proto = Menu.prototype as unknown as Record<string, unknown>;
		const original = proto[name];
		if (typeof original !== "function") return;
		// eslint-disable-next-line @typescript-eslint/no-this-alias
		const self = this;
		const wrapper = function (this: Menu, ...args: unknown[]): unknown {
			const result = (original as (...a: unknown[]) => unknown).apply(this, args);
			if (self.active) {
				try {
					after(this, args);
				} catch (e) {
					// 想定外のエラーでもメニュー自体は標準どおり表示されたままにする
					console.error("[ClickEdit Enhanced] adaptive menu order:", e);
				}
			}
			return result;
		};
		proto[name] = wrapper;
		this.restorers.push(() => {
			// 他のプラグインが後から同じメソッドを包んでいる場合は、その連鎖を壊さないよう触らない
			// （このラッパーは active=false で素通りになる）
			if (proto[name] === wrapper) proto[name] = original;
		});
	}

	private afterShow(menu: Menu, pos: { x: number; y: number } | undefined): void {
		if (this.handled.has(menu)) return;
		const rc = this.rightClick;
		if (!rc) return;
		if (Date.now() - rc.time > (rc.contextMenu ? SHOW_TIMEOUT : HOLD_TIMEOUT)) {
			this.rightClick = null;
			return;
		}
		const m = menu as unknown as MenuInternals;
		const dom = m.dom as HTMLElement | undefined;
		// ネイティブメニュー（OS のメニュー）や、構造を認識できない場合は標準動作
		if (!dom || typeof dom.getBoundingClientRect !== "function" || !dom.isConnected) return;
		if (!dom.classList.contains("menu") || dom.ownerDocument !== rc.doc) return;
		// サブメニューは対象外
		if (m.parentMenu) return;
		// 右クリック位置と無関係な位置に出たメニューは逆順表示の対象外
		const near = !pos || isNearPosition(pos, rc);
		const adaptive = near && this.isEnabled() && isAdaptiveMenuTarget(rc.target);
		const pins = this.pinnedTitles();
		if (!adaptive && !pins.length) {
			if (!near) return;
			this.rightClick = null;
			this.handled.add(menu);
			return;
		}

		this.rightClick = null;
		this.handled.add(menu);
		const clickY = rc.y;
		if (adaptive) this.applyDirection(menu, dom, clickY, true);
		// よく使う項目をカーソルから 2 番目の位置へ（右クリックメニューならタブ見出しなども対象）
		if (pins.length) this.pinItems(menu, dom, pins, clickY);
		if (!adaptive) return;
		// 位置が後から補正される場合に備えて、次の描画フレームでもう一度だけ確認する
		const win = dom.ownerDocument.defaultView;
		win?.requestAnimationFrame(() => {
			if (this.active && dom.isConnected) this.applyDirection(menu, dom, clickY, false);
		});
	}

	private applyDirection(menu: Menu, dom: HTMLElement, clickY: number, first: boolean): void {
		const dir = decideDirection(clickY, dom.getBoundingClientRect());
		if (dir === "unknown") {
			// 判定できない場合は通常の並び順（再確認時は、確定済みの状態を変えない）
			if (first) this.setReversed(menu, false);
			return;
		}
		this.setReversed(menu, dir === "up");
	}

	/** 指定した項目を、カーソル側の端から 2 番目の位置へ移動し、キーボード操作の順序も合わせる */
	private pinItems(menu: Menu, dom: HTMLElement, titles: string[], clickY: number): void {
		const m = menu as unknown as MenuInternals;
		const items = m.items;
		// キーボード操作の順序を表示順と一致させられない場合は移動しない
		if (!Array.isArray(items) || !sortItemsByDom(items as MenuItemLike[], dom)) return;
		const cursorAtBottom = decideDirection(clickY, dom.getBoundingClientRect()) === "up";
		if (!pinItemsNearCursor(dom, titles, cursorAtBottom, items as MenuItemLike[])) return;
		syncItemsToDom(menu, dom);
	}

	/** 並び順を反転した状態／通常の状態にする。現在の状態と同じなら何もしない（二重反転の防止） */
	private setReversed(menu: Menu, want: boolean): void {
		const m = menu as unknown as MenuInternals;
		const dom = m.dom as HTMLElement | undefined;
		const current = this.reversed.has(menu);
		if (!dom || current === want) return;
		if (!dom.isConnected && want) return;

		// キーボード操作の順序を表示順と一致させられない場合は反転しない
		const items = m.items;
		if (!Array.isArray(items)) return;
		if (!reverseMenuDom(dom)) return;
		const sorted = sortItemsByDom(items as MenuItemLike[], dom);
		if (!sorted) {
			reverseMenuDom(dom); // 元に戻す
			return;
		}
		const selectedItem = typeof m.selected === "number" ? items[m.selected] : undefined;
		// 他の参照からも同じ配列が見えるよう、配列自体を入れ替えずに中身を並べ替える
		items.splice(0, items.length, ...sorted);
		if (selectedItem !== undefined) m.selected = items.indexOf(selectedItem);

		dom.classList.toggle(REVERSED_CLASS, want);
		if (want) {
			this.reversed.add(menu);
			scrollToEnd(dom);
		} else {
			this.reversed.delete(menu);
		}
		this.pruneClosed();
	}

	/** 閉じられたメニューの記録を捨てる */
	private pruneClosed(): void {
		this.reversed.forEach((menu) => {
			const dom = (menu as unknown as MenuInternals).dom as HTMLElement | undefined;
			if (!dom || !dom.isConnected) this.reversed.delete(menu);
		});
	}
}

/**
 * メニューの項目配列（キーボード操作の順序）を、現在の DOM の表示順に合わせる。
 * 対応が取れない場合は何もしない。
 */
export function syncItemsToDom(menu: Menu, menuEl: Element): void {
	const m = menu as unknown as MenuInternals;
	const items = m.items;
	if (!Array.isArray(items)) return;
	const sorted = sortItemsByDom(items as MenuItemLike[], menuEl);
	if (!sorted) return;
	const selectedItem = typeof m.selected === "number" ? items[m.selected] : undefined;
	items.splice(0, items.length, ...sorted);
	if (selectedItem !== undefined) m.selected = items.indexOf(selectedItem);
}

/**
 * メニュー内にスクロールがある場合、逆順にしたときは末尾（カーソル側）を表示する。
 * 先頭項目（反転後は最下部）が見える状態にして、操作性を保つ。
 */
function scrollToEnd(menuEl: HTMLElement): void {
	const candidates = [menuEl, ...Array.from(menuEl.querySelectorAll<HTMLElement>(":scope > *"))];
	for (const el of candidates) {
		if (el.scrollHeight > el.clientHeight + 1) el.scrollTop = el.scrollHeight;
	}
}

/** イベントの対象を Element として取り出す（別ウィンドウの要素でも動くよう instanceof は使わない） */
function asElement(target: EventTarget | null): Element | null {
	const el = target as Element | null;
	return el && typeof el.closest === "function" ? el : null;
}
