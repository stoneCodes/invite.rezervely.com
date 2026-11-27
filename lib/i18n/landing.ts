/* Pages d'atterrissage par catégorie (référencement, voir docs/seo.md) : textes FR + EN.
   Une page = une intention de recherche (« faire-part mariage en ligne », « invitation anniversaire animée »…).
   Règle : ne rien promettre que le site ne fait pas ; pas de prix écrit en dur (il vient de l'admin). */
import type { Lang } from "./index";

export const LANDINGS = ["faire-part-mariage", "mariage-coutumier", "invitation-anniversaire", "invitation-baby-shower"] as const;
export type LandingId = (typeof LANDINGS)[number];

export type Price = { std: string; inv: string; pack: string } | null;

type Page = {
  metaTitle: string;
  metaDesc: string;
  /** Libellé court (fil d'Ariane, liens entre catégories). */
  short: string;
  kicker: string;
  h1: string;
  script: string;
  lead: string;
  galleryTitle: string;
  galleryLead: string;
  stdTitle?: string;
  stdLead?: string;
  benefitsTitle: string;
  benefits: [string, string][];
  guideTitle: string;
  guide: { h: string; p: string[] }[];
  faq: (price: Price) => [string, string][];
};

type Dict = {
  home: string;
  create: string;
  faqNav: string;
  offers: string;
  ctaCreate: string;
  ctaModels: string;
  demo: string;
  useIt: string;
  kids: string;
  stepsKicker: string;
  stepsTitle: string;
  steps: [string, string][];
  faqKicker: string;
  faqTitle: string;
  othersKicker: string;
  othersTitle: string;
  finalTitle: string;
  finalLead: string;
  footerNav: string;
  pages: Record<LandingId, Page>;
};

