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

// In Gulmohur Greens the number carries both: the last two digits are the tower
// and the digits before them the floor, so 116C is tower 16, 1st floor, and 208
// is tower 8, 2nd floor. A tower named outright ("T-15 G floor") is taken as is.
function splitGulmohur(text: string) {
  const upper = text.toUpperCase();
  const named = upper.match(/\b(?:TOWER|T)\s*[-:.]?\s*(\d{1,2})\b/);
  const number = upper.replace(named?.[0] ?? "", " ").match(/(\d{3,4})(?:\s*-?\s*([A-Z])\b)?/);
  const floor = number ? Math.floor(Number(number[1]) / 100) : 0;
  const tower = named ? Number(named[1]) : number ? Number(number[1]) % 100 : 0;
  if (!tower) return null;
  if (number) return { tower: String(tower), flat: number[1] + (number[2] ?? ""), floor: `${ordinal(floor)} floor` };
  if (/\b(G|GROUND)\s*[FG]LOOR\b/.test(upper)) return { tower: String(tower), flat: "Ground", floor: "Ground floor" };
  return null;
}
