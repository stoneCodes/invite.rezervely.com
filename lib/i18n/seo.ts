/* Textes du référencement (balises title / description, données structurées), FR + EN.
   Séparés de site-fr / site-en pour rester courts et faciles à retravailler (voir docs/seo.md).
   Règle : ne rien promettre que le site ne fait pas. */
import type { Lang } from "./index";

type CatId = "mariage" | "anniversaire" | "baby-shower";

const fr = {
  homeTitle: "Faire-part et invitations animées en ligne · E-carte Studio",
  homeDesc:
    "Faire-part de mariage, save the date, invitations d'anniversaire et de baby shower animés, à envoyer par un simple lien. Réponses des invités (RSVP) suivies en direct.",
  orgDesc: "Invitations et faire-part animés en ligne : mariage, save the date, anniversaire, baby shower.",
  /** Démo d'un modèle : « Lac aux cygnes · Invitation de mariage animée ». */
  demoTitle: (name: string, cat: CatId, std: boolean) =>
    `${name.replace(/ · Save the date$/, "")} · ${std ? "Save the date digital" : cat === "anniversaire" ? "Invitation d'anniversaire animée" : cat === "baby-shower" ? "Invitation baby shower animée" : "Faire-part de mariage animé"}`,
  demoDesc: (tagline: string) => `${tagline}. Essayez la démo, puis créez votre invitation et partagez-la par un simple lien.`,
  productName: (k: "std" | "invitation" | "pack"): string =>
    k === "std" ? "Save the date animé" : k === "invitation" ? "Invitation animée" : "Pack save the date + invitation",
  offerDesc: "Création et aperçu gratuits, paiement unique à la publication.",
};

const en: typeof fr = {
  homeTitle: "Animated online invitations and wedding cards · E-carte Studio",
  homeDesc:
    "Animated wedding invitations, save the dates, birthday and baby shower invitations, shared with a simple link. Track your guests' replies (RSVP) live.",
  orgDesc: "Animated online invitations: weddings, save the dates, birthdays, baby showers.",
  demoTitle: (name, cat, std) =>
    `${name.replace(/ · Save the date$/, "")} · ${std ? "Digital save the date" : cat === "anniversaire" ? "Animated birthday invitation" : cat === "baby-shower" ? "Animated baby shower invitation" : "Animated wedding invitation"}`,
  demoDesc: (tagline) => `${tagline}. Try the demo, then create your invitation and share it with a simple link.`,
  productName: (k) => (k === "std" ? "Animated save the date" : k === "invitation" ? "Animated invitation" : "Save the date + invitation pack"),
  offerDesc: "Free to create and preview, one-time payment when you publish.",
};

export const seoDict = (l: Lang) => (l === "en" ? en : fr);
