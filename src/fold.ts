/**
 * 折りたたみ・展開機能のコマンド・右クリックメニュー・起動時の処理。
 * パネルの操作は fold-panel.ts、ノート内の操作は fold-note.ts にある。
 */
import { App, FuzzySuggestModal, MarkdownView, Menu, MenuItem, Notice, Plugin, TFolder } from "obsidian";
import {
	anyExpanded,
	anyFolderExpanded,
	excludeMatcher,
	expandAncestors,
	PANEL_TYPES,
	panelViews,
	PanelType,
	selectedFolders,
	setFolders,
	setPanel,
} from "./fold-panel";
import { currentLine, foldNote, NoteFoldOp, NoteOutline } from "./fold-note";
import { t } from "./i18n";

export interface FoldSettings {
	foldEnabled: boolean;
	foldFileExplorer: boolean;
	foldTags: boolean;
	foldSearch: boolean;
	foldBookmarks: boolean;
	foldHeadings: boolean;
	foldLists: boolean;
	foldMenu: boolean;
	foldOnStartup: boolean;
	/** 起動時に開いておくフォルダの階層数（0 はすべて折りたたむ） */
	foldStartupLevel: number;
	/** 一括操作の対象外とするフォルダ（1 行に 1 つ） */
	foldExcludedFolders: string;
}

export const FOLD_LEVEL_MAX = 10;
/** コマンドとして登録する階層の数 */
const COMMAND_LEVELS = 5;

export const DEFAULT_FOLD_SETTINGS: FoldSettings = {
	foldEnabled: true,
	foldFileExplorer: true,
	foldTags: true,
	foldSearch: true,
	foldBookmarks: true,
	foldHeadings: true,
	foldLists: true,
	foldMenu: true,
	foldOnStartup: false,
	foldStartupLevel: 0,
	foldExcludedFolders: "",
};

const PANEL_SETTING: Record<PanelType, "foldFileExplorer" | "foldTags" | "foldSearch" | "foldBookmarks"> = {
	"file-explorer": "foldFileExplorer",
	tag: "foldTags",
	search: "foldSearch",
	bookmarks: "foldBookmarks",
};

type PanelAction = "collapse" | "expand" | "toggle";

export class FoldController {
	constructor(private app: App, private getSettings: () => FoldSettings) {}

	attach(plugin: Plugin): void {
		this.addPanelCommands(plugin);
		this.addFolderCommands(plugin);
		this.addNoteCommands(plugin);
		plugin.registerEvent(
			this.app.workspace.on("file-menu", (menu, file, source) => {
				if (source !== "file-explorer-context-menu" || !(file instanceof TFolder) || file.isRoot()) return;
				const s = this.getSettings();
				if (s.foldEnabled && s.foldFileExplorer && s.foldMenu) this.addFolderMenu(menu, file);
			})
		);
		// 設定画面から有効にした場合は起動時ではないため、折りたたまない
		if (!this.app.workspace.layoutReady) this.watchStartup(plugin);
	}

	// ---- コマンド ----

	/** 使えない状況ではコマンドパレットに表示しない */
	private command(plugin: Plugin, id: string, name: string, available: () => boolean, run: () => unknown): void {
		plugin.addCommand({
			id,
			name,
			checkCallback: (checking) => {
				if (!this.getSettings().foldEnabled || !available()) return false;
				if (!checking) void this.guard(run);
				return true;
			},
		});
	}

	/** Obsidian の内部仕様の変更などで失敗しても、ほかの操作に影響させない */
	private async guard(run: () => unknown): Promise<void> {
		try {
			await run();
		} catch (e) {
			console.error("ClickEdit: fold operation failed", e);
			new Notice(t().foldFailed);
		}
	}

	private addPanelCommands(plugin: Plugin): void {
		const s = t();
		const names: Record<PanelType | "panels", string> = {
			"file-explorer": s.foldPanelFiles,
			tag: s.foldPanelTags,
			search: s.foldPanelSearch,
			bookmarks: s.foldPanelBookmarks,
			panels: s.foldPanelAll,
		};
		const actions: [PanelAction, string][] = [
			["collapse", s.foldCollapseCommand],
			["expand", s.foldExpandCommand],
			["toggle", s.foldToggleCommand],
		];
		for (const target of [...PANEL_TYPES, "panels" as const]) {
			const types = target === "panels" ? PANEL_TYPES : [target];
			const active = () => types.filter((type) => this.panelAvailable(type));
			for (const [action, name] of actions) {
				this.command(
					plugin,
					`${action}-${target}`,
					name.replace("{panel}", names[target]),
					() => active().length > 0,
					() => this.runPanels(active(), action)
				);
			}
		}
	}

