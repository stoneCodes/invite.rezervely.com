# Référencement naturel (SEO) — E-carte Studio

État au 21 nov. 2026. Objectif : que les futurs mariés et les parents trouvent ecartestudio.com sur Google, sans publicité.

---

## 1. Audit : ce qui a été trouvé

**Ce qui allait déjà bien**
- Titre de l'onglet et description de base (`app/layout.tsx`), adresse du site (`metadataBase`) correcte.
- Données structurées FAQ sur l'accueil (Google peut afficher les questions sous le résultat).
- Invitations privées (`/i/…`, liens « /prenoms-xxxx »), espaces des mariés, admin, avis : déjà exclus de Google (`noindex`).
- Images en WebP, vidéos du héros légères (1,8 à 3,9 Mo), seule la 1re vidéo se charge tout de suite, image fixe si l'économiseur de données est actif.
- Un seul `h1` par page, des `h2` pour chaque section de l'accueil.

**Ce qui manquait ou posait problème**
- Pas de **sitemap.xml** : Google ne connaissait pas la liste des pages.
- **robots.txt** minimal : pas de lien vers le sitemap ; `/api` et `/apercu` explorables pour rien.
- Pas d'**adresse canonique** sur l'accueil, les démos et les pages légales (risque de doublons, ex. `/demo/cygnes?integre=1`).
- Titre de l'accueil sans mot-clé recherché (« Invitations animées à partager » : personne ne tape ça).
- **Démos des modèles** sans titre ni description propres : 22 pages qui pourraient chacune être trouvées sur Google portaient toutes le même titre.
- Pas d'image d'aperçu par défaut quand on partage l'accueil ou les offres (WhatsApp, Facebook).
- Pas de données structurées de la **marque** (nom, logo, contact).
- L'**éditeur** `/creer` (et ses variantes `?t=…`, `?pack=…`) était indexable : pages sans contenu utile pour Google.

