import type { Metadata } from "next";
import LegalPage, { legalTitle } from "@/components/LegalPage";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await legalTitle("mentions"), alternates: { canonical: "/mentions-legales" } };
}

export default function Page() {
  return <LegalPage kind="mentions" />;
}
