import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import LegalLinks from "@/components/LegalLinks";
import PhoneTemplate from "@/components/PhoneTemplate";
import { LangSwitch } from "@/components/I18n";
import CategoryNav from "@/components/CategoryNav";
import { getLang } from "@/lib/i18n/server";
import { siteDict } from "@/lib/i18n/site";
import { landingDict, LANDINGS, type LandingId, type Price } from "@/lib/i18n/landing";
import { getTemplateOrder } from "@/lib/admin/templateOrder";
import { getPrices, paymentsOn } from "@/lib/payment";
import { money } from "@/lib/prices";
import { sampleFor } from "@/lib/sample";
import { TEMPLATES, isKids, isStd, type TemplateId } from "@/lib/types";
import "@/app/landing.css";

/* Pages d'atterrissage par catégorie (référencement, 27 nov. 2026, voir docs/seo.md) : une page par intention de recherche,
   avec les modèles de la catégorie (démo + création), les atouts, un guide rédigé, une FAQ et des données structurées.
   Textes dans lib/i18n/landing.ts. Préfixe CSS lp-. Ajouter une page = LANDINGS + ses textes + son dossier app/<slug>. */

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://ecartestudio.com";

function templatesFor(id: LandingId, order: TemplateId[]): { main: TemplateId[]; std: TemplateId[] } {
  const inCat = (cat: string) => order.filter((t) => (TEMPLATES.find((m) => m.id === t)?.categories as readonly string[] | undefined)?.includes(cat));
  if (id === "mariage-coutumier") return { main: order.filter((t) => t === "dot" || t === "std-dot"), std: [] };
  if (id === "faire-part-mariage") {
    const all = inCat("mariage");
    return { main: all.filter((t) => !isStd(t)), std: all.filter(isStd) };
  }
  return { main: inCat(id === "invitation-anniversaire" ? "anniversaire" : "baby-shower"), std: [] };
}

export async function landingMetadata(id: LandingId): Promise<Metadata> {
  const lang = await getLang();
  const p = landingDict(lang).pages[id];
  const title = `${p.metaTitle} · E-carte Studio`;
  return {
    title: { absolute: title },
    description: p.metaDesc,
    alternates: { canonical: `/${id}` },
    openGraph: { siteName: "E-carte Studio", type: "website", url: `/${id}`, title, description: p.metaDesc, locale: lang === "en" ? "en_US" : "fr_FR", images: [{ url: "/og-accueil.jpg", width: 1200, height: 630 }] },
  };
}

const ld = (o: unknown) => ({ __html: JSON.stringify(o).replace(/</g, "\\u003c") });

const BENEFIT_ICONS = [
  <><path d="M16 4 19 13h9l-7.3 5.4 2.8 8.6L16 21.7 8.5 27l2.8-8.6L4 13h9Z" /></>,
  <><rect x="5" y="6" width="22" height="20" rx="2" /><path d="M10 15l4 4 8-8" /></>,
  <><circle cx="16" cy="16" r="10" /><path d="M16 10v6l4 3" /></>,
  <><path d="M16 28s-9-7.6-9-14a9 9 0 0 1 18 0c0 6.4-9 14-9 14Z" /><circle cx="16" cy="14" r="3" /></>,
  <><path d="M7 12h18v14H7Z" /><path d="M5 8h22v4H5ZM16 8v18M16 8c-2-4-7-4-7-1s5 1 7 1c2 0 7 2 7-1s-5-3-7 1" /></>,
  <><path d="M9 4h10l5 5v19H9Z" /><path d="M19 4v5h5M13 16h7M13 20h7M13 24h4" /></>,
];

