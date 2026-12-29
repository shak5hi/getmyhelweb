import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile, copyFile } from "node:fs/promises";
import path from "node:path";
import { merge, readHomes } from "./merge";
import { samples } from "./samples";
import type { Saved, Summary, Visit } from "./types";

// Uploaded homes and checks, kept in one file on the server. It holds personal
// details, so it is git-ignored and only served to a signed-in team member.
const FOLDER = path.join(process.cwd(), "data");
const FILE = path.join(FOLDER, "flat-check.json");

type Store = { version: string; visits: Visit[] };

// Local development before any upload: made-up homes, with checks kept until restart
const memory = globalThis as unknown as { sampleChecks?: Map<string, Saved> };
const sampleChecks = (memory.sampleChecks ??= new Map());

async function load(): Promise<Store | null> {
  try {
    return JSON.parse(await readFile(FILE, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error; // never carry on past a damaged file and overwrite it
  }
}

async function store(visits: Visit[]) {
  await mkdir(FOLDER, { recursive: true });
  const temp = `${FILE}.tmp`;
  await writeFile(temp, JSON.stringify({ version: new Date().toISOString(), visits }));
  await rename(temp, FILE);
}

// One change at a time, so two people saving together can't undo each other
let queue: Promise<unknown> = Promise.resolve();
function inTurn<T>(job: () => Promise<T>) {
  const next = queue.then(job, job);
  queue = next.catch(() => {});
  return next;
}

export async function getVisits(): Promise<Store & { sample: boolean }> {
  const saved = await load();
  if (saved) return { ...saved, sample: false };
  if (process.env.NODE_ENV === "production") return { version: "empty", visits: [], sample: false };
  return { version: "sample", sample: true, visits: samples().map((v) => ({ ...v, saved: sampleChecks.get(v.id) ?? null })) };
}

export function importCsv(text: string, society: string): Promise<Summary> {
  return inTurn(async () => {
    const { entries, skipped } = readHomes(text, society);
    const current = await load();
    const { visits, summary } = merge(current?.visits ?? [], entries, randomUUID);
    // The copy from before this upload, in case the wrong file was chosen
    if (current) await copyFile(FILE, path.join(FOLDER, "flat-check.before-upload.json"));
    await store(visits);
    return { ...summary, skipped };
  });
}

export function saveCheck(id: string, check: Saved): Promise<boolean> {
  return inTurn(async () => {
    const current = await load();
    if (!current) {
      if (process.env.NODE_ENV === "production") return false;
      sampleChecks.set(id, check);
      return true;
    }
    const visit = current.visits.find((v) => v.id === id);
    if (!visit) return false;
    visit.saved = check;
    delete visit.changed;
    // A helper's own details are corrected once, for all their homes
    const shared = Object.entries(check.edits).filter(([k]) => k.startsWith("helper:"));
    for (const other of current.visits) {
      if (other.response !== visit.response) continue;
      other.helperEdits = Object.fromEntries(shared);
      if (other === visit || !other.saved) continue;
      const own = Object.entries(other.saved.edits).filter(([k]) => k.startsWith("house:"));
      other.saved.edits = Object.fromEntries([...own, ...shared]);
    }
    await store(current.visits);
    return true;
  });
}
