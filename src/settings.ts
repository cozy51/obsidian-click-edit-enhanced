import { App, ColorComponent, Modal, Notice, Platform, PluginSettingTab, Setting } from "obsidian";
import type ClickEditPlugin from "./main";
import { t } from "./i18n";
import { defaultExtensionMap, FileOpenSettings, parseExtensions } from "./file-open";
import { DEFAULT_FOLD_SETTINGS, FOLD_LEVEL_MAX, FoldSettings } from "./fold";
import { DEFAULT_LAST_LINK_SETTINGS, LastLinkSettings } from "./last-link";
import { DEFAULT_LAST_LINK_COLOR, LastLinkStyle } from "./last-link-style";
import { DEFAULT_LINK_EDIT_SETTINGS, HOVER_DELAY_MAX, LinkEditSettings } from "./link-edit";
import { RecentTabSettings, TAB_HISTORY_DEFAULT, TAB_HISTORY_MAX, TAB_HISTORY_MIN } from "./recent-tab";

export type EditMode = "live" | "source";
export type CursorPosition = "line-start" | "line-end" | "click";

export interface ClickEditSettings extends FileOpenSettings, RecentTabSettings, FoldSettings, LastLinkSettings, LinkEditSettings {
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
	...DEFAULT_LAST_LINK_SETTINGS,
	...DEFAULT_LINK_EDIT_SETTINGS,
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

		this.displayLinkSection(containerEl);
		this.displayLinkEditSection(containerEl);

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

	/** 「リンク編集の拡張」セクション */
	private displayLinkEditSection(containerEl: HTMLElement): void {
		const s = t();
		const { settings, linkEdit } = this.plugin;
		/** 保存し、開いているエディタにすぐ反映する */
		const apply = async () => {
			linkEdit.refresh();
			await this.plugin.saveSettings();
		};
		const toggle = (name: string, desc: string, key: BooleanSetting & keyof LinkEditSettings) =>
			new Setting(containerEl)
				.setName(name)
				.setDesc(desc)
				.addToggle((tg) =>
					tg.setValue(settings[key]).onChange(async (v) => {
						settings[key] = v;
						await apply();
					})
				);

		const heading = new Setting(containerEl).setName(s.linkEditSection).setHeading();
		if (settings.linkEditEnabled && linkEdit.hasConflict()) heading.setDesc(s.linkEditConflict);
		toggle(s.linkEditEnabledName, s.linkEditEnabledDesc, "linkEditEnabled");
		toggle(s.linkEditConcealName, s.linkEditConcealDesc, "linkEditConceal");
		toggle(s.linkEditHoverName, s.linkEditHoverDesc, "linkEditHover");
		toggle(s.linkEditWikiName, s.linkEditWikiDesc, "linkEditWiki");
		new Setting(containerEl)
			.setName(s.linkEditDelayName)
			.setDesc(s.linkEditDelayDesc)
			.addSlider((sl) =>
				sl
					.setLimits(0, HOVER_DELAY_MAX, 100)
					.setValue(settings.linkEditHoverDelay)
					.setDynamicTooltip()
					.onChange(async (v) => {
						settings.linkEditHoverDelay = v;
						await this.plugin.saveSettings();
					})
			);
	}

