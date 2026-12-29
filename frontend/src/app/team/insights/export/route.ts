import { splitAddress } from "@/lib/insights/address";
import { isSignedIn } from "@/lib/insights/auth";
import { toCsv } from "@/lib/insights/csv";
import { getVisits } from "@/lib/insights/data";
import { find } from "@/lib/insights/merge";

// Every home with its final answers, as a CSV for Sheets or Excel
export async function GET() {
  if (!(await isSignedIn())) return new Response("Sign in first", { status: 401 });
  const { visits } = await getVisits();

  const columns = new Map<string, string>(); // key -> heading
  for (const v of visits) {
    for (const [label] of v.house) columns.set(`house:${label}`, label);
    for (const [label] of v.helper) columns.set(`helper:${label}`, label);
  }

  const rows = visits.map((v) => {
    const reported = new Map<string, string>([
      ...v.house.map(([label, value]) => [`house:${label}`, value] as const),
      ...v.helper.map(([label, value]) => [`helper:${label}`, value] as const),
    ]);
    const edits: Record<string, string> = { ...v.saved?.edits, ...v.helperEdits };
    const final = (pattern: RegExp) => {
      const label = v.house.find(([l]) => pattern.test(l))?.[0];
      return (label && edits[`house:${label}`]) ?? find(v.house, pattern);
    };
    const { tower, floor } = splitAddress(final(/^flat/i), final(/^society/i));
    const changes = Object.entries(edits).map(([key, value]) => `${columns.get(key)}: ${reported.get(key) ?? ""} → ${value}`);
    return [
      v.saved ? "Done" : "Pending",
      v.saved?.status ?? "",
      v.saved?.checkedAt ?? "",
      v.changed ? "Yes" : "",
      changes.join("; "),
      tower,
      floor ?? "",
      ...[...columns.keys()].map((key) => edits[key] ?? reported.get(key) ?? ""),
    ];
  });

  return new Response(toCsv([["Status", "Result", "Done at", "Check again", "Corrections", "Tower", "Floor", ...columns.values()], ...rows]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="flat-check-${new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
