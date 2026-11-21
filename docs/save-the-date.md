# Save the date : modèles à part, assortis aux invitations

Décidé avec Glad le 16 nov. 2026.

## Principe

- Deux produits distincts :
  - le **save the date** annonce la date ;
  - l'**invitation** apporte le programme, le dress code, les réponses, le repas, etc.
- Chaque save the date a une **invitation assortie** (`pair` dans `TEMPLATES`, `pairOf()` dans `lib/types.ts`).
  - Même identité : couleurs, matières, typographie.
  - Ouverture différente.
- Trois offres plus tard :
  - le save the date seul ;
  - l'invitation seule ;
  - le **pack** des deux, à −10 ou −15 % (prix et Stripe à faire dans l'admin).
- Galerie en deux blocs : « Invitations » et « Save the date », chacun avec les catégories Mariage, Anniversaire, Baby shower (`FORMATS` et `formatOf()` dans `lib/types.ts`).
- Liens séparés : le save the date et l'invitation ont chacun leur adresse.
- Pas de réponse sur un save the date : `/api/rsvp` refuse (400). Les réponses se font sur l'invitation.

## Ce qui est fait

- Moteur commun `components/invitation/std/` :
  - `std.js` : `mountStd(root, data, opts, "nuit" | "domaine")` ;
  - `std.css`, préfixe `sd-`.
- Déroulé :
  - ouverture ;
  - photo ou monogramme + phrase d'intro ;
  - compte à rebours ;
  - lieu (s'il est renseigné) + itinéraire ;
  - « L'invitation arrive bientôt » (petit mot des mariés, `data.std.note`) + « Ajouter à mon agenda » ;
  - pied de page « Revoir l'ouverture ».
- **Nuit dorée · Save the date** (`std-nuit-doree`, assorti à `nuit-doree`) :
  - une carte brun et or (monogramme dans un anneau doré) flotte sur la table de fête floue ;
  - au toucher, elle se soulève et se retourne dans une pluie de poussière d'or ;
  - les prénoms apparaissent, puis la date se grave en lettres d'or avec un reflet qui passe.
- **Le domaine · Save the date** (`std-domaine`, assorti à `boule-neige`) :
  - une étiquette de lin pend à un ruban doré, accrochée à un clou sur le mur ivoire ;
  - on la tire vers le bas (ou on la touche) : elle se balance et se retourne ;
  - la date apparaît à l'encre dorée, et la façade du domaine apparaît, floue, derrière.
- Éditeur : seules restent les sections Style, Couple, Date et lieu, Petit mot et E-mail.
  - Pas de verset, de programme, de dress code, d'histoire, de liste de souhaits, de repas ni de réponses.
- Aperçu des liens (WhatsApp) : sur-titre « SAVE THE DATE ».
- Écrans de galerie : `public/img/phone-std-*.webp`, faits par `images-source/save-the-date-galerie.py`, sans texte dans l'image.
- Migration `017_save_the_date.sql`, **à appliquer avant de déployer**.

## Reste à faire

- Dans l'espace : bouton « Créer l'invitation assortie », qui ouvre l'éditeur sur `pairOf(template)` avec les infos déjà saisies.
- Prix du pack dans l'admin et Stripe.
- ✅ Images livrées par Glad le 16 nov. 2026 et intégrées (originaux `images-source/save-the-date/`, préparation `images-source/save-the-date-images.py` : détourage du fond vert, tête du clou découpée pour passer devant le ruban). Le clou est retrouvé à l'écran par `NAIL` dans `std.js` (mur en « cover » sur téléphone, pleine hauteur au centre sur écran large).
- ✅ Les six autres collections mariage, faites le 21 nov. 2026 (voir ci-dessous). Restent la validation visuelle de Glad, la migration `020` et, pour l'origami et le velours, de vraies photos.

## Les six autres collections (21 nov. 2026)

Choisies par Glad sur la planche `docs/maquettes/save-the-date-mariages.*`. Un module d'ouverture par collection dans `components/invitation/std/<collection>.js` (contrat en tête de `cygnes.js`), styles dans `collections.css`. La suite (photo, compte à rebours, lieu, « L'invitation arrive bientôt ») est commune et prend les couleurs de la collection.

- `std-cygnes`, « Le reflet du lac » : la date n'existe qu'en reflet renversé dans l'eau, qui ondule. On touche l'eau : des ronds s'élargissent, l'eau se calme, puis la date se redresse et monte dans le ciel de l'arche ; pétales.
- `std-jardin`, « Le papillon posé » : un papillon blanc est posé sur la date d'une carte ivoire gaufrée. On approche le doigt : il s'envole, et la poussière de ses ailes dessine la date en or.
- `std-appel`, « L'agenda gravé » : les mois d'un agenda en papier tournent seuls jusqu'au bon mois. On touche le jour : un cercle d'or l'entoure à la main, puis « Save the date » s'écrit.
- `std-origami`, « Le sceau de lumière » (21 nov. 2026, proposition C de `docs/maquettes/std-origami-ouverture.html`, remplace le tato à pétales jugé trop simple) : dans la pénombre, un rai de lumière tombe sur le bloc de papier plié en Miura (vraies photos `origami-std-bloc-ferme/ouvert.webp`), scellé d'un médaillon doré aux initiales. Suspense : « Un secret scellé d'or… », la lumière vacille. Chaque toucher ouvre une fissure de lumière dans le sceau (trois touchers, trois points). Au troisième : éclats du médaillon, éclair, rayons, poussière d'or ; le bloc s'illumine et se déplie, la pièce s'éclaire en papier ivoire et la feuille se pose de face, date en dorure traversée d'un reflet.
- `std-velours`, « L'écrin » : un écrin de velours bordeaux brodé des initiales. On soulève le couvercle : il pivote sur sa charnière et révèle une plaque d'or gravée, sur coussin de satin.
- `std-dot`, « Le présent noué » : un présent plié dans le pagne des mariés, noué d'une tresse, sur un plateau de raphia. On tire le nœud : la tresse tombe, les pans s'ouvrent sur les cœurs dorés et la date.

Branchement : `STD_VARIANTS` dans `std.js` (id → variante), `lib/types.ts` (TEMPLATES, `pair`), dictionnaires du site et de l'invitation (`save.hint*`), photos de démo, thèmes PDF (ceux de l'invitation assortie), admin, `lib/sample.ts`. Migration **`020_save_the_date_collections.sql` à appliquer avant de déployer**.

