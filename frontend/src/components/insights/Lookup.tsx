"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { submitCheck } from "@/app/team/insights/actions";
import { Answer, inputStyle } from "@/components/insights/Answer";
import { HelperPhoto } from "@/components/insights/HelperPhoto";
import { splitAddress } from "@/lib/insights/address";
import { choiceFor } from "@/lib/insights/choices";
import type { Field, Status, Visit } from "@/lib/insights/types";

const get = (fields: Field[], label: string) => fields.find(([l]) => l.startsWith(label))?.[1] ?? "";

// What is true now: the helper's answer, with any correction on top
function current(visit: Visit) {
  const value = (scope: "house" | "helper", label: string) =>
    visit.saved?.edits[`${scope}:${label}`] ?? get(scope === "house" ? visit.house : visit.helper, label);
  const flatLabel = visit.house.find(([l]) => l.startsWith("Flat & tower"))?.[0] ?? "";
  const societyLabel = visit.house.find(([l]) => l.startsWith("Society"))?.[0] ?? "";
  const society = value("house", societyLabel).trim() || "Interview society";
  return { society, ...splitAddress(value("house", flatLabel), society) };
}

const unique = (list: string[]) => [...new Set(list)].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

export function Lookup({ initial, version }: { initial: Visit[]; version: string }) {
  const [visits, setVisits] = useState(initial);
  // Take the server's homes again after an upload or a save, keeping the flat being looked at
  const [seen, setSeen] = useState(version);
  if (version !== seen) {
    setSeen(version);
    setVisits(initial);
  }
  const [society, setSociety] = useState("");
  const [tower, setTower] = useState("");
  const [flat, setFlat] = useState("");

  const homes = visits.map((visit) => ({ visit, ...current(visit) }));
  const societies = unique(homes.map((h) => h.society));
  const inSociety = homes.filter((h) => h.society === society);
  const towers = unique(inSociety.map((h) => h.tower));
  const inTower = inSociety.filter((h) => h.tower === tower);
  // "116" finds 116A and 116C too
  const wanted = flat.trim().toUpperCase();
  const found = inTower.filter((h) => h.flat.toUpperCase() === wanted || h.flat.replace(/[A-Z]$/, "") === wanted);
  const checked = inTower.filter((h) => h.visit.saved && !h.visit.changed).length;

  // A helper's own details are corrected once and show at each of their homes
  const onSaved = (saved: Visit) =>
    setVisits((list) =>
      list.map((v) => {
        if (v.id === saved.id) return saved;
        if (v.response !== saved.response) return v;
        const shared = Object.entries(saved.saved!.edits).filter(([k]) => k.startsWith("helper:"));
        const own = Object.entries(v.saved?.edits ?? {}).filter(([k]) => k.startsWith("house:"));
        return {
          ...v,
          helperEdits: Object.fromEntries(shared),
          saved: v.saved && { ...v.saved, edits: Object.fromEntries([...own, ...shared]) },
        };
      }),
    );

  return (
    <>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <label className="font-semibold">
          Society
          <select
            className={`${inputStyle} mt-1`}
            value={society}
            onChange={(e) => {
              setSociety(e.target.value);
              setTower("");
              setFlat("");
            }}
          >
            <option value="">Choose a society</option>
            {societies.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="font-semibold">
          Tower
          <select
            className={`${inputStyle} mt-1`}
            value={tower}
            disabled={!society}
            onChange={(e) => {
              setTower(e.target.value);
              setFlat("");
            }}
          >
            <option value="">Choose a tower</option>
            {towers.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="font-semibold">
          Flat number
          <input
            className={`${inputStyle} mt-1`}
            placeholder="e.g. 116 or 116C"
            value={flat}
            disabled={!tower}
            onChange={(e) => setFlat(e.target.value)}
          />
        </label>
      </div>

      {tower && (
        <div className="mt-4">
          <p className="text-ink-muted">
            {checked} of {inTower.length} checked in this tower. Tap a flat:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {unique(inTower.map((h) => h.flat)).map((number) => {
              const done = inTower.filter((h) => h.flat === number).every((h) => h.visit.saved && !h.visit.changed);
              return (
                <button
                  key={number}
                  type="button"
                  aria-pressed={flat === number}
                  onClick={() => setFlat(number)}
                  className={`rounded-full px-4 py-2 font-semibold aria-pressed:bg-purple aria-pressed:text-white ${done ? "bg-sage text-sage-ink" : "bg-lilac text-purple-deep"}`}
                >
                  {number}
                  {done && " ✓"}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tower && flat.trim() && !found.length && <p className="mt-8">No helper named flat {flat} in this tower.</p>}

      {found.map(({ visit, flat: number, floor }) => (
        <div key={`${visit.id}:${JSON.stringify([visit.house, visit.helper])}`}>
          <p className="mt-8 text-lg font-bold">
            Tower {tower} · Flat {number}
            {floor && ` · ${floor}`}
          </p>
          <Home visit={visit} onSaved={onSaved} />
        </div>
      ))}
    </>
  );
}

function Home({ visit, onSaved }: { visit: Visit; onSaved: (visit: Visit) => void }) {
  const fields = [
    ...visit.house.map(([label, value]) => ({ key: `house:${label}`, label, value })),
    ...visit.helper.map(([label, value]) => ({ key: `helper:${label}`, label, value })),
  ];
  const [values, setValues] = useState<Record<string, string>>(() => {
    const edits = { ...visit.saved?.edits, ...visit.helperEdits };
    return Object.fromEntries(fields.map((f) => [f.key, edits[f.key] ?? f.value]));
  });
  // A finished home is locked until "Edit again"
  const [editing, setEditing] = useState(!visit.saved || Boolean(visit.changed));
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const [error, setError] = useState("");

  const changed = fields.filter((f) => values[f.key] !== f.value);

  async function save(status: Status) {
    setSaving(true);
    setError("");
    const edits = Object.fromEntries(changed.map((f) => [f.key, values[f.key]]));
    try {
      const reply = await submitCheck({ id: visit.id, status, edits });
      if (reply.ok) {
        setEditing(false);
        router.refresh(); // the "homes done" count below the lookup
        onSaved({ ...visit, changed: false, saved: { status, edits, checkedAt: "just now" } });
      } else setError(reply.message ?? "Not saved.");
    } catch {
      setError("Not saved. Check your connection and try again.");
    }
    setSaving(false);
  }

  const row = (f: (typeof fields)[number]) => {
    // The photo sits at the top of the card
    if (f.label.startsWith("Helper's photo")) return null;
    const changed = values[f.key] !== f.value;
    return (
      <div key={f.key} className={choiceFor(f.label)?.many || /^time slot/i.test(f.label) ? "sm:col-span-2" : ""}>
        <Answer label={f.label} value={values[f.key]} changed={changed} onChange={(v) => setValues({ ...values, [f.key]: v })} />
        {changed && <p className="mt-1 text-sm text-marigold-ink">Helper said: {f.value || "(blank)"}</p>}
      </div>
    );
  };

  return (
    <article className="mt-2 rounded-3xl bg-paper-raised p-5 sm:p-7">
      <h2 className="display-md">{get(visit.helper, "Helper's name") || "Helper"}</h2>
      <HelperPhoto
        helper={visit.response}
        added={visit.photo}
        value={get(visit.helper, "Helper's photo")}
        name={get(visit.helper, "Helper's name") || "the helper"}
      />
      {visit.changed && (
        <p className="mt-2 rounded-2xl bg-marigold-soft px-4 py-2 font-semibold">
          The survey changed after this was checked. Please check it again.
        </p>
      )}
      {visit.saved && !visit.changed && (
        <p className="mt-2 inline-block rounded-full bg-sage px-4 py-1 font-semibold text-sage-ink">
          ✓ Done: {visit.saved.status} · {visit.saved.checkedAt}
        </p>
      )}
      <p className="mt-2 text-ink-muted">
        {editing ? "Correct anything that’s wrong, then press Done." : "This home is finished. Press Edit again to change it."}
      </p>

      <fieldset disabled={!editing} className="mt-5 grid gap-4 disabled:opacity-70 sm:grid-cols-2">
        {fields.filter((f) => f.key.startsWith("house:")).map(row)}
      </fieldset>

      {/* Closed by default, so a resident looking at the screen doesn't see the helper's private details */}
      <details className="mt-6">
        <summary className="cursor-pointer font-bold text-purple">Helper’s own details (private)</summary>
        <fieldset disabled={!editing} className="mt-4 grid gap-4 disabled:opacity-70 sm:grid-cols-2">
          {fields.filter((f) => f.key.startsWith("helper:")).map(row)}
        </fieldset>
      </details>

      {error && (
        <p role="alert" className="mt-4 text-marigold-ink">
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        {editing ? (
          <>
            <button
              type="button"
              className="btn btn-primary disabled:opacity-50"
              disabled={saving}
              onClick={() => save(changed.length ? "Corrected" : "Correct")}
            >
              {saving ? "Saving…" : "✓ Done"}
            </button>
            <button type="button" className="btn btn-secondary" disabled={saving} onClick={() => save("Does not work here")}>
              Helper doesn’t work here
            </button>
          </>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={() => setEditing(true)}>
            Edit again
          </button>
        )}
      </div>
    </article>
  );
}
