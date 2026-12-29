import { App, Notice, Platform, PluginSettingTab, Setting } from "obsidian";
import type ClickEditPlugin from "./main";
import { t } from "./i18n";
import { defaultExtensionMap, FileOpenSettings, parseExtensions } from "./file-open";
import { DEFAULT_FOLD_SETTINGS, FOLD_LEVEL_MAX, FoldSettings } from "./fold";
import { RecentTabSettings, TAB_HISTORY_DEFAULT, TAB_HISTORY_MAX, TAB_HISTORY_MIN } from "./recent-tab";

export type EditMode = "live" | "source";
export type CursorPosition = "line-start" | "line-end" | "click";

export interface ClickEditSettings extends FileOpenSettings, RecentTabSettings, FoldSettings {
	doubleClickToEdit: boolean;
	tripleClickForSource: boolean;
	escapeToReading: boolean;
	editMode: EditMode;
	cursorPosition: CursorPosition;
	ignoreCodeBlocks: boolean;
	ignoreInteractive: boolean;
	exitMenuItem: boolean;
	deleteLineMenuItem: boolean;
	adaptiveMenuOrder: boolean;
	/** カーソルから 2 番目の位置に移動する右クリックメニューの項目名（1 行に 1 項目） */
	pinnedMenuItems: string;
}

/** オン／オフの設定項目 */
type BooleanSetting = { [K in keyof ClickEditSettings]: ClickEditSettings[K] extends boolean ? K : never }[keyof ClickEditSettings];

export const DEFAULT_SETTINGS: ClickEditSettings = {
	doubleClickToEdit: true,
	tripleClickForSource: false,
	escapeToReading: true,
	editMode: "live",
	cursorPosition: "line-end",
	ignoreCodeBlocks: true,
	ignoreInteractive: true,
	exitMenuItem: true,
	deleteLineMenuItem: true,
	adaptiveMenuOrder: true,
	pinnedMenuItems: "Add to Claudian",
	openFileOnDoubleClick: true,
	openAllNonMarkdown: false,
	openFileExtensions: defaultExtensionMap(),
	returnToRecentTab: true,
	tabHistoryLimit: TAB_HISTORY_DEFAULT,
	...DEFAULT_FOLD_SETTINGS,
};

export class ClickEditSettingTab extends PluginSettingTab {
	constructor(app: App, private plugin: ClickEditPlugin) {
		super(app, plugin);
	}

