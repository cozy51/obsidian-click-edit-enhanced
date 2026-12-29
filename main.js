/*
# 第三者のライセンス

## Link Hover Reveal

「リンク編集の拡張」（`src/link-edit.ts`・`src/link-edit-state.ts`）は、[Link Hover Reveal](https://github.com/mat-paradela/link-hover-reveal) v0.2.4 をもとにしています。

```text
MIT License

Copyright (c) 2026 Matías Paradela

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
*/
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => ClickEditPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian10 = require("obsidian");
var import_view5 = require("@codemirror/view");

// src/settings.ts
var import_obsidian8 = require("obsidian");

// src/i18n.ts
var obsidian = __toESM(require("obsidian"));
var en = {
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
  cursorDesc: "Choose where the cursor is placed after switching to edit mode. Line end always uses the end of the Markdown line, even when the line is visually wrapped.",
  cursorLineStart: "Line start",
  cursorLineEnd: "Line end",
  cursorClick: "Click position",
  ignoreCodeName: "Ignore code blocks",
  ignoreCodeDesc: "Do not enter edit mode when double-clicking inline code or code blocks.",
  ignoreInteractiveName: "Ignore interactive elements",
  ignoreInteractiveDesc: "Do not enter edit mode when double-clicking buttons, inputs, fold controls, or similar UI elements.",
  exitMenuName: "Exit edit mode from context menu",
  exitMenuDesc: `Add "Exit edit mode" to the top of the editor's right-click menu.`,
  exitMenuItem: "Exit edit mode",
  deleteLineMenuName: "Delete line from context menu",
  deleteLineMenuDesc: `Add "Delete line" below "Exit edit mode" in the editor's right-click menu. Works the same as Ctrl+Shift+K.`,
  deleteLineMenuItem: "Delete line",
  adaptiveMenuName: "Adaptive context menu order",
  adaptiveMenuDesc: "Reverse the order of context menu items (in notes and the left sidebar) when the menu opens above the cursor, keeping the first item closest to the cursor.",
  pinnedMenuName: "Context menu items to keep near the cursor",
  pinnedMenuDesc: "Menu items (one title per line) to move to the second position from the cursor in right-click menus, right next to the item closest to the cursor. Multiple titles are placed in the order listed. Leave empty to disable.",
  linkSection: "Link actions",
  lastLinkName: "Highlight the last clicked link",
  lastLinkDesc: "Highlight the link you clicked last in each note. The note content is not changed.",
  lastLinkInternalName: "Include internal links",
  lastLinkInternalDesc: "Links to notes, headings, and blocks.",
  lastLinkExternalName: "Include external links",
  lastLinkExternalDesc: "Links to web pages (HTTP and HTTPS).",
  lastLinkAttachmentName: "Include attachment links",
  lastLinkAttachmentDesc: "Links to files other than notes, such as PDFs and images.",
  lastLinkPersistName: "Keep records after restart",
  lastLinkPersistDesc: "Save the clicked positions in the plugin data. When off, saved records are deleted and highlights last only until you close Obsidian.",
  lastLinkColorName: "Highlight color",
  lastLinkColorDesc: "The background color of the highlight. Lightness is adjusted to the theme so that link text stays readable. Underlines and borders use a stronger shade of the same color.",
  lastLinkColorReset: "Restore default",
  lastLinkStyleName: "Highlight style",
  lastLinkStyleDesc: "Choose how the link is highlighted. The link's text color does not change.",
  lastLinkStyleBackground: "Background",
  lastLinkStyleUnderline: "Underline",
  lastLinkStyleOutline: "Border",
  lastLinkStyleBoth: "Background and underline",
  lastLinkStyleBackgroundOutline: "Background and border",
  lastLinkClearName: "Clear the current note's record",
  lastLinkClearDesc: "Remove the highlight from the note that is currently open.",
  lastLinkClearButton: "Clear",
  lastLinkClearNone: "The current note has no record.",
  lastLinkCleared: 'Cleared the record for "{file}".',
  lastLinkClearAllName: "Clear all records",
  lastLinkClearAllDesc: "Remove the highlights from every note.",
  lastLinkClearAllButton: "Clear all",
  lastLinkClearAllNone: "There are no records.",
  lastLinkClearAllConfirm: "Clear the records of {count} note(s)? This cannot be undone.",
  lastLinkClearedAll: "Cleared all records.",
  cancel: "Cancel",
  linkEditSection: "Enhanced link editing",
  linkEditConflict: 'Paused because the "Link Hover Reveal" plugin is enabled. Disable that plugin to use these features.',
  linkEditEnabledName: "Enable enhanced link editing",
  linkEditEnabledDesc: "Edit links in Live Preview without seeing Markdown syntax. When off, all of the features below stop.",
  linkEditConcealName: "Hide Markdown link syntax",
  linkEditConcealDesc: "In Live Preview, keep brackets and URLs hidden even when the cursor is on a link. Click a link to edit its text, and Ctrl/Cmd+click to open it.",
  linkEditHoverName: "Show a menu when hovering over links",
  linkEditHoverDesc: "Show the destination with buttons to copy, open, and edit it. Works in Live Preview.",
  linkEditWikiName: "Apply to wikilinks",
  linkEditWikiDesc: "Also apply these features to [[Note]] and [[Note|Alias]]. Embeds are not affected.",
  linkEditDelayName: "Hover menu delay",
  linkEditDelayDesc: "Time before the menu appears, in milliseconds.",
  linkEditCommand: "Edit link at cursor",
  linkEditCopy: "Copy link destination",
  linkEditOpen: "Open link",
  linkEditEdit: "Edit link destination",
  linkEditInput: "Link destination",
  linkEditSave: "Save",
  linkEditCopied: "Copied the link destination.",
  linkEditCopyFailed: "Could not copy the link destination.",
  linkEditChanged: "The link has changed, so the edit was not saved.",
  linkEditInvalid: "This cannot be used as a link destination.",
  linkEditUnsafe: "This link cannot be opened for security reasons.",
  tabSection: "Tab actions",
  recentTabName: "Return to the most recently used tab",
  recentTabDesc: "When you close a tab, automatically switch to the tab you were using just before it.",
  tabHistoryName: "Tab history size",
  tabHistoryDesc: "The maximum number of recently used tabs to remember.",
  closeAndReturnCommand: "Close tab and return to the previous tab",
  foldSectionName: "Collapse and expand",
  foldEnabledName: "Enable collapse and expand",
  foldEnabledDesc: "Adds commands to collapse and expand panels, folders, headings, and lists. When off, none of the features below work.",
  foldFilesName: "File explorer",
  foldFilesDesc: "Collapse and expand all folders, the selected folder, or down to a chosen level.",
  foldTagsName: "Tags",
  foldTagsDesc: "Collapse and expand nested tags in the tags panel.",
  foldSearchName: "Search results",
  foldSearchDesc: "Collapse and expand the matches under each file in search results.",
  foldBookmarksName: "Bookmarks",
  foldBookmarksDesc: "Collapse and expand bookmark groups.",
  foldHeadingsName: "Headings in notes",
  foldHeadingsDesc: "Collapse and expand headings in edit mode and reading mode. The note content is not changed.",
  foldListsName: "Lists in notes",
  foldListsDesc: "Collapse and expand nested lists in edit mode and reading mode. The note content is not changed.",
  foldMenuName: "Add actions to the context menu",
  foldMenuDesc: 'Add a "Collapse and expand" submenu to the right-click menu of folders in the file explorer.',
  foldStartupName: "Collapse folders on startup",
  foldStartupDesc: "Collapse the folders in the file explorer when Obsidian starts.",
  foldStartupLevelName: "Levels to expand on startup",
  foldStartupLevelDesc: "How many levels of folders to leave open on startup. 0 collapses everything; 1 opens only the top-level folders.",
  foldExcludedName: "Folders to exclude from bulk actions",
  foldExcludedDesc: 'One folder per line. Excluded folders and everything inside them keep their state. A name such as "attachments" matches at any level; an entry containing "/" is a path from the vault root.',
  foldPanelFiles: "file explorer",
  foldPanelTags: "tags",
  foldPanelSearch: "search results",
  foldPanelBookmarks: "bookmarks",
  foldPanelAll: "all panels",
  foldCollapseCommand: "Collapse all: {panel}",
  foldExpandCommand: "Expand all: {panel}",
  foldToggleCommand: "Toggle collapse: {panel}",
  foldCollapseSelected: "Collapse everything in the selected folder",
  foldExpandSelected: "Expand everything in the selected folder",
  foldOnlyActive: "Expand only the current note's folder",
  foldReveal: "Reveal the current note in the file explorer",
  foldToLevel: "Expand folders to level {level}",
  foldHeadingsAll: "Fold all headings",
  unfoldHeadingsAll: "Unfold all headings",
  foldListsAll: "Fold all lists",
  unfoldListsAll: "Unfold all lists",
  foldNoteAll: "Fold all headings and lists",
  unfoldNoteAll: "Unfold all headings and lists",
  foldSection: "Fold the current heading and everything below it",
  unfoldSection: "Unfold the current heading and everything below it",
  foldToHeading: "Unfold headings to H{level}",
  foldMenuTitle: "Collapse and expand",
  foldMenuCollapse: "Collapse everything inside",
  foldMenuExpand: "Expand everything inside",
  foldMenuLevel: "Expand to level\u2026",
  foldMenuOthers: "Collapse other folders",
  foldLevelPrompt: "How many levels to expand (1 opens only this folder)",
  foldLevelItem: "{level} level(s)",
  foldNoSelection: "No folder is selected in the file explorer.",
  foldNoHeading: "There is no heading at the current position.",
  foldDisabled: 'Folding is turned off in Obsidian. Turn on "Fold heading" or "Fold indent" in Settings \u2192 Editor.',
  foldFailed: "Could not collapse or expand. See the developer console for details.",
  fileSection: "File actions",
  fileSectionMobile: "Opening files with the default app is only available on desktop.",
  openFileName: "Double-click to open in default app",
  openFileDesc: "Double-click a file in the file explorer to open it with the application associated with it in your operating system. Single-click behavior is unchanged.",
  openAllName: "Include all non-Markdown files",
  openAllDesc: "Open every file except Markdown (.md) in the default app, regardless of the extension list below. This includes Obsidian's own formats such as .canvas.",
  extAddName: "Add extensions",
  extAddDesc: "Separate multiple extensions with commas or spaces. Add md to include Markdown files.",
  extAddButton: "Add",
  extListName: "File extensions ({count})",
  extCovered: 'Included by "Include all non-Markdown files".',
  extRemove: "Remove",
  extAdded: "Added: {ext}",
  extExists: "Already in the list: {ext}",
  extInvalid: "Not a valid extension: {ext}",
  openFileFailed: 'Could not open "{file}" in the default app: {reason}',
  openFileNotFound: "File not found."
};
var ja = {
  doubleClickName: "\u30C0\u30D6\u30EB\u30AF\u30EA\u30C3\u30AF\u3067\u7DE8\u96C6",
  doubleClickDesc: "\u95B2\u89A7\u30E2\u30FC\u30C9\u3067\u30CE\u30FC\u30C8\u3092\u30C0\u30D6\u30EB\u30AF\u30EA\u30C3\u30AF\u3059\u308B\u3068\u3001\u7DE8\u96C6\u30E2\u30FC\u30C9\u306B\u5207\u308A\u66FF\u3048\u307E\u3059\u3002",
  tripleClickName: "\u30C8\u30EA\u30D7\u30EB\u30AF\u30EA\u30C3\u30AF\u3067\u30BD\u30FC\u30B9\u30E2\u30FC\u30C9",
  tripleClickDesc: "\u95B2\u89A7\u30E2\u30FC\u30C9\u3067\u30CE\u30FC\u30C8\u3092\u30C8\u30EA\u30D7\u30EB\u30AF\u30EA\u30C3\u30AF\u3059\u308B\u3068\u3001\u76F4\u63A5\u30BD\u30FC\u30B9\u30E2\u30FC\u30C9\u306B\u5207\u308A\u66FF\u3048\u307E\u3059\u3002",
  escapeName: "Esc\u30AD\u30FC\u3067\u95B2\u89A7\u30E2\u30FC\u30C9\u306B\u623B\u308B",
  escapeDesc: "\u7DE8\u96C6\u4E2D\u306BEsc\u30AD\u30FC\u3092\u62BC\u3059\u3068\u3001\u95B2\u89A7\u30E2\u30FC\u30C9\u306B\u623B\u308A\u307E\u3059\u3002",
  editModeName: "\u7DE8\u96C6\u30E2\u30FC\u30C9",
  editModeDesc: "ClickEdit\u3067\u5207\u308A\u66FF\u3048\u308B\u7DE8\u96C6\u30E2\u30FC\u30C9\u3092\u3001\u30E9\u30A4\u30D6\u30D7\u30EC\u30D3\u30E5\u30FC\u3068\u30BD\u30FC\u30B9\u30E2\u30FC\u30C9\u304B\u3089\u9078\u629E\u3057\u307E\u3059\u3002",
  editModeLive: "\u30E9\u30A4\u30D6\u30D7\u30EC\u30D3\u30E5\u30FC",
  editModeSource: "\u30BD\u30FC\u30B9\u30E2\u30FC\u30C9",
  cursorName: "\u30AB\u30FC\u30BD\u30EB\u4F4D\u7F6E",
  cursorDesc: "\u7DE8\u96C6\u30E2\u30FC\u30C9\u306B\u5207\u308A\u66FF\u3048\u305F\u3068\u304D\u306E\u30AB\u30FC\u30BD\u30EB\u4F4D\u7F6E\u3092\u9078\u629E\u3057\u307E\u3059\u3002\u300C\u884C\u672B\u300D\u306F\u6298\u308A\u8FD4\u3057\u8868\u793A\u3055\u308C\u3066\u3044\u308B\u5834\u5408\u3067\u3082\u3001Markdown\u4E0A\u306E\u884C\u306E\u672B\u5C3E\u306B\u79FB\u52D5\u3057\u307E\u3059\u3002",
  cursorLineStart: "\u884C\u982D",
  cursorLineEnd: "\u884C\u672B",
  cursorClick: "\u30AF\u30EA\u30C3\u30AF\u3057\u305F\u4F4D\u7F6E",
  ignoreCodeName: "\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u3092\u7121\u8996",
  ignoreCodeDesc: "\u30A4\u30F3\u30E9\u30A4\u30F3\u30B3\u30FC\u30C9\u3084\u30B3\u30FC\u30C9\u30D6\u30ED\u30C3\u30AF\u3092\u30C0\u30D6\u30EB\u30AF\u30EA\u30C3\u30AF\u3057\u305F\u3068\u304D\u306F\u3001\u7DE8\u96C6\u30E2\u30FC\u30C9\u306B\u5207\u308A\u66FF\u3048\u307E\u305B\u3093\u3002",
  ignoreInteractiveName: "\u64CD\u4F5C\u7528\u306E\u8981\u7D20\u3092\u7121\u8996",
  ignoreInteractiveDesc: "\u30DC\u30BF\u30F3\u3001\u5165\u529B\u6B04\u3001\u6298\u308A\u305F\u305F\u307F\u30DC\u30BF\u30F3\u306A\u3069\u306EUI\u8981\u7D20\u3092\u30C0\u30D6\u30EB\u30AF\u30EA\u30C3\u30AF\u3057\u305F\u3068\u304D\u306F\u3001\u7DE8\u96C6\u30E2\u30FC\u30C9\u306B\u5207\u308A\u66FF\u3048\u307E\u305B\u3093\u3002",
  exitMenuName: "\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u3067\u7DE8\u96C6\u30E2\u30FC\u30C9\u3092\u7D42\u4E86",
  exitMenuDesc: "\u30A8\u30C7\u30A3\u30BF\u306E\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u306E\u5148\u982D\u306B\u300C\u7DE8\u96C6\u30E2\u30FC\u30C9\u3092\u7D42\u4E86\u300D\u3092\u8FFD\u52A0\u3057\u307E\u3059\u3002",
  exitMenuItem: "\u7DE8\u96C6\u30E2\u30FC\u30C9\u3092\u7D42\u4E86",
  deleteLineMenuName: "\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u3067\u884C\u3092\u524A\u9664",
  deleteLineMenuDesc: "\u30A8\u30C7\u30A3\u30BF\u306E\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u306E\u300C\u7DE8\u96C6\u30E2\u30FC\u30C9\u3092\u7D42\u4E86\u300D\u306E\u4E0B\u306B\u300C\u884C\u3092\u524A\u9664\u300D\u3092\u8FFD\u52A0\u3057\u307E\u3059\u3002Ctrl+Shift+K \u3068\u540C\u3058\u52D5\u4F5C\u3067\u3059\u3002",
  deleteLineMenuItem: "\u884C\u3092\u524A\u9664",
  adaptiveMenuName: "\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u306E\u81EA\u52D5\u9006\u9806\u8868\u793A",
  adaptiveMenuDesc: "\u30CE\u30FC\u30C8\u672C\u6587\u3068\u5DE6\u30B5\u30A4\u30C9\u30D0\u30FC\u306E\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u304C\u30AB\u30FC\u30BD\u30EB\u3088\u308A\u4E0A\u65B9\u5411\u306B\u8868\u793A\u3055\u308C\u308B\u5834\u5408\u3001\u9805\u76EE\u306E\u4E26\u3073\u9806\u3092\u53CD\u8EE2\u3057\u3001\u5148\u982D\u9805\u76EE\u3092\u30AB\u30FC\u30BD\u30EB\u306E\u8FD1\u304F\u306B\u914D\u7F6E\u3057\u307E\u3059\u3002",
  pinnedMenuName: "\u30AB\u30FC\u30BD\u30EB\u8FD1\u304F\u306B\u79FB\u52D5\u3059\u308B\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u9805\u76EE",
  pinnedMenuDesc: "\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u3067\u3001\u30AB\u30FC\u30BD\u30EB\u306B\u6700\u3082\u8FD1\u3044\u9805\u76EE\u306E\u3059\u3050\u96A3\uFF08\u30AB\u30FC\u30BD\u30EB\u304B\u3089 2 \u756A\u76EE\u306E\u4F4D\u7F6E\uFF09\u306B\u79FB\u52D5\u3059\u308B\u9805\u76EE\u540D\u3092 1 \u884C\u306B 1 \u3064\u305A\u3064\u5165\u529B\u3057\u307E\u3059\u3002\u8907\u6570\u5165\u529B\u3059\u308B\u3068\u4E0A\u304B\u3089\u9806\u306B 2 \u756A\u76EE\u30013 \u756A\u76EE\u2026\u306B\u4E26\u3073\u307E\u3059\u3002\u7A7A\u6B04\u306B\u3059\u308B\u3068\u7121\u52B9\u306B\u306A\u308A\u307E\u3059\u3002",
  linkSection: "\u30EA\u30F3\u30AF\u64CD\u4F5C",
  lastLinkName: "\u6700\u7D42\u30AF\u30EA\u30C3\u30AF\u30EA\u30F3\u30AF\u306E\u5F37\u8ABF\u8868\u793A",
  lastLinkDesc: "\u30CE\u30FC\u30C8\u3054\u3068\u306B\u3001\u6700\u5F8C\u306B\u30AF\u30EA\u30C3\u30AF\u3057\u305F\u30EA\u30F3\u30AF\u3092\u5F37\u8ABF\u8868\u793A\u3057\u307E\u3059\u3002\u30CE\u30FC\u30C8\u306E\u5185\u5BB9\u306F\u5909\u66F4\u3057\u307E\u305B\u3093\u3002",
  lastLinkInternalName: "\u5185\u90E8\u30EA\u30F3\u30AF\u3092\u5BFE\u8C61\u306B\u3059\u308B",
  lastLinkInternalDesc: "\u30CE\u30FC\u30C8\u30FB\u898B\u51FA\u3057\u30FB\u30D6\u30ED\u30C3\u30AF\u3078\u306E\u30EA\u30F3\u30AF\u304C\u5BFE\u8C61\u3067\u3059\u3002",
  lastLinkExternalName: "\u5916\u90E8\u30EA\u30F3\u30AF\u3092\u5BFE\u8C61\u306B\u3059\u308B",
  lastLinkExternalDesc: "Web\u30DA\u30FC\u30B8\uFF08HTTP\u30FBHTTPS\uFF09\u3078\u306E\u30EA\u30F3\u30AF\u304C\u5BFE\u8C61\u3067\u3059\u3002",
  lastLinkAttachmentName: "\u6DFB\u4ED8\u30D5\u30A1\u30A4\u30EB\u30EA\u30F3\u30AF\u3092\u5BFE\u8C61\u306B\u3059\u308B",
  lastLinkAttachmentDesc: "PDF\u3084\u753B\u50CF\u306A\u3069\u3001\u30CE\u30FC\u30C8\u4EE5\u5916\u306E\u30D5\u30A1\u30A4\u30EB\u3078\u306E\u30EA\u30F3\u30AF\u304C\u5BFE\u8C61\u3067\u3059\u3002",
  lastLinkPersistName: "\u518D\u8D77\u52D5\u5F8C\u3082\u8A18\u9332\u3092\u4FDD\u6301\u3059\u308B",
  lastLinkPersistDesc: "\u30AF\u30EA\u30C3\u30AF\u3057\u305F\u4F4D\u7F6E\u3092\u30D7\u30E9\u30B0\u30A4\u30F3\u306E\u30C7\u30FC\u30BF\u306B\u4FDD\u5B58\u3057\u307E\u3059\u3002\u30AA\u30D5\u306B\u3059\u308B\u3068\u4FDD\u5B58\u6E08\u307F\u306E\u8A18\u9332\u3092\u524A\u9664\u3057\u3001\u5F37\u8ABF\u8868\u793A\u306FObsidian\u3092\u7D42\u4E86\u3059\u308B\u307E\u3067\u306E\u9593\u3060\u3051\u6709\u52B9\u306B\u306A\u308A\u307E\u3059\u3002",
  lastLinkColorName: "\u5F37\u8ABF\u8868\u793A\u306E\u80CC\u666F\u8272",
  lastLinkColorDesc: "\u30EA\u30F3\u30AF\u306E\u6587\u5B57\u304C\u8AAD\u307F\u306B\u304F\u304F\u306A\u3089\u306A\u3044\u3088\u3046\u3001\u30C6\u30FC\u30DE\u306B\u5408\u308F\u305B\u3066\u6FC3\u3055\u3092\u81EA\u52D5\u3067\u8ABF\u6574\u3057\u307E\u3059\u3002\u4E0B\u7DDA\u3068\u67A0\u7DDA\u306B\u306F\u3001\u540C\u3058\u8272\u3092\u898B\u3084\u3059\u3044\u6FC3\u3055\u306B\u3057\u3066\u4F7F\u3044\u307E\u3059\u3002",
  lastLinkColorReset: "\u521D\u671F\u5024\u306B\u623B\u3059",
  lastLinkStyleName: "\u5F37\u8ABF\u8868\u793A\u306E\u65B9\u5F0F",
  lastLinkStyleDesc: "\u5F37\u8ABF\u8868\u793A\u306E\u898B\u305F\u76EE\u3092\u9078\u629E\u3057\u307E\u3059\u3002\u30EA\u30F3\u30AF\u306E\u6587\u5B57\u8272\u306F\u5909\u308F\u308A\u307E\u305B\u3093\u3002",
  lastLinkStyleBackground: "\u80CC\u666F\u8272",
  lastLinkStyleUnderline: "\u4E0B\u7DDA",
  lastLinkStyleOutline: "\u67A0\u7DDA",
  lastLinkStyleBoth: "\u80CC\u666F\u8272\uFF0B\u4E0B\u7DDA",
  lastLinkStyleBackgroundOutline: "\u80CC\u666F\u8272\uFF0B\u67A0\u7DDA",
  lastLinkClearName: "\u73FE\u5728\u306E\u30CE\u30FC\u30C8\u306E\u8A18\u9332\u3092\u30AF\u30EA\u30A2",
  lastLinkClearDesc: "\u73FE\u5728\u958B\u3044\u3066\u3044\u308B\u30CE\u30FC\u30C8\u306E\u5F37\u8ABF\u8868\u793A\u3092\u89E3\u9664\u3057\u307E\u3059\u3002",
  lastLinkClearButton: "\u30AF\u30EA\u30A2",
  lastLinkClearNone: "\u73FE\u5728\u306E\u30CE\u30FC\u30C8\u306B\u306F\u8A18\u9332\u304C\u3042\u308A\u307E\u305B\u3093\u3002",
  lastLinkCleared: "\u300C{file}\u300D\u306E\u8A18\u9332\u3092\u30AF\u30EA\u30A2\u3057\u307E\u3057\u305F\u3002",
  lastLinkClearAllName: "\u3059\u3079\u3066\u306E\u8A18\u9332\u3092\u30AF\u30EA\u30A2",
  lastLinkClearAllDesc: "\u3059\u3079\u3066\u306E\u30CE\u30FC\u30C8\u306E\u5F37\u8ABF\u8868\u793A\u3092\u89E3\u9664\u3057\u307E\u3059\u3002",
  lastLinkClearAllButton: "\u3059\u3079\u3066\u30AF\u30EA\u30A2",
  lastLinkClearAllNone: "\u8A18\u9332\u306F\u3042\u308A\u307E\u305B\u3093\u3002",
  lastLinkClearAllConfirm: "{count}\u4EF6\u306E\u30CE\u30FC\u30C8\u306E\u8A18\u9332\u3092\u30AF\u30EA\u30A2\u3057\u307E\u3059\u3002\u3053\u306E\u64CD\u4F5C\u306F\u5143\u306B\u623B\u305B\u307E\u305B\u3093\u3002",
  lastLinkClearedAll: "\u3059\u3079\u3066\u306E\u8A18\u9332\u3092\u30AF\u30EA\u30A2\u3057\u307E\u3057\u305F\u3002",
  cancel: "\u30AD\u30E3\u30F3\u30BB\u30EB",
  linkEditSection: "\u30EA\u30F3\u30AF\u7DE8\u96C6\u306E\u62E1\u5F35",
  linkEditConflict: "\u300CLink Hover Reveal\u300D\u30D7\u30E9\u30B0\u30A4\u30F3\u304C\u6709\u52B9\u306A\u305F\u3081\u3001\u505C\u6B62\u3057\u3066\u3044\u307E\u3059\u3002\u4F7F\u7528\u3059\u308B\u306B\u306F\u3001\u540C\u30D7\u30E9\u30B0\u30A4\u30F3\u3092\u7121\u52B9\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
  linkEditEnabledName: "\u30EA\u30F3\u30AF\u7DE8\u96C6\u306E\u62E1\u5F35\u3092\u6709\u52B9\u306B\u3059\u308B",
  linkEditEnabledDesc: "\u30E9\u30A4\u30D6\u30D7\u30EC\u30D3\u30E5\u30FC\u3067\u3001Markdown \u306E\u8A18\u53F7\u3092\u610F\u8B58\u305B\u305A\u306B\u30EA\u30F3\u30AF\u3092\u7DE8\u96C6\u3067\u304D\u307E\u3059\u3002\u30AA\u30D5\u306B\u3059\u308B\u3068\u3001\u4EE5\u4E0B\u306E\u6A5F\u80FD\u304C\u3059\u3079\u3066\u6B62\u307E\u308A\u307E\u3059\u3002",
  linkEditConcealName: "Markdown\u30EA\u30F3\u30AF\u8A18\u53F7\u3092\u975E\u8868\u793A\u306B\u3059\u308B",
  linkEditConcealDesc: "\u30E9\u30A4\u30D6\u30D7\u30EC\u30D3\u30E5\u30FC\u3067\u3001\u30AB\u30FC\u30BD\u30EB\u304C\u30EA\u30F3\u30AF\u4E0A\u306B\u3042\u3063\u3066\u3082\u62EC\u5F27\u3084 URL \u3092\u8868\u793A\u3057\u307E\u305B\u3093\u3002\u30AF\u30EA\u30C3\u30AF\u3067\u8868\u793A\u540D\u3092\u7DE8\u96C6\u3057\u3001Ctrl\uFF08Cmd\uFF09+\u30AF\u30EA\u30C3\u30AF\u3067\u30EA\u30F3\u30AF\u3092\u958B\u304D\u307E\u3059\u3002",
  linkEditHoverName: "\u30EA\u30F3\u30AF\u306E\u30DB\u30D0\u30FC\u30E1\u30CB\u30E5\u30FC\u3092\u8868\u793A\u3059\u308B",
  linkEditHoverDesc: "\u30EA\u30F3\u30AF\u306B\u30DE\u30A6\u30B9\u3092\u5408\u308F\u305B\u308B\u3068\u3001\u30EA\u30F3\u30AF\u5148\u3068\u3001\u30B3\u30D4\u30FC\u30FB\u958B\u304F\u30FB\u7DE8\u96C6\u306E\u30DC\u30BF\u30F3\u3092\u8868\u793A\u3057\u307E\u3059\uFF08\u30E9\u30A4\u30D6\u30D7\u30EC\u30D3\u30E5\u30FC\uFF09\u3002",
  linkEditWikiName: "Wiki\u30EA\u30F3\u30AF\u306B\u3082\u9069\u7528\u3059\u308B",
  linkEditWikiDesc: "[[\u30CE\u30FC\u30C8]] \u3084 [[\u30CE\u30FC\u30C8|\u8868\u793A\u540D]] \u3082\u5BFE\u8C61\u306B\u3057\u307E\u3059\u3002\u57CB\u3081\u8FBC\u307F\u306F\u5BFE\u8C61\u5916\u3067\u3059\u3002",
  linkEditDelayName: "\u30DB\u30D0\u30FC\u30E1\u30CB\u30E5\u30FC\u306E\u8868\u793A\u5F85\u3061\u6642\u9593",
  linkEditDelayDesc: "\u30DE\u30A6\u30B9\u3092\u5408\u308F\u305B\u3066\u304B\u3089\u30E1\u30CB\u30E5\u30FC\u3092\u8868\u793A\u3059\u308B\u307E\u3067\u306E\u6642\u9593\uFF08\u30DF\u30EA\u79D2\uFF09\u3002",
  linkEditCommand: "\u30AB\u30FC\u30BD\u30EB\u4F4D\u7F6E\u306E\u30EA\u30F3\u30AF\u3092\u7DE8\u96C6",
  linkEditCopy: "\u30EA\u30F3\u30AF\u5148\u3092\u30B3\u30D4\u30FC",
  linkEditOpen: "\u30EA\u30F3\u30AF\u3092\u958B\u304F",
  linkEditEdit: "\u30EA\u30F3\u30AF\u5148\u3092\u7DE8\u96C6",
  linkEditInput: "\u30EA\u30F3\u30AF\u5148",
  linkEditSave: "\u4FDD\u5B58",
  linkEditCopied: "\u30EA\u30F3\u30AF\u5148\u3092\u30B3\u30D4\u30FC\u3057\u307E\u3057\u305F\u3002",
  linkEditCopyFailed: "\u30EA\u30F3\u30AF\u5148\u3092\u30B3\u30D4\u30FC\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
  linkEditChanged: "\u30EA\u30F3\u30AF\u304C\u5909\u66F4\u3055\u308C\u305F\u305F\u3081\u3001\u4FDD\u5B58\u3057\u307E\u305B\u3093\u3067\u3057\u305F\u3002",
  linkEditInvalid: "\u30EA\u30F3\u30AF\u5148\u3068\u3057\u3066\u4F7F\u7528\u3067\u304D\u306A\u3044\u5185\u5BB9\u3067\u3059\u3002",
  linkEditUnsafe: "\u5B89\u5168\u306E\u305F\u3081\u3001\u3053\u306E\u30EA\u30F3\u30AF\u306F\u958B\u3051\u307E\u305B\u3093\u3002",
  tabSection: "\u30BF\u30D6\u64CD\u4F5C",
  recentTabName: "\u6700\u8FD1\u4F7F\u7528\u3057\u305F\u30BF\u30D6\u306B\u623B\u308B",
  recentTabDesc: "\u30BF\u30D6\u3092\u9589\u3058\u305F\u3068\u304D\u3001\u76F4\u524D\u307E\u3067\u4F7F\u7528\u3057\u3066\u3044\u305F\u30BF\u30D6\u306B\u81EA\u52D5\u7684\u306B\u5207\u308A\u66FF\u3048\u307E\u3059\u3002",
  tabHistoryName: "\u30BF\u30D6\u306E\u5C65\u6B74\u4FDD\u6301\u6570",
  tabHistoryDesc: "\u6700\u8FD1\u4F7F\u7528\u3057\u305F\u30BF\u30D6\u3092\u8A18\u61B6\u3059\u308B\u6700\u5927\u6570\u3092\u6307\u5B9A\u3057\u307E\u3059\u3002",
  closeAndReturnCommand: "\u30BF\u30D6\u3092\u9589\u3058\u3066\u76F4\u524D\u306E\u30BF\u30D6\u306B\u623B\u308B",
  foldSectionName: "\u6298\u308A\u305F\u305F\u307F\u30FB\u5C55\u958B",
  foldEnabledName: "\u6298\u308A\u305F\u305F\u307F\u30FB\u5C55\u958B\u6A5F\u80FD\u3092\u6709\u52B9\u306B\u3059\u308B",
  foldEnabledDesc: "\u30D1\u30CD\u30EB\u30FB\u30D5\u30A9\u30EB\u30C0\u30FB\u898B\u51FA\u3057\u30FB\u7B87\u6761\u66F8\u304D\u3092\u6298\u308A\u305F\u305F\u3080\u3001\u307E\u305F\u306F\u5C55\u958B\u3059\u308B\u30B3\u30DE\u30F3\u30C9\u3092\u8FFD\u52A0\u3057\u307E\u3059\u3002\u30AA\u30D5\u306B\u3059\u308B\u3068\u3001\u4EE5\u4E0B\u306E\u6A5F\u80FD\u306F\u3059\u3079\u3066\u52D5\u4F5C\u3057\u307E\u305B\u3093\u3002",
  foldFilesName: "\u30D5\u30A1\u30A4\u30EB\u30A8\u30AF\u30B9\u30D7\u30ED\u30FC\u30E9\u30FC\u306E\u64CD\u4F5C\u3092\u6709\u52B9\u306B\u3059\u308B",
  foldFilesDesc: "\u5168\u30D5\u30A9\u30EB\u30C0\u3084\u9078\u629E\u3057\u305F\u30D5\u30A9\u30EB\u30C0\u306E\u6298\u308A\u305F\u305F\u307F\u30FB\u5C55\u958B\u3001\u6307\u5B9A\u3057\u305F\u968E\u5C64\u307E\u3067\u306E\u5C55\u958B\u306A\u3069\u3092\u884C\u3044\u307E\u3059\u3002",
  foldTagsName: "\u30BF\u30B0\u306E\u64CD\u4F5C\u3092\u6709\u52B9\u306B\u3059\u308B",
  foldTagsDesc: "\u30BF\u30B0\u4E00\u89A7\u306E\u968E\u5C64\u3092\u307E\u3068\u3081\u3066\u6298\u308A\u305F\u305F\u307F\u30FB\u5C55\u958B\u3057\u307E\u3059\u3002",
  foldSearchName: "\u691C\u7D22\u7D50\u679C\u306E\u64CD\u4F5C\u3092\u6709\u52B9\u306B\u3059\u308B",
  foldSearchDesc: "\u691C\u7D22\u7D50\u679C\u306E\u30D5\u30A1\u30A4\u30EB\u3054\u3068\u306E\u4E00\u81F4\u7B87\u6240\u3092\u307E\u3068\u3081\u3066\u6298\u308A\u305F\u305F\u307F\u30FB\u5C55\u958B\u3057\u307E\u3059\u3002",
  foldBookmarksName: "\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u306E\u64CD\u4F5C\u3092\u6709\u52B9\u306B\u3059\u308B",
  foldBookmarksDesc: "\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF\u306E\u30B0\u30EB\u30FC\u30D7\u3092\u307E\u3068\u3081\u3066\u6298\u308A\u305F\u305F\u307F\u30FB\u5C55\u958B\u3057\u307E\u3059\u3002",
  foldHeadingsName: "\u30CE\u30FC\u30C8\u5185\u306E\u898B\u51FA\u3057\u64CD\u4F5C\u3092\u6709\u52B9\u306B\u3059\u308B",
  foldHeadingsDesc: "\u7DE8\u96C6\u30E2\u30FC\u30C9\u3068\u95B2\u89A7\u30E2\u30FC\u30C9\u3067\u3001\u898B\u51FA\u3057\u3092\u6298\u308A\u305F\u305F\u307F\u30FB\u5C55\u958B\u3057\u307E\u3059\u3002\u30CE\u30FC\u30C8\u306E\u5185\u5BB9\u306F\u5909\u66F4\u3057\u307E\u305B\u3093\u3002",
  foldListsName: "\u30CE\u30FC\u30C8\u5185\u306E\u7B87\u6761\u66F8\u304D\u64CD\u4F5C\u3092\u6709\u52B9\u306B\u3059\u308B",
  foldListsDesc: "\u7DE8\u96C6\u30E2\u30FC\u30C9\u3068\u95B2\u89A7\u30E2\u30FC\u30C9\u3067\u3001\u968E\u5C64\u306E\u3042\u308B\u7B87\u6761\u66F8\u304D\u3092\u6298\u308A\u305F\u305F\u307F\u30FB\u5C55\u958B\u3057\u307E\u3059\u3002\u30CE\u30FC\u30C8\u306E\u5185\u5BB9\u306F\u5909\u66F4\u3057\u307E\u305B\u3093\u3002",
  foldMenuName: "\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u306B\u64CD\u4F5C\u3092\u8FFD\u52A0\u3059\u308B",
  foldMenuDesc: "\u30D5\u30A1\u30A4\u30EB\u30A8\u30AF\u30B9\u30D7\u30ED\u30FC\u30E9\u30FC\u306E\u30D5\u30A9\u30EB\u30C0\u306E\u53F3\u30AF\u30EA\u30C3\u30AF\u30E1\u30CB\u30E5\u30FC\u306B\u300C\u6298\u308A\u305F\u305F\u307F\u30FB\u5C55\u958B\u300D\u3092\u8FFD\u52A0\u3057\u307E\u3059\u3002",
  foldStartupName: "\u8D77\u52D5\u6642\u306B\u30D5\u30A9\u30EB\u30C0\u3092\u6298\u308A\u305F\u305F\u3080",
  foldStartupDesc: "Obsidian\u306E\u8D77\u52D5\u6642\u306B\u3001\u30D5\u30A1\u30A4\u30EB\u30A8\u30AF\u30B9\u30D7\u30ED\u30FC\u30E9\u30FC\u306E\u30D5\u30A9\u30EB\u30C0\u3092\u6298\u308A\u305F\u305F\u307F\u307E\u3059\u3002",
  foldStartupLevelName: "\u8D77\u52D5\u6642\u306E\u5C55\u958B\u968E\u5C64",
  foldStartupLevelDesc: "\u8D77\u52D5\u6642\u306B\u958B\u3044\u3066\u304A\u304F\u30D5\u30A9\u30EB\u30C0\u306E\u968E\u5C64\u6570\u3067\u3059\u30020\u3067\u306F\u3059\u3079\u3066\u6298\u308A\u305F\u305F\u307F\u30011\u3067\u306F\u6700\u4E0A\u4F4D\u306E\u30D5\u30A9\u30EB\u30C0\u3060\u3051\u3092\u958B\u304D\u307E\u3059\u3002",
  foldExcludedName: "\u4E00\u62EC\u64CD\u4F5C\u306E\u5BFE\u8C61\u5916\u30D5\u30A9\u30EB\u30C0",
  foldExcludedDesc: "1\u884C\u306B1\u3064\u305A\u3064\u5165\u529B\u3057\u307E\u3059\u3002\u5BFE\u8C61\u5916\u306E\u30D5\u30A9\u30EB\u30C0\u3068\u305D\u306E\u4E2D\u306F\u3001\u73FE\u5728\u306E\u72B6\u614B\u306E\u307E\u307E\u306B\u306A\u308A\u307E\u3059\u3002attachments \u306E\u3088\u3046\u306A\u540D\u524D\u3060\u3051\u306E\u6307\u5B9A\u306F\u3059\u3079\u3066\u306E\u968E\u5C64\u306E\u30D5\u30A9\u30EB\u30C0\u306B\u3001\u300C\u8CC7\u6599/\u753B\u50CF\u300D\u306E\u3088\u3046\u306B / \u3092\u542B\u3080\u6307\u5B9A\u306F\u305D\u306E\u30D1\u30B9\u306E\u30D5\u30A9\u30EB\u30C0\u3060\u3051\u306B\u4E00\u81F4\u3057\u307E\u3059\u3002",
  foldPanelFiles: "\u30D5\u30A1\u30A4\u30EB\u30A8\u30AF\u30B9\u30D7\u30ED\u30FC\u30E9\u30FC",
  foldPanelTags: "\u30BF\u30B0",
  foldPanelSearch: "\u691C\u7D22\u7D50\u679C",
  foldPanelBookmarks: "\u30D6\u30C3\u30AF\u30DE\u30FC\u30AF",
  foldPanelAll: "\u3059\u3079\u3066\u306E\u30D1\u30CD\u30EB",
  foldCollapseCommand: "{panel}\uFF1A\u3059\u3079\u3066\u6298\u308A\u305F\u305F\u3080",
  foldExpandCommand: "{panel}\uFF1A\u3059\u3079\u3066\u5C55\u958B\u3059\u308B",
  foldToggleCommand: "{panel}\uFF1A\u6298\u308A\u305F\u305F\u307F\u30FB\u5C55\u958B\u3092\u5207\u308A\u66FF\u3048\u308B",
  foldCollapseSelected: "\u9078\u629E\u30D5\u30A9\u30EB\u30C0\uFF1A\u914D\u4E0B\u3092\u3059\u3079\u3066\u6298\u308A\u305F\u305F\u3080",
  foldExpandSelected: "\u9078\u629E\u30D5\u30A9\u30EB\u30C0\uFF1A\u914D\u4E0B\u3092\u3059\u3079\u3066\u5C55\u958B\u3059\u308B",
  foldOnlyActive: "\u73FE\u5728\u306E\u30CE\u30FC\u30C8\u306E\u30D5\u30A9\u30EB\u30C0\u3060\u3051\u3092\u5C55\u958B\u3059\u308B",
  foldReveal: "\u73FE\u5728\u306E\u30CE\u30FC\u30C8\u306E\u4F4D\u7F6E\u3092\u30D5\u30A1\u30A4\u30EB\u30A8\u30AF\u30B9\u30D7\u30ED\u30FC\u30E9\u30FC\u306B\u8868\u793A\u3059\u308B",
  foldToLevel: "\u30D5\u30A9\u30EB\u30C0\u3092\u968E\u5C64{level}\u307E\u3067\u5C55\u958B\u3059\u308B",
  foldHeadingsAll: "\u898B\u51FA\u3057\u3092\u3059\u3079\u3066\u6298\u308A\u305F\u305F\u3080",
  unfoldHeadingsAll: "\u898B\u51FA\u3057\u3092\u3059\u3079\u3066\u5C55\u958B\u3059\u308B",
  foldListsAll: "\u7B87\u6761\u66F8\u304D\u3092\u3059\u3079\u3066\u6298\u308A\u305F\u305F\u3080",
  unfoldListsAll: "\u7B87\u6761\u66F8\u304D\u3092\u3059\u3079\u3066\u5C55\u958B\u3059\u308B",
  foldNoteAll: "\u898B\u51FA\u3057\u3068\u7B87\u6761\u66F8\u304D\u3092\u3059\u3079\u3066\u6298\u308A\u305F\u305F\u3080",
  unfoldNoteAll: "\u898B\u51FA\u3057\u3068\u7B87\u6761\u66F8\u304D\u3092\u3059\u3079\u3066\u5C55\u958B\u3059\u308B",
  foldSection: "\u73FE\u5728\u306E\u898B\u51FA\u3057\uFF1A\u914D\u4E0B\u3092\u3059\u3079\u3066\u6298\u308A\u305F\u305F\u3080",
  unfoldSection: "\u73FE\u5728\u306E\u898B\u51FA\u3057\uFF1A\u914D\u4E0B\u3092\u3059\u3079\u3066\u5C55\u958B\u3059\u308B",
  foldToHeading: "\u898B\u51FA\u3057\u3092H{level}\u307E\u3067\u5C55\u958B\u3059\u308B",
  foldMenuTitle: "\u6298\u308A\u305F\u305F\u307F\u30FB\u5C55\u958B",
  foldMenuCollapse: "\u914D\u4E0B\u3092\u3059\u3079\u3066\u6298\u308A\u305F\u305F\u3080",
  foldMenuExpand: "\u914D\u4E0B\u3092\u3059\u3079\u3066\u5C55\u958B\u3059\u308B",
  foldMenuLevel: "\u6307\u5B9A\u968E\u5C64\u307E\u3067\u5C55\u958B\u3059\u308B\u2026",
  foldMenuOthers: "\u3053\u306E\u30D5\u30A9\u30EB\u30C0\u4EE5\u5916\u3092\u6298\u308A\u305F\u305F\u3080",
  foldLevelPrompt: "\u5C55\u958B\u3059\u308B\u968E\u5C64\u6570\u3092\u9078\u629E\uFF081\u306F\u3053\u306E\u30D5\u30A9\u30EB\u30C0\u3060\u3051\u3092\u958B\u304F\uFF09",
  foldLevelItem: "{level}\u968E\u5C64",
  foldNoSelection: "\u30D5\u30A1\u30A4\u30EB\u30A8\u30AF\u30B9\u30D7\u30ED\u30FC\u30E9\u30FC\u3067\u30D5\u30A9\u30EB\u30C0\u304C\u9078\u629E\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002",
  foldNoHeading: "\u73FE\u5728\u306E\u4F4D\u7F6E\u306B\u898B\u51FA\u3057\u304C\u3042\u308A\u307E\u305B\u3093\u3002",
  foldDisabled: "Obsidian\u306E\u6298\u308A\u305F\u305F\u307F\u6A5F\u80FD\u304C\u30AA\u30D5\u306B\u306A\u3063\u3066\u3044\u307E\u3059\u3002\u300C\u8A2D\u5B9A \u2192 \u30A8\u30C7\u30A3\u30BF\u300D\u3067\u898B\u51FA\u3057\u307E\u305F\u306F\u30A4\u30F3\u30C7\u30F3\u30C8\u306E\u6298\u308A\u305F\u305F\u307F\u3092\u30AA\u30F3\u306B\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
  foldFailed: "\u6298\u308A\u305F\u305F\u307F\u30FB\u5C55\u958B\u3092\u5B9F\u884C\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u8A73\u7D30\u306F\u958B\u767A\u8005\u30B3\u30F3\u30BD\u30FC\u30EB\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
  fileSection: "\u30D5\u30A1\u30A4\u30EB\u64CD\u4F5C",
  fileSectionMobile: "\u30C7\u30D5\u30A9\u30EB\u30C8\u30A2\u30D7\u30EA\u3067\u30D5\u30A1\u30A4\u30EB\u3092\u958B\u304F\u6A5F\u80FD\u306F\u3001\u30C7\u30B9\u30AF\u30C8\u30C3\u30D7\u7248\u3067\u306E\u307F\u5229\u7528\u3067\u304D\u307E\u3059\u3002",
  openFileName: "\u30C0\u30D6\u30EB\u30AF\u30EA\u30C3\u30AF\u3067\u30C7\u30D5\u30A9\u30EB\u30C8\u30A2\u30D7\u30EA\u3092\u958B\u304F",
  openFileDesc: "\u30D5\u30A1\u30A4\u30EB\u30A8\u30AF\u30B9\u30D7\u30ED\u30FC\u30E9\u30FC\u306E\u30D5\u30A1\u30A4\u30EB\u3092\u30C0\u30D6\u30EB\u30AF\u30EA\u30C3\u30AF\u3059\u308B\u3068\u3001OS\u3067\u95A2\u9023\u4ED8\u3051\u3089\u308C\u305F\u30A2\u30D7\u30EA\u30B1\u30FC\u30B7\u30E7\u30F3\u3067\u958B\u304D\u307E\u3059\u3002\u30B7\u30F3\u30B0\u30EB\u30AF\u30EA\u30C3\u30AF\u306E\u52D5\u4F5C\u306F\u5909\u308F\u308A\u307E\u305B\u3093\u3002",
  openAllName: "\u3059\u3079\u3066\u306E\u975EMarkdown\u30D5\u30A1\u30A4\u30EB\u3092\u5BFE\u8C61\u306B\u3059\u308B",
  openAllDesc: "\u4E0B\u306E\u62E1\u5F35\u5B50\u306E\u8A2D\u5B9A\u306B\u304B\u304B\u308F\u3089\u305A\u3001Markdown\uFF08.md\uFF09\u4EE5\u5916\u306E\u3059\u3079\u3066\u306E\u30D5\u30A1\u30A4\u30EB\u3092\u30C7\u30D5\u30A9\u30EB\u30C8\u30A2\u30D7\u30EA\u3067\u958B\u304D\u307E\u3059\u3002.canvas \u306A\u3069\u306EObsidian\u72EC\u81EA\u306E\u5F62\u5F0F\u3082\u542B\u307E\u308C\u307E\u3059\u3002",
  extAddName: "\u5BFE\u8C61\u62E1\u5F35\u5B50\u3092\u8FFD\u52A0",
  extAddDesc: "\u30AB\u30F3\u30DE\u307E\u305F\u306F\u7A7A\u767D\u3067\u533A\u5207\u308B\u3068\u3001\u8907\u6570\u306E\u62E1\u5F35\u5B50\u3092\u307E\u3068\u3081\u3066\u8FFD\u52A0\u3067\u304D\u307E\u3059\u3002Markdown\u30D5\u30A1\u30A4\u30EB\u3082\u5BFE\u8C61\u306B\u3059\u308B\u5834\u5408\u306F md \u3092\u8FFD\u52A0\u3057\u307E\u3059\u3002",
  extAddButton: "\u8FFD\u52A0",
  extListName: "\u5BFE\u8C61\u62E1\u5F35\u5B50\u306E\u500B\u5225\u8A2D\u5B9A\uFF08{count}\u4EF6\uFF09",
  extCovered: "\u300C\u3059\u3079\u3066\u306E\u975EMarkdown\u30D5\u30A1\u30A4\u30EB\u3092\u5BFE\u8C61\u306B\u3059\u308B\u300D\u304C\u30AA\u30F3\u306E\u305F\u3081\u5BFE\u8C61\u3067\u3059\u3002",
  extRemove: "\u524A\u9664",
  extAdded: "\u62E1\u5F35\u5B50\u3092\u8FFD\u52A0\u3057\u307E\u3057\u305F: {ext}",
  extExists: "\u3059\u3067\u306B\u767B\u9332\u3055\u308C\u3066\u3044\u307E\u3059: {ext}",
  extInvalid: "\u62E1\u5F35\u5B50\u3068\u3057\u3066\u4F7F\u7528\u3067\u304D\u307E\u305B\u3093: {ext}",
  openFileFailed: "\u300C{file}\u300D\u3092\u30C7\u30D5\u30A9\u30EB\u30C8\u30A2\u30D7\u30EA\u3067\u958B\u3051\u307E\u305B\u3093\u3067\u3057\u305F: {reason}",
  openFileNotFound: "\u30D5\u30A1\u30A4\u30EB\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002"
};
var locales = { en, ja };
function currentLanguage() {
  const getLanguage2 = obsidian.getLanguage;
  if (typeof getLanguage2 === "function") {
    try {
      return getLanguage2();
    } catch (e) {
    }
  }
  return window.localStorage.getItem("language") || "en";
}
function t() {
  var _a, _b;
  const lang = currentLanguage().toLowerCase();
  return (_b = (_a = locales[lang]) != null ? _a : locales[lang.split("-")[0]]) != null ? _b : en;
}