	private panelAvailable(type: PanelType): boolean {
		return this.getSettings()[PANEL_SETTING[type]] && this.app.workspace.getLeavesOfType(type).length > 0;
	}

	private async runPanels(types: PanelType[], action: PanelAction): Promise<void> {
		const isExcluded = this.excluded();
		const root = this.app.vault.getRoot();
		const loaded = await Promise.all(
			types.map(async (type) => (await panelViews(this.app, type)).map((view) => ({ type, view })))
		);
		const panels = ([] as (typeof loaded)[number]).concat(...loaded);
		// 切り替えは、1 つでも展開されていればすべて折りたたむ。複数のパネルの状態がばらばらにならないよう、まとめて判断する
		const collapsed =
			action === "toggle"
				? panels.some(({ type, view }) =>
						type === "file-explorer" ? anyFolderExpanded(view, root, isExcluded) : anyExpanded(view)
				  )
				: action === "collapse";
		for (const { type, view } of panels) {
			if (type === "file-explorer") setFolders(view, root, isExcluded, () => collapsed);
			else setPanel(this.app, view, collapsed);
		}
	}

	private addFolderCommands(plugin: Plugin): void {
		const s = t();
		const explorer = () => this.panelAvailable("file-explorer");
		const withFile = () => explorer() && !!this.app.workspace.getActiveFile();
		const selected = (collapsed: boolean) => async () => {
			const isExcluded = this.excluded();
			let found = false;
			for (const view of await panelViews(this.app, "file-explorer")) {
				for (const folder of selectedFolders(view)) {
					found = true;
					setFolders(view, folder, isExcluded, () => collapsed);
				}
			}
			if (!found) new Notice(s.foldNoSelection);
		};
		this.command(plugin, "collapse-selected-folder", s.foldCollapseSelected, explorer, selected(true));
		this.command(plugin, "expand-selected-folder", s.foldExpandSelected, explorer, selected(false));
		this.command(plugin, "expand-only-active-folder", s.foldOnlyActive, withFile, async () => {
			const parent = this.app.workspace.getActiveFile()?.parent ?? null;
			for (const view of await panelViews(this.app, "file-explorer")) {
				setFolders(view, this.app.vault.getRoot(), this.excluded(), (folder) => (isWithin(parent, folder) ? null : true));
				expandAncestors(view, parent);
			}
		});
		this.command(plugin, "reveal-active-file", s.foldReveal, withFile, () => this.revealActiveFile());
		for (let level = 1; level <= COMMAND_LEVELS; level++) {
			this.command(plugin, `expand-folders-to-level-${level}`, s.foldToLevel.replace("{level}", String(level)), explorer, () =>
				this.expandToLevel(level)
			);
		}
	}

	/** 最上位から level 階層分のフォルダを開き、それより深いフォルダを折りたたむ */
	private async expandToLevel(level: number): Promise<void> {
		for (const view of await panelViews(this.app, "file-explorer")) {
			setFolders(view, this.app.vault.getRoot(), this.excluded(), (_, depth) => depth > level);
		}
	}

	private async revealActiveFile(): Promise<void> {
		const file = this.app.workspace.getActiveFile();
		const leaf = this.app.workspace.getLeavesOfType("file-explorer")[0];
		if (!file || !leaf) return;
		await this.app.workspace.revealLeaf(leaf);
		const [view] = await panelViews(this.app, "file-explorer");
		if (typeof view?.revealInFolder !== "function") throw new Error("revealInFolder is not available");
		view.revealInFolder(file);
	}

	private addNoteCommands(plugin: Plugin): void {
		const s = t();
		const headings = () => this.getSettings().foldHeadings;
		const lists = () => this.getSettings().foldLists;
		const add = (id: string, name: string, enabled: () => boolean, op: (outline: NoteOutline, view: MarkdownView) => NoteFoldOp) =>
			this.command(plugin, id, name, () => enabled() && !!this.activeNote(), () => {
				const view = this.activeNote();
				if (!view) return;
				const result = foldNote(this.app, view, (outline) => op(outline, view));
				if (result === "no-heading") new Notice(s.foldNoHeading);
				else if (result === "disabled") new Notice(s.foldDisabled);
				else if (result === "unsupported") throw new Error("getFoldInfo / applyFoldInfo is not available");
			});

		add("fold-headings", s.foldHeadingsAll, headings, () => ({ type: "fold", headings: true, lists: false }));
		add("unfold-headings", s.unfoldHeadingsAll, headings, () => ({ type: "unfold", headings: true, lists: false }));
		add("fold-lists", s.foldListsAll, lists, () => ({ type: "fold", headings: false, lists: true }));
		add("unfold-lists", s.unfoldListsAll, lists, () => ({ type: "unfold", headings: false, lists: true }));
		const either = () => headings() || lists();
		add("fold-note", s.foldNoteAll, either, () => ({ type: "fold", headings: headings(), lists: lists() }));
		add("unfold-note", s.unfoldNoteAll, either, () => ({ type: "unfold", headings: headings(), lists: lists() }));
		add("fold-current-heading", s.foldSection, headings, (o, view) => ({
			type: "fold-section",
			line: currentLine(view, o.headings),
		}));
		add("unfold-current-heading", s.unfoldSection, headings, (o, view) => ({
			type: "unfold-section",
			line: currentLine(view, o.headings),
		}));
		for (let level = 1; level <= 6; level++) {
			add(`unfold-to-heading-${level}`, s.foldToHeading.replace("{level}", String(level)), headings, () => ({ type: "level", level }));
		}
	}

