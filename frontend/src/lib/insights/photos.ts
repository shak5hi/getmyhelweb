import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";

// Photos added on the page. Beside the other survey data, so git never sees them.
const FOLDER = path.join(process.cwd(), "data", "photos");

// The id becomes a file name, so nothing that could point elsewhere
const file = (helper: string) => (/^[\w-]{1,100}$/.test(helper) ? path.join(FOLDER, `${helper}.jpg`) : null);

export async function savePhoto(helper: string, bytes: Buffer) {
  const target = file(helper);
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!target || !jpeg) return false;
  await mkdir(FOLDER, { recursive: true });
  await writeFile(target, bytes);
  return true;
}

export async function readPhoto(helper: string) {
  const target = file(helper);
  return target ? readFile(target).catch(() => null) : null;
}

// When it was added, or undefined if there is none
export async function photoVersion(helper: string) {
  const target = file(helper);
  return target ? stat(target).then((s) => Math.round(s.mtimeMs), () => undefined) : undefined;
}
