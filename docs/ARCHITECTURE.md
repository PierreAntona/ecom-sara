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
│  └─ api/{checkout, custom-request, webhooks/stripe, keystatic}
├─ components/{layout, product, cart, customizer, sections, ui}
└─ lib/
   ├─ content.ts             ← lit content/ et le convertit vers les types de l'app
   ├─ types.ts               ← types de l'app (indépendants du stockage)
   ├─ catalog.ts             ← API de lecture utilisée par les pages
   ├─ content-validation.ts  ← règles de cohérence (lancées au build)
   ├─ customization.ts       ← personnalisation : aperçu, validation de la demande, consigne IA
   └─ commerce/              ← panier, argent, checkout, commandes, emails, Stripe
scripts/generate-previews.mts ← génération des aperçus IA (`pnpm apercus`, en local)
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
5. **Retour** sur `/commande/confirmation` : le panier est vidé.

`next.config.ts` embarque `content/**` dans la fonction `/api/checkout`
(`outputFileTracingIncludes`), puisqu'elle lit les fichiers à l'exécution.

## Personnalisation

- Page statique : formats, tissus et aperçus **validés** sont lus au build ; le choix
  se fait dans le navigateur (`components/customizer`).
- Aperçus IA **générés à l'avance** par l'atelier (`pnpm apercus` : API Images d'OpenAI,
  photo du format + échantillon du tissu → image 4:5), enregistrés non publiés, puis
  validés dans l'admin. Aucun appel IA depuis le site : pas de coût par visite, aucune
  image non relue montrée aux visiteurs.
- Demande : `POST /api/custom-request`. Le serveur relit formats et tissus proposés dans
  `content/`, puis envoie deux emails Resend (boutique, accusé de réception).
  L'accusé de réception ne reprend rien de ce que le visiteur a saisi : le formulaire
  ne peut pas servir à envoyer du texte arbitraire à un tiers. Anti-robots : champ
  piège invisible (pas de limite de débit, faute de base de données).
- Sans Resend : en développement, la demande est simulée (log) ; en production, l'API
  répond 503 et le visiteur voit l'adresse de contact.

## Rendu

- Toutes les pages sont générées au build ; `dynamicParams = false` → vraies 404.
- `/keystatic` et `/api/*` sont les seules routes dynamiques.
- Images servies par `next/image` (AVIF/WebP à la bonne taille).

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
