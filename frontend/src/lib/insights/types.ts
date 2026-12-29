// These carry personal details: only hand them to a signed-in team member.

export type Field = [label: string, value: string];
export type Status = "Correct" | "Corrected" | "Does not work here";
// Keys are "house:<label>" or "helper:<label>"
export type Saved = { status: Status; checkedAt: string; edits: Record<string, string> };
export type Visit = {
  id: string;
  response: string; // the helper, shared by all their homes
  helper: Field[];
  house: Field[];
  saved: Saved | null;
  changed?: boolean; // a later upload changed this home after it was checked
  photo?: number; // when a photo of the helper was added here
  helperEdits?: Record<string, string>; // corrections to the helper, the same at all their homes
};
export type Summary = { added: number; updated: number; unchanged: number; recheck: number; skipped: number };
