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
            If you have an active plan, cancel it first: on Home tap <strong className="text-ink">Manage plan</strong>, then{" "}
            <strong className="text-ink">Cancel plan</strong>. An account with a live plan can&apos;t be deleted.
          </li>
          <li>
            Tap the <strong className="text-ink">Account</strong> tab, scroll to the bottom and tap{" "}
            <strong className="text-ink">Delete my account</strong>.
          </li>
          <li>Type DELETE to confirm. Your account is deleted straight away and you are signed out.</li>
        </ol>
      </section>

      <section className="mt-12">
        <h2 className="display-md text-ink">Without the app</h2>
        <p className="mt-4">
          Email{" "}
          <a href={`mailto:${legal.email}?subject=Delete%20my%20account`} className={link}>
            {legal.email}
          </a>{" "}
          with the subject “Delete my account” and the mobile number you sign in with. We will confirm the
          request with that number and delete the account within 15 days.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="display-md text-ink">What is deleted</h2>
        <p className="mt-4">
          Your name, mobile number, email and flat details; your link to your society; your profile photo; your
          notifications and notification settings; and your help&apos;s attendance records. Your assignments to service
          providers end, and the account can no longer be signed in to.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="display-md text-ink">What is kept, without your name or number</h2>
        <p className="mt-4">
          Community posts and replies (they stay in the discussion, shown without your name); support tickets with their
          comments and attachments; ratings and feedback you gave a provider; bookings and plan requests; invoices and
          payment records, which tax law requires us to keep; and visitor entry logs, which stay with your society as its
          security records. See the{" "}
          <Link href="/privacy" className={link}>
            Privacy Policy
          </Link>{" "}
          for details.
        </p>
      </section>
    </LegalPage>
  );
}
