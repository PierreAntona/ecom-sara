@AGENTS.md

# Projet

Boutique e-commerce de Sa.Ra Atelier (couture : sacs, pochettes, trousses, chouchous, protège-livres),
issue de la base de la boutique SaPoésie (repo `ecom-sapoesie`). Les améliorations
génériques peuvent être reportées d'un repo à l'autre (cf. docs/DUPLICATION.md).
Stack : Next.js 16 (App Router, SSG, **sans** Cache Components), Tailwind v4, Stripe
Checkout, Resend, Keystatic (admin `/keystatic`, contenu en fichiers dans `content/`,
images dans `public/images/`). Pas de base de données : les commandes sont dans Stripe.
Docs : docs/PLAN.md (avancement), docs/ARCHITECTURE.md, docs/CONTENU.md, docs/DUPLICATION.md.

# Conventions

- Langue : textes UI, commentaires et docs en **français** ; noms dans le code en anglais.
- pnpm. Avant de rendre la main : `pnpm check` (lint + typecheck + tests) et `pnpm build`.
- **Template-first** : rien de spécifique à la boutique dans `src/components` ou `src/lib`.
  Ce qui varie d'une boutique à l'autre va dans `content/`, `public/images/`,
  `src/assets/`, `src/config/site.ts`, `src/app/theme.css`, `src/app/fonts.ts`.
- Contenu : schéma dans `keystatic.config.tsx` ; lecture/conversion dans
  `src/lib/content.ts` → types `src/lib/types.ts` ; les pages passent par
  `src/lib/catalog.ts`. Les composants ne dépendent jamais du format Keystatic.
- Nouvelle règle de cohérence → `src/lib/content-validation.ts` (lancée par `pnpm build`).
- Identité visuelle (atelier de couture, tissus fleuris vintage) : palette crème +
  déclinaisons du bordeaux du logo (titres bordeaux, accent lie-de-vin, fonds rose thé et
  rose poudré), sans autre couleur ; EB Garamond italique + DM Sans.
  Cadre signature = utilitaire `arch` (forme et trait réglés dans `theme.css` : étiquette
  ancienne, coins coupés, double filet), à doser. Boutons sans fond, même double filet,
  texte en DM Sans casse normale. Liens : deux styles seulement (utilitaires de
  `globals.css`, trait réglé dans `theme.css`) — `link-action` (« voir plus », « Fermer »,
  liens des textes : Garamond italique souligné en tirets) et `link-line` + `hover:underline`
  (navigation en Garamond, soulignée au survol, page courante en trait plein).
  Étiquette cousue du bandeau « panel » : toile de lin (`textured`, `--panel-texture`) et
  couture intérieure en tirets (`stitched`, `--stitch-*`, ondulée par le filtre SVG
  `--stitch-filter`), étiquette posée de travers avec le bouton du logo cousu à cheval sur
  le bord (`src/assets/badge.svg`) ; au défilement, l'étiquette glisse et se redresse
  (`scroll-drift`) et le bouton tourne (`scroll-spin`) ; réservées à cet usage ; contraste du texte vérifié sur le pixel le plus
  sombre. Variante `split:` = deux colonnes dès 48 rem de large ou sur écran très bas. Variante `short:` = écran de moins de 30 rem
  de haut (téléphone en paysage). Médaillons ronds pour
  les catégories ; titres entièrement en italique, d'une seule couleur (`*mot*` via
  `withEmphasis` n'a aucun effet visible, réglable dans `theme.css`). Codes de l'ancien :
  du texte plutôt que des icônes (« Mon panier (2) », « Menu », « Fermer »), chiffres
  romains. Pas d'ornements décoratifs gratuits ; seule exception, le cadre à rinceaux
  (`public/images/cadre-ornement.svg`, bandeau `framed`), réservé à une image par page.
- Couleurs des emails : `emailColors` dans `src/config/site.ts` (copie de `theme.css`).
- Routes dynamiques : `generateStaticParams` + `dynamicParams = false` (vraies 404).
- Prix en euros dans le contenu, centimes seulement pour Stripe (`toCents`). Le serveur
  relit TOUJOURS les prix dans le catalogue au checkout.
- Secrets (`STRIPE_SECRET_KEY`, `RESEND_API_KEY`) : seulement dans des modules `import "server-only"`.
- Styles : uniquement les tokens de `theme.css` (`bg-background`, `text-muted`,
  `border-control-border`…), jamais de couleur en dur.

# Accessibilité et responsive (exigences, pas des options)

- WCAG 2.2 AA : contrastes (texte ≥ 4,5:1, bordures de contrôles ≥ 3:1), cibles ≥ 44 px
  (`min-h-11`), focus visible, un seul `h1` par page sans saut de niveau.
- Éléments natifs d'abord : `<button>`, `<dialog>`, `<details>`, radios dans `fieldset`/`legend`.
- Tout bouton icône a un texte `sr-only` ; liens externes via `SmartLink`/`ButtonLink`
  (annonce « nouvel onglet ») ; changements dynamiques annoncés (`aria-live`/`role="status"`).
- Animations derrière `motion-safe:` ; pas d'autoplay.
- Vérifier à 320, 390, 768 et 1440 px : aucun débordement horizontal.

# Ajouter un type de section de page

1. Schéma : bloc dans `sections` de `keystatic.config.tsx`
2. Type : union `Section` de `src/lib/types.ts`
3. Conversion : `case` dans `toSections` de `src/lib/content.ts`
4. Rendu : composant dans `src/components/sections/` + `case` dans `section-renderer.tsx`
   (titre : h1 si 1re section, sinon h2)
