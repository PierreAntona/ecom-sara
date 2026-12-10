# Architecture

```
Responsable ──► /keystatic (admin) ──commit──► GitHub ──► Vercel rebuild (~1 min)
Client      ──► Next.js (Vercel)
                ├─ pages : HTML statique généré au build depuis content/
                ├─ POST /api/checkout          panier → relit prix/dispo dans content/ → Stripe Checkout
                └─ POST /api/webhooks/stripe   paiement confirmé → emails (Resend) + n° de commande sur Stripe
Stripe : paiement, adresse, livraison, codes promo, reçus, **liste des commandes**
```

Pas de base de données, pas de CMS hébergé, pas de comptes clients.

## Arborescence

```
keystatic.config.tsx         ← schéma du contenu + interface d'admin
content/                     ← le contenu (YAML / Markdown), cf. docs/CONTENU.md
public/images/               ← images produits et pages
src/
├─ config/site.ts            ← config technique (devise, pays livrés, routes, TVA)
├─ assets/                   ← logos
├─ app/
│  ├─ theme.css, fonts.ts    ← identité visuelle
│  ├─ (site)/                ← boutique (layout avec header/footer/panier)
│  │  ├─ page.tsx, [slug]/, products/, categories/, collections/, panier/, commande/
│  ├─ keystatic/             ← admin (layout séparé)
│  ├─ global-not-found.tsx   ← 404 des URL inconnues
│  └─ api/{checkout, custom-checkout, webhooks/stripe, keystatic}
├─ components/{layout, product, cart, customizer, sections, ui}
└─ lib/
   ├─ content.ts             ← lit content/ et le convertit vers les types de l'app
   ├─ types.ts               ← types de l'app (indépendants du stockage)
   ├─ catalog.ts             ← API de lecture utilisée par les pages
   ├─ content-validation.ts  ← règles de cohérence (lancées au build)
   ├─ customization.ts       ← personnalisation : prix, tailles, validation du choix
   └─ commerce/              ← panier, argent, checkout, commandes, emails, Stripe
tests/                       ← Vitest (lancés par `pnpm build`)
```

**Découplage** : les composants ne connaissent que `src/lib/types.ts`. Changer de
système d'édition (autre CMS, base de données…) ne demanderait de réécrire que
`src/lib/content.ts`.

## Catalogue

- **Catégories** (Sacs, Pochettes, Trousses, Chouchous, Protège-livres) : 1er niveau
  de navigation, `/categories/<slug>`. Elles portent les **blocs d'informations par
  défaut** (caractéristiques, livraison) hérités par leurs produits.
- **Collections** : 2e niveau, `/collections/<slug>`, affichées comme sous-filtres.
- **Produits** : `/products/<slug>`. Une option
  (Format, Taille…) avec un ou plusieurs choix ; identifiant de choix dérivé du libellé.
- Catalogue de démarrage : 8 produits d'exemple (à remplacer), cf. docs/PLAN.md.

## Flux d'achat

1. **Fiche produit** : choix, puis ajout au panier (`localStorage`, clé `slug` + `variantId`).
2. **Passer commande** : `POST /api/checkout`. Le serveur **relit prix et disponibilité
   dans `content/`** (le prix envoyé par le navigateur est ignoré). Il calcule ensuite les frais
   de port : tarifs + seuil de gratuité, ou livraison incluse si tout le panier l'inclut.
3. **Stripe Checkout** : adresse, livraison, code promo, paiement.
4. **Webhook** : emails client et boutique, puis le paiement Stripe est marqué
   (`metadata.order_notified`) pour ne jamais envoyer deux fois. Le n° `CMD-AAMMJJ-XXXXX`
   est écrit en description du paiement.
5. **Retour** sur `/commande/confirmation` : le panier est vidé (sauf après le paiement
   d'une pièce personnalisée, `?panier=conserve` : le panier n'a pas été payé).

`next.config.ts` embarque `content/**` dans la fonction `/api/checkout`
(`outputFileTracingIncludes`), puisqu'elle lit les fichiers à l'exécution.

## Personnalisation

- Page statique : modèles (avec leurs tailles et suppléments), tissus et fils à broder
  sont lus au build ; le choix se fait dans le navigateur
  (`components/customizer`), gardé le temps de l'onglet (`sessionStorage`, oublié après
  paiement) pour ne rien perdre en revenant de Stripe.
- Parcours : I. modèle → II. taille (guide, dimensions maximales) et mesures du livre
  (hauteur, largeur, épaisseur) → III. tissu extérieur et doublure → IV. bordure froufrou
  (dans l'un ou l'autre tissu) → V. broderie (texte + fil, étape masquée sans fil en stock)
  → VI. mot pour l'atelier et paiement.
