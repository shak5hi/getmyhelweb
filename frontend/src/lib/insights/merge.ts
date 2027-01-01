import { NO_FLAT, splitAddress } from "./address";
import { parseCsv } from "./csv";
import type { Field, Summary, Visit } from "./types";

// Questions and choices read "English / हिन्दी": keep the English
// (the Hindi may itself hold commas)
const english = (value: string) => value.replace(/\s+\/\s+[\u0900-\u097F][^,]*(,\s*[\u0900-\u097F][^,]*)*/g, "").trim();
const plain = (value: string) => value.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "");

export const find = (fields: Field[], pattern: RegExp) => fields.find(([label]) => pattern.test(label))?.[1] ?? "";

const NAME = /(helper|maid).*name|^name/i;
const PHONE = /phone|mobile/i;
const RESIDENT = /resident/i;
const FLAT = /flat.*(number|no\b|tower)|tower.*flat/i;
const SOCIETY = /^society/i;
const HOUSE = /^house\s*(\d+)\s*[:\-–]\s*(.+)$/i;

type Entry = Pick<Visit, "helper" | "house">;

/** One entry per home named in each row of the form's CSV */
export function readHomes(text: string, defaultSociety: string): { entries: Entry[]; skipped: number } {
  const [head, ...rows] = parseCsv(text);
  const titles = (head ?? []).map(english);
  if (!titles.some((t) => NAME.test(t)) || !titles.some((t) => FLAT.test(t.match(HOUSE)?.[2] ?? ""))) {
    throw new Error(
      "This CSV needs a “Helper's name” column and “House 1: Flat & tower number” style columns. Download it from the form’s responses.",
    );
  }

  const entries: Entry[] = [];
  let skipped = 0;
  for (const row of rows) {
    const helper: Field[] = [];
    const houses = new Map<string, Field[]>();
    titles.forEach((title, c) => {
      if (!title || /^(timestamp|email address|do they work in another house)/i.test(title)) return;
      const value = english(row[c] ?? "");
      const house = title.match(HOUSE);
      if (!house) helper.push([title, value]);
      else houses.set(house[1], [...(houses.get(house[1]) ?? []), [house[2], value]]);
    });

    let named = 0;
    for (const house of houses.values()) {
      if (!find(house, FLAT) && !find(house, RESIDENT)) continue;
      named++;
      const society = house.find(([label]) => SOCIETY.test(label));
      if (!society) house.push(["Society", defaultSociety]);
      // "Same" means the society the interview was in
      else if (!society[1] || /^(same|as above|na|n\/a|-+)$/i.test(society[1])) society[1] = defaultSociety;
      entries.push({ helper, house });
    }
    if (!named) skipped++;
  }
  return { entries, skipped };
}

// The same home, however it was typed: "A-101", "a 101" and "Tower A, 101"
function homeKey(house: Field[]) {
  const flat = find(house, FLAT);
  const { tower, flat: number } = splitAddress(flat, find(house, SOCIETY));
  // Without a flat number, the resident is what tells two homes in a tower apart
  const unit = number === NO_FLAT ? find(house, RESIDENT) || flat : number || find(house, RESIDENT);
  return [find(house, SOCIETY), tower, unit].map(plain).join("|");
}

const phone = (helper: Field[]) => find(helper, PHONE).replace(/\D/g, "").slice(-10);

function sameHelper(a: Field[], b: Field[]) {
  if (phone(a).length === 10 && phone(a) === phone(b)) return true;
  // Different numbers mean different people, even with the same name
  if (phone(a).length === 10 && phone(b).length === 10) return false;
  return plain(find(a, NAME)) === plain(find(b, NAME));
}

// A later answer wins, but a blank one never wipes out an earlier answer
function combine(old: Field[], next: Field[]): Field[] {
  const merged = new Map(old);
  for (const [label, value] of next) if (value || !merged.has(label)) merged.set(label, value);
  return [...merged];
}

const differs = (a: Field[], b: Field[]) => {
  const before = new Map(a);
  return b.some(([label, value]) => plain(value) !== plain(before.get(label) ?? ""));
};

/** Adds new homes, updates known ones, and never discards a check already made */
export function merge(existing: Visit[], entries: Entry[], newId: () => string) {
  const visits = existing.map((v) => ({ ...v }));
  const byHome = new Map<string, Visit[]>();
  const index = (v: Visit) => byHome.set(homeKey(v.house), [...(byHome.get(homeKey(v.house)) ?? []), v]);
  visits.forEach(index);

  // Fold duplicate rows within the file first, so each home is counted once
  const unique: Entry[] = [];
  const seen = new Map<string, Entry[]>();
  for (const entry of entries) {
    const key = homeKey(entry.house);
    const twin = seen.get(key)?.find((e) => sameHelper(e.helper, entry.helper));
    if (twin) {
      twin.helper = combine(twin.helper, entry.helper);
      twin.house = combine(twin.house, entry.house);
    } else {
      const copy = { ...entry };
      unique.push(copy);
      seen.set(key, [...(seen.get(key) ?? []), copy]);
    }
  }

  const summary: Omit<Summary, "skipped"> = { added: 0, updated: 0, unchanged: 0, recheck: 0 };
  for (const entry of unique) {
    const known = byHome.get(homeKey(entry.house))?.find((v) => sameHelper(v.helper, entry.helper));
    if (!known) {
      const sameHelperElsewhere = visits.find((v) => sameHelper(v.helper, entry.helper));
      const visit = { ...entry, id: newId(), response: sameHelperElsewhere?.response ?? newId(), saved: null };
      visits.push(visit);
      index(visit);
      summary.added++;
      continue;
    }
    const house = combine(known.house, entry.house);
    const helper = combine(known.helper, entry.helper);
    // The same flat typed another way is not a change
    const houseChanged = differs(known.house, house.filter(([label]) => !FLAT.test(label)));
    if (!houseChanged && !differs(known.helper, helper)) {
      summary.unchanged++;
      continue;
    }
    known.house = house;
    known.helper = helper;
    summary.updated++;
    if (known.saved && houseChanged) {
      known.changed = true;
      summary.recheck++;
    }
  }
  return { visits, summary };
}