Écrans de galerie : `public/img/phone-std-<collection>.webp`, captures du vrai rendu, textes masqués, par `images-source/save-the-date-collections-galerie.mjs` (avec `npm run dev` lancé).

### Ce qui reste dessiné en code

L'écrin de velours (boîte en CSS 3D) est propre mais se voit « dessiné » (le tato d'origami a été remplacé par le sceau de lumière, en vraies photos). Avec de vraies photos, ils seraient du niveau des autres. Prompts plus bas (7 à 10).


Règles communes :

- photographique et naturel ;
- **aucun texte, aucune lettre, aucun visage** ;
- format portrait 2:3 sauf mention contraire ;
- à déposer dans `images-source/save-the-date/`.

### Nuit dorée

Aujourd'hui, la carte réutilise l'enveloppe brune de l'invitation (`2a-enveloppe.webp`). Il faut une vraie carte noir et or.

1. **Dos de la carte** → `std-nuit-carte.webp`
   > Flat lay photograph, seen exactly from above, of a single blank rectangular luxury card in deep black cotton paper with a subtle linen texture, edged with a thin gold foil double border, and delicate gold foil roses and leaves in two opposite corners only. A large empty circle in the center, framed by a fine gold foil ring, left completely blank. The card fills the whole frame with a 3 % margin, perfectly straight, soft warm studio light, a faint sheen on the gold foil. No text, no letters, no monogram, no people.

