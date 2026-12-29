/**
 * 表示言語の切り替え。Obsidian の言語設定（設定 → 一般 → 言語）に追従する。
 */
import * as obsidian from "obsidian";

const en = {
	doubleClickName: "Double-click to edit",
	doubleClickDesc: "Double-click a note in reading mode to enter edit mode.",
	tripleClickName: "Triple-click for source mode",
	tripleClickDesc: "Triple-click a note in reading mode to go straight to source mode.",
	escapeName: "Escape to reading mode",
	escapeDesc: "Press Escape while editing to return to reading mode.",
	editModeName: "Edit mode",
	editModeDesc: "Choose whether ClickEdit opens notes in Live Preview or source mode.",
	editModeLive: "Live Preview",
	editModeSource: "Source mode",
	cursorName: "Cursor position",
	cursorDesc:
		"Choose where the cursor is placed after switching to edit mode. Line end always uses the end of the Markdown line, even when the line is visually wrapped.",
	cursorLineStart: "Line start",
	cursorLineEnd: "Line end",
	cursorClick: "Click position",
	ignoreCodeName: "Ignore code blocks",
	ignoreCodeDesc: "Do not enter edit mode when double-clicking inline code or code blocks.",
	ignoreInteractiveName: "Ignore interactive elements",
	ignoreInteractiveDesc:
		"Do not enter edit mode when double-clicking buttons, inputs, fold controls, or similar UI elements.",
	exitMenuName: "Exit edit mode from context menu",
	exitMenuDesc: "Add \"Exit edit mode\" to the top of the editor's right-click menu.",
	exitMenuItem: "Exit edit mode",
	deleteLineMenuName: "Delete line from context menu",
	deleteLineMenuDesc:
		"Add \"Delete line\" below \"Exit edit mode\" in the editor's right-click menu. Works the same as Ctrl+Shift+K.",
	deleteLineMenuItem: "Delete line",
	adaptiveMenuName: "Adaptive context menu order",
	adaptiveMenuDesc:
		"Reverse the order of context menu items (in notes and the left sidebar) when the menu opens above the cursor, keeping the first item closest to the cursor.",
	pinnedMenuName: "Context menu items to keep near the cursor",
	pinnedMenuDesc:
		"Menu items (one title per line) to move to the second position from the cursor in right-click menus, right next to the item closest to the cursor. Multiple titles are placed in the order listed. Leave empty to disable.",
	tabSection: "Tab actions",
	recentTabName: "Return to the most recently used tab",
	recentTabDesc: "When you close a tab, automatically switch to the tab you were using just before it.",
	tabHistoryName: "Tab history size",
	tabHistoryDesc: "The maximum number of recently used tabs to remember.",
	closeAndReturnCommand: "Close tab and return to the previous tab",
	fileSection: "File actions",
	fileSectionMobile: "Opening files with the default app is only available on desktop.",
	openFileName: "Double-click to open in default app",
	openFileDesc:
		"Double-click a file in the file explorer to open it with the application associated with it in your operating system. Single-click behavior is unchanged.",
	openAllName: "Include all non-Markdown files",
	openAllDesc:
		"Open every file except Markdown (.md) in the default app, regardless of the extension list below. This includes Obsidian's own formats such as .canvas.",
	extAddName: "Add extensions",
	extAddDesc: "Separate multiple extensions with commas or spaces. Add md to include Markdown files.",
	extAddButton: "Add",
	extListName: "File extensions ({count})",
	extCovered: "Included by \"Include all non-Markdown files\".",
	extRemove: "Remove",
	extAdded: "Added: {ext}",
	extExists: "Already in the list: {ext}",
	extInvalid: "Not a valid extension: {ext}",
	openFileFailed: "Could not open \"{file}\" in the default app: {reason}",
	openFileNotFound: "File not found.",
};

export type Strings = typeof en;

