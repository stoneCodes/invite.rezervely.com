import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DemoClient from "./DemoClient";
import { isTemplate } from "@/lib/validate";
import { TEMPLATES, isStd } from "@/lib/types";
import { getLang, getT } from "@/lib/i18n/server";
import { seoDict } from "@/lib/i18n/seo";

type P = { params: Promise<{ tpl: string }>; searchParams: Promise<{ integre?: string }> };

/* Chaque démo est une page indexable (une par modèle) : titre avec le type d'invitation, description = accroche du modèle,
   adresse canonique sans ?integre=1 (la version de la pop-up de l'accueil). Voir docs/seo.md. */
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { tpl } = await params;
  if (!isTemplate(tpl)) return { robots: { index: false } };
  const [lang, t] = await Promise.all([getLang(), getT()]);
  const s = seoDict(lang);
  const info = t.templates[tpl];
  const cat = TEMPLATES.find((x) => x.id === tpl)!.categories[0];
  const title = s.demoTitle(info.name, cat, isStd(tpl));
  const description = s.demoDesc(info.tagline);
  const image = TEMPLATES.find((x) => x.id === tpl)!.phone.screen;
  return {
    title, description, alternates: { canonical: `/demo/${tpl}` },
    openGraph: { siteName: "E-carte Studio", type: "website", url: `/demo/${tpl}`, title, description, locale: lang === "en" ? "en_US" : "fr_FR", images: [{ url: image }] },
  };
}

export default async function Demo({ params, searchParams }: P) {
  const { tpl } = await params;
  if (!isTemplate(tpl)) notFound();
  // ?integre=1 : démo affichée dans la pop-up de l'accueil, qui a déjà son bouton de retour.
  return <DemoClient template={tpl} embedded={(await searchParams).integre === "1"} />;
}
