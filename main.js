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
var import_obsidian2 = require("obsidian");
var import_view = require("@codemirror/view");

// src/settings.ts
var import_obsidian = require("obsidian");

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
  deleteLineMenuItem: "Delete line"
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
  deleteLineMenuItem: "\u884C\u3092\u524A\u9664"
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
  deleteLineMenuItem: true
};
var ClickEditSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    const s = t();
    const settings = this.plugin.settings;
    containerEl.empty();
    const toggle = (name, desc, key) => new import_obsidian.Setting(containerEl).setName(name).setDesc(desc).addToggle(
      (tg) => tg.setValue(settings[key]).onChange(async (v) => {
        settings[key] = v;
        await this.plugin.saveSettings();
      })
    );
    toggle(s.doubleClickName, s.doubleClickDesc, "doubleClickToEdit");
    toggle(s.tripleClickName, s.tripleClickDesc, "tripleClickForSource");
    toggle(s.escapeName, s.escapeDesc, "escapeToReading");
    new import_obsidian.Setting(containerEl).setName(s.editModeName).setDesc(s.editModeDesc).addDropdown(
      (dd) => dd.addOption("live", s.editModeLive).addOption("source", s.editModeSource).setValue(settings.editMode).onChange(async (v) => {
        settings.editMode = v;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName(s.cursorName).setDesc(s.cursorDesc).addDropdown(
      (dd) => dd.addOption("line-start", s.cursorLineStart).addOption("line-end", s.cursorLineEnd).addOption("click", s.cursorClick).setValue(settings.cursorPosition).onChange(async (v) => {
        settings.cursorPosition = v;
        await this.plugin.saveSettings();
      })
    );
    toggle(s.ignoreCodeName, s.ignoreCodeDesc, "ignoreCodeBlocks");
    toggle(s.ignoreInteractiveName, s.ignoreInteractiveDesc, "ignoreInteractive");
    toggle(s.exitMenuName, s.exitMenuDesc, "exitMenuItem");
    toggle(s.deleteLineMenuName, s.deleteLineMenuDesc, "deleteLineMenuItem");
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

// src/dom.ts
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
var CODE_SELECTOR = "code, pre, .HyperMD-codeblock";
var ClickEditPlugin = class extends import_obsidian2.Plugin {
  constructor() {
    super(...arguments);
    this.settings = { ...DEFAULT_SETTINGS };
    this.pendingTimer = null;
    this.pendingClick = null;
    /** 閲覧モードの各セクション要素と、その描画コンテキスト（行番号の取得に使う） */
    this.sectionContexts = /* @__PURE__ */ new WeakMap();
  }
  async onload() {
    await this.loadSettings();
    this.addSettingTab(new ClickEditSettingTab(this.app, this));
    this.registerMarkdownPostProcessor((el, ctx) => {
      this.sectionContexts.set(el, ctx);
    });
    this.app.workspace.onLayoutReady(() => {
      this.app.workspace.iterateAllLeaves((leaf) => {
        const view = leaf.view;
        if (view instanceof import_obsidian2.MarkdownView && view.getMode() === "preview") {
          view.previewMode.rerender(true);
        }
      });
    });
    this.registerDocument(document);
    this.registerEvent(
      this.app.workspace.on("window-open", (win) => this.registerDocument(win.doc))
    );
    this.registerEvent(
      this.app.workspace.on("editor-menu", (menu, editor, info) => {
        if (!this.settings.exitMenuItem && !this.settings.deleteLineMenuItem) return;
        if (!(info instanceof import_obsidian2.MarkdownView) || info.getMode() !== "source") return;
        this.addTopMenuItems(menu, editor, info);
      })
    );
  }
  onunload() {
    this.clearPending();
  }
  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  registerDocument(doc) {
    this.registerDomEvent(doc, "click", (evt) => this.onClick(evt));
    this.registerDomEvent(doc, "keydown", (evt) => this.onKeyDown(evt));
  }
  // ------------------------------------------------------------------
  // 閲覧モード → 編集モード
  // ------------------------------------------------------------------
  onClick(evt) {
    var _a;
    if (evt.button !== 0 || evt.detail < 2) return;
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
      if (!(view instanceof import_obsidian2.MarkdownView)) continue;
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
          effects: scroll ? import_view.EditorView.scrollIntoView(anchor, { y: "start", yMargin: margin }) : []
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
              () => v.dispatch({ effects: import_view.EditorView.scrollIntoView(head, { y: "nearest", yMargin: 24 }) })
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
  onKeyDown(evt) {
    var _a, _b;
    if (!this.settings.escapeToReading) return;
    if (evt.key !== "Escape" || evt.defaultPrevented) return;
    if (evt.isComposing || evt.keyCode === 229) return;
    if (evt.shiftKey || evt.ctrlKey || evt.metaKey || evt.altKey) return;
    const view = this.app.workspace.getActiveViewOfType(import_obsidian2.MarkdownView);
    if (!view || view.getMode() !== "source") return;
    const target = evt.target;
    if (!target || !view.contentEl.contains(target)) return;
    if ((_b = (_a = this.app.vault).getConfig) == null ? void 0 : _b.call(_a, "vimMode")) return;
    if (view.containerEl.ownerDocument.querySelector(".suggestion-container, .modal-container")) return;
    evt.preventDefault();
    void this.exitEdit(view);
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
      const parent = doms[0].parentElement;
      let ref = parent.firstElementChild;
      for (const d of doms) {
        if (d !== ref) parent.insertBefore(d, ref);
        ref = d.nextElementSibling;
      }
      const lastDom = doms[doms.length - 1];
      const next = lastDom.nextElementSibling;
      if (next && !next.classList.contains("menu-separator")) {
        const sep = lastDom.ownerDocument.createElement("div");
        sep.className = "menu-separator";
        parent.insertBefore(sep, next);
      }
      for (let i = 0; i < doms.length - 1; i++) {
        const between = doms[i].nextElementSibling;
        if (between === doms[i + 1]) {
          const sep = doms[i].ownerDocument.createElement("div");
          sep.className = "menu-separator";
          parent.insertBefore(sep, doms[i + 1]);
        }
      }
      const last = parent.lastElementChild;
      if (last && !doms.includes(last) && last.classList.contains("menu-separator")) last.remove();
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
