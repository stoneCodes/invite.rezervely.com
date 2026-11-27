"use client";
import Link from "next/link";
import { useLang } from "@/components/I18n";
import { landingDict, LANDINGS } from "@/lib/i18n/landing";

/** Liens vers les pages par événement (pied de page de l'accueil, des offres et des pages de catégorie) : maillage interne pour Google. */
export default function CategoryNav({ className = "" }: { className?: string }) {
  const d = landingDict(useLang());
  return (
    <nav className={`lp-catnav ${className}`} aria-label={d.footerNav}>
      {LANDINGS.map((o) => <Link key={o} href={`/${o}`}>{d.pages[o].short}</Link>)}
    </nav>
  );
}
