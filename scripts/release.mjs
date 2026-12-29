// GitHub Releases に添付するファイルを release/ に揃える（npm run release）
import { copyFileSync, mkdirSync, readFileSync, rmSync } from "node:fs";

const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const { version, minAppVersion } = json("manifest.json");
if (json("package.json").version !== version) throw new Error("package.json と manifest.json のバージョンが一致しません");
if (json("versions.json")[version] !== minAppVersion) throw new Error(`versions.json に ${version} がありません`);

rmSync("release", { recursive: true, force: true });
mkdirSync("release");
for (const file of ["main.js", "manifest.json", "styles.css"]) copyFileSync(file, `release/${file}`);
console.log(`release/ に v${version} の main.js・manifest.json・styles.css を出力しました`);
