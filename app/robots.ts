import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://ecartestudio.com";

/* Exploration bloquée : administration, API, aperçu de l'éditeur (sans intérêt pour Google).
   Les invitations privées (/i/…, liens lisibles « /prenoms-xxxx »), les espaces des mariés et les pages d'avis ne sont PAS bloqués ici
   exprès : Google doit pouvoir lire leur « noindex » (en-tête X-Robots-Tag dans next.config.mjs + métadonnées), sinon une adresse
   bloquée mais partagée publiquement peut quand même apparaître dans les résultats, sans texte. Voir docs/seo.md. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/administrateur", "/api/", "/apercu"],
    }],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