	/** 「リンク操作」セクション */
	private displayLinkSection(containerEl: HTMLElement): void {
		const s = t();
		const { settings, lastLink } = this.plugin;
		/** 保存し、表示中のノートにすぐ反映する */
		const apply = async () => {
			lastLink.refresh();
			await this.plugin.saveSettings();
		};
		const toggle = (name: string, desc: string, key: BooleanSetting & keyof LastLinkSettings) =>
			new Setting(containerEl)
				.setName(name)
				.setDesc(desc)
				.addToggle((tg) =>
					tg.setValue(settings[key]).onChange(async (v) => {
						settings[key] = v;
						await apply();
					})
				);

		new Setting(containerEl).setName(s.linkSection).setHeading();
		toggle(s.lastLinkName, s.lastLinkDesc, "highlightLastLink");
		toggle(s.lastLinkInternalName, s.lastLinkInternalDesc, "lastLinkInternal");
		toggle(s.lastLinkExternalName, s.lastLinkExternalDesc, "lastLinkExternal");
		toggle(s.lastLinkAttachmentName, s.lastLinkAttachmentDesc, "lastLinkAttachment");
		toggle(s.lastLinkPersistName, s.lastLinkPersistDesc, "lastLinkPersist");

		let picker: ColorComponent;
		new Setting(containerEl)
			.setName(s.lastLinkColorName)
			.setDesc(s.lastLinkColorDesc)
			.addColorPicker((cp) => {
				picker = cp.setValue(settings.lastLinkColor).onChange(async (v) => {
					settings.lastLinkColor = v;
					await apply();
				});
			})
			.addExtraButton((btn) =>
				btn
					.setIcon("rotate-ccw")
					.setTooltip(s.lastLinkColorReset)
					.onClick(async () => {
						settings.lastLinkColor = DEFAULT_LAST_LINK_COLOR;
						picker.setValue(DEFAULT_LAST_LINK_COLOR);
						await apply();
					})
			);

		new Setting(containerEl)
			.setName(s.lastLinkStyleName)
			.setDesc(s.lastLinkStyleDesc)
			.addDropdown((dd) =>
				dd
					.addOption("background", s.lastLinkStyleBackground)
					.addOption("underline", s.lastLinkStyleUnderline)
					.addOption("outline", s.lastLinkStyleOutline)
					.addOption("background-underline", s.lastLinkStyleBoth)
					.addOption("background-outline", s.lastLinkStyleBackgroundOutline)
					.setValue(settings.lastLinkStyle)
					.onChange(async (v) => {
						settings.lastLinkStyle = v as LastLinkStyle;
						await apply();
					})
			);

		new Setting(containerEl)
			.setName(s.lastLinkClearName)
			.setDesc(s.lastLinkClearDesc)
			.addButton((btn) =>
				btn.setButtonText(s.lastLinkClearButton).onClick(async () => {
					const file = this.app.workspace.getActiveFile();
					if (!file || !lastLink.hasRecord(file.path)) {
						new Notice(s.lastLinkClearNone);
						return;
					}
					await lastLink.clear(file.path);
					new Notice(s.lastLinkCleared.replace("{file}", () => file.basename));
				})
			);

		new Setting(containerEl)
			.setName(s.lastLinkClearAllName)
			.setDesc(s.lastLinkClearAllDesc)
			.addButton((btn) =>
				btn
					.setButtonText(s.lastLinkClearAllButton)
					.setWarning()
					.onClick(() => {
						if (!lastLink.recordCount) {
							new Notice(s.lastLinkClearAllNone);
							return;
						}
						new ConfirmModal(
							this.app,
							s.lastLinkClearAllName,
							s.lastLinkClearAllConfirm.replace("{count}", String(lastLink.recordCount)),
							s.lastLinkClearAllButton,
							async () => {
								await lastLink.clear();
								new Notice(s.lastLinkClearedAll);
							}
						).open();
					})
			);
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

/** 元に戻せない操作の前に確認する */
class ConfirmModal extends Modal {
	constructor(
		app: App,
		private heading: string,
		private message: string,
		private action: string,
		private onConfirm: () => Promise<void>
	) {
		super(app);
	}

	onOpen(): void {
		this.titleEl.setText(this.heading);
		this.contentEl.createEl("p", { text: this.message });
		new Setting(this.contentEl)
			.addButton((btn) => btn.setButtonText(t().cancel).onClick(() => this.close()))
			.addButton((btn) =>
				btn
					.setButtonText(this.action)
					.setWarning()
					.onClick(async () => {
						this.close();
						await this.onConfirm();
					})
			);
	}

	onClose(): void {
		this.contentEl.empty();
	}
}