	/** 操作中のノート。サイドバーを操作しているときは、最後に使用したノート */
	private activeNote(): MarkdownView | null {
		const { workspace } = this.app;
		const active = workspace.getActiveViewOfType(MarkdownView);
		if (active) return active;
		const recent = workspace.getMostRecentLeaf()?.view;
		return recent instanceof MarkdownView ? recent : null;
	}

	private excluded(): (path: string) => boolean {
		return excludeMatcher(this.getSettings().foldExcludedFolders ?? "");
	}

	// ---- 右クリックメニュー ----

	private addFolderMenu(menu: Menu, folder: TFolder): void {
		const s = t();
		const run = (action: (view: Awaited<ReturnType<typeof panelViews>>[number]) => void) =>
			this.guard(async () => (await panelViews(this.app, "file-explorer")).forEach(action));
		const add = (target: Menu, title: string, icon: string, action: () => unknown) =>
			target.addItem((item) => item.setTitle(title).setIcon(icon).setSection("clickedit-fold").onClick(() => void action()));
		const addAll = (target: Menu) => {
			add(target, s.foldMenuCollapse, "chevrons-down-up", () => run((v) => setFolders(v, folder, this.excluded(), () => true)));
			add(target, s.foldMenuExpand, "chevrons-up-down", () => run((v) => setFolders(v, folder, this.excluded(), () => false)));
			add(target, s.foldMenuLevel, "list-tree", () =>
				new LevelModal(this.app, (level) =>
					// 選んだフォルダ自身を 1 階層目と数える
					void run((v) => setFolders(v, folder, this.excluded(), (_, depth) => depth >= level))
				).open()
			);
			add(target, s.foldMenuOthers, "fold-vertical", () =>
				run((v) =>
					setFolders(v, this.app.vault.getRoot(), this.excluded(), (f) =>
						isWithin(folder, f) || isWithin(f, folder) ? null : true
					)
				)
			);
		};
		// サブメニューは非公開 API。使えない場合は、同じメニューに項目を並べる
		let submenu: Menu | null = null;
		menu.addItem((item: MenuItem & { setSubmenu?: () => Menu }) => {
			item.setTitle(s.foldMenuTitle).setIcon("list-tree").setSection("clickedit-fold");
			if (typeof item.setSubmenu === "function") submenu = item.setSubmenu();
			else item.setIsLabel(true);
		});
		addAll(submenu ?? menu);
	}

	// ---- 起動時 ----

	private watchStartup(plugin: Plugin): void {
		let timer = 0;
		plugin.register(() => window.clearTimeout(timer));
		this.app.workspace.onLayoutReady(() => {
			const s = this.getSettings();
			if (!s.foldEnabled || !s.foldFileExplorer || !s.foldOnStartup) return;
			// ファイルエクスプローラーが前回の状態を復元し終えてから折りたたむ
			let retries = 40;
			const run = () =>
				this.guard(async () => {
					const views = await panelViews(this.app, "file-explorer");
					if (views.some((view) => view.ready === false) && retries-- > 0) {
						timer = window.setTimeout(run, 50);
						return;
					}
					await this.expandToLevel(s.foldStartupLevel);
				});
			timer = window.setTimeout(run, 0);
		});
	}
}

/** folder が ancestor 自身か、その配下にあるか */
function isWithin(folder: TFolder | null, ancestor: TFolder): boolean {
	return !!folder && (folder === ancestor || ancestor.isRoot() || folder.path.startsWith(ancestor.path + "/"));
}

class LevelModal extends FuzzySuggestModal<number> {
	constructor(app: App, private choose: (level: number) => void) {
		super(app);
		this.setPlaceholder(t().foldLevelPrompt);
	}
	getItems(): number[] {
		return Array.from({ length: FOLD_LEVEL_MAX }, (_, i) => i + 1);
	}
	getItemText(level: number): string {
		return t().foldLevelItem.replace("{level}", String(level));
	}
	onChooseItem(level: number): void {
		this.choose(level);
	}
}