**Limites (non corrigées, à décider)**
- **Langue anglaise invisible pour Google** : le français et l'anglais ont la même adresse (la langue vient d'un cookie). Google voit seulement le français (il ne choisit pas de langue). Donc pas de `hreflang` possible aujourd'hui. Pour viser l'anglais plus tard, il faudra de vraies adresses anglaises (ex. `/en/…`). À ne faire que si l'anglais devient une priorité.
- **Le titre principal (h1)** de l'accueil, « Donnez vie à vos invitations », est beau mais ne contient aucun mot que les gens cherchent. Proposition sans changer le visuel : garder ce titre, et ajouter « Faire-part et invitations animées » dans le sur-titre au-dessus (aujourd'hui « Invitations animées à partager »). À valider par Glad.
- **Les démos n'ont presque pas de texte lisible par Google** : l'invitation est dessinée en JavaScript. Google comprend la page grâce au titre et à la description, mais une vraie page par modèle avec du texte serait bien plus forte (voir § 4).
- **Polices** : 11 familles Google Fonts chargées sur toutes les pages, y compris l'accueil, qui bloquent l'affichage quelques centaines de millisecondes. Piste : ne charger sur l'accueil que Italiana, Pinyon Script et Jost, et les autres seulement dans les invitations. Gain réel sur la vitesse (Core Web Vitals), à tester avant.
- **Écrans des téléphones de la galerie** : image avec `alt=""` (décorative, le nom du modèle est écrit à côté). Correct pour l'accessibilité, mais un `alt` du type « Aperçu du faire-part Lac aux cygnes » aiderait Google Images. Fichier `components/PhoneTemplate.tsx` en cours de modification par une autre session : à faire après.
- **Vitesse réelle** : à mesurer sur le site en ligne avec PageSpeed Insights (https://pagespeed.web.dev) sur l'accueil, version mobile. Points à surveiller : la vidéo du héros (LCP) et le temps CPU sur Cloudflare.

---

## 2. Corrections faites (21 nov. 2026, rien de commité)

- **`app/sitemap.ts`** (nouveau) → `/sitemap.xml` : accueil, offres, les 22 démos (une par modèle, ajoutée automatiquement pour tout nouveau modèle), pages légales. Jamais d'invitation, d'espace ni d'admin.
- **`app/robots.ts`** : lien vers le sitemap ; exploration bloquée pour `/admin`, `/administrateur`, `/api/`, `/apercu`. Les invitations et espaces ne sont **pas** bloqués exprès : Google doit pouvoir lire leur « noindex », sinon une adresse bloquée mais partagée publiquement peut quand même apparaître (sans texte).
- **`next.config.mjs`** : en-tête « noindex » ajouté sur `/espace`, `/avis/…`, `/apercu`, `/admin`, `/api/…` (déjà présent sur `/i/…` et `/espace/…`).
- **Accueil** (`app/page.tsx`) : titre « Faire-part et invitations animées en ligne · E-carte Studio », description avec les mots-clés (faire-part de mariage, save the date, anniversaire, baby shower, RSVP), adresse canonique, image d'aperçu, données structurées **Organization** (nom, logo, e-mail) + **WebSite**.
- **Démos** (`app/demo/[tpl]/page.tsx`) : chaque modèle a son titre (ex. « Lac aux cygnes · Faire-part de mariage animé », « Éclat de velours · Save the date digital », « Le gâteau magique · Invitation d'anniversaire animée »), sa description (accroche du modèle + phrase d'appel), son adresse canonique (sans `?integre=1`) et l'écran du téléphone comme image d'aperçu.
- **Offres** (`app/offres/page.tsx`) : image d'aperçu ; données structurées **Product / Offer** avec les prix, **seulement quand les paiements sont activés** (tant que la publication est offerte, annoncer un prix à Google serait trompeur).
- **Pages légales** : adresse canonique.
- **`/creer`** : « noindex, follow » (Google suit les liens mais ne garde pas la page).
- **Mise en page par défaut** (`app/layout.tsx`) : nom du site, langue et image d'aperçu `public/og-accueil.jpg` (1200 × 630, tirée de la vidéo mariage) pour tous les partages.
- Textes SEO FR + EN dans **`lib/i18n/seo.ts`** (fichier à part, facile à retoucher).

Vérifié : `npm run typecheck` passe ; `robots.txt`, `sitemap.xml`, titres, descriptions, canoniques, en-têtes noindex et JSON-LD contrôlés sur le serveur local ; accueil, offres et une démo affichés dans le navigateur, sans erreur ni changement visuel.
À noter : en local le sitemap affiche `http://localhost:3000` (valeur de `.env.local`) ; en ligne ce sera `https://ecartestudio.com` (valeur de `wrangler.jsonc`).

---

## 3. Mots-clés visés

Ce que les gens tapent vraiment. On vise d'abord la France, en français.

**Mariage (priorité 1, c'est le cœur du catalogue)**
- faire-part de mariage en ligne
- faire-part mariage digital / numérique
- invitation mariage animée
- invitation mariage en ligne / par lien / WhatsApp
- save the date digital / save the date mariage en ligne
- carte d'invitation mariage électronique
- RSVP mariage en ligne (réponses des invités)

**Niches où il y a peu de concurrence (à ne pas négliger)**
- faire-part mariage coutumier / invitation dot (Afrique centrale)
- invitation mariage africain
- faire-part mariage musulman / invitation nikah (le modèle Éclat de velours, verset)
- invitation mariage avec verset biblique

**Anniversaire**
- invitation anniversaire en ligne
- invitation anniversaire animée
- invitation anniversaire enfant à envoyer par WhatsApp
- invitation anniversaire 30 ans / 40 ans / 50 ans

**Baby shower**
- invitation baby shower
- invitation baby shower en ligne
- invitation gender reveal (révélation fille ou garçon)

**Règle** : un mot-clé principal par page. Ne jamais promettre ce que le site ne fait pas (ex. pas de « gratuit » une fois les paiements activés, pas d'« impression »).

---

## 4. Pages à créer (par ordre d'intérêt)

1. **Une page par catégorie** (le plus rentable). ✅ **Faites le 27 nov. 2026** : `/faire-part-mariage`, `/mariage-coutumier`, `/invitation-anniversaire`, `/invitation-baby-shower` (voir CLAUDE.md). Reste : `/save-the-date`, et un lien depuis les filtres de la galerie de l'accueil.
   - `/faire-part-mariage` : « Faire-part de mariage animé en ligne »
   - `/save-the-date` : « Save the date digital »
   - `/invitation-anniversaire` : « Invitation d'anniversaire en ligne »
   - `/invitation-baby-shower` : « Invitation baby shower en ligne »
   - Contenu de chaque page : un vrai titre (h1) avec le mot-clé, 2 à 3 paragraphes écrits pour les humains (comment ça marche, ce que reçoivent les invités, le suivi des réponses), la galerie des modèles de la catégorie, 4 à 6 questions fréquentes propres à la catégorie, bouton « Créer ». 400 à 800 mots.
   - Les relier depuis l'accueil (filtres de la galerie) et le pied de page.
2. **Une vraie page par modèle**, à côté de la démo : `/modeles/lac-aux-cygnes`… avec l'écran du téléphone, 150 à 300 mots (ambiance, ouverture, à qui il plaît), « Voir la démo », « Créer avec ce modèle », lien vers le save the date assorti. Aujourd'hui la démo seule est presque vide pour Google.
3. **`/faq`** : déplacer (ou copier) la FAQ de l'accueil dans une page à part, avec plus de questions (délais, modification après envoi, nombre d'invités, confidentialité, RSVP, langue). Garder un résumé sur l'accueil.
4. **Blog / guides** (`/conseils/…`), 1 à 2 articles par mois, utiles et longs (1000 mots et plus). Idées :
   - « Quand envoyer son save the date et son faire-part de mariage ? »
   - « Faire-part papier ou en ligne : avantages, prix, écologie »
   - « Que mettre sur un faire-part de mariage : modèle de texte »
   - « Textes d'invitation d'anniversaire (enfant, 30, 40, 50 ans) »
   - « Organiser un mariage coutumier : la dot, étape par étape »
   - « Comment gérer les réponses des invités (RSVP) sans tableau Excel »
   - « Idées de baby shower et de révélation fille ou garçon »
   - Chaque article renvoie vers la page catégorie et 2 ou 3 modèles.
5. **Plus tard, si l'anglais compte** : adresses `/en/…` et balises `hreflang`.

À chaque nouvelle page : l'ajouter dans `app/sitemap.ts`, lui donner un titre, une description et une adresse canonique, ses textes FR + EN.

---

## 5. Google Search Console (à faire par Glad)

1. Aller sur https://search.google.com/search-console avec le compte Google du site.
2. « Ajouter une propriété » → choisir **Domaine** → saisir `ecartestudio.com`.
3. Google donne une ligne **TXT** à ajouter dans les DNS. L'ajouter dans **Cloudflare** (zone `ecartestudio.com` → DNS → Ajouter un enregistrement → Type TXT, nom `@`, valeur donnée par Google). Je peux le faire avec toi si tu veux, mais seulement avec ton accord.
4. Revenir dans Search Console → « Valider ».
5. Menu **Sitemaps** → saisir `sitemap.xml` → Envoyer (une fois le code déployé).
6. Menu **Inspection de l'URL** → coller `https://ecartestudio.com/` → « Demander l'indexation ». Pareil pour `/offres` et 3 ou 4 démos.
7. Optionnel : ajouter aussi `joyeuxevent.com` en propriété, puis outil « Changement d'adresse » vers `ecartestudio.com` (les redirections 301 sont déjà en place).
8. Ensuite, chaque semaine : regarder **Performances** (mots tapés, clics, position) et **Pages** (pages exclues, erreurs).
9. Bonus gratuit : **Bing Webmaster Tools** (https://www.bing.com/webmasters) → « Importer depuis Google Search Console » (Bing alimente aussi ChatGPT et DuckDuckGo).

---

## 6. Liens entrants (que d'autres sites parlent de nous)

Sans liens, Google fait peu confiance à un site neuf. Pistes, de la plus simple à la plus longue :
- **Fiche Google Business Profile** (si une activité en ligne est acceptée) et annuaires sérieux : Pages Jaunes, annuaires de prestataires de mariage (Mariages.net, Zankyou), annuaires de startups françaises.
- **Pinterest** (énorme pour le mariage) : un compte E-carte Studio, une épingle par modèle (image du téléphone + lien vers la démo), tableaux « Faire-part de mariage », « Save the date », « Baby shower ».
- **Instagram / TikTok** : vidéos courtes de chaque ouverture (déjà prévu avec la vidéo Remotion), lien dans la bio vers l'accueil.
- **Blogs mariage et mamans** : proposer un article invité ou un test gratuit (« publication offerte ») contre un avis honnête et un lien.
- **Wedding planners, salles de réception, traiteurs, photographes** : partenariat (code promo pour leurs clients, lien sur leur site).
- **Communautés** : associations et pages de mariage africain, musulman, coutumier (modèles uniques à mettre en avant).
- **Petit lien discret dans chaque invitation publiée** (« Créé avec E-carte Studio ») vers l'accueil : chaque invitation envoyée devient une publicité. À décider par Glad (les invitations sont en noindex, donc pas de gain Google direct, mais beaucoup de visites).
- À éviter : acheter des liens, échanges de liens en masse, faux avis. Google pénalise.

---

## 7. Calendrier proposé

- **Semaine 1** : déployer ces corrections ; Search Console + sitemap ; PageSpeed Insights sur l'accueil mobile ; décider du sur-titre de l'accueil.
- **Semaines 2 à 4** : les 4 pages catégories ; compte Pinterest avec une épingle par modèle ; Bing Webmaster Tools.
- **Mois 2** : pages par modèle ; page `/faq` ; 2 premiers articles ; 5 premiers contacts partenaires (wedding planners, salles).
- **Mois 3 à 6** : 2 articles par mois ; alléger les polices de l'accueil ; suivre dans Search Console les mots qui montent et écrire des pages pour eux.
- **Ce qu'il faut attendre honnêtement** : un site neuf met en général **3 à 6 mois** à apparaître sur des mots-clés disputés (« faire-part mariage en ligne »). Les niches (coutumier, dot, nikah, gender reveal) peuvent venir plus vite. Les avis clients publiés et les liens accélèrent beaucoup.
