/**
 * サイドバーのパネル（ファイルエクスプローラー・タグ・検索結果・ブックマーク）の折りたたみ。
 *
 * パネルの項目を操作する公開 API はないため、各ビューの内部オブジェクトを使う。DOM は操作しない。
 * 必要なメンバーがない場合は対象外として扱い、エラーにはしない。
 *
 * 操作対象とするパネルの種類は Collapse All（Nathan Smith, MIT License）に合わせている。
 * https://github.com/nathonius/obsidian-collapse-all
 * 同プラグインが使う view.tree.setCollapseAll は、「すべて折りたたみ済み」という内部の記録と実際の状態が
 * ずれていると何もしないため、ここでは項目を 1 つずつ調べて操作する。
 */
import { App, TFolder, View, WorkspaceLeaf } from "obsidian";

export type PanelType = "file-explorer" | "tag" | "search" | "bookmarks";
export const PANEL_TYPES: PanelType[] = ["file-explorer", "tag", "search", "bookmarks"];

interface TreeItem {
	collapsed: boolean;
	collapsible?: boolean;
	setCollapsed(collapsed: boolean, animate: boolean): unknown;
	vChildren?: { children?: unknown[] };
	/** ファイルエクスプローラーの項目のみ */
	file?: unknown;
	sort?: () => void;
}

interface Tree {
	infinityScroll?: { rootEl?: { vChildren?: { children?: unknown[]; setChildren?: (items: unknown[]) => void } } };
	isAllCollapsed?: boolean;
	setAllCollapsed?: (collapsed: boolean) => void;
	handleCollapseAll?: (collapsed: boolean) => void;
	loadFolds?: () => void;
	selectedDoms?: Set<TreeItem>;
	focusedItem?: TreeItem | null;
	activeDom?: TreeItem | null;
}

interface SearchDom {
	collapseAll?: boolean;
	setCollapseAll(collapsed: boolean): void;
	vChildren?: { children?: { collapsed?: boolean }[] };
}

interface PanelView extends View {
	tree?: Tree;
	dom?: SearchDom;
	fileItems?: Record<string, TreeItem>;
	ready?: boolean;
	revealInFolder?: (file: unknown) => void;
	getSortedFolderItems?: (folder: TFolder) => unknown[];
}

function isTreeItem(item: unknown): item is TreeItem {
	const i = item as Partial<TreeItem> | null | undefined;
	return !!i && typeof i.setCollapsed === "function" && typeof i.collapsed === "boolean" && i.collapsible !== false;
}

/** パネルのビュー。裏にあって未読み込みの場合は読み込む */
export async function panelViews(app: App, type: PanelType): Promise<PanelView[]> {
	const views: PanelView[] = [];
	for (const leaf of app.workspace.getLeavesOfType(type)) {
		if (!(await loadLeaf(leaf))) continue;
		const view = leaf.view as PanelView;
		if (type === "file-explorer") buildHiddenTree(app, view);
		views.push(view);
	}
	return views;
}

async function loadLeaf(leaf: WorkspaceLeaf): Promise<boolean> {
	if (!leaf.isDeferred) return true;
	if (typeof leaf.loadIfDeferred !== "function") return false;
	await leaf.loadIfDeferred();
	// タグとブックマークの一覧は、読み込みの少し後に作られる
	await new Promise((resolve) => window.setTimeout(resolve, 50));
	return !leaf.isDeferred;
}

/**
 * ファイルエクスプローラーは、画面に表示されるまで一覧を組み立てない。裏にあるまま操作すると、保存されている
 * フォルダの開閉状態が復元されないうえ、空の状態で上書き保存されてしまう。
 * そこで、一覧がまだなければ、本体が表示時に行うのと同じ手順で組み立てて状態を復元する。
 */
function buildHiddenTree(app: App, view: PanelView): void {
	const { tree, fileItems } = view;
	const root = tree?.infinityScroll?.rootEl?.vChildren;
	if (!tree || !fileItems || !root || root.children?.length || view.ready === false) return;
	if (typeof root.setChildren !== "function" || typeof view.getSortedFolderItems !== "function") return;
	for (const item of Object.values(fileItems)) if (item.file instanceof TFolder) item.sort?.();
	root.setChildren(view.getSortedFolderItems(app.vault.getRoot()));
	tree.loadFolds?.();
}

// ---- 対象外フォルダ ----

/**
 * 対象外フォルダの判定関数を作る。1 行に 1 つずつ指定する。
 * 「attachments」のような名前だけの指定は、どの階層にあるフォルダにも一致する。
 * 「資料/画像」のように / を含む指定は、Vault の最上位からのパスとして扱う（先頭の / で最上位のみを表せる）。
 */
