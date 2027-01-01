// The form takes flat and tower as one typed answer ("A-101", "Tower 2, 1104",
// "304 B block"), so split it into the two things a visitor looks a home up by.
export function splitAddress(text: string, society = ""): { tower: string; flat: string; floor?: string } {
  if (/gulmoh[ua]?r\s*gre+n/i.test(society)) {
    const gulmohur = splitGulmohur(text);
    if (gulmohur) return gulmohur;
  }
  // The floor isn't part of the tower or flat ("GLOOR" is a common slip of the thumb)
  let rest = text
    .toUpperCase()
    .replace(/\b(FLAT|NUMBER|NO)\b\.?/g, " ")
    .replace(/\b(G|GROUND|\d+(ST|ND|RD|TH))\s*[FG]LOOR\b/g, " ");

  // A tower named as such: "TOWER 2", "BLOCK-B", or "B BLOCK"
  let tower = "";
  const after = rest.match(/\b(?:TOWER|BLOCK)\s*[-:.]?\s*([A-Z]\d{0,2}|\d{1,2})\b/);
  const before = rest.match(/\b([A-Z]\d{0,2})\s*[- ]?\s*(?:TOWER|BLOCK)\b/);
  const named = after ?? before;
  if (named) {
    tower = named[1];
    rest = rest.replace(named[0], " ");
  }

  // The flat is the last number left; anything else names the tower
  const numbers = [...rest.matchAll(/\d+/g)];
  const last = numbers.at(-1);
  if (!last) return { tower: tower || "Not clear", flat: text.trim() };
  const others = (rest.slice(0, last.index) + rest.slice(last.index + last[0].length))
    .replace(/\b(TOWER|BLOCK)\b/g, " ")
    .replace(/[^A-Z0-9]+/g, " ")
    .trim();
  return { tower: tower || others || "Not clear", flat: last[0] };
}

const ordinal = (n: number) => `${n}${["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10 < 4 ? n % 10 : 0]}`;

// Shown when an answer names the tower but not the flat
export const NO_FLAT = "Not known";

// In Gulmohur Greens the number carries both: the last two digits are the tower
// and the digits before them the floor, so 116C is tower 16, 1st floor, and 208
// is tower 8, 2nd floor. Helpers also answer in shorthand: "G03C" or "ground
// 25 b" for a ground floor, "8th tower" or just "24" with no flat at all.
function splitGulmohur(text: string) {
  let rest = text.toUpperCase();

  // Take the floor out first, so its number isn't read as the tower or flat
  let level: number | undefined;
  rest = rest.replace(/\b(?:(\d{1,2})\s*(?:ST|ND|RD|TH)?|(G|GROUND))\s*[FG]LOOR\b/, (_, n) => {
    level = Number(n ?? 0);
    return " ";
  });

  // "T-15", "Tower 3", "34T", "8th tower" ("towed" is a common slip)
  let named: number | undefined;
  const take = (_: string, n: string) => {
    named = Number(n);
    return " ";
  };
  rest = rest.replace(/\b(\d{1,2})\s*(?:ST|ND|RD|TH)?\s*(?:TOWER|TOWED|T)\b/, take);
  if (!named) rest = rest.replace(/\b(?:TOWER|T)\s*[-:.]?\s*(\d{1,2})\b/, take);

  const floorName = (n: number) => (n ? `${ordinal(n)} floor` : "Ground floor");
  const home = (tower: number, flat: string, floor?: number) => ({
    tower: String(tower),
    flat,
    floor: floor === undefined ? undefined : floorName(floor),
  });

  // Ground floor: "G03C", "GROUND 2D", "9 GROUND D", or "GROUND D" beside a named tower
  const ground =
    rest.match(/\b(?:GROUND|G)\s*-?\s*(\d{1,2})(?:\s*-?\s*([A-D]+))?\b/) ??
    rest.match(/\b(\d{1,2})\s*GROUND(?:\s*-?\s*([A-D]))?\b/);
  if (ground) {
    const tower = named ?? Number(ground[1]);
    if (tower) return home(tower, `G${String(tower).padStart(2, "0")}${ground[2] ?? ""}`, 0);
  }
  const groundLetter = rest.match(/\bGROUND\b(?:\s*-?\s*([A-D])\b)?/);
  if (named && (groundLetter || level === 0)) {
    const letter = groundLetter?.[1] ?? rest.match(/\b([A-D])\b/)?.[1] ?? "";
    return home(named, `G${String(named).padStart(2, "0")}${letter}`, 0);
  }

  const number = rest.match(/(\d{3,4})(?:[\s,-]*([A-Z])\b)?/);
  if (number) {
    const floor = Math.floor(Number(number[1]) / 100);
    const tower = named ?? Number(number[1]) % 100;
    return tower ? home(tower, number[1] + (number[2] ?? ""), floor) : null;
  }

  // No flat number. One or two digits on their own can only be the tower.
  const bare = rest.match(/^\W*(\d{1,2})(?:[\s-]*([A-Z])(?:[\s-]*[A-Z])?)?\W*$/);
  const tower = named ?? Number(bare?.[1] ?? 0);
  if (!tower) return null;
  const letter = bare?.[2] ?? (named ? rest.match(/\b([A-D])\b/)?.[1] : undefined);
  return home(tower, letter ?? NO_FLAT, level);
}
