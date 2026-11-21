import type { Metadata } from "next";
import HomeClient from "./HomeClient";
import { seoDict } from "@/lib/i18n/seo";
import { LEGAL } from "@/lib/legal";
import { getLang, getT } from "@/lib/i18n/server";
import { getAdminSetting } from "@/lib/admin/settings";
import { getPrices, paymentsOn } from "@/lib/payment";
import { money } from "@/lib/prices";
import { getTemplateOrder } from "@/lib/admin/templateOrder";
import { getPublishedReviews, getReviewStats } from "@/lib/reviews";

const SITE=process.env.NEXT_PUBLIC_SITE_URL||"https://ecartestudio.com";

// Titre et description pensés pour Google (mots-clés : faire-part, invitation animée, save the date…), voir docs/seo.md.
export async function generateMetadata(): Promise<Metadata> {
  const lang=await getLang();
  const s=seoDict(lang);
  return { title:{absolute:s.homeTitle}, description:s.homeDesc, alternates:{canonical:"/"},
    openGraph:{siteName:"E-carte Studio",type:"website",url:"/",title:s.homeTitle,description:s.homeDesc,locale:lang==="en"?"en_US":"fr_FR",images:[{url:"/og-accueil.jpg",width:1200,height:630}]} };
}

type PublicPromotion={code:string;kind:"percent"|"amount";value:number;expiresAt?:number};
export default async function Home() {
  const [lang,t,enabled,promo,order,reviews,reviewStats]=await Promise.all([getLang(),getT(),paymentsOn().catch(()=>false),getAdminSetting<PublicPromotion>("public_promo").catch(()=>null),getTemplateOrder(),getPublishedReviews(),getReviewStats()]);
  const active=enabled&&promo&&(!promo.expiresAt||promo.expiresAt>Date.now()/1000)&&Number.isFinite(promo.value);
  const label=active?(promo.kind==="percent"?t.home.promoPercent(promo.value):t.home.promoAmount(new Intl.NumberFormat(lang==="en"?"en-IE":"fr-FR",{style:"currency",currency:"EUR"}).format(promo.value/100))):undefined;
  // Prix affiché dans la FAQ seulement si les paiements sont actifs (sinon « gratuit pour le moment »).
  const p=enabled?await getPrices().catch(()=>null):null;
  const price=p?{std:money(lang,p.std),inv:money(lang,p.invitation),pack:money(lang,p.pack)}:null;
  // Données structurées FAQPage (Google peut afficher les questions dans ses résultats).
  const faqLd={"@context":"https://schema.org","@type":"FAQPage",mainEntity:t.home.faq(price).map(([q,a])=>({"@type":"Question",name:q,acceptedAnswer:{"@type":"Answer",text:a}}))};
  // Données structurées de la marque (nom, logo, contact) et du site, pour la fiche Google.
  const orgLd={"@context":"https://schema.org","@graph":[
    {"@type":"Organization","@id":`${SITE}/#org`,name:LEGAL.brand,url:SITE,logo:`${SITE}/brand/es-icone-512.png`,email:LEGAL.email,description:seoDict(lang).orgDesc},
    {"@type":"WebSite","@id":`${SITE}/#site`,name:LEGAL.brand,url:SITE,inLanguage:lang==="en"?"en":"fr",publisher:{"@id":`${SITE}/#org`}},
  ]};
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(faqLd).replace(/</g,"\\u003c")}} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(orgLd).replace(/</g,"\\u003c")}} />
    <HomeClient order={order} price={price} reviews={reviews} reviewStats={reviewStats} publicPromo={active&&label?{code:promo.code,label}:undefined} />
  </>;
}