export function excludeMatcher(setting: string): (path: string) => boolean {
	const names = new Set<string>();
	const paths = new Set<string>();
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

// ---- ファイルエクスプローラー ----

export type FolderVisitor = (item: TreeItem, folder: TFolder, depth: number) => void;

/**
 * folder の下にあるフォルダを順に処理する（folder 自身は含まない）。depth は folder の直下を 1 とする。
 * 対象外フォルダは、その中も含めて飛ばす。
 */
function walkFolders(view: PanelView, folder: TFolder, isExcluded: (path: string) => boolean, visit: FolderVisitor): void {
	const items = view.fileItems ?? {};
	const pending: { folder: TFolder; depth: number }[] = [{ folder, depth: 0 }];
	for (let next = pending.pop(); next; next = pending.pop()) {
		for (const child of next.folder.children) {
			if (!(child instanceof TFolder) || isExcluded(child.path)) continue;
			const depth = next.depth + 1;
			const item = items[child.path];
			if (isTreeItem(item)) visit(item, child, depth);
			pending.push({ folder: child, depth });
		}
	}
}

/**
 * root 配下のフォルダを、should が返す状態（true: 折りたたむ / false: 展開 / null: 変更しない）にする。
 * root が最上位でなければ、root 自身も depth 0 として対象にする（明示的に選ばれたフォルダなので対象外指定は適用しない）。
 */
export function setFolders(
	view: PanelView,
	root: TFolder,
	isExcluded: (path: string) => boolean,
	should: (folder: TFolder, depth: number) => boolean | null
): void {
	const apply = (item: TreeItem, folder: TFolder, depth: number) => {
		const collapsed = should(folder, depth);
		if (collapsed !== null) setCollapsed(item, collapsed);
	};
	const self = view.fileItems?.[root.path];
	if (!root.isRoot() && isTreeItem(self)) apply(self, root, 0);
	walkFolders(view, root, isExcluded, apply);
	syncButton(view);
}

export function anyFolderExpanded(view: PanelView, root: TFolder, isExcluded: (path: string) => boolean): boolean {
	let found = false;
	walkFolders(view, root, isExcluded, (item) => (found = found || !item.collapsed));
	return found;
}

export function expandAncestors(view: PanelView, folder: TFolder | null): void {
	for (let f = folder; f && !f.isRoot(); f = f.parent) {
		const item = view.fileItems?.[f.path];
		if (isTreeItem(item)) setCollapsed(item, false);
	}
	syncButton(view);
}

/** 選択中のフォルダ。ファイルを選択している場合はその親フォルダ */
export function selectedFolders(view: PanelView): TFolder[] {
	const tree = view.tree;
	if (!tree) return [];
	const items = tree.selectedDoms?.size ? [...tree.selectedDoms] : [tree.focusedItem ?? tree.activeDom];
	const folders = new Set<TFolder>();
	for (const item of items) {
		const file = item?.file as { parent?: TFolder | null; vault?: unknown } | undefined;
		if (!file) continue;
		const folder = file instanceof TFolder ? file : file.parent;
		if (folder) folders.add(folder);
	}
	return [...folders];
}

// ---- 各パネル共通 ----

function setCollapsed(item: TreeItem, collapsed: boolean): void {
	if (item.collapsed !== collapsed) void item.setCollapsed(collapsed, false);
}

function treeItems(view: PanelView): TreeItem[] {
	const found: TreeItem[] = [];
	const pending: unknown[] = [...(view.tree?.infinityScroll?.rootEl?.vChildren?.children ?? [])];
	for (let item = pending.pop(); item; item = pending.pop()) {
		if (isTreeItem(item)) found.push(item);
		const children = (item as TreeItem).vChildren?.children;
		if (children) for (const child of children) pending.push(child);
	}
	return found;
}

/** パネル上部の「すべて折りたたむ／展開」ボタンの表示を、実際の状態に合わせる */
function syncButton(view: PanelView): void {
	const tree = view.tree;
	if (!tree || typeof tree.isAllCollapsed !== "boolean") return;
	const collapsed = treeItems(view).every((item) => item.collapsed);
	if (tree.isAllCollapsed === collapsed) return;
	if (typeof tree.setAllCollapsed === "function") {
		tree.setAllCollapsed(collapsed);
	} else {
		tree.isAllCollapsed = collapsed;
		tree.handleCollapseAll?.(collapsed);
	}
}

/** タグ・ブックマーク・検索結果をすべて折りたたむ／展開する */
export function setPanel(app: App, view: PanelView, collapsed: boolean): void {
	if (view.tree) {
		for (const item of treeItems(view)) setCollapsed(item, collapsed);
		syncButton(view);
	} else if (typeof view.dom?.setCollapseAll === "function") {
		view.dom.setCollapseAll(collapsed);
		void app.workspace.requestSaveLayout();
	}
}

export function anyExpanded(view: PanelView): boolean {
	if (view.tree) return treeItems(view).some((item) => !item.collapsed);
	const dom = view.dom;
	const results = dom?.vChildren?.children ?? [];
	// 結果がないときは、次の検索に適用される設定の状態で判断する
	return results.length ? results.some((r) => r.collapsed === false) : dom?.collapseAll === false;
}
