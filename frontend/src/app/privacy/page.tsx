import type { Metadata } from "next";
import { LegalDocument } from "@/components/legal/LegalPage";
import legal from "@/content/legal.json";

export const metadata: Metadata = {
  title: legal.privacy.title,
  description: "What personal data the GetMyHelp app collects, why, who it is shared with, and the choices you have.",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return <LegalDocument current="/privacy" doc={legal.privacy} />;
}