// src/file-open.ts
var import_obsidian = require("obsidian");
var DEFAULT_EXTENSIONS = [
  "pdf",
  "xlsx",
  "xlsm",
  "xls",
  "csv",
  "docx",
  "docm",
  "doc",
  "pptx",
  "pptm",
  "ppt",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "bmp",
  "webp",
  "svg",
  "tif",
  "tiff"
];
function defaultExtensionMap() {
  const map = {};
  for (const ext of DEFAULT_EXTENSIONS) map[ext] = true;
  return map;
}
function loadExtensionMap(saved) {
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return defaultExtensionMap();
  const map = {};
  for (const [key, value] of Object.entries(saved)) {
    const ext = normalizeExtension(key);
    if (ext) map[ext] = value === true;
  }
  return map;
}
function normalizeExtension(input) {
  const ext = input.normalize("NFKC").trim().replace(/^\*?\.+/, "").toLowerCase();
  return ext && !/[\s.\\/:*?"<>|]/.test(ext) ? ext : null;
}
function parseExtensions(input) {
  const valid = [];
  const invalid = [];
  for (const part of input.split(/[\s,、，]+/)) {
    if (!part) continue;
    const ext = normalizeExtension(part);
    if (!ext) invalid.push(part);
    else if (!valid.includes(ext)) valid.push(ext);
  }
  return { valid, invalid };
}
function isTargetExtension(extension, s) {
  const ext = extension.toLowerCase();
  if (s.openAllNonMarkdown && ext !== "md") return true;
  return Object.prototype.hasOwnProperty.call(s.openFileExtensions, ext) && s.openFileExtensions[ext] === true;
}
var FILE_SELECTOR = '.workspace-leaf-content[data-type="file-explorer"] .nav-file-title[data-path]';
var REOPEN_GUARD = 1e3;
var FileOpener = class {
  constructor(app, getSettings, open = openWithDefaultApp) {
    this.app = app;
    this.getSettings = getSettings;
    this.open = open;
    /** 直前の 1 回目のクリック */
    this.firstClick = null;
    /** 最後に外部アプリで開いたファイル（Obsidian 自身が開いた場合も含む） */
    this.lastOpened = null;
  }
  /** プラグインの onload から呼ぶ。後始末は plugin の unload で自動的に行われる */
  attach(plugin) {
    if (!import_obsidian.Platform.isDesktopApp) return;
    this.watchNativeOpen(plugin);
    this.registerDocument(plugin, document);
    plugin.registerEvent(this.app.workspace.on("window-open", (win) => this.registerDocument(plugin, win.doc)));
  }
  registerDocument(plugin, doc) {
    plugin.registerDomEvent(doc, "click", (evt) => this.onClick(evt), true);
  }
  /**
   * 表示できるビューがない形式（標準状態の xlsx など）は、シングルクリックで Obsidian 自身が
   * デフォルトアプリを開く。ダブルクリックで重複して開かないよう、その呼び出しを記録する。
   */
  watchNativeOpen(plugin) {
    const app = this.app;
    const original = app.openWithDefaultApp;
    if (typeof original !== "function") return;
    const hadOwn = Object.prototype.hasOwnProperty.call(app, "openWithDefaultApp");
    const wrapper = (path, ...rest) => {
      this.lastOpened = { path, time: Date.now() };
      return original.call(app, path, ...rest);
    };
    app.openWithDefaultApp = wrapper;
    plugin.register(() => {
      if (app.openWithDefaultApp !== wrapper) return;
      if (hadOwn) app.openWithDefaultApp = original;
      else delete app.openWithDefaultApp;
    });
  }
  onClick(evt) {
    const file = this.clickedFile(evt);
    if (evt.detail < 2) {
      this.firstClick = file ? { path: file.path, time: Date.now() } : null;
      return;
    }
    const first = this.firstClick;
    if (!file || !first || first.path !== file.path) return;
    evt.stopPropagation();
    if (evt.detail > 2) return;
    const last = this.lastOpened;
    const now = Date.now();
    if (last && last.path === file.path && (last.time >= first.time || now - last.time < REOPEN_GUARD)) return;
    this.lastOpened = { path: file.path, time: now };
    this.open(this.app, file).catch((e) => {
      console.error("ClickEdit: failed to open file with default app", e);
      const reason = e instanceof Error ? e.message : String(e);
      new import_obsidian.Notice(t().openFileFailed.replace("{file}", () => file.name).replace("{reason}", () => reason));
    });
  }
  /** 修飾キーなしの左クリックで選ばれた、対象のファイル。対象外の操作なら null */
  clickedFile(evt) {
    var _a;
    const s = this.getSettings();
    if (!s.openFileOnDoubleClick) return null;
    if (evt.button !== 0 || evt.shiftKey || evt.ctrlKey || evt.metaKey || evt.altKey) return null;
    const target = evt.target;
    if (!target || typeof target.closest !== "function") return null;
    const title = target.closest(FILE_SELECTOR);
    if (!title || title.classList.contains("is-being-renamed") || target.closest("[contenteditable='true']")) return null;
    const file = this.app.vault.getAbstractFileByPath((_a = title.getAttribute("data-path")) != null ? _a : "");
    return file instanceof import_obsidian.TFile && isTargetExtension(file.extension, s) ? file : null;
  }
};
async function openWithDefaultApp(app, file) {
  const adapter = app.vault.adapter;
  if (!await adapter.exists(file.path)) throw new Error(t().openFileNotFound);
  const opener = app.openWithDefaultApp;
  if (typeof opener === "function") {
    await opener.call(app, file.path, true);
    return;
  }
  if (!(adapter instanceof import_obsidian.FileSystemAdapter)) throw new Error("unsupported vault adapter");
  const { shell } = require("electron");
  const error = await shell.openPath(adapter.getFullPath(file.path));
  if (error) throw new Error(error);
}

// src/fold.ts
var import_obsidian3 = require("obsidian");

// src/fold-panel.ts
var import_obsidian2 = require("obsidian");
var PANEL_TYPES = ["file-explorer", "tag", "search", "bookmarks"];
function isTreeItem(item) {
  const i = item;
  return !!i && typeof i.setCollapsed === "function" && typeof i.collapsed === "boolean" && i.collapsible !== false;
}
async function panelViews(app, type) {
  const views = [];
  for (const leaf of app.workspace.getLeavesOfType(type)) {
    if (!await loadLeaf(leaf)) continue;
    const view = leaf.view;
    if (type === "file-explorer") buildHiddenTree(app, view);
    views.push(view);
  }
  return views;
}
async function loadLeaf(leaf) {
  if (!leaf.isDeferred) return true;
  if (typeof leaf.loadIfDeferred !== "function") return false;
  await leaf.loadIfDeferred();
  await new Promise((resolve) => window.setTimeout(resolve, 50));
  return !leaf.isDeferred;
}
function buildHiddenTree(app, view) {
  var _a, _b, _c, _d, _e;
  const { tree, fileItems } = view;
  const root = (_b = (_a = tree == null ? void 0 : tree.infinityScroll) == null ? void 0 : _a.rootEl) == null ? void 0 : _b.vChildren;
  if (!tree || !fileItems || !root || ((_c = root.children) == null ? void 0 : _c.length) || view.ready === false) return;
  if (typeof root.setChildren !== "function" || typeof view.getSortedFolderItems !== "function") return;
  for (const item of Object.values(fileItems)) if (item.file instanceof import_obsidian2.TFolder) (_d = item.sort) == null ? void 0 : _d.call(item);
  root.setChildren(view.getSortedFolderItems(app.vault.getRoot()));
  (_e = tree.loadFolds) == null ? void 0 : _e.call(tree);
}
function excludeMatcher(setting) {
  const names = /* @__PURE__ */ new Set();
  const paths = /* @__PURE__ */ new Set();
  for (const raw of setting.split("\n")) {
    const entry = raw.trim().toLowerCase().replace(/\/+$/, "");
    if (!entry) continue;
    if (entry.includes("/")) paths.add(entry.replace(/^\/+/, ""));
    else names.add(entry);
  }
  if (!names.size && !paths.size) return () => false;
  return (path) => {
    const p = path.toLowerCase();
    return paths.has(p) || names.has(p.slice(p.lastIndexOf("/") + 1));
  };
}
function walkFolders(view, folder, isExcluded, visit) {
  var _a;
  const items = (_a = view.fileItems) != null ? _a : {};
  const pending = [{ folder, depth: 0 }];
  for (let next = pending.pop(); next; next = pending.pop()) {
    for (const child of next.folder.children) {
      if (!(child instanceof import_obsidian2.TFolder) || isExcluded(child.path)) continue;
      const depth = next.depth + 1;
      const item = items[child.path];
      if (isTreeItem(item)) visit(item, child, depth);
      pending.push({ folder: child, depth });
    }
  }
}
function setFolders(view, root, isExcluded, should) {
  var _a;
  const apply = (item, folder, depth) => {
    const collapsed = should(folder, depth);
    if (collapsed !== null) setCollapsed(item, collapsed);
  };
  const self = (_a = view.fileItems) == null ? void 0 : _a[root.path];
  if (!root.isRoot() && isTreeItem(self)) apply(self, root, 0);
  walkFolders(view, root, isExcluded, apply);
  syncButton(view);
}
function anyFolderExpanded(view, root, isExcluded) {
  let found = false;
  walkFolders(view, root, isExcluded, (item) => found = found || !item.collapsed);
  return found;
}
function expandAncestors(view, folder) {
  var _a;
  for (let f = folder; f && !f.isRoot(); f = f.parent) {
    const item = (_a = view.fileItems) == null ? void 0 : _a[f.path];
    if (isTreeItem(item)) setCollapsed(item, false);
  }
  syncButton(view);
}
function selectedFolders(view) {
  var _a, _b;
  const tree = view.tree;
  if (!tree) return [];
  const items = ((_a = tree.selectedDoms) == null ? void 0 : _a.size) ? [...tree.selectedDoms] : [(_b = tree.focusedItem) != null ? _b : tree.activeDom];
  const folders = /* @__PURE__ */ new Set();
  for (const item of items) {
    const file = item == null ? void 0 : item.file;
    if (!file) continue;
    const folder = file instanceof import_obsidian2.TFolder ? file : file.parent;
    if (folder) folders.add(folder);
  }
  return [...folders];
}
function setCollapsed(item, collapsed) {
  if (item.collapsed !== collapsed) void item.setCollapsed(collapsed, false);
}
function treeItems(view) {
  var _a, _b, _c, _d, _e, _f;
  const found = [];
  const pending = [...(_e = (_d = (_c = (_b = (_a = view.tree) == null ? void 0 : _a.infinityScroll) == null ? void 0 : _b.rootEl) == null ? void 0 : _c.vChildren) == null ? void 0 : _d.children) != null ? _e : []];
  for (let item = pending.pop(); item; item = pending.pop()) {
    if (isTreeItem(item)) found.push(item);
    const children = (_f = item.vChildren) == null ? void 0 : _f.children;
    if (children) for (const child of children) pending.push(child);
  }
  return found;
}
function syncButton(view) {
  var _a;
  const tree = view.tree;
  if (!tree || typeof tree.isAllCollapsed !== "boolean") return;
  const collapsed = treeItems(view).every((item) => item.collapsed);
  if (tree.isAllCollapsed === collapsed) return;
  if (typeof tree.setAllCollapsed === "function") {
    tree.setAllCollapsed(collapsed);
  } else {
    tree.isAllCollapsed = collapsed;
    (_a = tree.handleCollapseAll) == null ? void 0 : _a.call(tree, collapsed);
  }
}
function setPanel(app, view, collapsed) {
  var _a;
  if (view.tree) {
    for (const item of treeItems(view)) setCollapsed(item, collapsed);
    syncButton(view);
  } else if (typeof ((_a = view.dom) == null ? void 0 : _a.setCollapseAll) === "function") {
    view.dom.setCollapseAll(collapsed);
    void app.workspace.requestSaveLayout();
  }
}
function anyExpanded(view) {
  var _a, _b;
  if (view.tree) return treeItems(view).some((item) => !item.collapsed);
  const dom = view.dom;
  const results = (_b = (_a = dom == null ? void 0 : dom.vChildren) == null ? void 0 : _a.children) != null ? _b : [];
  return results.length ? results.some((r) => r.collapsed === false) : (dom == null ? void 0 : dom.collapseAll) === false;
}

// src/fold-note.ts
function parseOutline(text) {
  const lines = text.split("\n");
  const headings = [];
  const lists = [];
  let stack = [];
  let fence = null;
  let comment = false;
  let math = false;
  let start = 0;
  if (/^---\s*$/.test(lines[0])) {
    const end = lines.findIndex((l, i) => i > 0 && /^---\s*$/.test(l));
    if (end > 0) start = end + 1;
  }
  let paragraph = -1;
  for (let i = start; i < lines.length; i++) {
    const line = lines[i];
    const mark = /^\s*(?:(?:[-*+]|\d+[.)])\s+)?(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (mark && mark[1].startsWith(fence) && !mark[2].trim()) fence = null;
      continue;
    }
    if (comment || math) {
      const token = comment ? "%%" : "$$";
      if (line.includes(token)) comment = math = false;
      continue;
    }
    if (mark && !(mark[1][0] === "`" && mark[2].includes("`"))) {
      fence = mark[1];
      paragraph = -1;
      continue;
    }
    if (/^\s*%%/.test(line) && line.split("%%").length % 2 === 0) {
      comment = true;
      continue;
    }
    if (/^\s*\$\$/.test(line) && line.split("$$").length % 2 === 0) {
      math = true;
      continue;
    }
    const atx = /^ {0,3}(#{1,6})(?:\s|$)/.exec(line);
    if (atx) {
      headings.push({ line: i, level: atx[1].length });
      stack = [];
      paragraph = -1;
      continue;
    }
    const setext = /^ {0,3}(=+|-+)\s*$/.exec(line);
    if (setext && paragraph === i - 1 && paragraph >= 0) {
      headings.push({ line: paragraph, level: setext[1][0] === "=" ? 1 : 2 });
      paragraph = -1;
      continue;
    }
    const item = /^(\s*)(?:[-*+]|\d+[.)])(?:\s|$)/.exec(line);
    if (item && !/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      const indent = width(item[1]);
      while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop();
      const parent = stack[stack.length - 1];
      if (parent && !parent.added) {
        parent.added = true;
        lists.push(parent.line);
      }
      stack.push({ indent, line: i });
      paragraph = -1;
      continue;
    }
    if (!line.trim()) {
      paragraph = -1;
      continue;
    }
    if (stack.length && !/^\s/.test(line)) stack = [];
    const plain = !stack.length && paragraph === -1 && !/^(\s{4}|\t|\s*[>|])/.test(line) && (i === start || !lines[i - 1].trim() || lastIsHeading(headings, i - 1));
    paragraph = plain ? i : -1;
  }
  return { headings, lists: lists.sort((a, b) => a - b) };
}
function lastIsHeading(headings, line) {
  return headings.length > 0 && headings[headings.length - 1].line === line;
}
function width(indent) {
  let n = 0;
  for (const c of indent) n += c === "	" ? 4 - n % 4 : 1;
  return n;
}
function sectionAt(headings, line) {
  let index = -1;
  headings.forEach((h, i) => {
    if (h.line <= line) index = i;
  });
  if (index === -1) return null;
  const next = headings.slice(index + 1).find((h) => h.level <= headings[index].level);
  return { from: headings[index].line, to: next ? next.line - 1 : Infinity };
}
function applyOp(outline, folded, op) {
  const result = new Set(folded);
  const { headings, lists } = outline;
  const set = (line, fold) => fold ? result.add(line) : result.delete(line);
  switch (op.type) {
    case "fold":
    case "unfold":
      if (op.headings) headings.forEach((h) => set(h.line, op.type === "fold"));
      if (op.lists) lists.forEach((line) => set(line, op.type === "fold"));
      return result;
    case "level":
      headings.forEach((h) => set(h.line, h.level >= op.level));
      return result;
    default: {
      const section = sectionAt(headings, op.line);
      if (!section) return null;
      const inside = (line) => line >= section.from && line <= section.to;
      headings.forEach((h) => inside(h.line) && set(h.line, op.type === "fold-section"));
      if (op.type === "unfold-section") lists.forEach((line) => inside(line) && set(line, false));
      return result;
    }
  }
}
function foldableMode(view) {
  const mode = view.currentMode;
  return typeof (mode == null ? void 0 : mode.getFoldInfo) === "function" && typeof mode.applyFoldInfo === "function" ? mode : null;
}
function currentLine(view, headings) {
  var _a, _b, _c;
  if (view.getMode() === "source") return view.editor.getCursor().line;
  const line = Math.floor(((_a = view.previewMode.getScroll()) != null ? _a : 0) + 0.01);
  return Math.max(line, (_c = (_b = headings[0]) == null ? void 0 : _b.line) != null ? _c : 0);
}
function foldingDisabled(app, op) {
  const vault = app.vault;
  if (typeof (vault == null ? void 0 : vault.getConfig) !== "function" || op.type === "unfold" || op.type === "unfold-section") return false;
  const off = (key) => {
    var _a;
    return ((_a = vault.getConfig) == null ? void 0 : _a.call(vault, key)) === false;
  };
  const [headings, lists] = op.type === "fold" ? [op.headings, op.lists] : [true, false];
  return (!headings || off("foldHeading")) && (!lists || off("foldIndent"));
}
function foldNote(app, view, makeOp) {
  var _a, _b;
  const mode = foldableMode(view);
  if (!mode) return "unsupported";
  const text = view.getViewData();
  const outline = parseOutline(text);
  const current = mode.getFoldInfo();
  const before = (_a = current == null ? void 0 : current.folds) != null ? _a : [];
  const op = makeOp(outline);
  if (foldingDisabled(app, op)) return "disabled";
  const after = applyOp(outline, before.map((f) => f.from), op);
  if (!after) return "no-heading";
  if (after.size === before.length && before.every((f) => after.has(f.from))) return "done";
  const kept = before.filter((f) => after.has(f.from));
  const known = new Set(kept.map((f) => f.from));
  const added = [...after].filter((line) => !known.has(line)).map((line) => ({ from: line, to: line }));
  const info = {
    folds: [...kept, ...added].sort((a, b) => a.from - b.from),
    lines: (_b = current == null ? void 0 : current.lines) != null ? _b : text.split("\n").length
  };
  mode.applyFoldInfo(info);
  if (view.getMode() === "preview") saveFolds(app, view.file, info);
  return "done";
}
function saveFolds(app, file, info) {
  const manager = app.foldManager;
  if (file && typeof (manager == null ? void 0 : manager.save) === "function") manager.save(file, info);
}

