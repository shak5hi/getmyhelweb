"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { endSession, isSignedIn, startSession } from "@/lib/insights/auth";
import { importCsv, saveCheck } from "@/lib/insights/data";
import { savePhoto } from "@/lib/insights/photos";
import type { Status, Summary } from "@/lib/insights/types";
import { rateLimiter } from "@/lib/mail";

const allow = rateLimiter(5);
const STATUSES: Status[] = ["Correct", "Corrected", "Does not work here"];
const SIGNED_OUT = "You’ve been signed out. Reload and sign in again.";
const text = (value: unknown, max = 2000) => String(value ?? "").slice(0, max);

export async function signIn(form: FormData) {
  if (!allow({ headers: await headers() })) redirect("/team/insights?error=wait");
  const ok = await startSession(String(form.get("password") ?? ""));
  redirect(ok ? "/team/insights" : "/team/insights?error=password");
}

export async function signOut() {
  await endSession();
  redirect("/team/insights");
}

export async function uploadCsv(_: unknown, form: FormData): Promise<{ summary?: Summary; error?: string }> {
  // A server action can be called directly, so each one checks the session itself
  if (!(await isSignedIn())) return { error: SIGNED_OUT };
  const file = form.get("file");
  if (!(file instanceof File) || !file.size) return { error: "Choose a CSV file first." };
  // Server actions accept 1 MB in all
  if (file.size > 900_000) return { error: "That file is over 900 KB. Split it and upload the parts one by one." };
  try {
    const summary = await importCsv(await file.text(), text(form.get("society"), 100).trim());
    revalidatePath("/team/insights");
    return { summary };
  } catch (error) {
    console.error("[insights] Upload failed:", error);
    return { error: error instanceof Error && error.message.startsWith("This CSV") ? error.message : "The file couldn’t be saved." };
  }
}

export async function uploadPhoto(form: FormData): Promise<{ ok: boolean; message?: string }> {
  if (!(await isSignedIn())) return { ok: false, message: SIGNED_OUT };
  const photo = form.get("photo");
  if (!(photo instanceof Blob) || photo.size > 900_000) return { ok: false, message: "That photo couldn’t be saved." };
  const ok = await savePhoto(text(form.get("helper"), 100), Buffer.from(await photo.arrayBuffer()));
  return ok ? { ok } : { ok, message: "That photo couldn’t be saved." };
}

export async function submitCheck(check: {
  id: string;
  status: Status;
  edits: Record<string, string>;
}): Promise<{ ok: boolean; message?: string }> {
  if (!(await isSignedIn())) return { ok: false, message: SIGNED_OUT };
  if (!STATUSES.includes(check.status)) return { ok: false, message: "That check couldn’t be saved." };

  const ok = await saveCheck(text(check.id, 100), {
    status: check.status,
    checkedAt: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }),
    edits: Object.fromEntries(Object.entries(check.edits).slice(0, 80).map(([k, v]) => [text(k, 200), text(v)])),
  });
  return ok ? { ok } : { ok, message: "Not saved. Reload the page and try again." };
}
