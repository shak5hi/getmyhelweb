import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/LegalPage";
import legal from "@/content/legal.json";

export const metadata: Metadata = {
  title: legal.terms.title,
  description: "The terms for using the GetMyHelp app, operated by Trustgity.",
  alternates: { canonical: "/terms" },
};

export default function Terms() {
  return <LegalDocument current="/terms" doc={legal.terms} />;
}
