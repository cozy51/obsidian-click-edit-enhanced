/**
 * タブを閉じたとき、隣のタブではなく直前まで使用していたタブに戻す。
 *
 * タブの閉じ方（×ボタン・Ctrl+W・中クリック・コマンドなど）にかかわらず、Obsidian は最後に
 * WorkspaceLeaf.detach() を呼び、タブグループが次に表示するタブ（隣のタブ）を決める。
 * アクティブなタブの切り替えやフォーカスは、その少し後に「グループが表示しているタブ」に対して行われる。
 * そのため、detach() の直後に表示するタブだけを選び直し、残りは Obsidian 本体の処理に任せる。
 * タイマーで後から切り替える方法と違い、隣のタブが一瞬表示されることも、ほかのペインから
 * フォーカスを奪うこともない。
 *
 * 公開 API だけでは実現できない箇所:
 * - WorkspaceLeaf.prototype.detach の差し替え（detach 自体は公開 API）。閉じる直前を知るイベントがないため。
 *   無効化時に元へ戻す。
 * - WorkspaceTabs の children / currentTab / selectTab。表示中のタブの判定と変更に使う。
 *   これらがなくなった場合は何もせず、Obsidian 標準の動作になる。
 *
 * アイデアの元: Close and Switch to Recent Tab（Xzhi, MIT License）
 * https://github.com/github-xzhi/obsidian-close-and-switch-to-recent-tab
 */
import { App, Platform, Plugin, WorkspaceLeaf } from "obsidian";
import { t } from "./i18n";

export interface RecentTabSettings {
	returnToRecentTab: boolean;
	/** 記憶するタブの最大数（使用中のタブは含まない） */
	tabHistoryLimit: number;
}

export const TAB_HISTORY_MIN = 1;
export const TAB_HISTORY_MAX = 100;
export const TAB_HISTORY_DEFAULT = 30;

/** 保存された値を有効な範囲の整数にする。数値でなければ初期値 */
export function normalizeHistoryLimit(value: unknown): number {
	if (typeof value !== "number" || !Number.isFinite(value)) return TAB_HISTORY_DEFAULT;
	return Math.min(TAB_HISTORY_MAX, Math.max(TAB_HISTORY_MIN, Math.round(value)));
}

/** タブグループ（WorkspaceTabs）の非公開メンバー */
interface TabGroup {
	children: WorkspaceLeaf[];
	currentTab: number;
	selectTab(leaf: WorkspaceLeaf): void;
}

function tabGroupOf(leaf: WorkspaceLeaf): TabGroup | null {
	const group = leaf.parent as unknown as Partial<TabGroup> | null;
	if (!group || !Array.isArray(group.children)) return null;
	if (typeof group.currentTab !== "number" || typeof group.selectTab !== "function") return null;
	return group as TabGroup;
}

function isShownTab(leaf: WorkspaceLeaf): boolean {
	const group = tabGroupOf(leaf);
	return !!group && group.children[group.currentTab] === leaf;
}

export class RecentTabSwitcher {
	/**
	 * 使用したタブ（新しい順）。同じファイルを複数のタブで開いていても区別できるよう、タブ自体を記録する。
	 * 閉じたタブは detach の時点で取り除くため、参照が残り続けることはない。
	 */
	private history: WorkspaceLeaf[] = [];
	/** 専用コマンドの実行中は、設定がオフでも直前のタブに戻す */
	private forced = false;

	constructor(private app: App, private getSettings: () => RecentTabSettings) {}

