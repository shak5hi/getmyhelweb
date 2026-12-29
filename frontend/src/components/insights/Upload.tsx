"use client";

import { useActionState } from "react";
import { uploadCsv } from "@/app/team/insights/actions";

const inputStyle = "mt-1 w-full rounded-2xl bg-lilac px-4 py-3 text-ink";

export function Upload({ open }: { open: boolean }) {
  const [state, action, pending] = useActionState(async (previous: Awaited<ReturnType<typeof uploadCsv>>, form: FormData) => {
    // Checked here: the server refuses anything over 1 MB before it can explain why
    const file = form.get("file") as File;
    if (file.size > 900_000) return { error: "That file is over 900 KB. Split it and upload the parts one by one." };
    return uploadCsv(previous, form);
  }, {});
  const s = state.summary;

  // Stays open after an upload, so the result can be read
  return (
    <details className="mt-6 rounded-3xl bg-paper-raised p-5" open={open || Boolean(s)}>
      <summary className="cursor-pointer font-bold text-purple">Upload survey CSV</summary>
      <p className="mt-3 text-ink-muted">
        Upload the whole file each time. Homes already here aren’t added twice, and your checks are kept.
      </p>
      <form action={action} className="mt-4 space-y-4">
        <label className="block font-semibold">
          CSV file
          <input type="file" name="file" accept=".csv,text/csv" required className={inputStyle} />
        </label>
        <label className="block font-semibold">
          Society, for homes that don’t name one
          <input name="society" defaultValue="Gulmohur Greens" className={inputStyle} />
        </label>
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Uploading…" : "Upload"}
        </button>
      </form>
      {state.error && (
        <p role="alert" className="mt-4 text-marigold-ink">
          {state.error}
        </p>
      )}
      {s && (
        <p role="status" className="mt-4 rounded-2xl bg-sage px-4 py-3 text-sage-ink">
          {s.added} homes added, {s.updated} updated, {s.unchanged} already here.
          {s.recheck > 0 && ` ${s.recheck} checked homes changed: check them again.`}
          {s.skipped > 0 && ` ${s.skipped} helpers named no flat or resident, so they were left out.`}
        </p>
      )}
    </details>
  );
}
