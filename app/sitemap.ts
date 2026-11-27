import type { MetadataRoute } from "next";
import { TEMPLATE_IDS } from "@/lib/types";
import { LANDINGS } from "@/lib/i18n/landing";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://ecartestudio.com";

/* Plan du site pour Google : seulement les pages publiques utiles (accueil, offres, démos des modèles, pages légales).
   Jamais les invitations des mariés, les espaces ni l'admin. Une nouvelle page publique (catégorie, FAQ, article) s'ajoute ici. */
export default function sitemap(): MetadataRoute.Sitemap {
  // Pas de lastModified : une date qui change à chaque visite de Google n'apporte rien (il l'ignore).
  const page = (path: string, priority: number, changeFrequency: "weekly" | "monthly" | "yearly"): MetadataRoute.Sitemap[number] =>
    ({ url: `${SITE}${path}`, changeFrequency, priority });
  return [
    page("/", 1, "weekly"),
    ...LANDINGS.map((id) => page(`/${id}`, 0.9, "monthly")),
    page("/offres", 0.8, "monthly"),
    ...TEMPLATE_IDS.map((id) => page(`/demo/${id}`, 0.7, "monthly")),
    page("/mentions-legales", 0.2, "yearly"),
    page("/cgv", 0.2, "yearly"),
    page("/confidentialite", 0.2, "yearly"),
  ];
}
