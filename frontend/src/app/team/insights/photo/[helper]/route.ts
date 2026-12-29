import { isSignedIn } from "@/lib/insights/auth";
import { readPhoto } from "@/lib/insights/photos";

export async function GET(_: Request, { params }: { params: Promise<{ helper: string }> }) {
  if (!(await isSignedIn())) return new Response("Sign in first", { status: 401 });
  const photo = await readPhoto((await params).helper);
  if (!photo) return new Response("No photo", { status: 404 });
  return new Response(new Uint8Array(photo), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "private, no-store" },
  });
}
