# Créer une nouvelle boutique à partir de ce repo

Compter environ 1 h pour une boutique fonctionnelle en mode test (hors saisie des produits).

## 1. Copier le code

Sur GitHub : **Use this template** (si le repo est marqué comme template), ou :

```bash
git clone <ce-repo> ma-boutique && cd ma-boutique
rm -rf .git && git init
pnpm install
```

## 2. Personnaliser

| Fichier | Quoi |
| --- | --- |
| `src/config/site.ts` | locale, devise, pays livrés, mention TVA, mise en scène des aperçus IA |
| `src/app/theme.css` | couleurs (revérifier les contrastes indiqués), rayons |
| `src/app/fonts.ts` | polices Google (garder les noms de variables CSS) |
| `src/assets/` | logos en SVG (header, footer), bouton cousu de l'étiquette d'accueil (`badge.svg`) |
| `src/app/favicon.ico`, `icon.svg`, `apple-icon.png` | icônes d'onglet et d'écran d'accueil |
| `public/images/email-logo.png` | logo des emails (PNG 360 px de large : les emails ne lisent pas le SVG) |
| `public/images/og-default.jpg` | image de partage par défaut (1200×630) sur les réseaux sociaux |
| `public/images/cadre-ornement.svg` | motif du cadre ornemental (bandeau `framed`), réglé par `--frame-ornament` dans `theme.css` |
| `content/`, `public/images/` | le contenu : à vider puis remplir via `/keystatic` |
| `keystatic.config.tsx` | nom affiché dans l'admin (`ui.brand.name`) |

Pour repartir de zéro : supprimer `content/products/*`, `content/collections/*`,
`content/events/*`, `public/images/products/*`, `public/images/events/*`, adapter catégories, pages et réglages via `pnpm dev` +
`/keystatic`. `pnpm test` signale tout ce qui manque ou est incohérent.

## 3. Services

1. **Stripe** : nouveau compte (un compte par entreprise/SIREN), clés test, moyens de paiement.
2. **Resend** (optionnel) : domaine vérifié (un compte Resend peut gérer plusieurs domaines).
3. **Admin** : app GitHub Keystatic propre à ce repo (cf. CONTENU.md).
4. `cp .env.example .env.local` et remplir.

## 4. Déployer sur Vercel

1. Dans la **même équipe Vercel** que les autres boutiques : *Add New → Project* →
   importer le repo. Un seul abonnement Pro couvre tous les projets de l'équipe.
2. Copier les variables d'environnement (clés Stripe **live** en production).
3. Ajouter le domaine.
4. Webhook Stripe → `https://<domaine>/api/webhooks/stripe`
   (événements `checkout.session.completed`, `checkout.session.async_payment_succeeded`).
5. Projet Vercel → activer **Analytics** et **Speed Insights** (déjà intégrés au code).
6. Mettre à jour les **mentions légales** (éditeur, hébergeur, mesure d'audience) et les **CGV**.

## Partager les améliorations entre boutiques

Ce repo a été créé à partir de `ecom-sapoesie` (même code, contenu et identité propres),
sans historique commun. Une amélioration générique (bug, nouvelle section…) faite dans
l'une des boutiques se reporte dans l'autre commit par commit :

```bash
git remote add sapoesie git@github.com:PierreAntona/ecom-sapoesie.git   # une seule fois
git fetch sapoesie
git cherry-pick <id-du-commit>
```

Pour que ça reste simple :
- un commit = une amélioration générique, sans contenu ni réglage de boutique mélangé ;
- garder les personnalisations dans `site.ts`, `theme.css`, `fonts.ts`, `src/assets/`,
  `content/` et `public/images/`, et ne pas modifier les composants génériques pour
  une seule boutique.