2. **Face de la carte (là où la date se grave)** → `std-nuit-face.webp`
   > Flat lay photograph, seen exactly from above, of the back of the same black cotton paper card: completely blank deep black surface with a very fine linen texture and a thin gold foil double border close to the edge. Nothing else, large empty space in the middle. Soft warm studio light. No text, no letters, no people.

3. **Table de fête (fond)**, facultatif, si celle de l'invitation ne convient pas → `std-nuit-table.webp`, 9:16
   > Photograph of an elegant evening wedding reception table seen from a seated guest's point of view, dark tablecloth, gold chargers, crystal glasses, many small candles and warm bokeh lights, black and gold palette, very shallow depth of field, the center of the table left empty and slightly darker to place an object on it. No people, no text.

### Le domaine

Aujourd'hui, l'étiquette est dessinée en code. Une vraie étiquette en photo rendrait l'ouverture plus réelle.

4. **Étiquette de lin, vue de face** → `std-domaine-etiquette.webp`, fond vert uni pour la découpe
   > Product photograph, straight front view, of a single large blank luggage-style tag made of thick ivory linen-covered card, corners cut at the top, a polished brushed-gold metal eyelet at the top center, with a narrow champagne-gold silk ribbon threaded through the eyelet and rising up out of the frame. The tag hangs perfectly straight against a plain flat chroma green background (#00B140), soft even light, gentle natural shadow. The tag is completely blank. No text, no letters, no people.

5. **Dos de l'étiquette** → `std-domaine-etiquette-dos.webp`, même cadrage, même fond vert
   > Same tag, same framing and light, seen from the back: blank ivory linen surface with the gold eyelet. No text, no letters, no people.

6. **Clou doré sur le mur ivoire** → `std-domaine-clou.webp`, 9:16
   > Photograph of a smooth ivory lime-plaster wall in soft daylight, with a single small antique brushed-gold nail with a round head near the top center. Plenty of empty wall below it. Warm neutral tones (ivory, linen, beige). No text, no people.

Après livraison :

- découpe des fonds verts en Python, comme pour `livre-decoupes.py` ;
- conversion en WebP dans `public/img` ;
- remplacement des formes dessinées en CSS (`.sd-face`, `.sd-ring`, `.sd-nail`).

### Éclat de velours, l'écrin

7. **Écrin fermé** → `std-velours-ecrin-ferme.webp`, fond vert uni pour la découpe
   > Product photograph, three-quarter front view from slightly above, of a closed rectangular luxury jewellery case covered in deep burgundy velvet, soft rounded edges, a thin polished gold clasp on the front, the lid perfectly blank. Plain flat chroma green background (#00B140), soft warm studio light, gentle natural shadow. No text, no letters, no logo, no people.

8. **Écrin ouvert** → `std-velours-ecrin-ouvert.webp`, même cadrage, même fond vert
   > Same velvet case, same framing and light, now open: the lid raised at about 100 degrees, its inside lined with ivory satin; inside the box, an ivory satin cushion holding a blank rectangular brushed-gold plate, perfectly smooth and empty. No text, no letters, no engraving, no people.

### Origami, le tato (abandonné le 21 nov. 2026, remplacé par le sceau de lumière)

9. **Tato fermé** → `std-origami-tato-ferme.webp`, vue de dessus, fond vert uni
   > Flat lay photograph, seen exactly from above, of a square Japanese tato fold made of ivory and pale pink washi paper with visible fibres, four petals folded in a pinwheel around a small empty square in the center. Plain flat chroma green background (#00B140), soft daylight, gentle shadow. No text, no letters, no people.

10. **Tato ouvert** → `std-origami-tato-ouvert.webp`, même cadrage
   > The same washi paper tato, unfolded flat: four petals opened out like a flower around a blank square of black paper in the center. Same light, same green background. No text, no letters, no people.