- Prix = prix de la taille + suppléments du modèle (bordure, broderie). La page conseille
  la plus petite taille où entre le livre ; le serveur refuse un livre plus grand que la
  taille choisie (`resolveCustomChoice`, partagé page/serveur).
- Aperçu **dessiné en SVG** (`components/customizer/piece-preview.tsx`), redessiné à
  chaque choix : silhouette du modèle (`shape` : couverture ou pochette) aux proportions
  des mesures du livre (à défaut, des maxima de la taille), dos du livre selon
  l'épaisseur, tissus en motifs vectoriels schématiques (`fabric-motifs.tsx` : couleur de
  fond, fond à motif facultatif — vichy, rayures, pois — puis motif principal — uni,
  pois, rayures, vichy, écossais, fleurettes, fleurs, toile, cerises, fraises ; dessinés
  en cm sur une grille commune de 1,2 cm, donc proportionnels à la pièce), bordure festonnée dans le tissu choisi,
  broderie dans la couleur du fil sur une pièce unie cousue. Couverture : de face, coin
  replié sur la doublure, froufrou tout autour ; bascule « Extérieur / Intérieur »
  (boutons `aria-pressed`) vers la vue dépliée : doublure au centre, plis du dos, rabats
  en tissu extérieur. Pochette : à l'horizontale (le livre entre couché), ouverte sur le
  grand côté avec biais et nœud (tissu de la bordure, sinon doublure), froufrou sur les
  côtés et en bas, livre qui dépasse, vu un peu de dessus (épaisseur du bloc de pages
  selon celle du livre). SVG plutôt que Canvas : net à
  toutes les tailles, piloté par React, décrit aux lecteurs d'écran (`role="img"`).
- Paiement : `POST /api/custom-checkout`. Le navigateur n'envoie que des identifiants et
  des mesures ; le serveur relit modèle, taille, tissus et fil dans `content/` et
  recalcule le prix, puis ouvre une session Stripe Checkout d'une seule ligne (hors
  panier). Le détail des choix est porté par la ligne (`metadata.details`), le mot du
  client par la session (`metadata.comment`, 500 caractères) : le webhook les reprend
  dans les emails de commande habituels.

## Rendu

- Toutes les pages sont générées au build ; `dynamicParams = false` → vraies 404.
- `/keystatic` et `/api/*` sont les seules routes dynamiques.
- Images servies par `next/image` (AVIF/WebP à la bonne taille).

## Admin Keystatic : deux particularités

- **Images d'une fiche** : Keystatic cherche l'image d'une fiche de collection dans
  `<dossier>/<adresse de la fiche>/` (ex. `/images/pages/a-propos/…`). Rangée ailleurs,
  il la croit absente et refuse d'enregistrer : `content-validation.ts` le vérifie. Les
  pages uniques (accueil) n'ont pas de sous-dossier. À l'enregistrement, Keystatic
  renomme lui-même les images d'après leur place dans la fiche (`sections/0/value/image/src.jpg`).
- **Correctif `patches/@keystatic__core@0.6.10.patch`** (`pnpm patch`, appliqué à
  l'installation) : quand « Sauvegarder » est bloqué par un champ invalide, une alerte
  liste les champs à corriger (« Sections de la page › n° 1 › Bandeau d'ouverture ›
  Image : champ obligatoire vide ») ; sans lui, l'erreur n'apparaît que dans la
  console. À reporter si on met à jour `@keystatic/core` (pnpm prévient s'il ne
  s'applique plus).

## Accessibilité (objectif WCAG 2.2 AA)

| Sujet | Mise en œuvre |
| --- | --- |
| Clavier | lien « Aller au contenu », focus visible, ordre logique |
| Panier | `<dialog>` natif modal : focus piégé, Échap, focus rendu |
| Annonces | `role="status"` : ajout au panier, prix mis à jour, quantités |
| Menu mobile | `aria-expanded`/`aria-controls`, Échap |
| Formulaires | choix = vrais boutons radio dans `fieldset`/`legend` |
| Structure | un seul `h1`, niveaux sans saut, landmarks |
| Navigation | `aria-current` (menu, fil d'Ariane, catégories, collections) |
| Images | textes alternatifs saisis dans l'admin ; décor en `aria-hidden` |
| Contrastes | texte ≥ 4,5:1, bordures de contrôles ≥ 3:1 (`theme.css`) |
| Mouvement | `prefers-reduced-motion` respecté, pas d'autoplay |

Responsive vérifié à 320, 390, 768 et 1440 px.

## Choix assumés

- **Frais de port fixes** (5 tarifs max), pas de calcul transporteur.
- **Pas de gestion de stock** (impression à la demande) : « Disponible » à décocher à la main.
- **Commandes dans Stripe** : pas d'interface de suivi dédiée (cf. PLAN phase 3).
