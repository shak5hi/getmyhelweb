import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// One shared team password (INSIGHTS_PASSWORD). The cookie holds an expiry time
// signed with it, so changing the password signs everyone out.
const COOKIE = "gmh_insights";
const LIFETIME_SECONDS = 60 * 60 * 12;

const sign = (value: string, password: string) => createHmac("sha256", password).update(value).digest("hex");

const same = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export async function isSignedIn() {
  const password = process.env.INSIGHTS_PASSWORD;
  const [expires, signature] = (await cookies()).get(COOKIE)?.value.split(".") ?? [];
  if (!password || !expires || !signature) return false;
  return same(signature, sign(expires, password)) && Number(expires) > Date.now();
}

export async function startSession(attempt: string) {
  const password = process.env.INSIGHTS_PASSWORD;
  if (!password || !same(attempt, password)) return false;
  const expires = String(Date.now() + LIFETIME_SECONDS * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires, password)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/team",
    maxAge: LIFETIME_SECONDS,
  });
  return true;
}

export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/team" });
}