// src/fold.ts
var FOLD_LEVEL_MAX = 10;
var COMMAND_LEVELS = 5;
var DEFAULT_FOLD_SETTINGS = {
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
  foldExcludedFolders: ""
};
var PANEL_SETTING = {
  "file-explorer": "foldFileExplorer",
  tag: "foldTags",
  search: "foldSearch",
  bookmarks: "foldBookmarks"
};
var FoldController = class {
  constructor(app, getSettings) {
    this.app = app;
    this.getSettings = getSettings;
  }
  attach(plugin) {
    this.addPanelCommands(plugin);
    this.addFolderCommands(plugin);
    this.addNoteCommands(plugin);
    plugin.registerEvent(
      this.app.workspace.on("file-menu", (menu, file, source) => {
        if (source !== "file-explorer-context-menu" || !(file instanceof import_obsidian3.TFolder) || file.isRoot()) return;
        const s = this.getSettings();
        if (s.foldEnabled && s.foldFileExplorer && s.foldMenu) this.addFolderMenu(menu, file);
      })
    );
    if (!this.app.workspace.layoutReady) this.watchStartup(plugin);
  }
  // ---- コマンド ----
  /** 使えない状況ではコマンドパレットに表示しない */
  command(plugin, id, name, available, run) {
    plugin.addCommand({
      id,
      name,
      checkCallback: (checking) => {
        if (!this.getSettings().foldEnabled || !available()) return false;
        if (!checking) void this.guard(run);
        return true;
      }
    });
  }
  /** Obsidian の内部仕様の変更などで失敗しても、ほかの操作に影響させない */
  async guard(run) {
    try {
      await run();
    } catch (e) {
      console.error("ClickEdit: fold operation failed", e);
      new import_obsidian3.Notice(t().foldFailed);
    }
  }
  addPanelCommands(plugin) {
    const s = t();
    const names = {
      "file-explorer": s.foldPanelFiles,
      tag: s.foldPanelTags,
      search: s.foldPanelSearch,
      bookmarks: s.foldPanelBookmarks,
      panels: s.foldPanelAll
    };
    const actions = [
      ["collapse", s.foldCollapseCommand],
      ["expand", s.foldExpandCommand],
      ["toggle", s.foldToggleCommand]
    ];
    for (const target of [...PANEL_TYPES, "panels"]) {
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
  panelAvailable(type) {
    return this.getSettings()[PANEL_SETTING[type]] && this.app.workspace.getLeavesOfType(type).length > 0;
  }
  async runPanels(types, action) {
    const isExcluded = this.excluded();
    const root = this.app.vault.getRoot();
    const loaded = await Promise.all(
      types.map(async (type) => (await panelViews(this.app, type)).map((view) => ({ type, view })))
    );
    const panels = [].concat(...loaded);
    const collapsed = action === "toggle" ? panels.some(
      ({ type, view }) => type === "file-explorer" ? anyFolderExpanded(view, root, isExcluded) : anyExpanded(view)
    ) : action === "collapse";
    for (const { type, view } of panels) {
      if (type === "file-explorer") setFolders(view, root, isExcluded, () => collapsed);
      else setPanel(this.app, view, collapsed);
    }
  }
  addFolderCommands(plugin) {
    const s = t();
    const explorer = () => this.panelAvailable("file-explorer");
    const withFile = () => explorer() && !!this.app.workspace.getActiveFile();
    const selected = (collapsed) => async () => {
      const isExcluded = this.excluded();
      let found = false;
      for (const view of await panelViews(this.app, "file-explorer")) {
        for (const folder of selectedFolders(view)) {
          found = true;
          setFolders(view, folder, isExcluded, () => collapsed);
        }
      }
      if (!found) new import_obsidian3.Notice(s.foldNoSelection);
    };
    this.command(plugin, "collapse-selected-folder", s.foldCollapseSelected, explorer, selected(true));
    this.command(plugin, "expand-selected-folder", s.foldExpandSelected, explorer, selected(false));
    this.command(plugin, "expand-only-active-folder", s.foldOnlyActive, withFile, async () => {
      var _a, _b;
      const parent = (_b = (_a = this.app.workspace.getActiveFile()) == null ? void 0 : _a.parent) != null ? _b : null;
      for (const view of await panelViews(this.app, "file-explorer")) {
        setFolders(view, this.app.vault.getRoot(), this.excluded(), (folder) => isWithin(parent, folder) ? null : true);
        expandAncestors(view, parent);
      }
    });
    this.command(plugin, "reveal-active-file", s.foldReveal, withFile, () => this.revealActiveFile());
    for (let level = 1; level <= COMMAND_LEVELS; level++) {
      this.command(
        plugin,
        `expand-folders-to-level-${level}`,
        s.foldToLevel.replace("{level}", String(level)),
        explorer,
        () => this.expandToLevel(level)
      );
    }
  }
  /** 最上位から level 階層分のフォルダを開き、それより深いフォルダを折りたたむ */
  async expandToLevel(level) {
    for (const view of await panelViews(this.app, "file-explorer")) {
      setFolders(view, this.app.vault.getRoot(), this.excluded(), (_, depth) => depth > level);
    }
  }
  async revealActiveFile() {
    const file = this.app.workspace.getActiveFile();
    const leaf = this.app.workspace.getLeavesOfType("file-explorer")[0];
    if (!file || !leaf) return;
    await this.app.workspace.revealLeaf(leaf);
    const [view] = await panelViews(this.app, "file-explorer");
    if (typeof (view == null ? void 0 : view.revealInFolder) !== "function") throw new Error("revealInFolder is not available");
    view.revealInFolder(file);
  }
  addNoteCommands(plugin) {
    const s = t();
    const headings = () => this.getSettings().foldHeadings;
    const lists = () => this.getSettings().foldLists;
    const add = (id, name, enabled, op) => this.command(plugin, id, name, () => enabled() && !!this.activeNote(), () => {
      const view = this.activeNote();
      if (!view) return;
      const result = foldNote(this.app, view, (outline) => op(outline, view));
      if (result === "no-heading") new import_obsidian3.Notice(s.foldNoHeading);
      else if (result === "disabled") new import_obsidian3.Notice(s.foldDisabled);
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
      line: currentLine(view, o.headings)
    }));
    add("unfold-current-heading", s.unfoldSection, headings, (o, view) => ({
      type: "unfold-section",
      line: currentLine(view, o.headings)
    }));
    for (let level = 1; level <= 6; level++) {
      add(`unfold-to-heading-${level}`, s.foldToHeading.replace("{level}", String(level)), headings, () => ({ type: "level", level }));
    }
  }
  /** 操作中のノート。サイドバーを操作しているときは、最後に使用したノート */
  activeNote() {
    var _a;
    const { workspace } = this.app;
    const active = workspace.getActiveViewOfType(import_obsidian3.MarkdownView);
    if (active) return active;
    const recent = (_a = workspace.getMostRecentLeaf()) == null ? void 0 : _a.view;
    return recent instanceof import_obsidian3.MarkdownView ? recent : null;
  }
  excluded() {
    var _a;
    return excludeMatcher((_a = this.getSettings().foldExcludedFolders) != null ? _a : "");
  }
  // ---- 右クリックメニュー ----
  addFolderMenu(menu, folder) {
    const s = t();
    const run = (action) => this.guard(async () => (await panelViews(this.app, "file-explorer")).forEach(action));
    const add = (target, title, icon, action) => target.addItem((item) => item.setTitle(title).setIcon(icon).setSection("clickedit-fold").onClick(() => void action()));
    const addAll = (target) => {
      add(target, s.foldMenuCollapse, "chevrons-down-up", () => run((v) => setFolders(v, folder, this.excluded(), () => true)));
      add(target, s.foldMenuExpand, "chevrons-up-down", () => run((v) => setFolders(v, folder, this.excluded(), () => false)));
      add(
        target,
        s.foldMenuLevel,
        "list-tree",
        () => new LevelModal(
          this.app,
          (level) => (
            // 選んだフォルダ自身を 1 階層目と数える
            void run((v) => setFolders(v, folder, this.excluded(), (_, depth) => depth >= level))
          )
        ).open()
      );
      add(
        target,
        s.foldMenuOthers,
        "fold-vertical",
        () => run(
          (v) => setFolders(
            v,
            this.app.vault.getRoot(),
            this.excluded(),
            (f) => isWithin(folder, f) || isWithin(f, folder) ? null : true
          )
        )
      );
    };
    let submenu = null;
    menu.addItem((item) => {
      item.setTitle(s.foldMenuTitle).setIcon("list-tree").setSection("clickedit-fold");
      if (typeof item.setSubmenu === "function") submenu = item.setSubmenu();
      else item.setIsLabel(true);
    });
    addAll(submenu != null ? submenu : menu);
  }
  // ---- 起動時 ----
  watchStartup(plugin) {
    let timer = 0;
    plugin.register(() => window.clearTimeout(timer));
    this.app.workspace.onLayoutReady(() => {
      const s = this.getSettings();
      if (!s.foldEnabled || !s.foldFileExplorer || !s.foldOnStartup) return;
      let retries = 40;
      const run = () => this.guard(async () => {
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
};
function isWithin(folder, ancestor) {
  return !!folder && (folder === ancestor || ancestor.isRoot() || folder.path.startsWith(ancestor.path + "/"));
}
var LevelModal = class extends import_obsidian3.FuzzySuggestModal {
  constructor(app, choose) {
    super(app);
    this.choose = choose;
    this.setPlaceholder(t().foldLevelPrompt);
  }
  getItems() {
    return Array.from({ length: FOLD_LEVEL_MAX }, (_, i) => i + 1);
  }
  getItemText(level) {
    return t().foldLevelItem.replace("{level}", String(level));
  }
  onChooseItem(level) {
    this.choose(level);
  }
};

// src/last-link.ts
var import_obsidian4 = require("obsidian");
var import_state = require("@codemirror/state");
var import_view = require("@codemirror/view");

// src/dom.ts
var LINK_ICON = ".cm-url.external-link";
function itemRange(sectionEl, target, sectionStart, sectionEnd) {
  const itemEl = target.closest("[data-line]");
  if (!itemEl || itemEl === sectionEl || !sectionEl.contains(itemEl)) {
    return { rangeStart: sectionStart, rangeEnd: sectionEnd, textRoot: sectionEl };
  }
  const quote = itemEl.closest(".callout, blockquote");
  if (quote && sectionEl.contains(quote)) {
    return { rangeStart: sectionStart, rangeEnd: sectionEnd, textRoot: sectionEl };
  }
  const offset = Number(itemEl.getAttribute("data-line"));
  if (!Number.isFinite(offset)) {
    return { rangeStart: sectionStart, rangeEnd: sectionEnd, textRoot: sectionEl };
  }
  const rangeStart = Math.min(sectionStart + offset, sectionEnd);
  let next = Infinity;
  sectionEl.querySelectorAll("[data-line]").forEach((el) => {
    const v = Number(el.getAttribute("data-line"));
    if (Number.isFinite(v) && v > offset && v < next) next = v;
  });
  let rangeEnd = Number.isFinite(next) ? sectionStart + next - 1 : sectionEnd;
  rangeEnd = Math.max(rangeStart, Math.min(rangeEnd, sectionEnd));
  return { rangeStart, rangeEnd, textRoot: itemEl };
}
function renderedText(root, node, offset) {
  var _a;
  const doc = root.ownerDocument;
  const walker = doc.createTreeWalker(
    root,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  let before = "";
  let all = "";
  let reached = false;
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const parent = n.parentElement;
    if (parent && parent !== root && root.tagName === "LI") {
      const nested = parent.closest("ul, ol");
      if (nested && nested !== root && root.contains(nested)) continue;
    }
    const text = (_a = n.nodeValue) != null ? _a : "";
    if (n === node) {
      before = all + text.slice(0, offset);
      reached = true;
    }
    all += text;
  }
  if (!reached) before = all;
  return { before, all };
}

// src/last-link-parse.ts
var CONTEXT = 32;
var STRONG_MATCH = 12;
var WEB = /^https?:\/\//i;
var SCHEME = /^[a-z][a-z0-9+.-]*:/i;
var TOKENS = new RegExp(
  [
    // Wiki リンク・埋め込み
    /(?<wikiEmbed>!)?\[\[(?<wiki>[^[\]\n]+)\]\]/,
    // Markdown リンク・画像
    /(?<image>!)?\[(?<text>(?:\\.|[^[\]\\\n]|\[[^[\]\n]*\])*)\]\([ \t]*(?:<(?<angled>[^<>\n]+)>|(?<dest>(?:\\.|[^\s()<>\\]|\([^()\s<>]*\))+))(?:[ \t]+(?:"[^"\n]*"|'[^'\n]*'|\([^()\n]*\)))?[ \t]*\)/,
    // <https://…>
    /<(?<auto>https?:\/\/[^<>\s]+)>/,
    // 直接記述の URL
    /(?<bare>https?:\/\/[^\s<>`"|[\]]+)/
  ].map((r) => r.source).join("|"),
  "gi"
);
var blank = (s) => s.replace(/[^\n]/g, " ");
function maskHidden(text) {
  const lines = text.split("\n");
  let i = 0;
  if (/^---\s*$/.test(lines[0])) {
    const end = lines.findIndex((l, n) => n > 0 && /^---\s*$/.test(l));
    for (; i <= end; i++) lines[i] = blank(lines[i]);
  }
  let fence = "";
  for (; i < lines.length; i++) {
    const m = lines[i].match(/^(?:\s|>|[-*+]\s|\d+[.)]\s)*(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (m && m[1][0] === fence[0] && m[1].length >= fence.length && !m[2].trim()) fence = "";
      lines[i] = blank(lines[i]);
    } else if (m && !(m[1][0] === "`" && m[2].includes("`"))) {
      fence = m[1];
      lines[i] = blank(lines[i]);
    }
  }
  return lines.join("\n").replace(/(`+)(?!`)[^\n]*?[^`\n]\1(?!`)|<!--[\s\S]*?-->|%%[\s\S]*?%%/g, blank);
}
function trimBareUrl(url) {
  var _a, _b;
  let extra = ((_a = url.match(/\)/g)) != null ? _a : []).length - ((_b = url.match(/\(/g)) != null ? _b : []).length;
  url = url.replace(/[.,;:!?]+$/, "");
  while (extra > 0 && url.endsWith(")")) {
    url = url.slice(0, -1).replace(/[.,;:!?]+$/, "");
    extra--;
  }
  return url;
}
function normalizeLabel(s) {
  return s.replace(/[\s*_~=`\\]/g, "");
}
function normalizeNewlines(text) {
  return text.includes("\r") ? text.replace(/\r\n?/g, "\n") : text;
}
function parseLinks(source, anyScheme = false) {
  var _a, _b;
  const text = normalizeNewlines(source);
  const links = [];
  if (!text.includes("[") && !/https?:\/\//i.test(text)) return links;
  const masked = maskHidden(text);
  let line = 0;
  let counted = 0;
  TOKENS.lastIndex = 0;
  for (let m = TOKENS.exec(masked); m; m = TOKENS.exec(masked)) {
    const g = m.groups;
    const from = m.index;
    const prev = (_a = masked[from - 1]) != null ? _a : "";
    if (prev === "\\") {
      TOKENS.lastIndex = from + 1;
      continue;
    }
    if (g.wikiEmbed || g.image) continue;
    let to = from + m[0].length;
    let target;
    let label;
    let nameRange;
    let dest;
    if (g.wiki !== void 0) {
      const pipe = g.wiki.search(/\\?\|/);
      target = (pipe < 0 ? g.wiki : g.wiki.slice(0, pipe)).trim();
      label = pipe < 0 ? target.replace(/^#/, "").replace(/#/g, ">") : g.wiki.slice(pipe).replace(/^\\?\|/, "");
      const start = from + 2 + (g.wiki.length - g.wiki.trimStart().length);
      dest = { from: start, to: start + target.length };
      if (pipe >= 0) nameRange = { from: from + 2 + g.wiki.indexOf("|") + 1, to: to - 2 };
    } else if (g.text !== void 0) {
      target = (_b = g.angled) != null ? _b : g.dest;
      nameRange = { from: from + 1, to: from + 1 + g.text.length };
      label = text.slice(nameRange.from, nameRange.to);
      const start = nameRange.to + 2 + /^[ \t]*/.exec(masked.slice(nameRange.to + 2, to))[0].length;
      dest = { from: start, to: start + target.length + (g.angled ? 2 : 0) };
    } else if (g.auto) {
      target = label = g.auto;
    } else {
      if (/[=\w"'/]/.test(prev)) continue;
      target = label = trimBareUrl(g.bare);
      to = from + target.length;
    }
    const web = g.wiki === void 0 && WEB.test(target);
    if (!target || !anyScheme && !web && g.wiki === void 0 && SCHEME.test(target)) continue;
    for (; counted < from; counted++) if (text[counted] === "\n") line++;
    links.push({ raw: text.slice(from, to), target, label: normalizeLabel(label), web, from, to, line, text: nameRange, dest });
  }
  return links;
}
function targetKey(target, web) {
  const s = target.trim().replace(/\\([|()[\]])/g, "$1");
  if (web) {
    try {
      const url = new URL(s.replace(/&amp;/gi, "&"));
      return url.protocol === "http:" || url.protocol === "https:" ? "web:" + url.href : null;
    } catch (e) {
      return null;
    }
  }
  let path = s;
  try {
    path = decodeURIComponent(s);
  } catch (e) {
  }
  return "note:" + path.normalize("NFC");
}
function createRecord(text, links, link, time) {
  const same = links.filter((l) => l.raw === link.raw);
  return {
    raw: link.raw,
    before: text.slice(Math.max(0, link.from - CONTEXT), link.from),
    after: text.slice(link.to, link.to + CONTEXT),
    nth: same.indexOf(link),
    same: same.length,
    index: links.indexOf(link),
    total: links.length,
    time
  };
}
function sameRecord(a, b) {
  return a.raw === b.raw && a.before === b.before && a.after === b.after && a.nth === b.nth && a.same === b.same && a.index === b.index && a.total === b.total;
}
function contextScore(text, link, rec) {
  let score = 0;
  const { before, after } = rec;
  for (let i = 1; i <= before.length && before[before.length - i] === text[link.from - i]; i++) score++;
  for (let i = 0; i < after.length && after[i] === text[link.to + i]; i++) score++;
  return score;
}
function resolveRecord(source, links, rec) {
  const text = normalizeNewlines(source);
  const best = (items, order) => {
    let found2 = null;
    let score = -1;
    let distance = 0;
    items.forEach((link, i) => {
      const s = contextScore(text, link, rec);
      const d = Math.abs(i - order);
      if (s > score || s === score && d < distance) [found2, score, distance] = [link, s, d];
    });
    return { link: found2, score };
  };
  const same = links.filter((l) => l.raw === rec.raw);
  const nearest = best(same, rec.nth);
  if (same.length && same.length >= rec.same) return nearest.link;
  const half = (rec.before.length + rec.after.length) / 2;
  const [old] = parseLinks(rec.raw);
  const key = old && targetKey(old.target, old.web);
  const edited = best(key ? links.filter((l) => l.raw !== rec.raw && targetKey(l.target, l.web) === key) : [], rec.nth);
  const found = edited.score > nearest.score ? edited : nearest;
  if (found.link && found.score >= half) return found.link;
  const at = links.length === rec.total && !same.length ? links[rec.index] : void 0;
  return at && contextScore(text, at, rec) >= Math.min(STRONG_MATCH, half * 2) ? at : null;
}
function pairRendered(rendered, links) {
  var _a;
  const result = rendered.map(() => null);
  const group = (items, key) => {
    const map = /* @__PURE__ */ new Map();
    for (const item of items) {
      const k = key(item);
      if (k === null) continue;
      const list = map.get(k);
      if (list) list.push(item);
      else map.set(k, [item]);
    }
    return map;
  };
  const indexes = rendered.map((_, i) => i);
  const sources = group(links, (l) => targetKey(l.target, l.web));
  for (const [key, items] of group(indexes, (i) => targetKey(rendered[i].target, rendered[i].web))) {
    const candidates = (_a = sources.get(key)) != null ? _a : [];
    if (candidates.length === items.length) {
      items.forEach((i, n) => result[i] = candidates[n]);
      continue;
    }
    const byLabel = group(candidates, (l) => l.label);
    for (const [label, sub] of group(items, (i) => normalizeLabel(rendered[i].label))) {
      const matches = byLabel.get(label);
      if ((matches == null ? void 0 : matches.length) === sub.length) sub.forEach((i, n) => result[i] = matches[n]);
    }
  }
  return result;
}

// src/last-link-style.ts
var LAST_LINK_STYLES = ["background", "underline", "outline", "background-underline", "background-outline"];
var DEFAULT_LAST_LINK_COLOR = "#fff3a3";
var LAST_LINK_CLASS = "clickedit-last-link";
var WHITE = [255, 255, 255];
var BLACK = [0, 0, 0];
var DARK = [30, 30, 30];
function normalizeColor(value) {
  return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : DEFAULT_LAST_LINK_COLOR;
}
function normalizeStyle(value) {
  return LAST_LINK_STYLES.includes(value) ? value : "background";
}
var parse = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
var mix = (a, b, ratio) => a.map((v, i) => Math.round(v + (b[i] - v) * ratio));
function luminance(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}
var contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
function background(color, base, readable) {
  let alpha = 1;
  while (alpha > 0.1 && !readable(luminance(mix(base, color, alpha)))) alpha -= 0.05;
  return `rgba(${color.join(", ")}, ${alpha.toFixed(2)})`;
}
function lineColor(color, base, toward) {
  let c = color;
  for (let r = 0.05; r <= 1 && contrast(c, base) < 3; r += 0.05) c = mix(color, toward, r);
  return `rgb(${c.join(", ")})`;
}
function highlightVars(hex) {
  const color = parse(normalizeColor(hex));
  return {
    "--clickedit-link-bg-light": background(color, WHITE, (l) => l >= 0.75),
    "--clickedit-link-bg-dark": background(color, DARK, (l) => l <= 0.055),
    "--clickedit-link-line-light": lineColor(color, WHITE, BLACK),
    "--clickedit-link-line-dark": lineColor(color, DARK, WHITE)
  };
}
function highlightClasses(style) {
  return [LAST_LINK_CLASS, ...style.split("-").map((part) => `${LAST_LINK_CLASS}-${part}`)];
}

// src/last-link.ts
var DEFAULT_LAST_LINK_SETTINGS = {
  highlightLastLink: true,
  lastLinkInternal: true,
  lastLinkExternal: true,
  lastLinkAttachment: true,
  lastLinkPersist: true,
  lastLinkColor: DEFAULT_LAST_LINK_COLOR,
  lastLinkStyle: "background"
};
var MAX_RECORDS = 2e3;
var MISSING_GRACE = 30 * 24 * 60 * 60 * 1e3;
var SYNC_DELAY = 500;
var SAVE_DELAY = 1e3;
var CACHE_SIZE = 16;
var READING_LINK = "a.internal-link, a.external-link";
var EDITOR_LINK = `.cm-hmd-internal-link, .cm-link, .cm-url, ${READING_LINK}`;
var NOT_OWN_LINK = ".internal-embed, .markdown-embed, .metadata-container, .frontmatter-container, .footnote-backref";
var NOTE_EXTENSIONS = ["md", "canvas", "base"];
var ATTACHMENT_EXTENSION = /\.(pdf|docx?|docm|xlsx?|xlsm|pptx?|pptm|csv|txt|rtf|zip|7z|png|jpe?g|gif|bmp|svg|webp|avif|heic|mp3|wav|m4a|ogg|flac|3gp|mp4|webm|ogv|mov|mkv|dwg|dxf|epub)$/i;
var isRecord = (v) => {
  const r = v;
  return !!r && typeof r === "object" && [r.raw, r.before, r.after].every((s) => typeof s === "string") && [r.nth, r.same, r.index, r.total, r.time].every((n) => Number.isFinite(n));
};
var LastLinkHighlighter = class {
  /**
   * @param save 記録を保存する処理
   */
  constructor(app, getSettings, save) {
    this.app = app;
    this.getSettings = getSettings;
    this.save = save;
    this.records = /* @__PURE__ */ new Map();
    this.parsed = /* @__PURE__ */ new Map();
    this.sections = /* @__PURE__ */ new Map();
    /** エディタの要素と、その強調表示 */
    this.editors = /* @__PURE__ */ new Map();
    this.saveTimer = null;
    this.active = false;
  }
  attach(plugin) {
    this.active = true;
    plugin.registerEditorExtension(editorExtension(this));
    const { vault, workspace, metadataCache } = this.app;
    plugin.registerEvent(metadataCache.on("changed", (file, data) => this.onModified(file.path, data)));
    plugin.registerEvent(vault.on("rename", (file, oldPath) => this.onRename(file, oldPath)));
    plugin.registerEvent(vault.on("delete", (file) => this.onDelete(file)));
    plugin.registerEvent(
      workspace.on("active-leaf-change", (leaf) => {
        var _a;
        const file = (_a = leaf == null ? void 0 : leaf.view) == null ? void 0 : _a.file;
        if (file) this.refresh(file.path);
      })
    );
    plugin.registerEvent(workspace.on("quit", (tasks) => tasks.add(() => this.flush())));
    workspace.onLayoutReady(() => this.active && this.removeMissing());
    plugin.register(() => {
      void this.flush();
      this.active = false;
      for (const section of this.sections.values()) section.clear();
      this.sections.clear();
      this.parsed.clear();
    });
  }
  // ------------------------------------------------------------------
  // 記録
  // ------------------------------------------------------------------
  /** 保存データから記録を読み込む。merge の場合は、同じノートについて新しい方を残す */
  load(data, merge = false) {
    this.replaceTracking();
    if (!merge) this.records.clear();
    if (data && typeof data === "object" && this.getSettings().lastLinkPersist) {
      for (const [path, rec] of Object.entries(data)) {
        if (!isRecord(rec)) continue;
        const current = this.records.get(path);
        if (!current || current.time < rec.time) this.records.set(path, rec);
      }
    }
    if (merge) this.refresh();
  }
  /** 保存する記録。保持しない設定の場合は undefined */
  serialize() {
    if (!this.getSettings().lastLinkPersist) return void 0;
    if (this.records.size > MAX_RECORDS) {
      const old = [...this.records].sort((a, b) => a[1].time - b[1].time).slice(0, this.records.size - MAX_RECORDS);
      for (const [path] of old) this.records.delete(path);
    }
    return Object.fromEntries(this.records);
  }
  hasRecord(path) {
    return this.records.has(path);
  }
  get recordCount() {
    return this.records.size;
  }
  /** 記録を消す。path を省略するとすべてのノートが対象 */
  async clear(path) {
    if (path === void 0) this.records.clear();
    else this.records.delete(path);
    this.refresh(path);
    this.requestSave();
    await this.flush();
  }
  /** 保留中の保存をすぐに行う */
  async flush() {
    for (const editor of this.editors.values()) editor.sync();
    if (this.saveTimer === null) return;
    window.clearTimeout(this.saveTimer);
    this.saveTimer = null;
    await this.runSave();
  }
  async runSave() {
    try {
      await this.save();
    } catch (e) {
      console.error("ClickEdit: failed to save the last clicked links", e);
    }
  }
  requestSave() {
    if (this.saveTimer !== null) return;
    this.saveTimer = window.setTimeout(() => {
      this.saveTimer = null;
      void this.runSave();
    }, SAVE_DELAY);
  }
  remember(path, text, links, link) {
    if (!this.isTarget(path, link)) return;
    this.replaceTracking(path);
    this.records.set(path, createRecord(text, links, link, Date.now()));
    this.refresh(path);
    if (this.getSettings().lastLinkPersist) this.requestSave();
  }
  /**
   * 記録を別のリンクに置き換える前に呼ぶ。編集直後のエディタは古いリンクの範囲を追っているため、
   * そのままにすると、後から行う反映で新しい記録が上書きされてしまう。
   */
  replaceTracking(path) {
    for (const editor of this.editors.values()) if (path === void 0 || editor.path === path) editor.stopTracking();
  }
  /** 編集で位置や表記が変わったリンクの記録を更新する */
  follow(path, text, links, link) {
    const rec = this.records.get(path);
    if (!rec) return;
    const next = createRecord(text, links, link, rec.time);
    if (sameRecord(rec, next)) return;
    next.time = Date.now();
    this.records.set(path, next);
    if (this.getSettings().lastLinkPersist) this.requestSave();
  }
  onModified(path, data) {
    if (!this.active || !this.records.has(path)) return;
    for (const editor of this.editors.values()) if (editor.path === path) editor.sync();
    const { text, links } = this.parse(path, data);
    const link = resolveRecord(text, links, this.records.get(path));
    if (link) this.follow(path, text, links, link);
    this.refreshReading(path);
  }
  onRename(file, oldPath) {
    this.parsed.delete(oldPath);
    let moved = false;
    for (const [path, rec] of [...this.records]) {
      if (path !== oldPath && !path.startsWith(`${oldPath}/`)) continue;
      this.records.delete(path);
      this.records.set(file.path + path.slice(oldPath.length), rec);
      moved = true;
    }
    for (const section of this.sections.values()) section.rename(oldPath, file.path);
    if (!moved) return;
    this.requestSave();
    this.refresh();
  }
  onDelete(file) {
    this.parsed.delete(file.path);
    let removed = false;
    for (const path of [...this.records.keys()]) {
      if (path === file.path || path.startsWith(`${file.path}/`)) removed = this.records.delete(path) || removed;
    }
    if (removed) this.requestSave();
  }
  /** Obsidian の終了中に削除されたノートの記録を整理する */
  removeMissing() {
    let removed = false;
    for (const [path, rec] of [...this.records]) {
      if (Date.now() - rec.time < MISSING_GRACE || this.app.vault.getAbstractFileByPath(path)) continue;
      removed = this.records.delete(path) || removed;
    }
    if (removed) this.requestSave();
  }
  // ------------------------------------------------------------------
  // リンクの判定
  // ------------------------------------------------------------------
  isTarget(path, link) {
    const s = this.getSettings();
    if (!this.active || !s.highlightLastLink) return false;
    if (link.web) return s.lastLinkExternal;
    return this.isAttachment(path, link) ? s.lastLinkAttachment : s.lastLinkInternal;
  }
  isAttachment(path, link) {
    var _a;
    const target = ((_a = targetKey(link.target, false)) != null ? _a : "").replace(/^note:/, "");
    const linkpath = (0, import_obsidian4.getLinkpath)(target);
    if (!linkpath) return false;
    const file = this.app.metadataCache.getFirstLinkpathDest(linkpath, path);
    return file ? !NOTE_EXTENSIONS.includes(file.extension.toLowerCase()) : ATTACHMENT_EXTENSION.test(linkpath);
  }
  parse(path, source) {
    const text = normalizeNewlines(source);
    const cached = this.parsed.get(path);
    if (cached && cached.text === text) return cached;
    const entry = { text, links: parseLinks(text) };
    this.parsed.delete(path);
    this.parsed.set(path, entry);
    if (this.parsed.size > CACHE_SIZE) this.parsed.delete(this.parsed.keys().next().value);
    return entry;
  }
  /** 強調表示するリンク。記録がない・対象外の場合は null */
  linkToShow(path, source) {
    const rec = this.active && this.getSettings().highlightLastLink ? this.records.get(path) : void 0;
    if (!rec) return null;
    const { text, links } = this.parse(path, source);
    const link = resolveRecord(text, links, rec);
    return link && this.isTarget(path, link) ? link : null;
  }
  /** 描画された a 要素と、行範囲内の Markdown 上のリンクとの対応 */
  pairs(root, links, lineStart, lineEnd) {
    const anchors = ownAnchors(root);
    const paired = pairRendered(
      anchors.map((a) => {
        var _a;
        return { ...anchorTarget(a), label: (_a = a.textContent) != null ? _a : "" };
      }),
      links.filter((l) => l.line >= lineStart && l.line <= lineEnd)
    );
    const map = /* @__PURE__ */ new Map();
    anchors.forEach((a, i) => {
      const link = paired[i];
      if (link) map.set(a, link);
    });
    return map;
  }
  // ------------------------------------------------------------------
  // クリック
  // ------------------------------------------------------------------
  /** マウスを押した時点のエディタの状態を控える（クリック後はカーソルが動いてしまうため） */
  handleMouseDown(evt) {
    var _a;
    if (!this.getSettings().highlightLastLink) return;
    (_a = this.editorOf(evt.target)) == null ? void 0 : _a.noteSelection();
  }
  /**
   * リンクのクリック（左・中ボタン）を記録する。Obsidian がリンク先へ移動する前に呼ぶ必要がある。
   * イベントには手を加えない。
   */
  handleClick(evt) {
    if (!this.active || !this.getSettings().highlightLastLink) return;
    if (evt.type === "auxclick" ? evt.button !== 1 : evt.button !== 0) return;
    const target = evt.target;
    if (!target || typeof target.closest !== "function") return;
    const el = target.closest(EDITOR_LINK);
    if (!el) return;
    try {
      if (el.matches(READING_LINK) && this.clickReading(el)) return;
      const editor = this.editorOf(el);
      const hit = editor == null ? void 0 : editor.linkAt(el, evt);
      if ((editor == null ? void 0 : editor.path) && hit) this.remember(editor.path, hit.text, hit.links, hit.link);
    } catch (e) {
      console.warn("ClickEdit: failed to record the clicked link", e);
    }
  }
  /** クリック以外の操作（リンクのメニューなど）で開いたリンクを記録する */
  rememberAt(view, pos) {
    const editor = this.editorOf(view.dom);
    if (!this.active || !(editor == null ? void 0 : editor.path)) return;
    const { text, links } = this.parse(editor.path, editor.view.state.doc.toString());
    const link = editor.view === view ? links.find((l) => l.from === pos) : void 0;
    if (link) this.remember(editor.path, text, links, link);
  }
  clickReading(anchor) {
    for (let n = anchor; n; n = n.parentElement) {
      const section = this.sections.get(n);
      const hit = section == null ? void 0 : section.linkOf(anchor);
      if (!section || !hit) continue;
      this.remember(section.path, hit.text, hit.links, hit.link);
      return true;
    }
    return false;
  }
  /** 要素を含むノート本文のエディタ。表のセルの編集中に作られる内側のエディタは飛ばす */
  editorOf(el) {
    var _a, _b;
    if (!el || typeof el.closest !== "function") return null;
    for (let dom = el.closest(".cm-editor"); dom; ) {
      const editor = this.editors.get(dom);
      if (editor && !editor.isNested()) return editor;
      dom = (_b = (_a = dom.parentElement) == null ? void 0 : _a.closest(".cm-editor")) != null ? _b : null;
    }
    return null;
  }
  // ------------------------------------------------------------------
  // 表示
  // ------------------------------------------------------------------
  /** 閲覧ビューのセクションを登録する。main.ts の MarkdownPostProcessor から呼ぶ */
  processSection(el, ctx) {
    if (!this.active || !el.querySelector(READING_LINK)) return;
    ctx.addChild(new ReadingSection(el, ctx, this, this.sections));
  }
  /** 表示を更新する。path を省略するとすべてのノートが対象 */
  refresh(path) {
    this.refreshReading(path);
    for (const editor of this.editors.values()) if (path === void 0 || editor.path === path) editor.requestRefresh();
  }
  refreshReading(path) {
    for (const section of this.sections.values()) if (path === void 0 || section.path === path) section.refresh();
  }
  mark(el) {
    const s = this.getSettings();
    el.classList.add(...highlightClasses(s.lastLinkStyle));
    for (const [name, value] of Object.entries(highlightVars(s.lastLinkColor))) el.style.setProperty(name, value);
  }
  decoration() {
    const s = this.getSettings();
    const style = Object.entries(highlightVars(s.lastLinkColor)).map(([name, value]) => `${name}: ${value}`).join("; ");
    return import_view.Decoration.mark({ class: highlightClasses(s.lastLinkStyle).join(" "), attributes: { style } });
  }
};
function unmark(el) {
  for (const style of LAST_LINK_STYLES) el.classList.remove(...highlightClasses(style));
  for (const name of Object.keys(highlightVars(DEFAULT_LAST_LINK_COLOR))) el.style.removeProperty(name);
  if (!el.getAttribute("style")) el.removeAttribute("style");
}
function ownAnchors(root) {
  return Array.from(root.querySelectorAll(READING_LINK)).filter((a) => {
    const other = a.closest(NOT_OWN_LINK);
    return !other || other === root || !root.contains(other);
  });
}
function anchorTarget(a) {
  return {
    target: a.getAttribute("data-href") || a.getAttribute("href") || "",
    web: a.classList.contains("external-link")
  };
}
var ReadingSection = class extends import_obsidian4.MarkdownRenderChild {
  constructor(el, ctx, owner, registry) {
    super(el);
    this.ctx = ctx;
    this.owner = owner;
    this.registry = registry;
    this.marked = null;
    this.path = ctx.sourcePath;
  }
  onload() {
    this.registry.set(this.containerEl, this);
    this.refresh();
  }
  onunload() {
    this.clear();
    if (this.registry.get(this.containerEl) === this) this.registry.delete(this.containerEl);
  }
  rename(oldPath, newPath) {
    if (this.path === oldPath || this.path.startsWith(`${oldPath}/`)) this.path = newPath + this.path.slice(oldPath.length);
  }
  clear() {
    if (this.marked) unmark(this.marked);
    this.marked = null;
  }
  linkOf(anchor) {
    const info = this.ctx.getSectionInfo(this.containerEl);
    if (!info) return null;
    const { text, links } = this.owner.parse(this.path, info.text);
    const link = this.owner.pairs(this.containerEl, links, info.lineStart, info.lineEnd).get(anchor);
    return link ? { text, links, link } : null;
  }
  refresh() {
    this.clear();
    if (!this.owner.hasRecord(this.path)) return;
    const info = this.ctx.getSectionInfo(this.containerEl);
    if (!info) return;
    const link = this.owner.linkToShow(this.path, info.text);
    if (!link || link.line < info.lineStart || link.line > info.lineEnd) return;
    const { links } = this.owner.parse(this.path, info.text);
    for (const [anchor, paired] of this.owner.pairs(this.containerEl, links, info.lineStart, info.lineEnd)) {
      if (paired !== link) continue;
      this.owner.mark(anchor);
      this.marked = anchor;
      return;
    }
  }
};
var refreshEffect = import_state.StateEffect.define();
function editorExtension(owner) {
  var _a;
  const plugin = import_view.ViewPlugin.define((view) => new LiveEditor(view, owner));
  const decorations = (view) => {
    var _a2, _b;
    return (_b = (_a2 = view.plugin(plugin)) == null ? void 0 : _a2.decorations) != null ? _b : import_view.Decoration.none;
  };
  return [plugin, ((_a = import_view.EditorView.outerDecorations) != null ? _a : import_view.EditorView.decorations).of(decorations)];
}
var LiveEditor = class {
  constructor(view, owner) {
    this.view = view;
    this.owner = owner;
    this.decorations = import_view.Decoration.none;
    this.path = null;
    /** 強調表示するリンクの現在の範囲 */
    this.range = null;
    /** 範囲を変更に合わせて動かした後、まだ記録に反映していない */
    this.dirty = false;
    this.syncTimer = null;
    this.refreshTimer = null;
    this.destroyed = false;
    /** マウスを押した時点のカーソル・選択範囲。フォーカスがなかった場合は空 */
    this.pressed = [];
    /** 表・コールアウトとして描画されたリンク（Decoration が効かないため直接クラスを付ける） */
    this.widgetLink = null;
    this.widgetObserver = null;
    this.widgetTimer = null;
    owner.editors.set(view.dom, this);
    this.resolve();
    this.requestRefresh();
  }
  destroy() {
    this.sync();
    this.destroyed = true;
    if (this.syncTimer !== null) window.clearTimeout(this.syncTimer);
    if (this.refreshTimer !== null) window.clearTimeout(this.refreshTimer);
    this.watchWidgets(false);
    if (this.owner.editors.get(this.view.dom) === this) this.owner.editors.delete(this.view.dom);
  }
  /** 表のセルなど、本文のエディタの中に作られたエディタか */
  isNested() {
    var _a;
    return !!((_a = this.view.dom.parentElement) == null ? void 0 : _a.closest(".cm-editor"));
  }
  currentPath() {
    var _a, _b, _c;
    return (_c = (_b = (_a = this.view.state.field(import_obsidian4.editorInfoField, false)) == null ? void 0 : _a.file) == null ? void 0 : _b.path) != null ? _c : null;
  }
  update(update) {
    const forced = update.transactions.some((tr) => tr.effects.some((e) => e.is(refreshEffect)));
    if (forced || this.currentPath() !== this.path || update.docChanged && isReplaced(update)) {
      this.resolve();
      return;
    }
    if (update.docChanged) {
      if (this.range) {
        this.range = mapRange(this.range, update);
        this.dirty = true;
        this.show();
      }
      if (this.path && this.owner.hasRecord(this.path)) this.scheduleSync();
    }
  }
  /** 記録をもとに、強調表示する範囲を求め直す（update の中から呼ばれるため、DOM は変更しない） */
  resolve() {
    this.path = this.isNested() ? null : this.currentPath();
    this.dirty = false;
    const link = this.path ? this.owner.linkToShow(this.path, docText(this.view, this.owner.hasRecord(this.path))) : null;
    this.range = link && { from: link.from, to: link.to };
    this.show();
  }
  show() {
    this.decorations = this.range ? import_view.Decoration.set(this.owner.decoration().range(this.range.from, this.range.to)) : import_view.Decoration.none;
  }
  /** 次のタイミングで表示を更新する。クリックやエディタの更新の処理中には行わない */
  requestRefresh() {
    if (this.refreshTimer !== null) return;
    this.refreshTimer = window.setTimeout(() => {
      this.refreshTimer = null;
      if (this.destroyed) return;
      if (this.view.composing) return this.requestRefreshLater();
      this.sync();
      const path = this.isNested() ? null : this.currentPath();
      if (path === this.path && !this.range && !this.widgetLink && !(path && this.owner.hasRecord(path))) return;
      this.view.dispatch({ effects: refreshEffect.of(null) });
      this.refreshWidgets();
    }, 0);
  }
  requestRefreshLater() {
    this.refreshTimer = window.setTimeout(() => {
      this.refreshTimer = null;
      this.requestRefresh();
    }, SYNC_DELAY);
  }
  scheduleSync() {
    if (this.syncTimer !== null) window.clearTimeout(this.syncTimer);
    this.syncTimer = window.setTimeout(() => {
      this.syncTimer = null;
      this.requestRefresh();
    }, SYNC_DELAY);
  }
  /** 編集で動いた範囲にあるリンクを、記録に反映する */
  sync() {
    if (!this.dirty) return;
    this.dirty = false;
    const { path, range } = this;
    if (!path || !range || path !== this.currentPath()) return;
    const { text, links } = this.owner.parse(path, this.view.state.doc.toString());
    const link = links.find((l) => l.from < range.to && l.to > range.from);
    if (link) this.owner.follow(path, text, links, link);
  }
  /** ここまでの編集を記録に反映し、追跡をやめる。次の表示の更新で、新しい記録をもとに追跡し直す */
  stopTracking() {
    this.sync();
    this.range = null;
  }
  // ---- クリック ----
  noteSelection() {
    this.pressed = this.view.hasFocus ? this.view.state.selection.ranges.map(({ from, to }) => ({ from, to })) : [];
  }
  /** クリックした要素に対応するリンク。リンクを開く操作でない場合（文字の編集のためのクリック）は null */
  linkAt(el, evt) {
    const path = this.currentPath();
    if (!path || !this.view.contentDOM.contains(el) || el.closest(NOT_OWN_LINK)) return null;
    const { text, links } = this.owner.parse(path, this.view.state.doc.toString());
    const widget = el.matches(READING_LINK) ? el.closest(".cm-embed-block") : null;
    let link;
    if (widget) {
      link = this.widgetPairs(widget, links).get(el);
    } else {
      const pos = this.view.posAtDOM(el);
      const icon = el.matches(LINK_ICON);
      link = links.find((l) => icon ? l.from < pos && pos <= l.to : l.from <= pos && pos < l.to);
      const opens = icon || evt.type === "auxclick" || evt.ctrlKey || evt.metaKey;
      if (link && !opens) {
        const { from, to } = link;
        if (!this.view.state.field(import_obsidian4.editorLivePreviewField, false)) return null;
        if (this.pressed.some((r) => r.from <= to && r.to >= from)) return null;
      }
    }
    return link ? { text, links, link } : null;
  }
  // ---- ライブプレビューの表・コールアウト ----
  widgetPairs(widget, links) {
    const { doc } = this.view.state;
    const first = doc.lineAt(this.view.posAtDOM(widget)).number;
    const quote = /^\s*>/.test(doc.line(first).text);
    let last = first;
    while (last < doc.lines && (quote ? /^\s*>/ : /\S/).test(doc.line(last + 1).text)) last++;
    return this.owner.pairs(widget, links, first - 1, last - 1);
  }
  /** 記録したリンクが描画済みの表・コールアウトの中にある場合に、その a 要素を強調する */
  refreshWidgets() {
    const { path, range } = this;
    const { doc } = this.view.state;
    const candidate = !!path && !!range && range.to <= doc.length && /^\s*>|\|/.test(doc.lineAt(range.from).text);
    this.watchWidgets(candidate);
    if (!candidate || !path || !range) return;
    const { links } = this.owner.parse(path, doc.toString());
    for (const widget of Array.from(this.view.contentDOM.querySelectorAll(".cm-embed-block"))) {
      if (!widget.querySelector(READING_LINK)) continue;
      for (const [anchor, link] of this.widgetPairs(widget, links)) {
        if (link.from !== range.from) continue;
        if (this.widgetLink && this.widgetLink !== anchor) unmark(this.widgetLink);
        if (this.widgetLink === anchor) unmark(anchor);
        this.widgetLink = anchor;
        this.owner.mark(anchor);
        return;
      }
    }
    if (this.widgetLink) unmark(this.widgetLink);
    this.widgetLink = null;
  }
  watchWidgets(on) {
    var _a;
    if (on && !this.widgetObserver) {
      this.widgetObserver = new MutationObserver(() => {
        var _a2;
        if (((_a2 = this.widgetLink) == null ? void 0 : _a2.isConnected) || this.widgetTimer !== null) return;
        this.widgetTimer = window.setTimeout(() => {
          this.widgetTimer = null;
          if (!this.destroyed) this.refreshWidgets();
        }, 50);
      });
      this.widgetObserver.observe(this.view.contentDOM, { childList: true, subtree: true });
    } else if (!on) {
      (_a = this.widgetObserver) == null ? void 0 : _a.disconnect();
      this.widgetObserver = null;
      if (this.widgetLink) unmark(this.widgetLink);
      this.widgetLink = null;
    }
  }
};
function docText(view, needed) {
  return needed ? view.state.doc.toString() : "";
}
function mapRange(range, { changes, startState, state }) {
  const from = changes.mapPos(range.from, 1);
  let to = changes.mapPos(range.to, -1);
  changes.iterChanges((fromA, toA, fromB, _toB, inserted) => {
    if (fromA >= range.to || toA < range.to) return;
    const tail = startState.doc.sliceString(Math.max(fromA, range.from), range.to);
    const lead = Math.max(0, range.from - fromA);
    if (inserted.sliceString(lead, lead + tail.length) === tail) to = fromB + lead + tail.length;
  }, true);
  if (to > from && !startState.doc.sliceString(range.from, range.to).includes("\n")) to = Math.min(to, state.doc.lineAt(from).to);
  return to > from ? { from, to } : null;
}
function isReplaced(update) {
  let replaced = false;
  update.changes.iterChanges((from, to) => {
    if (from === 0 && to === update.startState.doc.length) replaced = true;
  });
  return replaced;
}

// src/link-edit.ts
var import_obsidian6 = require("obsidian");
var import_view3 = require("@codemirror/view");

// src/link-edit-state.ts
var import_language = require("@codemirror/language");
var import_state2 = require("@codemirror/state");
var import_view2 = require("@codemirror/view");
var import_obsidian5 = require("obsidian");
var wikiFacet = import_state2.Facet.define({ combine: (values) => values.some(Boolean) });
var isLivePreview = (state) => state.field(import_obsidian5.editorLivePreviewField, false) === true;
var NOT_LINK = /comment|image|code|math|frontmatter/;
function linksOnLine(state, line) {
  if (!line.text.includes("](") && !line.text.includes("[[")) return [];
  const tree = (0, import_language.syntaxTree)(state);
  const links = [];
  for (const l of parseLinks(line.text, true)) {
    if (!l.dest) continue;
    const shift = (s) => ({ from: line.from + s.from, to: line.from + s.to });
    const wiki = l.raw.startsWith("[[");
    const name = tree.resolveInner(line.from + (wiki ? l.dest.from : l.from), 1).name;
    if (NOT_LINK.test(name) || !/link/.test(name)) continue;
    links.push({
      ...shift(l),
      wiki,
      url: !wiki && SCHEME.test(l.target),
      target: wiki ? l.target : l.target.replace(/\\([!-/:-@[-`{-~])/g, "$1"),
      dest: shift(l.dest),
      text: l.text ? shift(l.text) : null
    });
  }
  return links;
}
function linkAt(state, pos, wiki) {
  var _a;
  return (_a = linksOnLine(state, state.doc.lineAt(pos)).find((l) => l.from <= pos && pos <= l.to && (wiki || !l.wiki))) != null ? _a : null;
}
function namedLinks(state, line) {
  const wiki = state.facet(wikiFacet);
  return linksOnLine(state, line).filter((l) => {
    const text = l.text && state.sliceDoc(l.text.from, l.text.to);
    return !!text && !!text.trim() && !text.includes("![") && (wiki || !l.wiki);
  });
}
function concealedLinks(state, line) {
  if (!isLivePreview(state)) return [];
  const authoring = state.field(authoringField, false);
  return namedLinks(state, line).filter((l) => !authoring || l.to <= authoring.from || l.from >= authoring.to);
}
var authoringField = import_state2.StateField.define({
  create: () => null,
  update(value, tr) {
    if (!tr.docChanged && !tr.selection) return value;
    const { head } = tr.newSelection.main;
    const inside = (s) => s.from < head && head < s.to;
    if (value) {
      const mapped = { from: tr.changes.mapPos(value.from, -1), to: tr.changes.mapPos(value.to, 1) };
      if (inside(mapped)) return mapped;
    }
    if (!tr.docChanged || !tr.isUserEvent("input")) return null;
    const line = tr.newDoc.lineAt(head);
    const link = parseLinks(line.text, true).find((l) => l.text && l.from < head - line.from && head - line.from < l.to);
    if (!link) return null;
    const before = tr.startState.selection.main.head;
    const old = namedLinks(tr.startState, tr.startState.doc.lineAt(before));
    if (old.some((l) => l.from <= before && before <= l.to)) return null;
    return { from: line.from + link.from, to: line.from + link.to };
  }
});
function deleteVisible(state, pos, forward) {
  for (; ; ) {
    const line = state.doc.lineAt(pos);
    const links = concealedLinks(state, line);
    const link = links.find(
      (l) => forward ? l.from <= pos && pos < l.text.from || l.text.to <= pos && pos < l.to : l.from < pos && pos <= l.text.from || l.text.to < pos && pos <= l.to
    );
    if (link) {
      pos = forward ? pos < link.text.from ? link.text.from : link.to : pos > link.text.from ? link.text.to : link.from;
      continue;
    }
    if (pos === (forward ? state.doc.length : 0)) return { changes: [], at: pos, offset: 0 };
    let from = pos;
    let to = pos;
    if (forward) to = pos === line.to ? pos + 1 : line.from + (0, import_state2.findClusterBreak)(line.text, pos - line.from, true);
    else from = pos === line.from ? pos - 1 : line.from + (0, import_state2.findClusterBreak)(line.text, pos - line.from, false);
    const emptied = links.find((l) => from <= l.text.from && l.text.to <= to);
    if (emptied) [from, to] = [emptied.from, emptied.to];
    return { changes: [{ from, to }], at: from, offset: 0 };
  }
}
function insertInto(state, link, pos, insert) {
  if (insert.includes("\n")) {
    if (pos === link.text.to) return { changes: [{ from: link.to, to: link.to, insert }], at: link.to, offset: insert.length };
    if (pos === link.text.from) return { changes: [{ from: link.from, to: link.from, insert }], at: link.from, offset: insert.length };
    const head = state.sliceDoc(link.from, link.text.from);
    const tail = state.sliceDoc(link.text.to, link.to);
    return { changes: [{ from: pos, to: pos, insert: tail + insert + head }], at: pos, offset: tail.length + insert.length + head.length };
  }
  if (!link.wiki && /[[\]]/.test(insert) && !/^[^[\]]*(\[[^[\]]*\][^[\]]*)*$/.test(insert)) {
    const escaped = insert.replace(/[[\]]/g, "\\$&");
    return { changes: [{ from: pos, to: pos, insert: escaped }], at: pos, offset: escaped.length };
  }
  return null;
}
function guardEdit(state, from, to, insert, head, typed) {
  var _a, _b;
  const first = state.doc.lineAt(from);
  const links = concealedLinks(state, first);
  if (to > first.to) links.push(...concealedLinks(state, state.doc.lineAt(to)));
  if (from === to) {
    const link2 = links.find((l) => l.text.from <= from && from <= l.text.to);
    return link2 ? insertInto(state, link2, from, insert) : null;
  }
  const isName = !!insert.trim() && !insert.includes("\n");
  const whole = typed && isName && !/\]\(|\[\[/.test(insert) ? links.find((l) => l.from === from && l.to === to) : void 0;
  if (whole) ({ from, to } = whole.text);
  const partial = links.filter((l) => l.from < to && from < l.to && !(from <= l.from && l.to <= to));
  const kept = [];
  let point = from;
  for (const l of partial) {
    if (from <= l.text.from && l.text.to <= to) {
      if (isName && from >= l.from) {
        point = l.text.from;
        kept.push({ from: l.from, to: l.text.from }, { from: l.text.to, to: l.to });
      } else {
        from = Math.min(from, l.from);
        to = Math.max(to, l.to);
      }
    } else {
      kept.push({ from: l.from, to: l.text.from }, { from: l.text.to, to: l.to });
      if (l.from < from && from < l.text.from) point = l.text.from;
      else if (l.text.to < from) point = l.to;
    }
  }
  if (!partial.length) return null;
  const changes = [];
  let pos = from;
  for (const k of kept.sort((a, b) => a.from - b.from)) {
    if (k.to <= pos || k.from >= to) continue;
    if (k.from > pos) changes.push({ from: pos, to: k.from });
    pos = k.to;
  }
  if (pos < to) changes.push({ from: pos, to });
  if (!changes.length && !insert) return deleteVisible(state, head === from ? from : to, head === from);
  const link = partial.find((l) => l.text.from <= point && point <= l.text.to);
  const inserted = insert ? link && insertInto(state, link, point, insert) || { changes: [{ from: point, to: point, insert }], at: point, offset: insert.length } : null;
  if (inserted) changes.push(...inserted.changes);
  return { changes, at: (_a = inserted == null ? void 0 : inserted.at) != null ? _a : from, offset: (_b = inserted == null ? void 0 : inserted.offset) != null ? _b : 0 };
}
function guardTransaction(tr) {
  const state = tr.startState;
  if (!tr.docChanged || !(tr.isUserEvent("input") || tr.isUserEvent("delete")) || !isLivePreview(state)) return null;
  const ranges = state.selection.ranges;
  const edits = [];
  let guarded = false;
  tr.changes.iterChanges((from, to, _fromB, _toB, inserted) => {
    const insert = inserted.toString();
    const caret = ranges.find((r) => r.empty && from <= r.head && r.head <= to);
    let same = 0;
    if (caret && insert.includes("\n")) {
      const old = state.sliceDoc(from, to);
      while (same < old.length && old[same] === insert[same]) same++;
    }
    const edit = guardEdit(state, from + same, to, insert.slice(same), caret ? caret.head : null, tr.isUserEvent("input.type") || tr.isUserEvent("input.paste"));
    if (edit) guarded = true;
    edits.push(edit != null ? edit : { changes: [{ from, to, insert }], at: from, offset: insert.length });
  }, true);
  if (!guarded) return null;
  const changes = state.changes(edits.flatMap((e) => e.changes));
  const cursors = edits.map((e) => import_state2.EditorSelection.cursor(changes.mapPos(e.at, -1) + e.offset));
  return {
    changes,
    selection: ranges.length === cursors.length ? import_state2.EditorSelection.create(cursors, state.selection.mainIndex) : import_state2.EditorSelection.single(cursors[0].head),
    effects: tr.effects,
    userEvent: tr.annotation(import_state2.Transaction.userEvent),
    scrollIntoView: true
  };
}
var pressedTail = null;
function setPressedTail(tail) {
  pressedTail = tail;
}
var pressHandler = import_view2.EditorView.domEventHandlers({
  mousedown(evt, view) {
    setPressedTail(null);
    if (evt.button !== 0) return false;
    const pos = view.posAtCoords({ x: evt.clientX, y: evt.clientY });
    const link = pos === null ? void 0 : concealedLinks(view.state, view.state.doc.lineAt(pos)).find((l) => l.text.to === pos);
    const end = link && view.coordsAtPos(link.text.to, -1);
    if (link && end && evt.clientX > end.right) setPressedTail({ from: link.text.to, to: link.to });
    return false;
  }
});
function movePastTail(tr) {
  const tail = pressedTail;
  if (!tail || !tr.selection || tr.docChanged || !tr.isUserEvent("select.pointer")) return null;
  const { ranges, mainIndex } = tr.newSelection;
  if (!ranges.some((r) => r.anchor === tail.from)) return null;
  const moved = ranges.map((r) => r.anchor !== tail.from ? r : r.empty ? import_state2.EditorSelection.cursor(tail.to, -1) : import_state2.EditorSelection.range(tail.to, r.head));
  return { selection: import_state2.EditorSelection.create(moved, mainIndex), sequential: true };
}
function snapCursor(tr) {
  if (!tr.selection && !tr.docChanged) return null;
  const hidden = (l, pos) => !!l.text && (l.from < pos && pos < l.text.from || l.text.to < pos && pos < l.to);
  let moved = false;
  const move = (r) => {
    if (!r.empty) return r;
    const line = tr.newDoc.lineAt(r.head);
    if (!line.text.includes("](") && !line.text.includes("[[")) return r;
    if (!parseLinks(line.text, true).some((l) => hidden(l, r.head - line.from))) return r;
    const link = concealedLinks(tr.state, tr.state.doc.lineAt(r.head)).find((l) => hidden(l, r.head));
    if (!link) return r;
    moved = true;
    return import_state2.EditorSelection.cursor(r.head < link.text.from ? link.from : link.to, r.assoc, void 0, r.goalColumn);
  };
  const ranges = tr.newSelection.ranges.map(move);
  return moved ? { selection: import_state2.EditorSelection.create(ranges, tr.newSelection.mainIndex), sequential: true } : null;
}
var editFilter = import_state2.EditorState.transactionFilter.of((tr) => {
  var _a;
  const guarded = guardTransaction(tr);
  if (guarded) return guarded;
  const snapped = (_a = movePastTail(tr)) != null ? _a : snapCursor(tr);
  return snapped ? [tr, snapped] : tr;
});
function clipboardText(text, state) {
  const ranges = state.selection.ranges.filter((r) => !r.empty);
  if (!ranges.length || text !== ranges.map((r) => state.sliceDoc(r.from, r.to)).join(state.lineBreak)) return text;
  return ranges.map((r) => {
    let { from, to } = r;
    let head = "";
    let tail = "";
    const last = state.doc.lineAt(to);
    const start = state.doc.lineAt(from);
    for (const l of start.from === last.from ? concealedLinks(state, start) : [...concealedLinks(state, start), ...concealedLinks(state, last)]) {
      if (l.to <= r.from || l.from >= r.to || r.from <= l.from && l.to <= r.to) continue;
      const all = r.from <= l.text.from && l.text.to <= r.to;
      if (r.from >= l.text.from && r.to <= l.text.to) continue;
      if (all) [from, to] = [Math.min(from, l.from), Math.max(to, l.to)];
      else if (r.from <= l.from) [to, tail] = [l.from, state.sliceDoc(l.text.from, Math.max(l.text.from, r.to))];
      else [from, head] = [l.to, state.sliceDoc(r.from, l.text.to)];
    }
    return head + state.sliceDoc(from, Math.max(from, to)) + tail;
  }).join(state.lineBreak);
}
var hide = import_view2.Decoration.replace({});
var nameMark = import_view2.Decoration.mark({ class: "clickedit-link-text cm-underline" });
var activeMark = import_view2.Decoration.mark({ class: "clickedit-link-text clickedit-link-active cm-underline" });
var ConcealView = class {
  constructor(view) {
    this.decorations = import_view2.Decoration.none;
    /** カーソルが途中で止まらない範囲 */
    this.atomic = import_view2.Decoration.none;
    this.links = [];
    this.scan(view);
    this.decorate(view.state);
  }
  update(u) {
    const scan = u.docChanged || u.viewportChanged || (0, import_language.syntaxTree)(u.startState) !== (0, import_language.syntaxTree)(u.state) || isLivePreview(u.startState) !== isLivePreview(u.state) || u.startState.field(authoringField, false) !== u.state.field(authoringField, false);
    if (scan) this.scan(u.view);
    if (scan || u.selectionSet) this.decorate(u.state);
  }
  scan(view) {
    this.links = [];
    let end = -1;
    for (const { from, to } of view.visibleRanges) {
      for (let pos = Math.max(from, end + 1); pos <= to; ) {
        const line = view.state.doc.lineAt(pos);
        this.links.push(...concealedLinks(view.state, line));
        end = line.to;
        pos = line.to + 1;
      }
    }
    this.atomic = import_view2.Decoration.set(
      this.links.flatMap((l) => [hide.range(l.from, l.text.from), hide.range(l.text.to, l.to)])
    );
  }
  decorate(state) {
    const { ranges } = state.selection;
    this.decorations = import_view2.Decoration.set(
      this.links.flatMap((l) => {
        const active = ranges.some((r) => r.empty && l.text.from <= r.head && r.head <= l.text.to);
        return [hide.range(l.from, l.text.from), (active ? activeMark : nameMark).range(l.text.from, l.text.to), hide.range(l.text.to, l.to)];
      })
    );
  }
};
function concealExtension(wiki) {
  var _a, _b;
  const plugin = import_view2.ViewPlugin.fromClass(ConcealView, {
    decorations: (v) => v.decorations,
    provide: (p) => import_view2.EditorView.atomicRanges.of((view) => {
      var _a2, _b2;
      return (_b2 = (_a2 = view.plugin(p)) == null ? void 0 : _a2.atomic) != null ? _b2 : import_view2.Decoration.none;
    })
  });
  return [
    wikiFacet.of(wiki),
    authoringField,
    editFilter,
    import_state2.Prec.highest(pressHandler),
    import_state2.Prec.highest(plugin),
    // 古い Obsidian にはないため、存在する場合だけ使う
    (_b = (_a = import_view2.EditorView.clipboardOutputFilter) == null ? void 0 : _a.of(clipboardText)) != null ? _b : []
  ];
}

// src/link-edit.ts
var DEFAULT_LINK_EDIT_SETTINGS = {
  linkEditEnabled: false,
  linkEditConceal: true,
  linkEditHover: true,
  linkEditWiki: false,
  linkEditHoverDelay: 300
};
var HOVER_DELAY_MAX = 2e3;
function normalizeHoverDelay(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return DEFAULT_LINK_EDIT_SETTINGS.linkEditHoverDelay;
  return Math.min(HOVER_DELAY_MAX, Math.max(0, Math.round(value)));
}
var CONFLICTING_PLUGIN = "link-hover-reveal";
var LINK_ELEMENT = ".cm-link, .cm-hmd-internal-link, .cm-url, .clickedit-link-text";
var HIDE_DELAY = 250;
var UNSAFE_URL = /^\s*(javascript|data|vbscript):/i;
function formatDestination(value, link) {
  const v = value.replace(/[\r\n]+/g, "").trim();
  if (link.wiki) return v;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) {
    return v.replace(/[\s<>]/g, (c) => encodeURIComponent(c)).replace(/[()]/g, (c, i, s) => balanced(s) ? c : c === "(" ? "%28" : "%29");
  }
  return /[\s()]/.test(v) ? `<${v.replace(/[<>]/g, (c) => encodeURIComponent(c))}>` : v;
}
function balanced(s) {
  let depth = 0;
  for (const c of s) {
    if (c === "(") depth++;
    if (c === ")" && --depth < 0) return false;
  }
  return depth === 0;
}
function isValidReplacement(line, link, insert) {
  const next = line.slice(0, link.dest.from) + insert + line.slice(link.dest.to);
  const parsed = parseLinks(next, true).find((l) => l.from === link.from);
  return !!(parsed == null ? void 0 : parsed.dest) && parsed.dest.from === link.dest.from && next.slice(parsed.dest.from, parsed.dest.to) === insert;
}
var LinkEditor = class {
  constructor(app, getSettings, onOpen) {
    this.app = app;
    this.getSettings = getSettings;
    this.onOpen = onOpen;
    /** 登録済みの拡張。設定に合わせて中身を入れ替える */
    this.extension = [];
    this.popup = null;
    this.showTimer = null;
    /** 文字の編集のために、記号を隠したリンクを押したか */
    this.caretPress = false;
    /** 登録済みの拡張が、有効な状態で作られたか */
    this.built = false;
  }
  attach(plugin) {
    this.build();
    plugin.registerEditorExtension(this.extension);
    plugin.registerEvent(this.app.workspace.on("active-leaf-change", () => this.close()));
    plugin.registerEvent(
      this.app.workspace.on("layout-change", () => {
        if (this.built !== this.isActive()) this.refresh();
      })
    );
    plugin.register(() => this.close());
    plugin.addCommand({
      id: "edit-link-at-cursor",
      name: t().linkEditCommand,
      editorCheckCallback: (checking, editor) => {
        const view = editor.cm;
        const link = view && this.isActive() ? linkAt(view.state, view.state.selection.main.head, this.getSettings().linkEditWiki) : null;
        if (!view || !link) return false;
        if (!checking) this.editAtCursor(view, link);
        return true;
      }
    });
  }
  hasConflict() {
    var _a, _b;
    const { plugins } = this.app;
    return (_b = (_a = plugins == null ? void 0 : plugins.enabledPlugins) == null ? void 0 : _a.has(CONFLICTING_PLUGIN)) != null ? _b : false;
  }
  isActive() {
    return this.getSettings().linkEditEnabled && !this.hasConflict();
  }
  /** 設定の変更を、開いているエディタに反映する */
  refresh() {
    this.close();
    this.build();
    this.app.workspace.updateOptions();
  }
  build() {
    const s = this.getSettings();
    this.extension.length = 0;
    this.built = this.isActive();
    if (!this.built) return;
    if (s.linkEditConceal) this.extension.push(concealExtension(s.linkEditWiki));
    this.extension.push(this.popupExtension());
  }
  // ------------------------------------------------------------------
  // クリック（main.ts が登録する共通のイベント処理から呼ばれる）
  // ------------------------------------------------------------------
  /** 記号を隠したリンクの通常のクリックを、文字の編集のためのクリックにする */
  handleMouseDown(evt) {
    var _a;
    this.caretPress = false;
    if (!this.isActive()) return;
    const target = evt.target;
    if (!target || typeof target.closest !== "function") return;
    if (this.popup && !this.popup.el.contains(target)) this.close();
    if (target.closest(LINK_ICON)) return;
    if (!this.getSettings().linkEditConceal || evt.button !== 0 || evt.ctrlKey || evt.metaKey) return;
    const hit = this.linkFrom(target);
    if (!hit || !concealedLinks(hit.view.state, hit.view.state.doc.lineAt(hit.link.from)).some((l) => l.from === hit.link.from)) return;
    this.caretPress = true;
    (_a = target.closest("[draggable]")) == null ? void 0 : _a.removeAttribute("draggable");
  }
  /** リンクを開かずに終えるクリックか。true の場合、呼び出し元が Obsidian の処理を止める */
  isCaretClick(evt) {
    return this.caretPress && evt.button === 0;
  }
  linkFrom(target) {
    const el = target.closest(LINK_ELEMENT);
    const editor = el == null ? void 0 : el.closest(".cm-editor");
    const view = editor && import_view3.EditorView.findFromDOM(editor);
    if (!el || !view || !view.contentDOM.contains(el) || el.closest(".cm-embed-block")) return null;
    const link = linkAt(view.state, view.posAtDOM(el), this.getSettings().linkEditWiki);
    return link ? { view, link, el } : null;
  }
  // ------------------------------------------------------------------
  // メニュー
  // ------------------------------------------------------------------
  popupExtension() {
    const owner = this;
    const hover = this.getSettings().linkEditHover;
    return import_view3.ViewPlugin.fromClass(
      class {
        constructor(view) {
          this.view = view;
          // 表などのウィジェットの上では CodeMirror がイベントを渡さないため、DOM に直接登録する
          this.onOver = (evt) => {
            if (evt.target.closest(".cm-editor") === this.view.dom) owner.onMouseOver(evt);
          };
          this.onLeave = () => owner.onLeave();
          this.onScroll = () => {
            var _a;
            owner.cancelShow();
            if (!((_a = owner.popup) == null ? void 0 : _a.editing)) owner.close();
          };
          if (!hover) return;
          view.dom.addEventListener("mouseover", this.onOver);
          view.dom.addEventListener("mouseleave", this.onLeave);
          view.scrollDOM.addEventListener("scroll", this.onScroll, { passive: true });
        }
        update(u) {
          var _a;
          if (((_a = owner.popup) == null ? void 0 : _a.view) === this.view) owner.popup.update(u);
          if (u.docChanged) owner.cancelShow();
          else if (u.selectionSet) owner.onSelect(this.view);
        }
        destroy() {
          var _a;
          this.view.dom.removeEventListener("mouseover", this.onOver);
          this.view.dom.removeEventListener("mouseleave", this.onLeave);
          this.view.scrollDOM.removeEventListener("scroll", this.onScroll);
          owner.cancelShow();
          if (((_a = owner.popup) == null ? void 0 : _a.view) === this.view) owner.close();
        }
      }
    );
  }
  /**
   * Obsidian 標準の右クリックメニュー「リンクを編集」は、リンク先の部分を選択する。
   * 記号を隠していると選択した場所が見えないため、代わりに編集欄を開く。
   */
  onSelect(view) {
    const { main } = view.state.selection;
    if (main.empty) return;
    const find = () => concealedLinks(view.state, view.state.doc.lineAt(main.from)).find((l) => l.dest.from === main.from && l.dest.to === main.to);
    if (!find()) return;
    view.dom.ownerDocument.defaultView.setTimeout(() => {
      const link = view.state.selection.main.eq(main) && view.hasFocus ? find() : void 0;
      if (!link) return;
      view.dispatch({ selection: { anchor: link.text.to } });
      this.editAtCursor(view, link);
    }, 0);
  }
  onMouseOver(evt) {
    var _a, _b, _c;
    const hit = evt.buttons === 0 ? this.linkFrom(evt.target) : null;
    if (!hit || !isLivePreview(hit.view.state)) return this.onLeave();
    const { view, link, el } = hit;
    if (((_a = this.popup) == null ? void 0 : _a.view) === view && this.popup.link.from === link.from) return this.popup.keep();
    if ((_b = this.popup) == null ? void 0 : _b.editing) return;
    (_c = this.popup) == null ? void 0 : _c.closeLater();
    this.cancelShow();
    const { clientX: x, clientY: y } = evt;
    this.showTimer = view.dom.ownerDocument.defaultView.setTimeout(() => {
      var _a2;
      this.showTimer = null;
      if (!el.isConnected) return;
      const rects = Array.from(el.getClientRects());
      this.show(view, link, (_a2 = rects.find((r) => y >= r.top - 2 && y <= r.bottom + 2 && x >= r.left - 2 && x <= r.right + 2)) != null ? _a2 : el.getBoundingClientRect());
    }, this.getSettings().linkEditHoverDelay);
  }
  onLeave() {
    var _a;
    this.cancelShow();
    (_a = this.popup) == null ? void 0 : _a.closeLater();
  }
  cancelShow() {
    if (this.showTimer !== null) window.clearTimeout(this.showTimer);
    this.showTimer = null;
  }
  editAtCursor(view, link) {
    const { head } = view.state.selection.main;
    const open = () => {
      var _a, _b, _c;
      const rect2 = (_c = view.coordsAtPos(head)) != null ? _c : view.coordsAtPos((_b = (_a = link.text) == null ? void 0 : _a.from) != null ? _b : link.dest.from);
      if (rect2) this.show(view, link, rect2).edit();
    };
    const scroller = view.scrollDOM.getBoundingClientRect();
    const rect = view.coordsAtPos(head);
    if (rect && rect.top >= scroller.top && rect.bottom <= scroller.bottom) return open();
    view.dispatch({ effects: import_view3.EditorView.scrollIntoView(head, { y: "center" }) });
    view.dom.ownerDocument.defaultView.setTimeout(open, 50);
  }
  show(view, link, rect) {
    this.close();
    return this.popup = new LinkPopup(view, link, rect, {
      open: (l, evt) => this.open(view, l, evt),
      close: () => this.close()
    });
  }
  close() {
    this.cancelShow();
    const popup = this.popup;
    this.popup = null;
    popup == null ? void 0 : popup.destroy();
  }
  open(view, link, evt) {
    var _a, _b, _c;
    if (UNSAFE_URL.test(link.target)) {
      new import_obsidian6.Notice(t().linkEditUnsafe);
      return;
    }
    this.onOpen(view, link.from);
    this.close();
    if (link.url) {
      window.open(link.target, "_blank");
      return;
    }
    let target = link.target;
    if (!link.wiki) {
      try {
        target = decodeURIComponent(target);
      } catch (e) {
      }
    }
    const source = (_c = (_b = (_a = view.state.field(import_obsidian6.editorInfoField, false)) == null ? void 0 : _a.file) == null ? void 0 : _b.path) != null ? _c : "";
    void this.app.workspace.openLinkText(target, source, import_obsidian6.Keymap.isModEvent(evt));
  }
};
var LinkPopup = class {
  constructor(view, link, anchor, actions) {
    this.view = view;
    this.link = link;
    this.anchor = anchor;
    this.actions = actions;
    this.editing = false;
    this.timer = null;
    this.doc = view.dom.ownerDocument;
    this.el = this.doc.body.createDiv({ cls: "clickedit-link-popup" });
    this.el.addEventListener("mouseenter", () => this.keep());
    this.el.addEventListener("mouseleave", () => this.closeLater());
    this.renderActions();
  }
  keep() {
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = null;
  }
  closeLater() {
    if (this.editing || this.timer !== null) return;
    this.timer = window.setTimeout(() => this.actions.close(), HIDE_DELAY);
  }
  destroy() {
    this.keep();
    this.editing = false;
    this.el.remove();
  }
  /** 編集中にほかの変更（同期など）があった場合は、リンクの位置を追う */
  update(u) {
    if (!u.docChanged) return;
    if (!this.editing) {
      window.setTimeout(() => !this.editing && this.actions.close(), 0);
      return;
    }
    const map = (s) => ({ from: u.changes.mapPos(s.from, 1), to: u.changes.mapPos(s.to, -1) });
    this.link = { ...this.link, ...map(this.link), dest: map(this.link.dest), text: this.link.text && map(this.link.text) };
  }
  button(icon, label, onClick) {
    const btn = this.el.createEl("button", { cls: "clickable-icon", attr: { "aria-label": label, type: "button" } });
    (0, import_obsidian6.setIcon)(btn, icon);
    btn.addEventListener("mousedown", (evt) => evt.preventDefault());
    btn.addEventListener("click", onClick);
  }
  renderActions() {
    const s = t();
    const { target } = this.link;
    this.el.empty();
    this.el.createSpan({ cls: "clickedit-link-popup-url", text: target, attr: { title: target } });
    this.button("copy", s.linkEditCopy, () => void this.copy());
    this.button("external-link", s.linkEditOpen, (evt) => this.actions.open(this.link, evt));
    this.button("pencil", s.linkEditEdit, () => this.edit());
    this.place();
  }
  async copy() {
    var _a;
    try {
      await ((_a = this.doc.defaultView) != null ? _a : window).navigator.clipboard.writeText(this.link.target);
      new import_obsidian6.Notice(t().linkEditCopied);
    } catch (e) {
      console.error("ClickEdit: failed to copy the link", e);
      new import_obsidian6.Notice(t().linkEditCopyFailed);
    }
  }
  edit() {
    const s = t();
    this.keep();
    this.editing = true;
    this.el.empty();
    const input = this.el.createEl("input", {
      type: "text",
      cls: "clickedit-link-popup-input",
      attr: { "aria-label": s.linkEditInput, spellcheck: "false" }
    });
    input.value = this.link.target;
    input.addEventListener("keydown", (evt) => {
      if (evt.isComposing || evt.keyCode === 229) return;
      if (evt.key !== "Enter" && evt.key !== "Escape") return;
      evt.preventDefault();
      evt.stopPropagation();
      if (evt.key === "Enter") this.save(input.value);
      else this.finish();
    });
    input.addEventListener("blur", () => {
      if (this.editing && this.doc.hasFocus()) this.actions.close();
    });
    this.button("check", s.linkEditSave, () => this.save(input.value));
    this.button("x", s.cancel, () => this.finish());
    this.place();
    input.focus();
    input.select();
  }
  save(value) {
    const { state } = this.view;
    const { link } = this;
    if (value.trim() === link.target) return this.finish();
    const current = link.from <= state.doc.length ? linkAt(state, link.from, true) : null;
    if (!current || current.from !== link.from || current.target !== link.target) {
      new import_obsidian6.Notice(t().linkEditChanged);
      return this.finish();
    }
    const line = state.doc.lineAt(current.from);
    const insert = formatDestination(value, current);
    const local = { from: current.from - line.from, dest: { from: current.dest.from - line.from, to: current.dest.to - line.from } };
    if (!insert || !isValidReplacement(line.text, local, insert)) {
      new import_obsidian6.Notice(t().linkEditInvalid);
      return;
    }
    this.editing = false;
    this.view.dispatch({ changes: { ...current.dest, insert }, userEvent: "clickedit.link" });
    this.finish();
  }
  finish() {
    this.actions.close();
    this.view.focus();
  }
  /** リンクの上に表示する。上に収まらない場合は下に表示する */
  place() {
    var _a;
    const win = (_a = this.doc.defaultView) != null ? _a : window;
    const { width: width2, height } = this.el.getBoundingClientRect();
    const gap = 4;
    const top = this.anchor.top - height - gap;
    const left = Math.max(gap, Math.min(this.anchor.left, win.innerWidth - width2 - gap));
    this.el.style.left = `${left}px`;
    this.el.style.top = `${top >= gap ? top : this.anchor.bottom + gap}px`;
  }
};

// src/recent-tab.ts
var import_obsidian7 = require("obsidian");
var TAB_HISTORY_MIN = 1;
var TAB_HISTORY_MAX = 100;
var TAB_HISTORY_DEFAULT = 30;
function normalizeHistoryLimit(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return TAB_HISTORY_DEFAULT;
  return Math.min(TAB_HISTORY_MAX, Math.max(TAB_HISTORY_MIN, Math.round(value)));
}
function tabGroupOf(leaf) {
  const group = leaf.parent;
  if (!group || !Array.isArray(group.children)) return null;
  if (typeof group.currentTab !== "number" || typeof group.selectTab !== "function") return null;
  return group;
}
function isShownTab(leaf) {
  const group = tabGroupOf(leaf);
  return !!group && group.children[group.currentTab] === leaf;
}
var RecentTabSwitcher = class {
  constructor(app, getSettings) {
    this.app = app;
    this.getSettings = getSettings;
    /**
     * 使用したタブ（新しい順）。同じファイルを複数のタブで開いていても区別できるよう、タブ自体を記録する。
     * 閉じたタブは detach の時点で取り除くため、参照が残り続けることはない。
     */
    this.history = [];
    /** 専用コマンドの実行中は、設定がオフでも直前のタブに戻す */
    this.forced = false;
  }
  attach(plugin) {
    const { workspace } = this.app;
    this.watchDetach(plugin);
    plugin.registerEvent(workspace.on("active-leaf-change", (leaf) => this.record(leaf)));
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
      }
    });
  }
  watchDetach(plugin) {
    const proto = import_obsidian7.WorkspaceLeaf.prototype;
    const original = proto.detach;
    let enabled = true;
    const switcher = this;
    const wrapper = function() {
      const select = enabled ? switcher.prepare(this) : null;
      original.call(this);
      select == null ? void 0 : select();
    };
    proto.detach = wrapper;
    plugin.register(() => {
      enabled = false;
      this.history = [];
      if (proto.detach === wrapper) proto.detach = original;
    });
  }
  /** 閉じる直前の状態から戻り先を決め、閉じた後に実行する処理を返す */
  prepare(closing) {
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
  findTarget(closing) {
    var _a;
    const settings = this.getSettings();
    if (!settings.returnToRecentTab && !this.forced) return null;
    if (!isShownTab(closing)) return null;
    return (_a = this.history.filter((leaf) => leaf !== closing).slice(0, settings.tabHistoryLimit).find((leaf) => leaf.parent === closing.parent)) != null ? _a : null;
  }
  record(leaf) {
    if (!(leaf == null ? void 0 : leaf.parent) || this.isInSidebar(leaf)) return;
    this.history = [leaf, ...this.history.filter((l) => l !== leaf)].slice(0, this.getSettings().tabHistoryLimit + 1);
  }
  isInSidebar(leaf) {
    const root = leaf.getRoot();
    return root === this.app.workspace.leftSplit || root === this.app.workspace.rightSplit;
  }
  /** 専用コマンドで閉じるタブ。サイドバーの操作中は、パネルではなくメイン領域のタブを閉じる */
  leafToClose() {
    const { workspace } = this.app;
    const leaf = workspace.activeLeaf;
    return leaf && this.isInSidebar(leaf) ? workspace.getMostRecentLeaf(workspace.rootSplit) : leaf;
  }
  closeAndReturn(leaf) {
    if (!import_obsidian7.Platform.isPhone && leaf.getViewState().pinned) {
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
};

// src/settings.ts
var DEFAULT_SETTINGS = {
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
  ...DEFAULT_LINK_EDIT_SETTINGS
};
var ClickEditSettingTab = class extends import_obsidian8.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    const s = t();
    const settings = this.plugin.settings;
    containerEl.empty();
    const toggle = (name, desc, key) => new import_obsidian8.Setting(containerEl).setName(name).setDesc(desc).addToggle(
      (tg) => tg.setValue(settings[key]).onChange(async (v) => {
        settings[key] = v;
        await this.plugin.saveSettings();
      })
    );
    toggle(s.doubleClickName, s.doubleClickDesc, "doubleClickToEdit");
    toggle(s.tripleClickName, s.tripleClickDesc, "tripleClickForSource");
    toggle(s.escapeName, s.escapeDesc, "escapeToReading");
    new import_obsidian8.Setting(containerEl).setName(s.editModeName).setDesc(s.editModeDesc).addDropdown(
      (dd) => dd.addOption("live", s.editModeLive).addOption("source", s.editModeSource).setValue(settings.editMode).onChange(async (v) => {
        settings.editMode = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian8.Setting(containerEl).setName(s.cursorName).setDesc(s.cursorDesc).addDropdown(
      (dd) => dd.addOption("line-start", s.cursorLineStart).addOption("line-end", s.cursorLineEnd).addOption("click", s.cursorClick).setValue(settings.cursorPosition).onChange(async (v) => {
        settings.cursorPosition = v;
        await this.plugin.saveSettings();
      })
    );
    toggle(s.ignoreCodeName, s.ignoreCodeDesc, "ignoreCodeBlocks");
    toggle(s.ignoreInteractiveName, s.ignoreInteractiveDesc, "ignoreInteractive");
    toggle(s.exitMenuName, s.exitMenuDesc, "exitMenuItem");
    toggle(s.deleteLineMenuName, s.deleteLineMenuDesc, "deleteLineMenuItem");
    toggle(s.adaptiveMenuName, s.adaptiveMenuDesc, "adaptiveMenuOrder");
    new import_obsidian8.Setting(containerEl).setName(s.pinnedMenuName).setDesc(s.pinnedMenuDesc).addTextArea((ta) => {
      ta.setPlaceholder("Add to Claudian").setValue(settings.pinnedMenuItems).onChange(async (v) => {
        settings.pinnedMenuItems = v;
        await this.plugin.saveSettings();
      });
      ta.inputEl.rows = 3;
    });
    this.displayLinkSection(containerEl);
    this.displayLinkEditSection(containerEl);
    new import_obsidian8.Setting(containerEl).setName(s.tabSection).setHeading();
    toggle(s.recentTabName, s.recentTabDesc, "returnToRecentTab");
    new import_obsidian8.Setting(containerEl).setName(s.tabHistoryName).setDesc(s.tabHistoryDesc).addSlider(
      (sl) => sl.setLimits(TAB_HISTORY_MIN, TAB_HISTORY_MAX, 1).setValue(settings.tabHistoryLimit).setDynamicTooltip().onChange(async (v) => {
        settings.tabHistoryLimit = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian8.Setting(containerEl).setName(s.foldSectionName).setHeading();
    toggle(s.foldEnabledName, s.foldEnabledDesc, "foldEnabled");
    toggle(s.foldFilesName, s.foldFilesDesc, "foldFileExplorer");
    toggle(s.foldTagsName, s.foldTagsDesc, "foldTags");
    toggle(s.foldSearchName, s.foldSearchDesc, "foldSearch");
    toggle(s.foldBookmarksName, s.foldBookmarksDesc, "foldBookmarks");
    toggle(s.foldHeadingsName, s.foldHeadingsDesc, "foldHeadings");
    toggle(s.foldListsName, s.foldListsDesc, "foldLists");
    toggle(s.foldMenuName, s.foldMenuDesc, "foldMenu");
    toggle(s.foldStartupName, s.foldStartupDesc, "foldOnStartup");
    new import_obsidian8.Setting(containerEl).setName(s.foldStartupLevelName).setDesc(s.foldStartupLevelDesc).addSlider(
      (sl) => sl.setLimits(0, FOLD_LEVEL_MAX, 1).setValue(settings.foldStartupLevel).setDynamicTooltip().onChange(async (v) => {
        settings.foldStartupLevel = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian8.Setting(containerEl).setName(s.foldExcludedName).setDesc(s.foldExcludedDesc).addTextArea((ta) => {
      ta.setPlaceholder("attachments").setValue(settings.foldExcludedFolders).onChange(async (v) => {
        settings.foldExcludedFolders = v;
        await this.plugin.saveSettings();
      });
      ta.inputEl.rows = 3;
    });
    this.displayFileSection(containerEl);
  }
  /** 「リンク編集の拡張」セクション */
  displayLinkEditSection(containerEl) {
    const s = t();
    const { settings, linkEdit } = this.plugin;
    const apply = async () => {
      linkEdit.refresh();
      await this.plugin.saveSettings();
    };
    const toggle = (name, desc, key) => new import_obsidian8.Setting(containerEl).setName(name).setDesc(desc).addToggle(
      (tg) => tg.setValue(settings[key]).onChange(async (v) => {
        settings[key] = v;
        await apply();
      })
    );
    const heading = new import_obsidian8.Setting(containerEl).setName(s.linkEditSection).setHeading();
    if (settings.linkEditEnabled && linkEdit.hasConflict()) heading.setDesc(s.linkEditConflict);
    toggle(s.linkEditEnabledName, s.linkEditEnabledDesc, "linkEditEnabled");
    toggle(s.linkEditConcealName, s.linkEditConcealDesc, "linkEditConceal");
    toggle(s.linkEditHoverName, s.linkEditHoverDesc, "linkEditHover");
    toggle(s.linkEditWikiName, s.linkEditWikiDesc, "linkEditWiki");
    new import_obsidian8.Setting(containerEl).setName(s.linkEditDelayName).setDesc(s.linkEditDelayDesc).addSlider(
      (sl) => sl.setLimits(0, HOVER_DELAY_MAX, 100).setValue(settings.linkEditHoverDelay).setDynamicTooltip().onChange(async (v) => {
        settings.linkEditHoverDelay = v;
        await this.plugin.saveSettings();
      })
    );
  }
  /** 「リンク操作」セクション */
  displayLinkSection(containerEl) {
    const s = t();
    const { settings, lastLink } = this.plugin;
    const apply = async () => {
      lastLink.refresh();
      await this.plugin.saveSettings();
    };
    const toggle = (name, desc, key) => new import_obsidian8.Setting(containerEl).setName(name).setDesc(desc).addToggle(
      (tg) => tg.setValue(settings[key]).onChange(async (v) => {
        settings[key] = v;
        await apply();
      })
    );
    new import_obsidian8.Setting(containerEl).setName(s.linkSection).setHeading();
    toggle(s.lastLinkName, s.lastLinkDesc, "highlightLastLink");
    toggle(s.lastLinkInternalName, s.lastLinkInternalDesc, "lastLinkInternal");
    toggle(s.lastLinkExternalName, s.lastLinkExternalDesc, "lastLinkExternal");
    toggle(s.lastLinkAttachmentName, s.lastLinkAttachmentDesc, "lastLinkAttachment");
    toggle(s.lastLinkPersistName, s.lastLinkPersistDesc, "lastLinkPersist");
    let picker;
    new import_obsidian8.Setting(containerEl).setName(s.lastLinkColorName).setDesc(s.lastLinkColorDesc).addColorPicker((cp) => {
      picker = cp.setValue(settings.lastLinkColor).onChange(async (v) => {
        settings.lastLinkColor = v;
        await apply();
      });
    }).addExtraButton(
      (btn) => btn.setIcon("rotate-ccw").setTooltip(s.lastLinkColorReset).onClick(async () => {
        settings.lastLinkColor = DEFAULT_LAST_LINK_COLOR;
        picker.setValue(DEFAULT_LAST_LINK_COLOR);
        await apply();
      })
    );
    new import_obsidian8.Setting(containerEl).setName(s.lastLinkStyleName).setDesc(s.lastLinkStyleDesc).addDropdown(
      (dd) => dd.addOption("background", s.lastLinkStyleBackground).addOption("underline", s.lastLinkStyleUnderline).addOption("outline", s.lastLinkStyleOutline).addOption("background-underline", s.lastLinkStyleBoth).addOption("background-outline", s.lastLinkStyleBackgroundOutline).setValue(settings.lastLinkStyle).onChange(async (v) => {
        settings.lastLinkStyle = v;
        await apply();
      })
    );
    new import_obsidian8.Setting(containerEl).setName(s.lastLinkClearName).setDesc(s.lastLinkClearDesc).addButton(
      (btn) => btn.setButtonText(s.lastLinkClearButton).onClick(async () => {
        const file = this.app.workspace.getActiveFile();
        if (!file || !lastLink.hasRecord(file.path)) {
          new import_obsidian8.Notice(s.lastLinkClearNone);
          return;
        }
        await lastLink.clear(file.path);
        new import_obsidian8.Notice(s.lastLinkCleared.replace("{file}", () => file.basename));
      })
    );
    new import_obsidian8.Setting(containerEl).setName(s.lastLinkClearAllName).setDesc(s.lastLinkClearAllDesc).addButton(
      (btn) => btn.setButtonText(s.lastLinkClearAllButton).setWarning().onClick(() => {
        if (!lastLink.recordCount) {
          new import_obsidian8.Notice(s.lastLinkClearAllNone);
          return;
        }
        new ConfirmModal(
          this.app,
          s.lastLinkClearAllName,
          s.lastLinkClearAllConfirm.replace("{count}", String(lastLink.recordCount)),
          s.lastLinkClearAllButton,
          async () => {
            await lastLink.clear();
            new import_obsidian8.Notice(s.lastLinkClearedAll);
          }
        ).open();
      })
    );
  }
  /** 「ファイル操作」セクション */
  displayFileSection(containerEl) {
    const s = t();
    const settings = this.plugin.settings;
    const heading = new import_obsidian8.Setting(containerEl).setName(s.fileSection).setHeading();
    if (!import_obsidian8.Platform.isDesktopApp) {
      heading.setDesc(s.fileSectionMobile);
      return;
    }
    new import_obsidian8.Setting(containerEl).setName(s.openFileName).setDesc(s.openFileDesc).addToggle(
      (tg) => tg.setValue(settings.openFileOnDoubleClick).onChange(async (v) => {
        settings.openFileOnDoubleClick = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian8.Setting(containerEl).setName(s.openAllName).setDesc(s.openAllDesc).addToggle(
      (tg) => tg.setValue(settings.openAllNonMarkdown).onChange(async (v) => {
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
      if (invalid.length) new import_obsidian8.Notice(s.extInvalid.replace("{ext}", () => invalid.join(", ")));
      else if (valid.length && !added.length) new import_obsidian8.Notice(s.extExists.replace("{ext}", () => valid.join(", ")));
      if (!added.length) return;
      for (const ext of added) map[ext] = true;
      input = "";
      addSetting.controlEl.querySelector("input").value = "";
      details.open = true;
      renderList();
      await this.plugin.saveSettings();
      new import_obsidian8.Notice(s.extAdded.replace("{ext}", () => added.join(", ")));
    };
    const addSetting = new import_obsidian8.Setting(containerEl).setName(s.extAddName).setDesc(s.extAddDesc).addText((text) => {
      text.setPlaceholder("dwg, txt").onChange((v) => input = v);
      text.inputEl.addEventListener("keydown", (evt) => {
        if (evt.key === "Enter" && !evt.isComposing) void add();
      });
    }).addButton((btn) => btn.setButtonText(s.extAddButton).onClick(() => add()));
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
        const row = new import_obsidian8.Setting(list).setName(`.${ext}`);
        if (covered) row.setDesc(s.extCovered);
        row.addToggle(
          (tg) => tg.setValue(covered || map[ext]).setDisabled(covered).onChange(async (v) => {
            map[ext] = v;
            await this.plugin.saveSettings();
          })
        ).addExtraButton(
          (btn) => btn.setIcon("trash-2").setTooltip(s.extRemove).onClick(async () => {
            delete map[ext];
            renderList();
            await this.plugin.saveSettings();
          })
        );
      }
    };
    renderList();
  }
};
var ConfirmModal = class extends import_obsidian8.Modal {
  constructor(app, heading, message, action, onConfirm) {
    super(app);
    this.heading = heading;
    this.message = message;
    this.action = action;
    this.onConfirm = onConfirm;
  }
  onOpen() {
    this.titleEl.setText(this.heading);
    this.contentEl.createEl("p", { text: this.message });
    new import_obsidian8.Setting(this.contentEl).addButton((btn) => btn.setButtonText(t().cancel).onClick(() => this.close())).addButton(
      (btn) => btn.setButtonText(this.action).setWarning().onClick(async () => {
        this.close();
        await this.onConfirm();
      })
    );
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/locate.ts
var WS = /\s/;
function stripMarkdownLine(src, inCode) {
  var _a;
  const out = [];
  const cols = [];
  const push = (s, col) => {
    for (let k = 0; k < s.length; k++) {
      out.push(s[k]);
      cols.push(col + k);
    }
  };
  if (inCode) {
    push(src, 0);
    return { text: out.join(""), cols };
  }
  let i = 0;
  for (; ; ) {
    const rest = src.slice(i);
    let m;
    if (m = rest.match(/^\s*>\s?/)) {
      i += m[0].length;
      continue;
    }
    if (m = rest.match(/^\[![^\]]*\][+-]?\s*/)) {
      i += m[0].length;
      continue;
    }
    if (m = rest.match(/^\s{0,3}#{1,6}\s+/)) {
      i += m[0].length;
      break;
    }
    if (m = rest.match(/^\s*(?:[-*+]|\d+[.)])\s+(?:\[.\]\s+)?/)) {
      i += m[0].length;
      continue;
    }
    break;
  }
  if (/^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(src.slice(i))) {
    return { text: "", cols: [] };
  }
  if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(src.slice(i))) {
    return { text: "", cols: [] };
  }
  while (i < src.length) {
    const rest = src.slice(i);
    let m;
    if (rest[0] === "\\" && rest.length > 1 && /[!-/:-@[-`{-~]/.test(rest[1])) {
      push(rest[1], i + 1);
      i += 2;
      continue;
    }
    if ((m = rest.match(/^!\[\[[^\]]*\]\]/)) || (m = rest.match(/^!\[[^\]]*\]\([^)]*\)/))) {
      i += m[0].length;
      continue;
    }
    if (m = rest.match(/^\[\[([^\]|]*)(?:\|([^\]]*))?\]\]/)) {
      if (m[2] !== void 0) {
        push(m[2], i + 2 + m[1].length + 1);
      } else {
        push(m[1], i + 2);
      }
      i += m[0].length;
      continue;
    }
    if (m = rest.match(/^\[\^([^\]]+)\]/)) {
      push(m[1], i + 2);
      i += m[0].length;
      continue;
    }
    if (m = rest.match(/^\[([^\]]*)\]\([^)]*\)/)) {
      push(m[1], i + 1);
      i += m[0].length;
      continue;
    }
    if (m = rest.match(/^<\/?[A-Za-z][^>]*>/)) {
      i += m[0].length;
      continue;
    }
    if (m = rest.match(/^(\*+|_+|~~|==|`+)/)) {
      if (m[1][0] === "_" && i > 0 && /\w/.test(src[i - 1]) && /\w/.test((_a = src[i + m[1].length]) != null ? _a : "")) {
        push(m[1], i);
      }
      i += m[1].length;
      continue;
    }
    if (rest[0] === "|") {
      i += 1;
      continue;
    }
    push(rest[0], i);
    i += 1;
  }
  return { text: out.join(""), cols };
}
function buildPlainChars(lines, firstLine) {
  const result = [];
  let inCode = false;
  let fence = "";
  for (let n = 0; n < lines.length; n++) {
    const line = lines[n];
    const fm = line.match(/^\s*(?:>\s*)*(```+|~~~+)/);
    if (fm) {
      if (!inCode) {
        inCode = true;
        fence = fm[1];
        continue;
      } else if (fm[1][0] === fence[0] && fm[1].length >= fence.length) {
        inCode = false;
        continue;
      }
    }
    if (!inCode && /^\s*(---|\$\$)\s*$/.test(line)) continue;
    const { text, cols } = stripMarkdownLine(line, inCode);
    for (let k = 0; k < text.length; k++) {
      if (WS.test(text[k])) continue;
      result.push({ c: text[k], line: firstLine + n, ch: cols[k] });
    }
  }
  return result;
}
function normalize(s) {
  return s.replace(/\s+/g, "");
}
function allIndexes(hay, needle) {
  const res = [];
  if (!needle) return res;
  let p = hay.indexOf(needle);
  while (p !== -1) {
    res.push(p);
    p = hay.indexOf(needle, p + 1);
  }
  return res;
}
function mapCaret(rendered, caret, source, expectedPos) {
  if (!rendered.length || !source.length) return -1;
  caret = Math.max(0, Math.min(caret, rendered.length));
  if (rendered === source) return caret;
  const expected = expectedPos !== void 0 ? expectedPos : rendered.length > 0 ? caret * source.length / rendered.length : 0;
  const nearest = (cands) => cands.reduce((best, c) => Math.abs(c - expected) < Math.abs(best - expected) ? c : best, cands[0]);
  for (const w of [32, 20, 12, 8, 5, 3, 2]) {
    const before = rendered.slice(Math.max(0, caret - w), caret);
    const after = rendered.slice(caret, caret + w);
    if (before && after) {
      const occ = allIndexes(source, before + after).map((p) => p + before.length);
      if (occ.length) return nearest(occ);
    }
    if (before.length >= Math.min(w, 2)) {
      const occ = allIndexes(source, before).map((p) => p + before.length);
      if (occ.length) return nearest(occ);
    }
    if (after.length >= Math.min(w, 2)) {
      const occ = allIndexes(source, after);
      if (occ.length) return nearest(occ);
    }
  }
  return -1;
}
var SEARCH_PADDING = 3;
function locateNear(allLines, lineStart, lineEnd, renderedBefore, renderedAll, afterChar = false, padding = SEARCH_PADDING) {
  if (!allLines.length) return null;
  const last = allLines.length - 1;
  lineStart = Math.max(0, Math.min(lineStart, last));
  lineEnd = Math.max(lineStart, Math.min(lineEnd, last));
  const from = Math.max(0, lineStart - padding);
  const to = Math.min(last, lineEnd + padding);
  const chars = buildPlainChars(allLines.slice(from, to + 1), from);
  if (!chars.length) return null;
  const source = chars.map((c) => c.c).join("");
  const rendered = normalize(renderedAll);
  const caret = normalize(renderedBefore).length;
  if (!rendered.length) return null;
  let sectionStart = chars.findIndex((c) => c.line >= lineStart);
  if (sectionStart < 0) sectionStart = 0;
  let base = sectionStart;
  for (const k of [24, 12, 6, 3, 1]) {
    const head = rendered.slice(0, k);
    if (!head) continue;
    const occ = allIndexes(source, head);
    if (occ.length) {
      base = occ.reduce((b, c) => Math.abs(c - sectionStart) < Math.abs(b - sectionStart) ? c : b, occ[0]);
      break;
    }
  }
  let idx;
  if (source.slice(base, base + rendered.length) === rendered) {
    idx = base + Math.min(caret, rendered.length);
  } else {
    idx = mapCaret(rendered, caret, source, base + caret);
  }
  if (idx < 0) return null;
  if (idx >= chars.length || caret >= rendered.length && idx > 0) {
    const c = chars[Math.min(idx, chars.length) - 1];
    return { line: c.line, ch: c.ch + 1 };
  }
  const hit = chars[idx];
  return { line: hit.line, ch: hit.ch + (afterChar ? 1 : 0) };
}

// src/adaptive-menu.ts
var import_obsidian9 = require("obsidian");

// src/menu-order.ts
function decideDirection(clickY, rect, tolerance = 4) {
  if (!Number.isFinite(clickY) || !(rect.height > 0)) return "unknown";
  if (rect.bottom <= clickY + tolerance && rect.top < clickY - tolerance) return "up";
  if (rect.top >= clickY - tolerance && rect.bottom > clickY + tolerance) return "down";
  return "unknown";
}
function isNearPosition(a, b, maxDistance = 24) {
  return Math.abs(a.x - b.x) <= maxDistance && Math.abs(a.y - b.y) <= maxDistance;
}
var ITEM_CLASS = "menu-item";
function elementChildren(el) {
  return Array.from(el.children);
}
function hasDirectItems(el) {
  return elementChildren(el).some((c) => c.classList.contains(ITEM_CLASS));
}
function findListContainer(menuEl) {
  let el = menuEl;
  for (let depth = 0; depth < 4; depth++) {
    const children = elementChildren(el);
    if (!children.length) return null;
    if (children.some((c) => c.classList.contains(ITEM_CLASS) || hasDirectItems(c))) return el;
    const holders = children.filter((c) => c.querySelector("." + ITEM_CLASS));
    if (holders.length !== 1) return null;
    el = holders[0];
  }
  return null;
}
function reverseMenuDom(menuEl) {
  const list = findListContainer(menuEl);
  if (!list) return false;
  reverseChildren(list);
  for (const child of elementChildren(list)) {
    if (!child.classList.contains(ITEM_CLASS) && hasDirectItems(child)) reverseChildren(child);
  }
  return true;
}
function reverseChildren(el) {
  const nodes = Array.from(el.childNodes);
  for (let i = nodes.length - 1; i >= 0; i--) el.appendChild(nodes[i]);
}
function menuItemElements(menuEl) {
  return Array.from(menuEl.querySelectorAll("." + ITEM_CLASS));
}
function sortItemsByDom(items, menuEl) {
  const order = /* @__PURE__ */ new Map();
  Array.from(menuEl.querySelectorAll("*")).forEach((el, i) => order.set(el, i));
  const keyed = [];
  const seen = /* @__PURE__ */ new Set();
  let itemCount = 0;
  for (const item of items) {
    const dom = item.dom;
    const idx = dom ? order.get(dom) : void 0;
    if (idx === void 0 || seen.has(idx)) return null;
    seen.add(idx);
    if (dom.classList.contains(ITEM_CLASS)) itemCount++;
    keyed.push({ item, idx });
  }
  if (itemCount !== menuItemElements(menuEl).length) return null;
  keyed.sort((a, b) => a.idx - b.idx);
  return keyed.map((k) => k.item);
}
var NOTE_SELECTOR = ".markdown-source-view, .markdown-reading-view, .markdown-preview-view";
var LEFT_SIDEBAR_SELECTOR = ".mod-left-split .workspace-leaf-content";
var COMMON_EXCLUDE_SELECTOR = [
  ".modal-container",
  ".workspace-tab-header-container",
  ".view-header",
  ".menu"
].join(",");
var NOTE_EXCLUDE_SELECTOR = ".mod-sidedock";
function isAdaptiveMenuTarget(target) {
  if (!target || typeof target.closest !== "function") return false;
  if (target.closest(COMMON_EXCLUDE_SELECTOR)) return false;
  if (target.closest(LEFT_SIDEBAR_SELECTOR)) return true;
  return !!target.closest(NOTE_SELECTOR) && !target.closest(NOTE_EXCLUDE_SELECTOR);
}
function isRightClickPress(evt, isMac) {
  if (evt.pointerType === "touch" || evt.pointerType === "pen") return false;
  return evt.button === 2 || isMac && evt.button === 0 && evt.ctrlKey;
}
function createSeparator(ref) {
  const sep = ref.ownerDocument.createElement("div");
  sep.className = "menu-separator";
  return sep;
}
function isSeparator(el) {
  return !!el && el.classList.contains("menu-separator");
}
function placeOwnItems(doms, reversed) {
  const items = doms.filter((d) => !!d.parentElement);
  if (!items.length) return;
  const parent = items[0].parentElement;
  if (items.some((d) => d.parentElement !== parent)) return;
  if (reversed) {
    for (let i = items.length - 1; i >= 0; i--) parent.appendChild(items[i]);
  } else {
    let ref = parent.firstElementChild;
    for (const d of items) {
      if (d !== ref) parent.insertBefore(d, ref);
      ref = d.nextElementSibling;
    }
  }
  if (reversed) {
    const first = items[items.length - 1];
    const prev = first.previousElementSibling;
    if (prev && !isSeparator(prev)) parent.insertBefore(createSeparator(first), first);
  } else {
    const last = items[items.length - 1];
    const next = last.nextElementSibling;
    if (next && !isSeparator(next)) parent.insertBefore(createSeparator(last), next);
  }
  for (let i = 0; i < items.length - 1; i++) {
    const [upper, lower] = reversed ? [items[i + 1], items[i]] : [items[i], items[i + 1]];
    if (upper.nextElementSibling === lower) parent.insertBefore(createSeparator(upper), lower);
  }
  const edge = reversed ? parent.firstElementChild : parent.lastElementChild;
  if (edge && !items.includes(edge) && isSeparator(edge)) edge.remove();
}
var OWN_ITEM_CLASS = "clickedit-own-item";
function normalizeTitle(s) {
  return s.trim().replace(/\s+/g, " ").toLowerCase();
}
function menuItemTitle(el) {
  var _a, _b;
  const title = (_a = el.querySelector(".menu-item-title")) != null ? _a : el;
  return ((_b = title.textContent) != null ? _b : "").trim();
}
function parsePinnedTitles(text) {
  return text.split(/\r?\n/).map((s) => s.trim()).filter((s) => s.length > 0);
}
function pinItemsNearCursor(menuEl, titles, cursorAtBottom, keyboardItems) {
  if (!titles.length || !findListContainer(menuEl)) return false;
  const wanted = titles.map(normalizeTitle);
  const items = menuItemElements(menuEl);
  if (cursorAtBottom) items.reverse();
  const pinned = [];
  for (const w of wanted) {
    const el = items.find((e) => normalizeTitle(menuItemTitle(e)) === w && !pinned.includes(e));
    if (el) pinned.push(el);
  }
  if (!pinned.length) return false;
  const anchor = items.find((e) => !pinned.includes(e) && !e.classList.contains(OWN_ITEM_CLASS));
  if (!anchor || !anchor.parentElement) return false;
  let moved = false;
  let ref = anchor;
  for (const el of pinned) {
    const target = cursorAtBottom ? ref : ref.nextSibling;
    const already = cursorAtBottom ? ref.previousElementSibling === el : ref.nextElementSibling === el;
    if (!already) {
      const oldParent = el.parentElement;
      ref.parentElement.insertBefore(el, target);
      if (oldParent) removeEmptyGroup(oldParent, keyboardItems);
      moved = true;
    }
    ref = el;
  }
  return moved;
}
function removeEmptyGroup(group, keyboardItems) {
  if (group.classList.contains("menu") || group.querySelector("." + ITEM_CLASS)) return;
  if (!group.classList.contains("menu-group")) return;
  const prev = group.previousElementSibling;
  const next = group.nextElementSibling;
  const sep = isSeparator(prev) ? prev : isSeparator(next) ? next : null;
  group.remove();
  if (sep) {
    sep.remove();
    if (keyboardItems) {
      const i = keyboardItems.findIndex((it) => it.dom === sep);
      if (i >= 0) keyboardItems.splice(i, 1);
    }
  }
}

// src/adaptive-menu.ts
var REVERSED_CLASS = "clickedit-menu-reversed";
var SHOW_TIMEOUT = 1500;
var HOLD_TIMEOUT = 1e4;
var AdaptiveMenuOrder = class {
  /**
   * @param isEnabled 自動逆順表示が有効か
   * @param pinnedTitles カーソルから 2 番目の位置に移動する項目名（空なら移動しない）
   */
  constructor(isEnabled, pinnedTitles = () => []) {
    this.isEnabled = isEnabled;
    this.pinnedTitles = pinnedTitles;
    this.active = false;
    this.rightClick = null;
    this.restorers = [];
    /** 処理済みのメニュー（同じメニューを二重に判定・反転しない） */
    this.handled = /* @__PURE__ */ new WeakSet();
    /** 現在反転しているメニュー（プラグイン無効化時に元へ戻す） */
    this.reversed = /* @__PURE__ */ new Set();
  }
  /** プラグインの onload から呼ぶ。後始末は plugin の unload で自動的に行われる */
  attach(plugin) {
    this.active = true;
    this.patch("showAtPosition", (menu, args) => this.afterShow(menu, args[0]));
    this.patch("showAtMouseEvent", (menu, args) => {
      const evt = args[0];
      this.afterShow(menu, evt ? { x: evt.clientX, y: evt.clientY } : void 0);
    });
    this.registerWindow(plugin, window);
    plugin.registerEvent(
      plugin.app.workspace.on("window-open", (win) => this.registerWindow(plugin, win.win))
    );
    plugin.register(() => this.detach());
  }
  detach() {
    this.active = false;
    this.rightClick = null;
    for (const restore of this.restorers) restore();
    this.restorers = [];
    for (const menu of Array.from(this.reversed)) this.setReversed(menu, false);
    this.reversed.clear();
  }
  registerWindow(plugin, win) {
    plugin.registerDomEvent(win, "mousedown", (evt) => this.onMouseDown(evt), true);
    plugin.registerDomEvent(win, "contextmenu", (evt) => this.onContextMenu(evt), true);
  }
  onMouseDown(evt) {
    var _a;
    const target = asElement(evt.target);
    if (!isRightClickPress(evt, import_obsidian9.Platform.isMacOS)) {
      this.rightClick = null;
      return;
    }
    this.rightClick = {
      doc: (_a = target == null ? void 0 : target.ownerDocument) != null ? _a : document,
      x: evt.clientX,
      y: evt.clientY,
      target,
      time: Date.now(),
      contextMenu: false
    };
  }
  onContextMenu(evt) {
    const rc = this.rightClick;
    const target = asElement(evt.target);
    if (!rc || rc.contextMenu || Date.now() - rc.time > HOLD_TIMEOUT || target && target.ownerDocument !== rc.doc) {
      this.rightClick = null;
      return;
    }
    rc.x = evt.clientX;
    rc.y = evt.clientY;
    rc.target = target != null ? target : rc.target;
    rc.time = Date.now();
    rc.contextMenu = true;
  }
  /** Menu.prototype のメソッドの直後に処理を差し込む。無効化時には元に戻す */
  patch(name, after) {
    const proto = import_obsidian9.Menu.prototype;
    const original = proto[name];
    if (typeof original !== "function") return;
    const self = this;
    const wrapper = function(...args) {
      const result = original.apply(this, args);
      if (self.active) {
        try {
          after(this, args);
        } catch (e) {
          console.error("[ClickEdit Enhanced] adaptive menu order:", e);
        }
      }
      return result;
    };
    proto[name] = wrapper;
    this.restorers.push(() => {
      if (proto[name] === wrapper) proto[name] = original;
    });
  }
  afterShow(menu, pos) {
    if (this.handled.has(menu)) return;
    const rc = this.rightClick;
    if (!rc) return;
    if (Date.now() - rc.time > (rc.contextMenu ? SHOW_TIMEOUT : HOLD_TIMEOUT)) {
      this.rightClick = null;
      return;
    }
    const m = menu;
    const dom = m.dom;
    if (!dom || typeof dom.getBoundingClientRect !== "function" || !dom.isConnected) return;
    if (!dom.classList.contains("menu") || dom.ownerDocument !== rc.doc) return;
    if (m.parentMenu) return;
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
    if (pins.length) this.pinItems(menu, dom, pins, clickY);
    if (!adaptive) return;
    const win = dom.ownerDocument.defaultView;
    win == null ? void 0 : win.requestAnimationFrame(() => {
      if (this.active && dom.isConnected) this.applyDirection(menu, dom, clickY, false);
    });
  }
  applyDirection(menu, dom, clickY, first) {
    const dir = decideDirection(clickY, dom.getBoundingClientRect());
    if (dir === "unknown") {
      if (first) this.setReversed(menu, false);
      return;
    }
    this.setReversed(menu, dir === "up");
  }
  /** 指定した項目を、カーソル側の端から 2 番目の位置へ移動し、キーボード操作の順序も合わせる */
  pinItems(menu, dom, titles, clickY) {
    const m = menu;
    const items = m.items;
    if (!Array.isArray(items) || !sortItemsByDom(items, dom)) return;
    const cursorAtBottom = decideDirection(clickY, dom.getBoundingClientRect()) === "up";
    if (!pinItemsNearCursor(dom, titles, cursorAtBottom, items)) return;
    syncItemsToDom(menu, dom);
  }
  /** 並び順を反転した状態／通常の状態にする。現在の状態と同じなら何もしない（二重反転の防止） */
  setReversed(menu, want) {
    const m = menu;
    const dom = m.dom;
    const current = this.reversed.has(menu);
    if (!dom || current === want) return;
    if (!dom.isConnected && want) return;
    const items = m.items;
    if (!Array.isArray(items)) return;
    if (!reverseMenuDom(dom)) return;
    const sorted = sortItemsByDom(items, dom);
    if (!sorted) {
      reverseMenuDom(dom);
      return;
    }
    const selectedItem = typeof m.selected === "number" ? items[m.selected] : void 0;
    items.splice(0, items.length, ...sorted);
    if (selectedItem !== void 0) m.selected = items.indexOf(selectedItem);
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
  pruneClosed() {
    this.reversed.forEach((menu) => {
      const dom = menu.dom;
      if (!dom || !dom.isConnected) this.reversed.delete(menu);
    });
  }
};
function syncItemsToDom(menu, menuEl) {
  const m = menu;
  const items = m.items;
  if (!Array.isArray(items)) return;
  const sorted = sortItemsByDom(items, menuEl);
  if (!sorted) return;
  const selectedItem = typeof m.selected === "number" ? items[m.selected] : void 0;
  items.splice(0, items.length, ...sorted);
  if (selectedItem !== void 0) m.selected = items.indexOf(selectedItem);
}
function scrollToEnd(menuEl) {
  const candidates = [menuEl, ...Array.from(menuEl.querySelectorAll(":scope > *"))];
  for (const el of candidates) {
    if (el.scrollHeight > el.clientHeight + 1) el.scrollTop = el.scrollHeight;
  }
}
function asElement(target) {
  const el = target;
  return el && typeof el.closest === "function" ? el : null;
}

// src/escape.ts
var import_state3 = require("@codemirror/state");
var import_view4 = require("@codemirror/view");
var POPUP_SELECTOR = ".suggestion-container, .modal-container, .menu";
var CLOSABLE_SELECTOR = `${POPUP_SELECTOR}, .document-search-container`;
function escapeExtension(onEscape) {
  return import_state3.Prec.lowest(import_view4.keymap.of([{ key: "Escape", run: onEscape }]));
}
var EscapeGuard = class {
  constructor(doc) {
    this.doc = doc;
    this.event = null;
    this.closedAt = -Infinity;
    this.win = doc.defaultView;
    this.observer = new this.win.MutationObserver((records) => this.check(records));
    this.observer.observe(doc.body, { childList: true, subtree: true });
  }
  disconnect() {
    this.observer.disconnect();
  }
  /** keydown のキャプチャ段階（エディタより先）で呼ぶ */
  begin(evt) {
    this.event = evt.key === "Escape" ? evt : null;
  }
  /** この Esc を、閲覧モードに戻る操作として扱ってよいか */
  allows(evt = this.event) {
    if (!evt || evt.key !== "Escape") return false;
    if (evt.isComposing || evt.keyCode === 229) return false;
    if (evt.shiftKey || evt.ctrlKey || evt.metaKey || evt.altKey) return false;
    if (this.doc.querySelector(POPUP_SELECTOR)) return false;
    this.check(this.observer.takeRecords());
    return this.closedAt < evt.timeStamp;
  }
  check(records) {
    for (const record of records) {
      for (const node of Array.from(record.removedNodes)) {
        if (node.nodeType === 1 && node.matches(CLOSABLE_SELECTOR)) {
          this.closedAt = this.win.performance.now();
          return;
        }
      }
    }
  }
};

// src/main.ts
var TRIPLE_CLICK_WAIT = 350;
var INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "input",
  "textarea",
  "select",
  "option",
  "label",
  "summary",
  "iframe",
  "video",
  "audio",
  "[contenteditable='true']",
  "[role='button']",
  ".clickable-icon",
  ".collapse-indicator",
  ".heading-collapse-indicator",
  ".list-collapse-indicator",
  ".callout-fold",
  ".task-list-item-checkbox",
  ".copy-code-button",
  ".metadata-container",
  ".frontmatter-container",
  ".internal-query",
  ".block-language-dataview",
  ".footnote-backref"
].join(",");
var LINK_SELECTOR = "a.internal-link, a.external-link";
var CODE_SELECTOR = "code, pre, .HyperMD-codeblock";
var ClickEditPlugin = class extends import_obsidian10.Plugin {
  constructor() {
    super(...arguments);
    this.settings = { ...DEFAULT_SETTINGS };
    this.pendingTimer = null;
    this.pendingClick = null;
    /** 閲覧モードの各セクション要素と、その描画コンテキスト（行番号の取得に使う） */
    this.sectionContexts = /* @__PURE__ */ new WeakMap();
    /** ウィンドウ（ポップアウトを含む）ごとの Esc の判定 */
    this.escapeGuards = /* @__PURE__ */ new WeakMap();
    /** 連続したクリックの 1 回目がリンクだったか */
    this.startedOnLink = false;
    /** data.json への書き込みを順番に行うための待ち行列 */
    this.saveQueue = Promise.resolve();
  }
  async onload() {
    this.lastLink = new LastLinkHighlighter(this.app, () => this.settings, () => this.saveSettings());
    this.linkEdit = new LinkEditor(this.app, () => this.settings, (view, pos) => this.lastLink.rememberAt(view, pos));
    await this.loadSettings();
    this.addSettingTab(new ClickEditSettingTab(this.app, this));
    this.registerMarkdownPostProcessor((el, ctx) => {
      this.sectionContexts.set(el, ctx);
      this.lastLink.processSection(el, ctx);
    });
    this.app.workspace.onLayoutReady(() => {
      this.app.workspace.iterateAllLeaves((leaf) => {
        const view = leaf.view;
        if (view instanceof import_obsidian10.MarkdownView && view.getMode() === "preview") {
          view.previewMode.rerender(true);
        }
      });
    });
    this.registerDocument(document);
    this.registerEditorExtension(escapeExtension((cm) => this.onEditorEscape(cm)));
    new AdaptiveMenuOrder(
      () => this.settings.adaptiveMenuOrder,
      () => {
        var _a;
        return parsePinnedTitles((_a = this.settings.pinnedMenuItems) != null ? _a : "");
      }
    ).attach(this);
    new FileOpener(this.app, () => this.settings).attach(this);
    new RecentTabSwitcher(this.app, () => this.settings).attach(this);
    this.lastLink.attach(this);
    this.linkEdit.attach(this);
    new FoldController(this.app, () => this.settings).attach(this);
    this.registerEvent(
      this.app.workspace.on("window-open", (win) => this.registerDocument(win.doc))
    );
    this.registerEvent(
      this.app.workspace.on("editor-menu", (menu, editor, info) => {
        if (!this.settings.exitMenuItem && !this.settings.deleteLineMenuItem) return;
        if (!(info instanceof import_obsidian10.MarkdownView) || info.getMode() !== "source") return;
        this.addTopMenuItems(menu, editor, info);
      })
    );
  }
  onunload() {
    this.clearPending();
  }
  /** 同期などで data.json が外部から変更されたときに、Obsidian が呼び出す */
  async onExternalSettingsChange() {
    await this.loadSettings(true);
    this.linkEdit.refresh();
  }
  /** @param merge リンクの記録を、読み込み済みのものと統合する */
  async loadSettings(merge = false) {
    var _a;
    const { lastClickedLinks, ...saved } = (_a = await this.loadData()) != null ? _a : {};
    Object.assign(this.settings, DEFAULT_SETTINGS, saved);
    this.settings.openFileExtensions = loadExtensionMap(this.settings.openFileExtensions);
    this.settings.tabHistoryLimit = normalizeHistoryLimit(this.settings.tabHistoryLimit);
    this.settings.lastLinkColor = normalizeColor(this.settings.lastLinkColor);
    this.settings.lastLinkStyle = normalizeStyle(this.settings.lastLinkStyle);
    this.settings.linkEditHoverDelay = normalizeHoverDelay(this.settings.linkEditHoverDelay);
    this.lastLink.load(lastClickedLinks, merge);
  }
  saveSettings() {
    const write = () => this.saveData({ ...this.settings, lastClickedLinks: this.lastLink.serialize() });
    const result = this.saveQueue.then(write);
    this.saveQueue = result.catch(() => void 0);
    return result;
  }
  registerDocument(doc) {
    this.registerDomEvent(doc, "click", (evt) => this.onClick(evt));
    this.registerDomEvent(doc, "mousedown", (evt) => this.onMouseDown(evt), { capture: true });
    this.registerDomEvent(doc, "click", (evt) => this.onLinkClick(evt), { capture: true });
    this.registerDomEvent(doc, "auxclick", (evt) => this.lastLink.handleClick(evt), { capture: true });
    const guard = new EscapeGuard(doc);
    this.escapeGuards.set(doc, guard);
    this.register(() => guard.disconnect());
    this.registerDomEvent(doc, "keydown", (evt) => guard.begin(evt), { capture: true });
    this.registerDomEvent(doc, "keydown", (evt) => this.onKeyDown(evt, guard));
  }
  // ------------------------------------------------------------------
  // 閲覧モード → 編集モード
  // ------------------------------------------------------------------
  onMouseDown(evt) {
    this.lastLink.handleMouseDown(evt);
    this.linkEdit.handleMouseDown(evt);
  }
  onLinkClick(evt) {
    if (this.linkEdit.isCaretClick(evt)) {
      this.startedOnLink = false;
      evt.stopPropagation();
      return;
    }
    if (evt.detail < 2) {
      const target = evt.target;
      this.startedOnLink = typeof (target == null ? void 0 : target.closest) === "function" && !!target.closest(LINK_SELECTOR);
      if (this.startedOnLink) this.clearPending();
    }
    this.lastLink.handleClick(evt);
  }
  onClick(evt) {
    var _a;
    if (evt.button !== 0 || evt.detail < 2) return;
    if (this.startedOnLink && this.settings.ignoreInteractive) return;
    if (evt.shiftKey || evt.ctrlKey || evt.metaKey || evt.altKey) return;
    const s = this.settings;
    if (!s.doubleClickToEdit && !s.tripleClickForSource) return;
    const target = evt.target;
    if (!target || typeof target.closest !== "function") return;
    const view = this.findPreviewView(target);
    if (!view) {
      this.clearPending();
      return;
    }
    if (s.ignoreInteractive && target.closest(INTERACTIVE_SELECTOR)) return;
    if (s.ignoreCodeBlocks && target.closest(CODE_SELECTOR)) return;
    if (evt.detail === 2) {
      const click = this.captureClick(view, evt);
      if (s.tripleClickForSource) {
        this.clearPending();
        this.pendingClick = click;
        this.pendingTimer = window.setTimeout(() => {
          this.pendingTimer = null;
          this.pendingClick = null;
          if (s.doubleClickToEdit) void this.enterEdit(view, click, s.editMode === "source");
        }, TRIPLE_CLICK_WAIT);
      } else {
        void this.enterEdit(view, click, s.editMode === "source");
      }
    } else if (evt.detail === 3 && s.tripleClickForSource) {
      const click = (_a = this.pendingClick) != null ? _a : this.captureClick(view, evt);
      this.clearPending();
      void this.enterEdit(view, click, true);
    }
  }
  clearPending() {
    if (this.pendingTimer !== null) window.clearTimeout(this.pendingTimer);
    this.pendingTimer = null;
    this.pendingClick = null;
  }
  /** target を含む、閲覧モードの MarkdownView を探す */
  findPreviewView(target) {
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const view = leaf.view;
      if (!(view instanceof import_obsidian10.MarkdownView)) continue;
      if (view.getMode() !== "preview") continue;
      if (view.previewMode.containerEl.contains(target)) return view;
    }
    return null;
  }
  /**
   * クリックされた位置を Markdown 上の行・列に変換する。
   *
   * 行は公開 API getSectionInfo で得たブロックの先頭行と、リスト項目の data-line
   * （リスト先頭からの行オフセット）から決める。列は、その行範囲の中だけで
   * 描画テキストとソースを照合して求める。
   */
  captureClick(view, evt) {
    const contentTop = view.containerEl.getBoundingClientRect().top;
    const info = { pos: null, exact: false, anchorY: evt.clientY - contentTop };
    const target = evt.target;
    try {
      const found = this.findSection(view, target);
      if (!found) {
        console.debug("ClickEdit: section info not found");
        return info;
      }
      const { el: sectionEl } = found;
      const allLines = found.text.split("\n");
      const last = allLines.length - 1;
      const clamp = (n) => Math.max(0, Math.min(n, last));
      const sectionStart = clamp(found.lineStart);
      const sectionEnd = Math.max(sectionStart, clamp(found.lineEnd));
      const { rangeStart, rangeEnd, textRoot } = itemRange(sectionEl, target, sectionStart, sectionEnd);
      info.pos = { line: rangeStart, ch: 0 };
      const caret = this.caretFromPoint(target.ownerDocument, evt.clientX, evt.clientY);
      if (caret && textRoot.contains(caret.node)) {
        const { before, all } = renderedText(textRoot, caret.node, caret.offset);
        const pos = locateNear(allLines, rangeStart, rangeEnd, before, all, caret.after, 0);
        if (pos && pos.line >= rangeStart && pos.line <= rangeEnd) {
          info.pos = pos;
          info.exact = true;
          if (caret.rect) info.anchorY = (caret.rect.top + caret.rect.bottom) / 2 - contentTop;
        }
      }
      if (!info.exact) {
        const first = this.firstLineRect(textRoot);
        if (first) info.anchorY = (first.top + first.bottom) / 2 - contentTop;
      }
      console.debug(
        "ClickEdit: section",
        sectionStart,
        "-",
        sectionEnd,
        "range",
        rangeStart,
        "-",
        rangeEnd,
        "-> cursor",
        info.pos,
        info.exact ? "(exact)" : "(line only)",
        "anchorY",
        Math.round(info.anchorY)
      );
    } catch (e) {
      console.warn("ClickEdit: failed to locate click position", e);
    }
    return info;
  }
  /**
   * クリックした要素を含む閲覧モードのセクションと、その行範囲を
   * 公開 API（MarkdownPostProcessorContext.getSectionInfo）で求める。
   */
  findSection(view, target) {
    var _a;
    const container = view.previewMode.containerEl;
    const path = (_a = view.file) == null ? void 0 : _a.path;
    for (let n = target; n && n !== container; n = n.parentElement) {
      const ctx = this.sectionContexts.get(n);
      if (!ctx) continue;
      if (path && ctx.sourcePath !== path) continue;
      const sec = ctx.getSectionInfo(n);
      if (!sec) continue;
      if (path && sec.text !== view.data) continue;
      return { el: n, lineStart: sec.lineStart, lineEnd: sec.lineEnd, text: sec.text };
    }
    return null;
  }
  /**
   * 座標にある文字を求める。
   * offset はクリックした文字の直前、after は文字の右半分をクリックしたかどうか。
   */
  caretFromPoint(doc, x, y) {
    let node = null;
    let offset = 0;
    const d = doc;
    if (typeof d.caretRangeFromPoint === "function") {
      const r = d.caretRangeFromPoint(x, y);
      if (r) {
        node = r.startContainer;
        offset = r.startOffset;
      }
    } else if (typeof d.caretPositionFromPoint === "function") {
      const p = d.caretPositionFromPoint(x, y);
      if (p) {
        node = p.offsetNode;
        offset = p.offset;
      }
    }
    if (!node) return null;
    if (node.nodeType !== Node.TEXT_NODE) return { node, offset, after: false };
    const len = node.length;
    const range = doc.createRange();
    for (const i of [offset, offset - 1]) {
      if (i < 0 || i >= len) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      for (const rect of Array.from(range.getClientRects())) {
        if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
          return { node, offset: i, after: x > rect.left + rect.width / 2, rect };
        }
      }
    }
    if (offset >= len && len > 0) return { node, offset: len - 1, after: true };
    return { node, offset, after: false };
  }
  /** 要素内の最初のテキスト行の矩形 */
  firstLineRect(root) {
    var _a;
    const doc = root.ownerDocument;
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!((_a = n.nodeValue) != null ? _a : "").trim()) continue;
      const range = doc.createRange();
      range.selectNodeContents(n);
      const rect = Array.from(range.getClientRects()).find((r) => r.height > 0);
      if (rect) return rect;
    }
    return null;
  }
  /** クリック情報と設定から、カーソルを置く位置を求める */
  targetCursor(lines, click) {
    const pos = click.pos;
    if (!pos || !lines.length) return null;
    const line = Math.max(0, Math.min(pos.line, lines.length - 1));
    const len = lines[line].length;
    let ch;
    switch (this.settings.cursorPosition) {
      case "line-start":
        ch = 0;
        break;
      case "click":
        ch = click.exact ? Math.min(pos.ch, len) : len;
        break;
      case "line-end":
      default:
        ch = len;
    }
    const anchorCh = click.exact ? Math.min(pos.ch, len) : 0;
    return { line, ch, anchorCh };
  }
  /** 編集モードに切り替え、カーソルとスクロール位置を反映する */
  async enterEdit(view, click, source) {
    var _a, _b;
    if (view.getMode() !== "preview") return;
    (_a = view.containerEl.ownerDocument.getSelection()) == null ? void 0 : _a.removeAllRanges();
    const target = this.targetCursor(view.data.split("\n"), click);
    const leaf = view.leaf;
    const vs = leaf.getViewState();
    const eState = target ? { cursor: { from: { line: target.line, ch: target.ch }, to: { line: target.line, ch: target.ch } } } : void 0;
    await leaf.setViewState({ ...vs, state: { ...(_b = vs.state) != null ? _b : {}, mode: "source", source } }, eState);
    if (leaf.view !== view || view.getMode() !== "source") return;
    this.placeCursor(view, click);
  }
  placeCursor(view, click) {
    var _a;
    const editor = view.editor;
    const lineCount = () => editor.lineCount();
    const compute = () => {
      const lines = [];
      for (let i = 0; i < lineCount(); i++) lines.push(editor.getLine(i));
      return this.targetCursor(lines, click);
    };
    const target = compute();
    if (!target) {
      editor.focus();
      return;
    }
    const { line, ch, anchorCh } = target;
    const cmOf = () => {
      const cm = editor.cm;
      return cm && cm.state && cm.state.doc.lines > line ? cm : null;
    };
    const positions = (cm) => {
      const lineInfo = cm.state.doc.line(line + 1);
      return {
        head: lineInfo.from + Math.min(ch, lineInfo.length),
        anchor: lineInfo.from + Math.min(anchorCh, lineInfo.length)
      };
    };
    const apply = (scroll) => {
      const cm = cmOf();
      if (cm) {
        const { head, anchor } = positions(cm);
        const margin = Math.max(0, click.anchorY - this.scrollerOffset(view, cm) - cm.defaultLineHeight / 2);
        cm.dispatch({
          selection: { anchor: head },
          effects: scroll ? import_view5.EditorView.scrollIntoView(anchor, { y: "start", yMargin: margin }) : []
        });
        if (!cm.hasFocus) cm.focus();
        return;
      }
      editor.setCursor({ line, ch });
      if (scroll) editor.scrollIntoView({ from: { line, ch: 0 }, to: { line, ch } }, true);
      editor.focus();
    };
    const isPlaced = () => {
      const cur = editor.getCursor();
      return cur.line === line && cur.ch === ch;
    };
    const doc = view.containerEl.ownerDocument;
    const win = (_a = doc.defaultView) != null ? _a : window;
    const started = Date.now();
    const DURATION = 2500;
    let done = false;
    const stopEvents = ["keydown", "mousedown", "wheel", "touchstart"];
    const stop = (evt) => {
      if (done) return;
      done = true;
      for (const type of stopEvents) doc.removeEventListener(type, stop, true);
      console.debug("ClickEdit: scroll alignment stopped", evt ? evt.type : "timeout", Date.now() - started, "ms");
    };
    for (const type of stopEvents) doc.addEventListener(type, stop, true);
    apply(true);
    let misses = 0;
    const tick = () => {
      if (done) return;
      if (view.getMode() !== "source" || Date.now() - started > DURATION) return stop();
      if (!isPlaced()) {
        console.debug("ClickEdit: cursor was moved, re-applying");
        apply(true);
      }
      const cm = cmOf();
      if (!cm) {
        win.requestAnimationFrame(tick);
        return;
      }
      cm.requestMeasure({
        read: (v) => {
          var _a2, _b;
          const { head, anchor } = positions(v);
          return {
            a: (_a2 = v.coordsAtPos(anchor, 1)) != null ? _a2 : v.coordsAtPos(anchor, -1),
            h: (_b = v.coordsAtPos(head, 1)) != null ? _b : v.coordsAtPos(head, -1),
            contentTop: view.containerEl.getBoundingClientRect().top,
            scroller: v.scrollDOM.getBoundingClientRect()
          };
        },
        write: ({ a, h, contentTop, scroller }, v) => {
          if (done) return;
          if (!a) {
            if (++misses <= 5) win.requestAnimationFrame(() => !done && apply(true));
            return;
          }
          const delta = (a.top + a.bottom) / 2 - contentTop - click.anchorY;
          if (Math.abs(delta) >= 1) {
            const before = v.scrollDOM.scrollTop;
            v.scrollDOM.scrollTop = before + delta;
            console.debug(
              "ClickEdit: align scroll",
              Math.round(delta),
              "px",
              Date.now() - started,
              "ms",
              v.scrollDOM.scrollTop === before ? "(cannot scroll further)" : ""
            );
            return;
          }
          if (h && (h.top < scroller.top || h.bottom > scroller.bottom)) {
            const { head } = positions(v);
            win.requestAnimationFrame(
              () => v.dispatch({ effects: import_view5.EditorView.scrollIntoView(head, { y: "nearest", yMargin: 24 }) })
            );
            stop();
          }
        }
      });
      win.requestAnimationFrame(tick);
    };
    win.requestAnimationFrame(tick);
  }
  /** タブ全体の上端からエディタのスクロール領域上端までの距離 */
  scrollerOffset(view, cm) {
    return cm.scrollDOM.getBoundingClientRect().top - view.containerEl.getBoundingClientRect().top;
  }
  // ------------------------------------------------------------------
  // 編集モード → 閲覧モード
  // ------------------------------------------------------------------
  /** エディタ内の Esc。ほかの Esc の処理（選択の解除など）が何もしなかったときだけ呼ばれる */
  onEditorEscape(cm) {
    const guard = this.escapeGuards.get(cm.dom.ownerDocument);
    if (!guard || !guard.allows()) return false;
    return this.escapeToReading(cm.contentDOM);
  }
  /** エディタ以外（プロパティ欄など）にフォーカスがあるときの Esc */
  onKeyDown(evt, guard) {
    if (evt.key !== "Escape" || evt.defaultPrevented || !guard.allows(evt)) return;
    if (this.escapeToReading(evt.target)) evt.preventDefault();
  }
  /** target を含む編集中のノートを閲覧モードに戻す。対象外なら何もせず false を返す */
  escapeToReading(target) {
    var _a, _b;
    if (!this.settings.escapeToReading) return false;
    const view = this.app.workspace.getActiveViewOfType(import_obsidian10.MarkdownView);
    if (!view || view.getMode() !== "source") return false;
    if (!target || !view.contentEl.contains(target)) return false;
    if ((_b = (_a = this.app.vault).getConfig) == null ? void 0 : _b.call(_a, "vimMode")) return false;
    void this.exitEdit(view);
    return true;
  }
  async exitEdit(view) {
    var _a;
    if (view.getMode() !== "source") return;
    const leaf = view.leaf;
    const vs = leaf.getViewState();
    await leaf.setViewState({ ...vs, state: { ...(_a = vs.state) != null ? _a : {}, mode: "preview" } });
  }
  // ------------------------------------------------------------------
  // 右クリックメニュー
  // ------------------------------------------------------------------
  /** 右クリックメニューの先頭に「編集モードを終了」「行を削除」を追加する */
  addTopMenuItems(menu, editor, view) {
    var _a, _b;
    const s = t();
    const items = [];
    if (this.settings.exitMenuItem) {
      menu.addItem((item) => {
        items.push(item);
        item.setTitle(s.exitMenuItem).setIcon("book-open").setSection("clickedit").onClick(() => void this.exitEdit(view));
      });
    }
    if (this.settings.deleteLineMenuItem) {
      menu.addItem((item) => {
        items.push(item);
        item.setTitle(s.deleteLineMenuItem).setIcon("trash-2").setWarning(true).setSection("clickedit").onClick(() => this.deleteLines(editor));
      });
    }
    if (!items.length) return;
    for (const item of items) (_b = (_a = item.dom) == null ? void 0 : _a.classList) == null ? void 0 : _b.add(OWN_ITEM_CLASS);
    const m = menu;
    if (Array.isArray(m.items)) {
      const list = m.items;
      for (const item of items) {
        const i = list.indexOf(item);
        if (i >= 0) list.splice(i, 1);
      }
      list.unshift(...items);
    }
    if (Array.isArray(m.sections) && !m.sections.includes("clickedit")) {
      m.sections.unshift("clickedit");
    }
    window.setTimeout(() => {
      const doms = items.map((item) => item.dom).filter((d) => !!d && !!d.parentElement);
      if (!doms.length) return;
      const menuEl = doms[0].closest(".menu");
      const reversed = !!menuEl && menuEl.classList.contains(REVERSED_CLASS);
      placeOwnItems(doms, reversed);
      if (menuEl) syncItemsToDom(menu, menuEl);
    }, 0);
  }
  /**
   * カーソル（または選択範囲）がある行を削除する。
   * Ctrl+Shift+K と同じ Obsidian のコマンドを実行し、無ければ自前で削除する。
   */
  deleteLines(editor) {
    var _a;
    const commands = this.app.commands;
    if ((_a = commands == null ? void 0 : commands.executeCommandById) == null ? void 0 : _a.call(commands, "editor:delete-paragraph")) {
      this.moveCursorToLineEnd(editor);
      return;
    }
    const sels = editor.listSelections();
    const ranges = sels.map((sel) => {
      const a = Math.min(sel.anchor.line, sel.head.line);
      const b = Math.max(sel.anchor.line, sel.head.line);
      return { from: a, to: b };
    }).sort((x, y) => y.from - x.from);
    const last = editor.lastLine();
    for (const { from, to } of ranges) {
      if (to < last) {
        editor.replaceRange("", { line: from, ch: 0 }, { line: to + 1, ch: 0 });
      } else if (from > 0) {
        editor.replaceRange(
          "",
          { line: from - 1, ch: editor.getLine(from - 1).length },
          { line: to, ch: editor.getLine(to).length }
        );
      } else {
        editor.replaceRange("", { line: 0, ch: 0 }, { line: to, ch: editor.getLine(to).length });
      }
    }
    this.moveCursorToLineEnd(editor);
  }
  /**
   * 削除後、カーソルがある行の行末へカーソルを移動する。
   * その行が空行の場合は、すぐ上の内容がある行の行末へ移動する。
   */
  moveCursorToLineEnd(editor) {
    let line = Math.min(editor.getCursor().line, editor.lastLine());
    const isBlank = (l) => editor.getLine(l).trim() === "";
    if (isBlank(line)) {
      let prev = line - 1;
      while (prev >= 0 && isBlank(prev)) prev--;
      if (prev >= 0) line = prev;
    }
    editor.setCursor({ line, ch: editor.getLine(line).length });
    editor.focus();
  }
};
