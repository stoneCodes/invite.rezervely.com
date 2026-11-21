# Origami « Le papier sculpté » : passage en photos

Le 21 nov. 2026, Glad a jugé que les plis dessinés en code faisaient « dessin animé ». On garde la direction (papier de coton ivoire plié en relief, lumière rasante, dorure), mais **toutes les matières deviennent des photos**. Le code ne fait plus que les animer : fondus, masques, lumière, dorure du texte.

## Règles communes

- Rendu photographique de nature morte de luxe : papier de coton épais, fibres visibles, lumière naturelle rasante et chaude.
- **Aucun texte, aucune lettre, aucun chiffre, aucun visage, aucun logo.**
- Format portrait **9:16**, la plus grande taille possible, sauf mention contraire.
- Pour les objets à découper : **fond vert uni (#00B140)**, ombre douce.
- Déposer les fichiers dans `images-source/origami/` avec le nom indiqué.
- Astuce ChatGPT : faire l'image 2 **en modifiant l'image 1** (« même cadrage, même lumière, mais… »), et pareil pour 5 → 6 et 8 → 9. Les deux images d'une paire doivent se superposer exactement.

## Invitation

### 1. Le relief plié (écran d'ouverture) → `relief-plie.webp`

> Editorial still life photograph, shot from directly above, of a single large sheet of thick ivory cotton paper folded into a precise geometric origami tessellation (Miura fold: rows of small parallelograms in a zigzag relief) filling the entire frame edge to edge. Strong warm low-angle sunlight raking from the top left, so every fold has a bright crisp ridge and a soft deep shadow, revealing the fibres and slight deckle texture of the paper. Neutral warm palette: ivory, cream, soft beige shadows. Very sharp, macro detail, 100 mm lens, high-end paper atelier aesthetic. In the exact center, a small round area of the sheet is left flat and smooth (about one quarter of the frame width). No text, no letters, no objects, no people.

### 2. Le même papier déplié → `relief-plat.webp`

Faire en modifiant l'image 1.

> Same photograph, same framing, same sheet and same warm raking light, but the paper is now unfolded and almost flat: the tessellation is gone, only faint ghost crease lines remain in the same pattern, with very subtle highlights along them. Calm, luminous ivory surface. No text, no letters, no people.

### 3. Le médaillon doré → `medaillon.webp`, carré, fond vert

> Product photograph, seen exactly from above, of a single round blind-embossed hot-foil stamped medallion in warm brushed gold, about the size of a coin seen very close, with a thin raised outer rim and a fine inner ring, the center perfectly smooth and blank, a soft realistic reflection of warm light. On a plain flat chroma green background (#00B140), gentle soft shadow. No text, no letters, no monogram, no engraving in the center, no people.

### 4. Le papier des sections → `papier.webp`, carré, sans couture si possible

> Flat, evenly lit close-up photograph of thick ivory cotton rag paper, seen straight from above, filling the whole frame: fine visible fibres, very subtle natural texture, warm ivory tone, no folds, no stains, no edges. Seamless tileable texture. No text, no people.

### 5. L'accordéon fermé (la date) → `accordeon-ferme.webp`, paysage 3:2, fond vert

> Product photograph, straight front view, of a narrow strip of thick ivory cotton paper folded into a tight accordion (about ten pleats) and standing upright, compressed so the pleats are close together, crisp edges with a thin gold foil line along the top and bottom edges, warm soft light from the left creating alternating light and shadow on the pleats. Plain flat chroma green background (#00B140), soft natural shadow. No text, no letters, no people.

### 6. L'accordéon ouvert → `accordeon-ouvert.webp`, même format

Faire en modifiant l'image 5.

> Same accordion, same framing, same height and light, now pulled open almost flat into a long panel: the pleats are barely marked, only soft vertical crease lines remain, the gold foil lines run continuously along the top and bottom edges. The large central surface is blank and smooth. Plain chroma green background (#00B140). No text, no letters, no people.

### 7. Le bandeau plissé (haut de chaque section) → `bandeau.webp`, très large 4:1

> Close-up photograph, seen from above, of the top edge of a sheet of ivory cotton paper folded into fine regular vertical pleats (knife pleats, about 1 cm wide), the pleats gradually relaxing and flattening toward the bottom of the image, warm raking light from the left. Ivory and soft beige tones, very sharp. No text, no people.

## Save the date (après l'invitation)

### 8. Le bloc plié → `std-bloc-ferme.webp`, carré, fond vert

> Product photograph, three-quarter view from slightly above, of a small compact block of ivory cotton paper folded in a Miura origami fold (a thick folded rectangle showing the zigzag pleats on its sides), its edges finished with a thin gold foil line, a narrow champagne silk ribbon tab sticking out from one corner. Plain flat chroma green background (#00B140), warm soft light, gentle shadow. No text, no letters, no people.

### 9. Le même bloc déplié → `std-bloc-ouvert.webp`, même cadrage

Faire en modifiant l'image 8.

> Same paper and same light, the Miura block is now fully unfolded into a flat sheet lying on the same plane, the faint zigzag crease pattern still visible, gold foil line around the edge, the silk ribbon tab at one corner, large blank smooth area in the middle. Plain chroma green background (#00B140). No text, no letters, no people.

## Ce que fera le code avec ces images

- **Ouverture :** la photo 1 en plein écran, avec le médaillon (photo 3) posé au centre et le monogramme gravé en code dans l'or. On maintient le doigt : la lumière glisse un peu sur les plis. Ensuite, la photo 2 apparaît **en vague depuis le centre** (masque circulaire flou qui s'élargit), si bien que le papier semble s'aplatir. Le médaillon se soulève, puis l'invitation s'ouvre.
- **Sections :** fond en photo 4 et bandeau en photo 7, qui se détend un peu (léger étirement) en arrivant à l'écran.
- **Date :** photos 5 et 6 superposées. Pendant qu'on étire, la largeur suit le doigt et l'on passe de l'une à l'autre en fondu. La date s'imprime en dorure sur la photo 6.
- **Save the date :** photos 8 et 9, avec le même principe et une languette de soie à tirer.
- **Fait le 21 nov. 2026** avec les 9 photos de Glad (invitation). Les photos 8 et 9 (save the date) attendent la validation de l'invitation.
- Préparation : `py -3.12 images-source/origami-photos.py` (teinte ivoire, détourage, version portrait du relief).
