import Link from "next/link";
import type { ReactNode } from "react";
import legal from "@/content/legal.json";

// Shared shell for the app's legal pages: Terms, Privacy and Delete account.
// The wording comes from src/content/legal.json, a copy of the app repo's
// legal/content.json (npm run legal:sync), so it matches the app word for word.

export const LEGAL_LINKS = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/delete-account", label: "Delete account" },
] as const;

type LegalHref = (typeof LEGAL_LINKS)[number]["href"];

/** Turns every mention of the support address in a string into a mailto link. */
export function withEmailLinks(text: string): ReactNode {
  const parts = text.split(legal.email);
  return parts.map((part, i) => (
    <span key={i}>
      {part}
      {i < parts.length - 1 && (
        <a href={`mailto:${legal.email}`} className="font-semibold text-purple underline underline-offset-4 hover:text-purple-hover">
          {legal.email}
        </a>
      )}
    </span>
  ));
}

export default function LegalPage({
  current,
  title,
  meta,
  children,
}: {
  current: LegalHref;
  title: string;
  meta: string;
  children: ReactNode;
}) {
  return (
    <main>
      <article aria-labelledby="legal-title" className="mx-auto max-w-[1280px] px-5 pb-24 pt-10 sm:px-8 md:pb-32 md:pt-16">
        <nav aria-label="Legal pages" className="border-b border-ink/10 pb-5">
          <ul className="flex flex-wrap gap-2">
            {LEGAL_LINKS.map((item) => {
              const active = item.href === current;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex rounded-full px-4 py-2 text-[0.95rem] font-semibold transition-colors ${
                      active ? "bg-purple text-paper" : "bg-lilac text-ink hover:bg-lilac-strong"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <header className="mt-12 md:mt-16">
          <h1 id="legal-title" className="display-lg max-w-[20ch] text-balance text-ink">
            {title}
          </h1>
          <p className="mt-5 text-[0.95rem] font-semibold text-ink-muted">{meta}</p>
        </header>

        <div className="mt-10 max-w-[68ch] text-[1.05rem] leading-[1.7] text-ink-muted">{children}</div>
      </article>
    </main>
  );
}

/** Terms and Privacy: an intro followed by numbered sections, straight from legal.json. */
export function LegalDocument({ current, doc }: { current: LegalHref; doc: (typeof legal)["terms"] }) {
  return (
    <LegalPage current={current} title={doc.title} meta={`${legal.app} · ${legal.operator} · Last updated ${legal.updated}`}>
      <p className="lede text-ink">{withEmailLinks(doc.intro)}</p>
      {doc.sections.map((section) => (
        <section key={section.h} className="mt-12">
          <h2 className="display-md text-ink">{section.h}</h2>
          <div className="mt-4 space-y-4">
            {section.p.map((para, i) => (
              <p key={i}>{withEmailLinks(para)}</p>
            ))}
          </div>
        </section>
      ))}
    </LegalPage>
  );
}
