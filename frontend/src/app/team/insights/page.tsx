import type { Metadata } from "next";
import { Lookup } from "@/components/insights/Lookup";
import { SignIn } from "@/components/insights/SignIn";
import { Upload } from "@/components/insights/Upload";
import { isSignedIn } from "@/lib/insights/auth";
import { getVisits } from "@/lib/insights/data";
import { photoVersion } from "@/lib/insights/photos";
import { signOut } from "./actions";

export const metadata: Metadata = {
  title: "Flat check",
  robots: { index: false, follow: false },
};

export default async function FlatCheck({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  // The survey is only read once the visitor has signed in
  if (!(await isSignedIn())) return <SignIn error={(await searchParams).error} />;

  const { visits: homes, version, sample } = await getVisits();
  const visits = await Promise.all(homes.map(async (v) => ({ ...v, photo: await photoVersion(v.response) })));

  return (
    <main className="mx-auto max-w-[860px] px-5 py-12 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display-md">Flat check</h1>
        <div className="flex gap-3">
          {!sample && visits.length > 0 && (
            <a href="/team/insights/export" className="btn btn-secondary min-h-[2.75rem] px-5 py-2">
              Download CSV
            </a>
          )}
          <form action={signOut}>
            <button type="submit" className="btn btn-secondary min-h-[2.75rem] px-5 py-2">
              Sign out
            </button>
          </form>
        </div>
      </div>
      {sample && (
        <p className="mt-6 rounded-2xl bg-marigold-soft px-4 py-3 font-semibold">
          Sample data. It is made up and disappears once you upload a CSV.
        </p>
      )}
      <Upload open={!visits.length} />
      {visits.length ? (
        // A new upload starts the lookup again with the new homes
        <Lookup key={version === "sample" ? version : "uploaded"} initial={visits} version={version} />
      ) : (
        <p className="mt-8">No homes yet. Upload the survey CSV to start.</p>
      )}
      {!sample && visits.length > 0 && (
        <p className="mt-10 border-t border-line pt-6 text-ink-muted">
          {visits.filter((v) => v.saved && !v.changed).length} of {visits.length} homes done.
        </p>
      )}
    </main>
  );
}
