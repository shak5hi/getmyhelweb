import { signIn } from "@/app/team/insights/actions";

const ERRORS: Record<string, string> = {
  password: "That password isn’t right.",
  wait: "Too many tries. Wait a minute and try again.",
};

export function SignIn({ error }: { error?: string }) {
  return (
    <main className="mx-auto max-w-md px-5 py-20">
      <h1 className="display-md">Team sign-in</h1>
      <form action={signIn} className="mt-8 space-y-4">
        <label className="block font-semibold" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded-2xl bg-lilac px-4 py-3"
        />
        {error && ERRORS[error] && (
          <p role="alert" className="text-marigold-ink">
            {ERRORS[error]}
          </p>
        )}
        <button type="submit" className="btn btn-primary w-full">
          Sign in
        </button>
      </form>
    </main>
  );
}
