import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";
import legal from "@/content/legal.json";

export const metadata: Metadata = {
  title: "Delete your account",
  description: "How to delete your GetMyHelp account and personal data, in the app or by email.",
  alternates: { canonical: "/delete-account" },
};

// This wording mirrors legal/site/delete-account.html, written by
// scripts/build-legal.mjs in the app repo. Change both together.
const link = "font-semibold text-purple underline underline-offset-4 hover:text-purple-hover";

export default function DeleteAccount() {
  return (
    <LegalPage current="/delete-account" title={`Delete your ${legal.app} account`} meta={`${legal.app} · ${legal.operator}`}>
      <section>
        <h2 className="display-md text-ink">In the app</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-6 marker:font-semibold marker:text-purple">
          <li>Open {legal.app} and sign in.</li>
          <li>
            Go to <strong className="text-ink">Account</strong> and tap <strong className="text-ink">Delete my account</strong>.
          </li>
          <li>Type DELETE to confirm. Your account is deleted straight away.</li>
        </ol>
      </section>

      <section className="mt-12">
        <h2 className="display-md text-ink">Without the app</h2>
        <p className="mt-4">
          Email{" "}
          <a href={`mailto:${legal.email}?subject=Delete%20my%20account`} className={link}>
            {legal.email}
          </a>{" "}
          from any address with the subject “Delete my account” and the mobile number you sign in with. We will confirm the
          request with that number and delete the account within 15 days.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="display-md text-ink">What is deleted</h2>
        <p className="mt-4">
          Your name, mobile number, flat details, photos, ratings, requests, tickets, community posts and notification
          settings are deleted.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="display-md text-ink">What is kept</h2>
        <p className="mt-4">
          Visitor entry logs stay with your society as its security records. Invoices and payment records are kept for as
          long as tax law requires. See the{" "}
          <Link href="/privacy" className={link}>
            Privacy Policy
          </Link>{" "}
          for details.
        </p>
      </section>
    </LegalPage>
  );
}
