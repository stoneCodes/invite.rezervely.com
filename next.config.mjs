/** @type {import('next').NextConfig} */
const NOINDEX = { key: "X-Robots-Tag", value: "noindex, nofollow" };
const nextConfig = {
  images: { unoptimized: true },
  async headers() {
    // Pages privées ou sans intérêt pour Google : jamais dans les résultats (voir docs/seo.md).
    // Les liens lisibles « /prenoms-xxxx » sont à la racine : leur noindex est posé dans leurs métadonnées (app/[slug]).
    return [{ source: "/i/:path*", headers: [NOINDEX] },
            { source: "/espace/:path*", headers: [NOINDEX, { key: "Referrer-Policy", value: "no-referrer" }] },
            { source: "/espace", headers: [NOINDEX] },
            { source: "/avis/:path*", headers: [NOINDEX] },
            { source: "/apercu", headers: [NOINDEX] },
            { source: "/admin/:path*", headers: [NOINDEX] },
            { source: "/admin", headers: [NOINDEX] },
            { source: "/api/:path*", headers: [NOINDEX] }];
  },
};
export default nextConfig;