const priceFr = (p: Price, which: "inv" | "std") =>
  p
    ? `${which === "std" ? `Le save the date coûte ${p.std}` : `L'invitation coûte ${p.inv}`}, TTC, payée une seule fois au moment de publier. Invités, réponses et modifications sont illimités. La création et l'aperçu sont gratuits : vous ne payez que si vous publiez.`
    : "La création, l'aperçu et la publication sont gratuits pour le moment. Si cela change, le prix sera affiché clairement avant de publier, sans surprise.";
const priceEn = (p: Price, which: "inv" | "std") =>
  p
    ? `${which === "std" ? `The save the date costs ${p.std}` : `The invitation costs ${p.inv}`}, VAT included, paid once when you publish. Unlimited guests, replies and edits. Creating and previewing are free: you only pay if you publish.`
    : "Creating, previewing and publishing are free for now. If that changes, the price will be shown clearly before you publish, with no surprises.";

const fr: Dict = {
  home: "Accueil",
  create: "Créer",
  faqNav: "FAQ",
  offers: "Offres",
  ctaCreate: "Créer mon invitation",
  ctaModels: "Voir les modèles",
  demo: "Voir la démo",
  useIt: "Choisir ce modèle",
  kids: "Enfant",
  stepsKicker: "En quelques minutes",
  stepsTitle: "Comment ça marche",
  steps: [
    ["Choisissez un modèle", "Chaque modèle a sa propre ouverture, sa lumière et sa musique. Essayez les démos avant de choisir."],
    ["Personnalisez", "Prénoms, date, lieu, programme, photo, musique… L'aperçu se met à jour pendant que vous écrivez."],
    ["Partagez le lien", "Publiez, puis envoyez le lien par WhatsApp, SMS ou e-mail. Les réponses arrivent dans votre espace."],
  ],
  faqKicker: "Vos questions",
  faqTitle: "Questions fréquentes",
  othersKicker: "Autres événements",
  othersTitle: "Une invitation pour chaque moment",
  finalTitle: "Prêts à faire briller votre invitation ?",
  finalLead: "Créez-la gratuitement et regardez l'aperçu prendre vie. Vous ne publiez que lorsque tout vous plaît.",
  footerNav: "Invitations par événement",
  pages: {
    "faire-part-mariage": {
      metaTitle: "Faire-part de mariage en ligne animé et save the date digital",
      metaDesc:
        "Créez un faire-part de mariage animé à envoyer par WhatsApp ou e-mail : ouverture spectaculaire, musique, programme, lieu et réponses des invités (RSVP) suivies en direct.",
      short: "Faire-part de mariage",
      kicker: "Mariage",
      h1: "Faire-part de mariage en ligne, animé",
      script: "qui s'ouvre comme un premier regard",
      lead:
        "Une invitation qui s'ouvre sous les yeux de vos invités : un portail fleuri, une enveloppe scellée, un lac à l'aube. Puis tout ce qu'ils doivent savoir, et un formulaire pour vous répondre. Envoyée par un simple lien, sans papier ni frais de poste.",
      galleryTitle: "Nos faire-part de mariage animés",
      galleryLead: "Chaque modèle a sa propre ouverture et sa propre mise en page. Touchez « Voir la démo » pour le vivre comme vos invités.",
      stdTitle: "Les save the date assortis",
      stdLead: "Annoncez la date des mois à l'avance avec un save the date de la même collection, puis envoyez l'invitation complète.",
      benefitsTitle: "Tout ce que contient votre faire-part",
      benefits: [
        ["Une ouverture inoubliable", "Clé à tourner, sceau à briser, date à gratter : vos invités découvrent l'invitation d'un geste, avec la musique de votre choix."],
        ["Les réponses en direct", "Présence, nombre de personnes, petit mot : tout arrive dans votre espace, avec un récapitulatif par e-mail chaque jour."],
        ["Le choix du repas", "Plats, boissons, desserts, allergies : chaque invité choisit pour chaque personne, et vous voyez les totaux."],
        ["Le programme et le lieu", "Mairie, cérémonie, cocktail, soirée : chaque étape avec son heure, l'itinéraire en un geste et l'ajout à l'agenda."],
        ["Dress code et liste de souhaits", "Les couleurs de la journée sur des tenues recolorées, vos liens de cadeaux et votre cagnotte."],
        ["La liste des invités en PDF", "Exportez les réponses en tableur ou en PDF élégant pour le traiteur et le plan de table."],
      ],
      guideTitle: "Bien préparer votre faire-part de mariage",
      guide: [
        {
          h: "Quand envoyer le faire-part de mariage ?",
          p: [
            "Comptez deux à trois mois avant le mariage pour le faire-part, et six à douze mois pour le save the date si vos invités doivent réserver un voyage ou un hébergement. Un faire-part en ligne arrive instantanément : vous pouvez l'envoyer plus tard qu'un faire-part papier, mais laissez à chacun le temps de s'organiser.",
            "Fixez une date limite de réponse environ un mois avant le jour J : c'est le moment où le traiteur et la salle vous demanderont le nombre définitif de convives.",
          ],
        },
        {
          h: "Que mettre sur un faire-part de mariage ?",
          p: [
            "L'essentiel : vos prénoms, la date, l'heure et l'adresse de chaque moment (mairie, cérémonie religieuse, vin d'honneur, dîner, soirée), et la façon de répondre. Sur un faire-part en ligne, vous pouvez aller plus loin sans surcharger : le programme détaillé, un dress code, une photo, quelques mots de votre histoire, un verset ou une citation, la liste de cadeaux.",
            "Les invités n'ont rien à installer : ils ouvrent le lien dans leur navigateur, sur téléphone comme sur ordinateur, et votre invitation peut être en français ou en anglais.",
          ],
        },
        {
          h: "Faire-part papier ou faire-part digital ?",
          p: [
            "Le faire-part digital ne remplace pas forcément le papier : beaucoup de couples envoient quelques cartes imprimées aux grands-parents et le lien à tous les autres. Il a pourtant de vrais atouts : pas d'impression ni de timbres, des invités prévenus en une seconde partout dans le monde, des modifications possibles à tout moment, et des réponses centralisées au lieu d'appels et de messages éparpillés.",
            "Vous pouvez modifier votre invitation autant de fois que vous voulez : le lien ne change jamais et vos invités voient toujours la dernière version.",
          ],
        },
      ],
      faq: (p) => [
        ["Combien coûte un faire-part de mariage en ligne ?", priceFr(p, "inv")],
        ["Comment envoyer le faire-part par WhatsApp ?", "Une fois l'invitation publiée, vous recevez un lien à coller dans WhatsApp, un SMS ou un e-mail. Dans WhatsApp, le lien s'affiche avec un aperçu en forme d'enveloppe à vos prénoms."],
        ["Mes invités doivent-ils installer une application ?", "Non. Ils ouvrent le lien dans leur navigateur habituel (Safari, Chrome…), sans compte ni téléchargement."],
        ["Puis-je envoyer un save the date puis l'invitation ?", "Oui. Chaque collection a un save the date assorti. Le pack réunit les deux, et les informations déjà saisies sont reprises pour la seconde création."],
        ["Comment suivre les réponses de nos invités ?", "Dans votre espace personnel : liste des réponses, nombre de personnes attendues, choix du repas, export en tableur ou en PDF, et un récapitulatif quotidien par e-mail."],
        ["Combien de temps le faire-part reste-t-il en ligne ?", "Jusqu'à 3 mois après la date du mariage. Il est ensuite supprimé automatiquement, avec les photos et les réponses."],
      ],
    },
    "mariage-coutumier": {
      metaTitle: "Faire-part de mariage coutumier et invitation pour la dot, en ligne",
      metaDesc:
        "Invitation animée pour mariage coutumier, dot ou mariage traditionnel africain : habillée du pagne des mariés, raphia, programme, lieu et réponses des invités suivies en direct.",
      short: "Mariage coutumier",
      kicker: "Mariage coutumier · Dot",
      h1: "Faire-part de mariage coutumier, habillé de votre pagne",
      script: "pour la dot et le mariage traditionnel",
      lead:
        "Un rideau de raphia que l'on écarte du doigt, puis une invitation entièrement habillée du pagne que vous avez choisi pour la cérémonie. Pensé pour le mariage coutumier, la dot et le mariage traditionnel, et envoyé à toute la famille par un simple lien.",
      galleryTitle: "L'invitation et son save the date",
      galleryLead: "Le coutumier existe en invitation complète et en save the date assorti, pour annoncer la date bien avant la cérémonie.",
      benefitsTitle: "Une invitation à l'image de votre cérémonie",
      benefits: [
        ["Votre pagne partout", "Importez la photo de votre pagne : il habille les bandes, les losanges du programme et la date. Un second pagne est possible pour les tenues des femmes."],
        ["Le raphia à écarter", "L'invitation s'ouvre sur un rideau de raphia : chaque brin se balance sous le doigt avant de découvrir vos prénoms."],
        ["La date nouée dans le pagne", "Vos invités tirent le nœud pour découvrir la date : un geste qui rappelle les présents de la dot."],
        ["Le carnet du tailleur", "Le dress code est présenté comme les croquis d'un tailleur : chemise et robe dessinées dans votre tissu, avec vos consignes."],
        ["Les familles à l'honneur", "Une phrase pour présenter les familles qui vous unissent, en tête de l'invitation, si vous le souhaitez."],
        ["Toutes les réponses au même endroit", "Présence, nombre de personnes, choix du repas : suivez tout dans votre espace, exportable en tableur ou en PDF."],
      ],
      guideTitle: "Inviter à un mariage coutumier",
      guide: [
        {
          h: "Que mettre sur une invitation de mariage coutumier ?",
          p: [
            "Les prénoms des mariés et, souvent, le nom des familles qui s'unissent ; la date, l'heure et l'adresse de la cérémonie ; le programme (accueil des familles, remise de la dot, repas, soirée) ; le dress code, très souvent le pagne choisi pour l'occasion ; et la façon de confirmer sa présence.",
            "Pour une famille dispersée entre plusieurs pays, un lien partagé sur WhatsApp est souvent le moyen le plus simple de prévenir tout le monde en même temps.",
          ],
        },
        {
          h: "Comment annoncer le dress code et le pagne ?",
          p: [
            "Montrez le tissu plutôt que de le décrire : avec la photo de votre pagne, vos invités voient la couleur et le motif exacts, et savent quoi acheter ou faire coudre. Vous pouvez ajouter vos consignes (modèle de tenue, où trouver le tissu, date limite) en quelques lignes.",
            "Si les hommes et les femmes portent des tissus différents, chacun voit le sien.",
          ],
        },
        {
          h: "Coutumier, civil, religieux : une invitation ou plusieurs ?",
          p: [
            "Beaucoup de couples célèbrent le mariage coutumier à une date différente du mariage civil ou religieux. Vous pouvez créer une invitation par cérémonie, chacune avec son propre lien et ses propres réponses, ou réunir toutes les étapes dans le programme d'une seule invitation.",
          ],
        },
      ],
      faq: (p) => [
        ["Combien coûte l'invitation de mariage coutumier ?", priceFr(p, "inv")],
        ["Puis-je utiliser la photo de notre propre pagne ?", "Oui. Photographiez votre tissu bien à plat et importez-le dans l'éditeur : il habille toute l'invitation. Vous pouvez régler la taille du motif et ajouter un second pagne pour les femmes."],
        ["L'invitation convient-elle pour la dot ?", "Oui. Le programme, les textes et le titre sont libres : vous l'adaptez à la dot, à la présentation des familles ou au mariage traditionnel."],
        ["Toute la famille peut-elle l'ouvrir ?", "Oui, sur n'importe quel téléphone récent, sans application ni compte. L'invitation peut être en français ou en anglais."],
        ["Comment suivre les réponses ?", "Dans votre espace personnel : liste des réponses, nombre de personnes attendues, export en tableur ou en PDF, et un récapitulatif quotidien par e-mail."],
        ["Existe-t-il un save the date assorti ?", "Oui : le save the date « Le coutumier », où l'on tire le nœud du pagne au son du tambour, pour annoncer la date avant l'invitation."],
      ],
    },
    "invitation-anniversaire": {
      metaTitle: "Invitation anniversaire en ligne animée, adulte et enfant",
      metaDesc:
        "Créez une invitation d'anniversaire animée à envoyer par WhatsApp : vinyle, champagne, magazine, gâteau ou piñata, pour adultes et enfants, avec réponses des invités suivies en direct.",
      short: "Invitation d'anniversaire",
      kicker: "Anniversaire",
      h1: "Invitation d'anniversaire en ligne, animée",
      script: "pour les grands et les petits",
      lead:
        "Une bouteille de champagne à sabrer, un disque à poser, des bougies à souffler, une piñata à frapper : vos invités ouvrent l'invitation d'un geste, puis découvrent la fête et vous répondent. Pour 18, 30, 40, 50 ans ou pour le premier anniversaire.",
      galleryTitle: "Nos invitations d'anniversaire animées",
      galleryLead: "Des modèles pour les adultes et des modèles pour les enfants, chacun avec son ouverture et ses sons. Essayez les démos.",
      benefitsTitle: "Tout pour organiser la fête",
      benefits: [
        ["Une ouverture à vivre", "On sabre, on pose le diamant, on souffle, on frappe : l'invitation commence par un geste et un son."],
        ["L'âge à l'honneur", "Le grand chiffre de l'âge, une photo de la personne fêtée, et les bougies du gâteau qui correspondent à son âge."],
        ["Fête surprise", "Prévenez les invités que la fête est une surprise pour qu'aucun ne vende la mèche."],
        ["Pensé pour les enfants", "Heure de fin, téléphone d'un parent, allergies, et deux palettes de couleurs au choix pour les modèles enfant."],
        ["Les réponses en direct", "Qui vient, combien de personnes, petits mots : tout arrive dans votre espace, avec un récapitulatif par e-mail."],
        ["Cadeaux et cagnotte", "Une liste de souhaits avec vos liens et une cagnotte, pour éviter les doublons."],
      ],
      guideTitle: "Réussir son invitation d'anniversaire",
      guide: [
        {
          h: "Que mettre sur une invitation d'anniversaire ?",
          p: [
            "Le prénom et l'âge de la personne fêtée, la date, l'heure de début (et de fin pour une fête d'enfants), l'adresse, le thème ou le dress code s'il y en a un, et la date limite pour répondre. Ajoutez un numéro de téléphone pour les parents et une question sur les allergies si la fête réunit des enfants.",
          ],
        },
        {
          h: "Quand envoyer l'invitation ?",
          p: [
            "Deux à trois semaines avant la fête suffisent en général ; quatre à six semaines pour un grand anniversaire (30, 40, 50 ans) ou si des invités viennent de loin. Un lien envoyé par WhatsApp arrive tout de suite, et vous pouvez corriger un détail après l'envoi : tout le monde voit la dernière version.",
          ],
        },
        {
          h: "Organiser une fête surprise sans se trahir",
          p: [
            "Envoyez l'invitation directement aux invités, jamais dans un groupe où se trouve la personne fêtée, et précisez clairement que c'est une surprise. Indiquez une heure d'arrivée avant celle de la personne fêtée, et regroupez les réponses dans votre espace plutôt que dans une conversation partagée.",
          ],
        },
      ],
      faq: (p) => [
        ["Combien coûte une invitation d'anniversaire en ligne ?", priceFr(p, "inv")],
        ["Y a-t-il des modèles pour les enfants ?", "Oui : le gâteau magique et la piñata, en deux palettes au choix (rose et menthe, ou bleu ciel et jaune), avec l'heure de fin, le téléphone d'un parent et les allergies."],
        ["Comment l'envoyer par WhatsApp ?", "Une fois publiée, vous recevez un lien à coller dans WhatsApp, un SMS ou un e-mail. Les invités l'ouvrent dans leur navigateur, sans application."],
        ["Puis-je ajouter une photo ?", "Oui, c'est facultatif. Selon le modèle, elle remplit les chiffres de l'âge, la pochette du disque, le décor du gâteau ou un ballon."],
        ["Comment savoir qui vient ?", "Chaque invité répond à la fin de l'invitation. Vous suivez les réponses dans votre espace et recevez un récapitulatif quotidien par e-mail."],
        ["Puis-je modifier l'invitation après l'envoi ?", "Oui, autant de fois que vous voulez. Le lien ne change pas : vos invités voient toujours la dernière version."],
      ],
    },
    "invitation-baby-shower": {
      metaTitle: "Invitation baby shower en ligne animée, avec révélation du sexe",
      metaDesc:
        "Créez une invitation de baby shower animée : livre d'histoire à feuilleter ou montgolfière dans les nuages, pronostics des invités, révélation fille ou garçon facultative, liste de naissance et réponses.",
      short: "Invitation baby shower",
      kicker: "Baby shower",
      h1: "Invitation baby shower en ligne, animée",
      script: "pour fêter l'arrivée de bébé",
      lead:
        "Un livre que l'on ouvre page après page, ou une montgolfière qui s'élève dans un ciel de nacre : une invitation douce et raffinée pour réunir vos proches autour de bébé. Avec les pronostics des invités et, si vous le souhaitez, la révélation fille ou garçon.",
      galleryTitle: "Nos invitations de baby shower animées",
      galleryLead: "Deux univers tout en douceur, chacun avec son ouverture. Essayez les démos.",
      benefitsTitle: "Une invitation pensée pour bébé",
      benefits: [
        ["Les pronostics des invités", "Prénom, date de naissance, poids : chaque invité tente sa chance en répondant, et vous retrouvez tous les pronostics."],
        ["La révélation fille ou garçon", "Avec « Sur un petit nuage », un ballon de soie se teinte puis s'ouvre sur « C'est une fille » ou « C'est un garçon ». Facultatif."],
        ["La liste de naissance", "Vos liens de cadeaux et une cagnotte, pour que chacun offre ce qui vous sera vraiment utile."],
        ["Des couleurs tout en douceur", "Ivoire, rose ou bleu : choisissez la palette, ou gardez la surprise."],
        ["Le programme et le lieu", "Heure, adresse, itinéraire en un geste et ajout à l'agenda."],
        ["Les réponses en direct", "Qui vient, combien de personnes, petits mots pour bébé : tout arrive dans votre espace."],
      ],
      guideTitle: "Organiser une baby shower",
      guide: [
        {
          h: "Quand organiser la baby shower et envoyer l'invitation ?",
          p: [
            "La baby shower a souvent lieu entre le septième et le huitième mois de grossesse, quand la future maman est encore à l'aise pour recevoir. Envoyez l'invitation trois à quatre semaines avant, avec une date limite de réponse une semaine avant la fête.",
          ],
        },
        {
          h: "Que mettre sur une invitation de baby shower ?",
          p: [
            "Le prénom de la future maman (ou des futurs parents), la date, l'heure et l'adresse, le mois prévu pour la naissance, le thème ou les couleurs, et la liste de naissance. C'est aussi le bon endroit pour lancer le jeu des pronostics : prénom, date et poids de bébé.",
          ],
        },
        {
          h: "Baby shower et gender reveal",
          p: [
            "Si vous connaissez le sexe du bébé et voulez l'annoncer, la révélation peut se faire dans l'invitation elle-même : le sexe n'apparaît nulle part avant le geste, pour garder le suspense jusqu'au bout. Si vous préférez la surprise, l'invitation parle simplement de « bébé ».",
          ],
        },
      ],
      faq: (p) => [
        ["Combien coûte une invitation de baby shower ?", priceFr(p, "inv")],
        ["Comment fonctionne la révélation fille ou garçon ?", "Dans le modèle « Sur un petit nuage », cochez la révélation : vos invités voient un ballon de soie se teinter puis s'ouvrir sur l'annonce. Le sexe n'est écrit nulle part avant."],
        ["Comment fonctionnent les pronostics ?", "Si vous les activez, chaque invité propose un prénom, une date de naissance et un poids en répondant. Vous les retrouvez avec sa réponse dans votre espace."],
        ["Puis-je ajouter une liste de naissance ?", "Oui : jusqu'à 20 liens vers vos cadeaux et un lien de cagnotte, affichés juste avant la réponse."],
        ["Mes invités doivent-ils installer une application ?", "Non. Ils ouvrent le lien dans leur navigateur, sur téléphone comme sur ordinateur."],
        ["Comment l'envoyer ?", "Une fois publiée, vous recevez un lien à partager par WhatsApp, SMS ou e-mail."],
      ],
    },
  },
};

const en: Dict = {
  home: "Home",
  create: "Create",
  faqNav: "FAQ",
  offers: "Pricing",
  ctaCreate: "Create my invitation",
  ctaModels: "See the designs",
  demo: "See the demo",
  useIt: "Use this design",
  kids: "Kids",
  stepsKicker: "In a few minutes",
  stepsTitle: "How it works",
  steps: [
    ["Pick a design", "Each design has its own opening, light and music. Try the demos before you choose."],
    ["Personalise it", "Names, date, venue, schedule, photo, music… The preview updates as you type."],
    ["Share the link", "Publish, then send the link by WhatsApp, text or email. Replies arrive in your dashboard."],
  ],
  faqKicker: "Your questions",
  faqTitle: "Frequently asked questions",
  othersKicker: "Other events",
  othersTitle: "An invitation for every moment",
  finalTitle: "Ready to bring your invitation to life?",
  finalLead: "Create it for free and watch the preview come alive. You only publish when you love it.",
  footerNav: "Invitations by event",
  pages: {
    "faire-part-mariage": {
      metaTitle: "Animated online wedding invitations and digital save the dates",
      metaDesc:
        "Create an animated wedding invitation to send by WhatsApp or email: a spectacular opening, music, schedule, venue and guest replies (RSVP) tracked live.",
      short: "Wedding invitations",
      kicker: "Wedding",
      h1: "Animated online wedding invitations",
      script: "that open like a first glance",
      lead:
        "An invitation that opens before your guests' eyes: a garden gate in bloom, a sealed envelope, a lake at dawn. Then everything they need to know, and a form to reply. Sent with a simple link, with no paper or postage.",
      galleryTitle: "Our animated wedding invitations",
      galleryLead: "Each design has its own opening and layout. Tap “See the demo” to experience it like your guests.",
      stdTitle: "Matching save the dates",
      stdLead: "Announce the date months ahead with a save the date from the same collection, then send the full invitation.",
      benefitsTitle: "Everything your invitation includes",
      benefits: [
        ["An unforgettable opening", "A key to turn, a seal to break, a date to scratch: guests discover the invitation with a gesture, to the music you chose."],
        ["Live replies", "Attendance, party size, a short note: everything lands in your dashboard, with a daily email summary."],
        ["Meal choices", "Mains, drinks, desserts, allergies: each guest chooses for each person, and you see the totals."],
        ["Schedule and venue", "Ceremony, cocktails, reception: each step with its time, directions in one tap and add to calendar."],
        ["Dress code and wish list", "The day's colours on recoloured outfits, your gift links and your cash fund."],
        ["Guest list as a PDF", "Export replies as a spreadsheet or an elegant PDF for the caterer and the seating plan."],
      ],
      guideTitle: "Preparing your wedding invitation",
      guide: [
        {
          h: "When should you send wedding invitations?",
          p: [
            "Allow two to three months before the wedding for the invitation, and six to twelve months for the save the date if guests need to book travel or accommodation. An online invitation arrives instantly, but still give everyone time to plan.",
            "Set an RSVP deadline about a month before the day: that is when the caterer and venue will ask for final numbers.",
          ],
        },
        {
          h: "What goes on a wedding invitation?",
          p: [
            "The essentials: your names, the date, the time and address of each moment (ceremony, cocktails, dinner, party), and how to reply. Online, you can add more without clutter: a detailed schedule, a dress code, a photo, a few words about your story, a verse or quote, your gift list.",
            "Guests install nothing: they open the link in their browser, on phone or computer, and your invitation can be in English or French.",
          ],
        },
        {
          h: "Paper or digital invitations?",
          p: [
            "Digital doesn't have to replace paper: many couples post a few printed cards to grandparents and send the link to everyone else. It has real advantages: no printing or stamps, guests reached in a second anywhere in the world, edits at any time, and replies in one place instead of scattered calls and messages.",
          ],
        },
      ],
      faq: (p) => [
        ["How much does an online wedding invitation cost?", priceEn(p, "inv")],
        ["How do I send it by WhatsApp?", "Once published, you get a link to paste into WhatsApp, a text or an email. In WhatsApp, it shows an envelope-style preview with your names."],
        ["Do guests need to install an app?", "No. They open the link in their usual browser, with no account or download."],
        ["Can I send a save the date and then the invitation?", "Yes. Each collection has a matching save the date. The pack includes both, and details you already entered are carried over."],
        ["How do we track replies?", "In your personal dashboard: list of replies, expected headcount, meal choices, spreadsheet or PDF export, and a daily email summary."],
        ["How long does the invitation stay online?", "Until 3 months after the wedding date. It is then deleted automatically, along with photos and replies."],
      ],
    },
    "mariage-coutumier": {
      metaTitle: "Traditional African wedding invitations online, dressed in your fabric",
      metaDesc:
        "Animated invitation for traditional and customary African weddings and bride price ceremonies: dressed in the couple's fabric, raffia, schedule, venue and live guest replies.",
      short: "Traditional wedding",
      kicker: "Traditional wedding",
      h1: "Traditional wedding invitations, dressed in your fabric",
      script: "for customary and bride price ceremonies",
      lead:
        "A raffia curtain you part with a finger, then an invitation entirely dressed in the fabric you chose for the ceremony. Designed for customary weddings and bride price ceremonies, and sent to the whole family with a simple link.",
      galleryTitle: "The invitation and its save the date",
      galleryLead: "The traditional design comes as a full invitation and a matching save the date, to announce the date well ahead.",
      benefitsTitle: "An invitation that looks like your ceremony",
      benefits: [
        ["Your fabric everywhere", "Upload a photo of your fabric: it dresses the bands, the schedule's diamonds and the date. A second fabric is possible for women's outfits."],
        ["Raffia to part", "The invitation opens on a raffia curtain: each strand sways under your finger before revealing your names."],
        ["The date tied in the fabric", "Guests pull the knot to reveal the date: a gesture that echoes the ceremony's gifts."],
        ["The tailor's sketchbook", "The dress code appears as a tailor's sketches: shirt and dress drawn in your fabric, with your notes."],
        ["Families in the spotlight", "An optional line introducing the families you are uniting, at the top of the invitation."],
        ["All replies in one place", "Attendance, party size, meal choices: track everything in your dashboard, exportable as a spreadsheet or PDF."],
      ],
      guideTitle: "Inviting guests to a traditional wedding",
      guide: [
        {
          h: "What goes on a traditional wedding invitation?",
          p: [
            "The couple's names and often the families' names; the date, time and address; the schedule (welcoming the families, the bride price, the meal, the party); the dress code, very often the fabric chosen for the day; and how to confirm attendance.",
            "For a family spread across several countries, a link shared on WhatsApp is often the simplest way to reach everyone at once.",
          ],
        },
        {
          h: "How to announce the dress code and fabric",
          p: [
            "Show the fabric instead of describing it: with a photo of your fabric, guests see the exact colour and pattern and know what to buy or have tailored. If men and women wear different fabrics, each sees their own.",
          ],
        },
        {
          h: "Customary, civil, religious: one invitation or several?",
          p: [
            "Many couples hold the customary ceremony on a different date from the civil or religious wedding. You can create one invitation per ceremony, each with its own link and replies, or bring every step together in a single invitation's schedule.",
          ],
        },
      ],
      faq: (p) => [
        ["How much does the traditional wedding invitation cost?", priceEn(p, "inv")],
        ["Can I use a photo of our own fabric?", "Yes. Photograph your fabric laid flat and upload it in the editor: it dresses the whole invitation. You can adjust the pattern size and add a second fabric for women."],
        ["Does it work for a bride price ceremony?", "Yes. The schedule, texts and title are free: adapt it to the bride price, the families' introduction or the traditional wedding."],
        ["Can the whole family open it?", "Yes, on any recent phone, with no app or account. The invitation can be in English or French."],
        ["How do I track replies?", "In your personal dashboard: list of replies, expected headcount, spreadsheet or PDF export, and a daily email summary."],
        ["Is there a matching save the date?", "Yes: the “Traditional Wedding” save the date, where guests pull the fabric's knot to the sound of a drum."],
      ],
    },
    "invitation-anniversaire": {
      metaTitle: "Animated online birthday invitations for adults and kids",
      metaDesc:
        "Create an animated birthday invitation to send by WhatsApp: vinyl, champagne, magazine, cake or piñata, for adults and kids, with guest replies tracked live.",
      short: "Birthday invitations",
      kicker: "Birthday",
      h1: "Animated online birthday invitations",
      script: "for grown-ups and little ones",
      lead:
        "A champagne bottle to sabre, a record to play, candles to blow out, a piñata to hit: guests open the invitation with a gesture, then discover the party and reply. For an 18th, 30th, 40th, 50th or a first birthday.",
      galleryTitle: "Our animated birthday invitations",
      galleryLead: "Designs for adults and designs for kids, each with its own opening and sounds. Try the demos.",
      benefitsTitle: "Everything to organise the party",
      benefits: [
        ["An opening to experience", "Sabre, drop the needle, blow, hit: the invitation starts with a gesture and a sound."],
        ["The age in the spotlight", "The big age number, a photo of the guest of honour, and cake candles matching their age."],
        ["Surprise party", "Let guests know it's a surprise so nobody gives it away."],
        ["Made for kids", "End time, a parent's phone number, allergies, and two colour palettes for the kids' designs."],
        ["Live replies", "Who's coming, how many, short notes: everything lands in your dashboard, with an email summary."],
        ["Gifts and cash fund", "A wish list with your links and a cash fund, to avoid duplicates."],
      ],
      guideTitle: "A great birthday invitation",
      guide: [
        {
          h: "What goes on a birthday invitation?",
          p: [
            "The name and age of the guest of honour, the date, the start time (and end time for a kids' party), the address, the theme or dress code if any, and the RSVP deadline. Add a parent's phone number and an allergy question if children are invited.",
          ],
        },
        {
          h: "When to send it?",
          p: [
            "Two to three weeks before the party is usually enough; four to six weeks for a milestone birthday or if guests travel. A WhatsApp link arrives instantly, and you can fix a detail after sending: everyone sees the latest version.",
          ],
        },
        {
          h: "Planning a surprise party without giving it away",
          p: [
            "Send the invitation directly to guests, never in a group that includes the guest of honour, and make clear it's a surprise. Give an arrival time before theirs, and keep replies in your dashboard rather than a shared chat.",
          ],
        },
      ],
      faq: (p) => [
        ["How much does an online birthday invitation cost?", priceEn(p, "inv")],
        ["Are there designs for kids?", "Yes: the magic cake and the piñata, in two palettes (pink and mint, or sky blue and yellow), with end time, a parent's phone number and allergies."],
        ["How do I send it by WhatsApp?", "Once published, you get a link to paste into WhatsApp, a text or an email. Guests open it in their browser, no app needed."],
        ["Can I add a photo?", "Yes, optionally. Depending on the design, it fills the age numbers, the record sleeve, the cake topper or a balloon."],
        ["How do I know who's coming?", "Each guest replies at the end of the invitation. You track replies in your dashboard and get a daily email summary."],
        ["Can I edit it after sending?", "Yes, as often as you like. The link never changes: guests always see the latest version."],
      ],
    },
    "invitation-baby-shower": {
      metaTitle: "Animated online baby shower invitations with gender reveal",
      metaDesc:
        "Create an animated baby shower invitation: a storybook to leaf through or a hot-air balloon in the clouds, guest predictions, optional gender reveal, registry and replies.",
      short: "Baby shower invitations",
      kicker: "Baby shower",
      h1: "Animated online baby shower invitations",
      script: "to celebrate baby's arrival",
      lead:
        "A book opened page by page, or a hot-air balloon rising into a pearly sky: a soft, refined invitation to gather your loved ones around baby. With guest predictions and, if you wish, a girl or boy reveal.",
      galleryTitle: "Our animated baby shower invitations",
      galleryLead: "Two gentle worlds, each with its own opening. Try the demos.",
      benefitsTitle: "An invitation designed for baby",
      benefits: [
        ["Guest predictions", "Name, birth date, weight: each guest takes a guess when replying, and you find every prediction."],
        ["Girl or boy reveal", "With “On Cloud Nine”, a silk balloon changes colour then opens on “It's a girl” or “It's a boy”. Optional."],
        ["Baby registry", "Your gift links and a cash fund, so everyone gives something you'll truly use."],
        ["Soft colours", "Ivory, pink or blue: pick the palette, or keep the surprise."],
        ["Schedule and venue", "Time, address, directions in one tap and add to calendar."],
        ["Live replies", "Who's coming, how many, notes for baby: everything lands in your dashboard."],
      ],
      guideTitle: "Planning a baby shower",
      guide: [
        {
          h: "When to hold the baby shower and send invitations?",
          p: [
            "Baby showers often take place in the seventh or eighth month of pregnancy, while the mum-to-be is still comfortable hosting. Send the invitation three to four weeks ahead, with an RSVP deadline a week before the party.",
          ],
        },
        {
          h: "What goes on a baby shower invitation?",
          p: [
            "The mum-to-be's name (or the parents'), the date, time and address, the due month, the theme or colours, and the registry. It's also the perfect place to start the prediction game: baby's name, date and weight.",
          ],
        },
        {
          h: "Baby shower and gender reveal",
          p: [
            "If you know baby's sex and want to announce it, the reveal can happen inside the invitation itself: it isn't written anywhere before the gesture, so the suspense lasts to the end. If you prefer the surprise, the invitation simply says “baby”.",
          ],
        },
      ],
      faq: (p) => [
        ["How much does a baby shower invitation cost?", priceEn(p, "inv")],
        ["How does the girl or boy reveal work?", "In “On Cloud Nine”, tick the reveal: guests see a silk balloon change colour then open on the announcement. The sex isn't written anywhere before."],
        ["How do predictions work?", "If you turn them on, each guest suggests a name, birth date and weight when replying. You see them with their reply in your dashboard."],
        ["Can I add a baby registry?", "Yes: up to 20 gift links and a cash fund link, shown just before the reply form."],
        ["Do guests need to install an app?", "No. They open the link in their browser, on phone or computer."],
        ["How do I send it?", "Once published, you get a link to share by WhatsApp, text or email."],
      ],
    },
  },
};

export const landingDict = (l: Lang) => (l === "en" ? en : fr);
