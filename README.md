# ecom-sara

Boutique en ligne de **Sa.Ra Atelier** (sacs, pochettes, trousses, chouchous cousus main),
construite sur la même base que la boutique SaPoésie (`ecom-sapoesie`).
Next.js 16 + Stripe Checkout + admin Keystatic (`/keystatic`) :
le contenu est dans des fichiers du repo (`content/`). Pas de base de données, pas de
CMS hébergé, pas de backend à faire tourner.

- 📋 [Démarrage de la boutique](docs/PLAN.md)
- 🏗️ [Architecture](docs/ARCHITECTURE.md)
- ✏️ [Modifier le contenu](docs/CONTENU.md) : produits, pages, prix, livraison
- 🧬 [Dupliquer pour une autre boutique](docs/DUPLICATION.md)
- 🚀 [Mise en production : liste à cocher](docs/MISE-EN-PRODUCTION.md)

## Démarrer

Prérequis : Node ≥ 22.18, pnpm, [Stripe CLI](https://docs.stripe.com/stripe-cli) (pour les webhooks en local).

```bash
pnpm install
cp .env.example .env.local     # puis remplir (Stripe, Resend)
pnpm dev                       # http://localhost:3000  ·  admin : /keystatic
pnpm stripe:listen             # 2e terminal → copier le whsec_… dans .env.local
```

Sans clé Stripe, tout le site fonctionne sauf le bouton « Passer commande ».

## Scripts

| Commande | Rôle |
| --- | --- |
| `pnpm dev` / `build` / `start` | Next.js |
| `pnpm test` | vérifie le contenu (images, catégories, prix…) et la logique de paiement (aussi lancé par `build`) |
| `pnpm check` | lint + typecheck + tests (à lancer avant chaque push) |
| `pnpm stripe:listen` | relaie les webhooks Stripe vers localhost |

## Tester un paiement

Carte de test `4242 4242 4242 4242`, date future, CVC quelconque. La commande apparaît
dans le **dashboard Stripe → Paiements**, avec le n° `CMD-…` en description.