function Phones({ ids, lang, d, kidsLabel }: { ids: TemplateId[]; lang: "fr" | "en"; d: ReturnType<typeof landingDict>; kidsLabel: string }) {
  const st = siteDict(lang);
  return (
    <ul className="lp-phones">
      {ids.map((tid) => {
        const s = sampleFor(tid, lang);
        return (
          <li key={tid} className="lp-model">
            <Link href={`/demo/${tid}`} className="lp-model-ph" aria-label={`${d.demo} : ${st.templates[tid].name}`}>
              <PhoneTemplate template={tid} names={[s.partner1, s.partner2 ?? ""]} lang={lang} tag={isKids(tid) ? kidsLabel : undefined} />
            </Link>
            <h3>{st.templates[tid].name.replace(/ · Save the date$/, "")}</h3>
            <p>{st.templates[tid].tagline}</p>
            <div className="lp-model-btns">
              <Link className="lp-link" href={`/demo/${tid}`}>{d.demo}</Link>
              <Link className="lp-link is-gold" href={`/creer?t=${tid}`}>{d.useIt}</Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export default async function CategoryLanding({ id }: { id: LandingId }) {
  const [lang, order, enabled] = await Promise.all([getLang(), getTemplateOrder(), paymentsOn().catch(() => false)]);
  const d = landingDict(lang);
  const p = d.pages[id];
  const prices = enabled ? await getPrices().catch(() => null) : null;
  const price: Price = prices ? { std: money(lang, prices.std), inv: money(lang, prices.invitation), pack: money(lang, prices.pack) } : null;
  const faq = p.faq(price);
  const { main, std } = templatesFor(id, order);
  const hero = [...main, ...std].slice(0, 3);
  const createHref = main[0] ? `/creer?t=${main[0]}` : "/creer";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: d.home, item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: p.short, item: `${SITE}/${id}` },
      ] },
      { "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
    ],
  };

  return (
    <main className="site lp-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={ld(jsonLd)} />
      <nav className="lp-nav wrap-site">
        <Link href="/" className="ed-home" aria-label={siteDict(lang).common.backHome}><span aria-hidden="true">←</span> <Logo height={28} /></Link>
        <div className="lp-nav-r">
          <Link href="/offres" className="lp-navlink">{d.offers}</Link>
          <a href="#faq" className="lp-navlink">{d.faqNav}</a>
          <LangSwitch />
          <Link className="btn-s ghost" href={createHref}>{d.create}</Link>
        </div>
      </nav>

      <header className="lp-hero wrap-site">
        <div className="lp-hero-txt">
          <ol className="lp-crumbs" aria-label={d.home}>
            <li><Link href="/">{d.home}</Link></li>
            <li aria-current="page">{p.short}</li>
          </ol>
          <p className="lp-eyebrow">{p.kicker}</p>
          <h1>{p.h1} <em>{p.script}</em></h1>
          <p className="lp-lead">{p.lead}</p>
          <div className="lp-cta">
            <Link className="btn-s" href={createHref}>{d.ctaCreate}</Link>
            <a className="btn-s ghost" href="#modeles">{d.ctaModels}</a>
          </div>
        </div>
        <div className={`lp-fan n${hero.length}`} aria-hidden="true">
          {hero.map((tid, i) => {
            const s = sampleFor(tid, lang);
            return <div key={tid} className={`lp-fan-ph i${i}`}><PhoneTemplate template={tid} names={[s.partner1, s.partner2 ?? ""]} lang={lang} /></div>;
          })}
        </div>
      </header>

      <section id="modeles" className="lp-sec wrap-site" aria-labelledby="lp-models-t">
        <h2 id="lp-models-t">{p.galleryTitle}</h2>
        <p className="lp-sub">{p.galleryLead}</p>
        <Phones ids={main} lang={lang} d={d} kidsLabel={d.kids} />
        {std.length > 0 && p.stdTitle && (
          <>
            <h2 className="lp-h2-2">{p.stdTitle}</h2>
            <p className="lp-sub">{p.stdLead}</p>
            <Phones ids={std} lang={lang} d={d} kidsLabel={d.kids} />
          </>
        )}
      </section>

      <section className="lp-sec lp-band" aria-labelledby="lp-ben-t">
        <div className="wrap-site">
          <h2 id="lp-ben-t">{p.benefitsTitle}</h2>
          <ul className="lp-benefits">
            {p.benefits.map(([h, t], i) => (
              <li key={h}>
                <svg className="lp-ic" viewBox="0 0 32 32" aria-hidden="true">{BENEFIT_ICONS[i % BENEFIT_ICONS.length]}</svg>
                <h3>{h}</h3>
                <p>{t}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="lp-sec wrap-site" aria-labelledby="lp-steps-t">
        <p className="lp-eyebrow">{d.stepsKicker}</p>
        <h2 id="lp-steps-t">{d.stepsTitle}</h2>
        <ol className="lp-steps">
          {d.steps.map(([h, t], i) => (
            <li key={h}><span className="lp-num" aria-hidden="true">{["I", "II", "III"][i]}</span><h3>{h}</h3><p>{t}</p></li>
          ))}
        </ol>
      </section>

      <section className="lp-sec lp-guide wrap-site" aria-labelledby="lp-guide-t">
        <h2 id="lp-guide-t">{p.guideTitle}</h2>
        <div className="lp-article">
          {p.guide.map((g) => (
            <article key={g.h}>
              <h3>{g.h}</h3>
              {g.p.map((x) => <p key={x.slice(0, 32)}>{x}</p>)}
            </article>
          ))}
        </div>
      </section>

      <section id="faq" className="lp-sec lp-band" aria-labelledby="lp-faq-t">
        <div className="wrap-site">
          <p className="lp-eyebrow">{d.faqKicker}</p>
          <h2 id="lp-faq-t">{d.faqTitle}</h2>
          <div className="lp-faq">
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}<span className="lp-plus" aria-hidden="true" /></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-sec wrap-site" aria-labelledby="lp-others-t">
        <p className="lp-eyebrow">{d.othersKicker}</p>
        <h2 id="lp-others-t">{d.othersTitle}</h2>
        <ul className="lp-others">
          {LANDINGS.filter((o) => o !== id).map((o) => (
            <li key={o}><Link href={`/${o}`}><span>{d.pages[o].short}</span><small>{d.pages[o].script}</small><i aria-hidden="true">→</i></Link></li>
          ))}
        </ul>
      </section>

      <section className="lp-final wrap-site">
        <h2>{d.finalTitle}</h2>
        <p className="lp-sub">{d.finalLead}</p>
        <Link className="btn-s" href={createHref}>{d.ctaCreate}</Link>
      </section>

      <footer className="lp-foot wrap-site">
        <CategoryNav />
        <LegalLinks />
      </footer>
    </main>
  );
}