	display(): void {
		const { containerEl } = this;
		const s = t();
		const settings = this.plugin.settings;
		containerEl.empty();

		const toggle = (name: string, desc: string, key: BooleanSetting) =>
			new Setting(containerEl)
				.setName(name)
				.setDesc(desc)
				.addToggle((tg) =>
					tg.setValue(settings[key]).onChange(async (v) => {
						settings[key] = v;
						await this.plugin.saveSettings();
					})
				);

		toggle(s.doubleClickName, s.doubleClickDesc, "doubleClickToEdit");
		toggle(s.tripleClickName, s.tripleClickDesc, "tripleClickForSource");
		toggle(s.escapeName, s.escapeDesc, "escapeToReading");

		new Setting(containerEl)
			.setName(s.editModeName)
			.setDesc(s.editModeDesc)
			.addDropdown((dd) =>
				dd
					.addOption("live", s.editModeLive)
					.addOption("source", s.editModeSource)
					.setValue(settings.editMode)
					.onChange(async (v) => {
						settings.editMode = v as EditMode;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl)
			.setName(s.cursorName)
			.setDesc(s.cursorDesc)
			.addDropdown((dd) =>
				dd
					.addOption("line-start", s.cursorLineStart)
					.addOption("line-end", s.cursorLineEnd)
					.addOption("click", s.cursorClick)
					.setValue(settings.cursorPosition)
					.onChange(async (v) => {
						settings.cursorPosition = v as CursorPosition;
						await this.plugin.saveSettings();
					})
			);

		toggle(s.ignoreCodeName, s.ignoreCodeDesc, "ignoreCodeBlocks");
		toggle(s.ignoreInteractiveName, s.ignoreInteractiveDesc, "ignoreInteractive");
		toggle(s.exitMenuName, s.exitMenuDesc, "exitMenuItem");
		toggle(s.deleteLineMenuName, s.deleteLineMenuDesc, "deleteLineMenuItem");
		toggle(s.adaptiveMenuName, s.adaptiveMenuDesc, "adaptiveMenuOrder");

		new Setting(containerEl)
			.setName(s.pinnedMenuName)
			.setDesc(s.pinnedMenuDesc)
			.addTextArea((ta) => {
				ta.setPlaceholder("Add to Claudian")
					.setValue(settings.pinnedMenuItems)
					.onChange(async (v) => {
						settings.pinnedMenuItems = v;
						await this.plugin.saveSettings();
					});
				ta.inputEl.rows = 3;
			});

		new Setting(containerEl).setName(s.tabSection).setHeading();
		toggle(s.recentTabName, s.recentTabDesc, "returnToRecentTab");
		new Setting(containerEl)
			.setName(s.tabHistoryName)
			.setDesc(s.tabHistoryDesc)
			.addSlider((sl) =>
				sl
					.setLimits(TAB_HISTORY_MIN, TAB_HISTORY_MAX, 1)
					.setValue(settings.tabHistoryLimit)
					.setDynamicTooltip()
					.onChange(async (v) => {
						settings.tabHistoryLimit = v;
						await this.plugin.saveSettings();
					})
			);

		new Setting(containerEl).setName(s.foldSectionName).setHeading();
		toggle(s.foldEnabledName, s.foldEnabledDesc, "foldEnabled");
		toggle(s.foldFilesName, s.foldFilesDesc, "foldFileExplorer");
		toggle(s.foldTagsName, s.foldTagsDesc, "foldTags");
		toggle(s.foldSearchName, s.foldSearchDesc, "foldSearch");
		toggle(s.foldBookmarksName, s.foldBookmarksDesc, "foldBookmarks");
		toggle(s.foldHeadingsName, s.foldHeadingsDesc, "foldHeadings");
		toggle(s.foldListsName, s.foldListsDesc, "foldLists");
		toggle(s.foldMenuName, s.foldMenuDesc, "foldMenu");
		toggle(s.foldStartupName, s.foldStartupDesc, "foldOnStartup");
		new Setting(containerEl)
			.setName(s.foldStartupLevelName)
			.setDesc(s.foldStartupLevelDesc)
			.addSlider((sl) =>
				sl
					.setLimits(0, FOLD_LEVEL_MAX, 1)
					.setValue(settings.foldStartupLevel)
					.setDynamicTooltip()
					.onChange(async (v) => {
						settings.foldStartupLevel = v;
						await this.plugin.saveSettings();
					})
			);
		new Setting(containerEl)
			.setName(s.foldExcludedName)
			.setDesc(s.foldExcludedDesc)
			.addTextArea((ta) => {
				ta.setPlaceholder("attachments")
					.setValue(settings.foldExcludedFolders)
					.onChange(async (v) => {
						settings.foldExcludedFolders = v;
						await this.plugin.saveSettings();
					});
				ta.inputEl.rows = 3;
			});

		this.displayFileSection(containerEl);
	}

	/** 「ファイル操作」セクション */
	private displayFileSection(containerEl: HTMLElement): void {
		const s = t();
		const settings = this.plugin.settings;
		const heading = new Setting(containerEl).setName(s.fileSection).setHeading();
		if (!Platform.isDesktopApp) {
			heading.setDesc(s.fileSectionMobile);
			return;
		}

		new Setting(containerEl)
			.setName(s.openFileName)
			.setDesc(s.openFileDesc)
			.addToggle((tg) =>
				tg.setValue(settings.openFileOnDoubleClick).onChange(async (v) => {
					settings.openFileOnDoubleClick = v;
					await this.plugin.saveSettings();
				})
			);

		new Setting(containerEl)
			.setName(s.openAllName)
			.setDesc(s.openAllDesc)
			.addToggle((tg) =>
				tg.setValue(settings.openAllNonMarkdown).onChange(async (v) => {
					settings.openAllNonMarkdown = v;
					renderList();
					await this.plugin.saveSettings();
				})
			);

		let input = "";
		const add = async () => {
			const { valid, invalid } = parseExtensions(input);
			const map = settings.openFileExtensions;
			const added = valid.filter((ext) => !Object.prototype.hasOwnProperty.call(map, ext));
			if (invalid.length) new Notice(s.extInvalid.replace("{ext}", () => invalid.join(", ")));
			else if (valid.length && !added.length) new Notice(s.extExists.replace("{ext}", () => valid.join(", ")));
			if (!added.length) return;
			for (const ext of added) map[ext] = true;
			input = "";
			addSetting.controlEl.querySelector("input")!.value = "";
			details.open = true;
			renderList();
			await this.plugin.saveSettings();
			new Notice(s.extAdded.replace("{ext}", () => added.join(", ")));
		};
		const addSetting = new Setting(containerEl)
			.setName(s.extAddName)
			.setDesc(s.extAddDesc)
			.addText((text) => {
				text.setPlaceholder("dwg, txt").onChange((v) => (input = v));
				text.inputEl.addEventListener("keydown", (evt) => {
					// IME の変換確定の Enter では追加しない
					if (evt.key === "Enter" && !evt.isComposing) void add();
				});
			})
			.addButton((btn) => btn.setButtonText(s.extAddButton).onClick(() => add()));

		// 項目数が多いため、折りたたんで表示する
		const details = containerEl.createEl("details");
		const summary = details.createEl("summary");
		const list = details.createDiv();
		const renderList = () => {
			const map = settings.openFileExtensions;
			const exts = Object.keys(map).sort();
			summary.setText(s.extListName.replace("{count}", String(exts.length)));
			list.empty();
			for (const ext of exts) {
				const covered = settings.openAllNonMarkdown && ext !== "md";
				const row = new Setting(list).setName(`.${ext}`);
				if (covered) row.setDesc(s.extCovered);
				row.addToggle((tg) =>
					tg
						.setValue(covered || map[ext])
						.setDisabled(covered)
						.onChange(async (v) => {
							map[ext] = v;
							await this.plugin.saveSettings();
						})
				).addExtraButton((btn) =>
					btn
						.setIcon("trash-2")
						.setTooltip(s.extRemove)
						.onClick(async () => {
							delete map[ext];
							renderList();
							await this.plugin.saveSettings();
						})
				);
			}
		};
		renderList();
	}
}
