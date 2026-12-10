// Copies the legal text from the app repo, so the website's Terms, Privacy and
// Delete account pages say exactly what the app says.
//
//   npm run legal:sync                       # app repo next to this one: ../getmyhelp
//   npm run legal:sync -- C:/path/to/getmyhelp
//
// Then build, commit src/content/legal.json and release with update.sh.
import { copyFileSync, existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const frontend = join(dirname(fileURLToPath(import.meta.url)), "..");
const appRepo = resolve(process.argv[2] ?? join(frontend, "..", "..", "getmyhelp"));
const source = join(appRepo, "legal", "content.json");
const target = join(frontend, "src", "content", "legal.json");

if (!existsSync(source)) {
  console.error(`Not found: ${source}\nPass the app repo's folder: npm run legal:sync -- <path-to-getmyhelp>`);
  process.exit(1);
}
JSON.parse(readFileSync(source, "utf8")); // refuse to copy a broken file
copyFileSync(source, target);
console.log(`Copied ${source}\n    -> ${target}`);