const ja: Strings = {
	doubleClickName: "ダブルクリックで編集",
	doubleClickDesc: "閲覧モードでノートをダブルクリックすると、編集モードに切り替えます。",
	tripleClickName: "トリプルクリックでソースモード",
	tripleClickDesc: "閲覧モードでノートをトリプルクリックすると、直接ソースモードに切り替えます。",
	escapeName: "Escキーで閲覧モードに戻る",
	escapeDesc: "編集中にEscキーを押すと、閲覧モードに戻ります。",
	editModeName: "編集モード",
	editModeDesc: "ClickEditで切り替える編集モードを、ライブプレビューとソースモードから選択します。",
	editModeLive: "ライブプレビュー",
	editModeSource: "ソースモード",
	cursorName: "カーソル位置",
	cursorDesc:
		"編集モードに切り替えたときのカーソル位置を選択します。「行末」は折り返し表示されている場合でも、Markdown上の行の末尾に移動します。",
	cursorLineStart: "行頭",
	cursorLineEnd: "行末",
	cursorClick: "クリックした位置",
	ignoreCodeName: "コードブロックを無視",
	ignoreCodeDesc: "インラインコードやコードブロックをダブルクリックしたときは、編集モードに切り替えません。",
	ignoreInteractiveName: "操作用の要素を無視",
	ignoreInteractiveDesc:
		"ボタン、入力欄、折りたたみボタンなどのUI要素をダブルクリックしたときは、編集モードに切り替えません。",
	exitMenuName: "右クリックメニューで編集モードを終了",
	exitMenuDesc: "エディタの右クリックメニューの先頭に「編集モードを終了」を追加します。",
	exitMenuItem: "編集モードを終了",
	deleteLineMenuName: "右クリックメニューで行を削除",
	deleteLineMenuDesc:
		"エディタの右クリックメニューの「編集モードを終了」の下に「行を削除」を追加します。Ctrl+Shift+K と同じ動作です。",
	deleteLineMenuItem: "行を削除",
	adaptiveMenuName: "右クリックメニューの自動逆順表示",
	adaptiveMenuDesc:
		"ノート本文と左サイドバーの右クリックメニューがカーソルより上方向に表示される場合、項目の並び順を反転し、先頭項目をカーソルの近くに配置します。",
	pinnedMenuName: "カーソル近くに移動する右クリックメニュー項目",
	pinnedMenuDesc:
		"右クリックメニューで、カーソルに最も近い項目のすぐ隣（カーソルから 2 番目の位置）に移動する項目名を 1 行に 1 つずつ入力します。複数入力すると上から順に 2 番目、3 番目…に並びます。空欄にすると無効になります。",
	tabSection: "タブ操作",
	recentTabName: "最近使用したタブに戻る",
	recentTabDesc: "タブを閉じたとき、直前まで使用していたタブに自動的に切り替えます。",
	tabHistoryName: "タブの履歴保持数",
	tabHistoryDesc: "最近使用したタブを記憶する最大数を指定します。",
	closeAndReturnCommand: "タブを閉じて直前のタブに戻る",
	fileSection: "ファイル操作",
	fileSectionMobile: "デフォルトアプリでファイルを開く機能は、デスクトップ版でのみ利用できます。",
	openFileName: "ダブルクリックでデフォルトアプリを開く",
	openFileDesc:
		"ファイルエクスプローラーのファイルをダブルクリックすると、OSで関連付けられたアプリケーションで開きます。シングルクリックの動作は変わりません。",
	openAllName: "すべての非Markdownファイルを対象にする",
	openAllDesc:
		"下の拡張子の設定にかかわらず、Markdown（.md）以外のすべてのファイルをデフォルトアプリで開きます。.canvas などのObsidian独自の形式も含まれます。",
	extAddName: "対象拡張子を追加",
	extAddDesc: "カンマまたは空白で区切ると、複数の拡張子をまとめて追加できます。Markdownファイルも対象にする場合は md を追加します。",
	extAddButton: "追加",
	extListName: "対象拡張子の個別設定（{count}件）",
	extCovered: "「すべての非Markdownファイルを対象にする」がオンのため対象です。",
	extRemove: "削除",
	extAdded: "拡張子を追加しました: {ext}",
	extExists: "すでに登録されています: {ext}",
	extInvalid: "拡張子として使用できません: {ext}",
	openFileFailed: "「{file}」をデフォルトアプリで開けませんでした: {reason}",
	openFileNotFound: "ファイルが見つかりません。",
};

const locales: Record<string, Strings> = { en, ja };

/** Obsidian の現在の表示言語コード（例: "en", "ja"）を返す */
export function currentLanguage(): string {
	const getLanguage = (obsidian as unknown as { getLanguage?: () => string }).getLanguage;
	if (typeof getLanguage === "function") {
		try {
			return getLanguage();
		} catch {
			/* 古い Obsidian では未実装 */
		}
	}
	return window.localStorage.getItem("language") || "en";
}

export function t(): Strings {
	const lang = currentLanguage().toLowerCase();
	return locales[lang] ?? locales[lang.split("-")[0]] ?? en;
}