	attach(plugin: Plugin): void {
		const { workspace } = this.app;
		this.watchDetach(plugin);
		plugin.registerEvent(workspace.on("active-leaf-change", (leaf) => this.record(leaf)));
		// 起動時・有効化時にすでに表示されているタブも、使用したタブとして扱う
		workspace.onLayoutReady(() => {
			const current = workspace.getMostRecentLeaf();
			workspace.iterateAllLeaves((leaf) => {
				if (leaf !== current && !this.history.includes(leaf) && isShownTab(leaf)) this.record(leaf);
			});
			this.record(current);
		});
		plugin.addCommand({
			id: "close-tab-and-return-to-recent",
			name: t().closeAndReturnCommand,
			checkCallback: (checking) => {
				const leaf = this.leafToClose();
				if (!leaf) return false;
				if (!checking) this.closeAndReturn(leaf);
				return true;
			},
		});
	}

	private watchDetach(plugin: Plugin): void {
		const proto = WorkspaceLeaf.prototype;
		const original = proto.detach;
		let enabled = true;
		const switcher = this;
		const wrapper = function (this: WorkspaceLeaf): void {
			// 判定に失敗しても、タブを閉じる操作は必ず行う
			const select = enabled ? switcher.prepare(this) : null;
			original.call(this);
			select?.();
		};
		proto.detach = wrapper;
		plugin.register(() => {
			enabled = false;
			this.history = [];
			// 後から他のプラグインが差し替えている場合は、それを壊さないようそのままにする（以後は素通しになる）
			if (proto.detach === wrapper) proto.detach = original;
		});
	}

	/** 閉じる直前の状態から戻り先を決め、閉じた後に実行する処理を返す */
	private prepare(closing: WorkspaceLeaf): (() => void) | null {
		try {
			const target = this.findTarget(closing);
			const index = this.history.indexOf(closing);
			if (index !== -1) this.history.splice(index, 1);
			const group = target && tabGroupOf(target);
			if (!target || !group) return null;
			return () => {
				try {
					group.selectTab(target);
				} catch (e) {
					console.error("ClickEdit: failed to return to the recent tab", e);
				}
			};
		} catch (e) {
			console.error("ClickEdit: failed to find the recent tab", e);
			return null;
		}
	}

	/** 同じタブグループで直前に使用していたタブ。標準の動作に任せる場合は null */
	private findTarget(closing: WorkspaceLeaf): WorkspaceLeaf | null {
		const settings = this.getSettings();
		if (!settings.returnToRecentTab && !this.forced) return null;
		// 背後のタブを閉じるときは、表示中のタブが変わらないので何もしない
		if (!isShownTab(closing)) return null;
		return (
			this.history
				.filter((leaf) => leaf !== closing)
				.slice(0, settings.tabHistoryLimit)
				.find((leaf) => leaf.parent === closing.parent) ?? null
		);
	}

	private record(leaf: WorkspaceLeaf | null): void {
		// サイドバーのパネルは、メイン領域のタブの履歴を押し出さないよう記録しない
		if (!leaf?.parent || this.isInSidebar(leaf)) return;
		this.history = [leaf, ...this.history.filter((l) => l !== leaf)].slice(0, this.getSettings().tabHistoryLimit + 1);
	}

	private isInSidebar(leaf: WorkspaceLeaf): boolean {
		const root: unknown = leaf.getRoot();
		return root === this.app.workspace.leftSplit || root === this.app.workspace.rightSplit;
	}

	/** 専用コマンドで閉じるタブ。サイドバーの操作中は、パネルではなくメイン領域のタブを閉じる */
	private leafToClose(): WorkspaceLeaf | null {
		const { workspace } = this.app;
		const leaf = workspace.activeLeaf;
		return leaf && this.isInSidebar(leaf) ? workspace.getMostRecentLeaf(workspace.rootSplit) : leaf;
	}

	private closeAndReturn(leaf: WorkspaceLeaf): void {
		// 標準の Ctrl+W と同じく、ピン留めしたタブは閉じずにピン留めを外す
		if (!Platform.isPhone && leaf.getViewState().pinned) {
			leaf.setPinned(false);
			return;
		}
		this.forced = true;
		try {
			leaf.detach();
		} finally {
			this.forced = false;
		}
	}
}
