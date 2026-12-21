import { App, PluginSettingTab, Setting } from "obsidian";
import type ClickEditPlugin from "./main";
import { t } from "./i18n";

export type EditMode = "live" | "source";
export type CursorPosition = "line-start" | "line-end" | "click";

export interface ClickEditSettings {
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

		const toggle = (name: string, desc: string, key: "doubleClickToEdit" | "tripleClickForSource" | "escapeToReading" | "ignoreCodeBlocks" | "ignoreInteractive" | "exitMenuItem" | "deleteLineMenuItem" | "adaptiveMenuOrder") =>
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
	}
}
