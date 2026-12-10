# Mise en production : liste à cocher

À faire dans cet ordre, une fois le contenu prêt ([PLAN.md](PLAN.md)).

## 1. Contenu (admin `/keystatic`, en local ou sur la preview)

- [ ] Produits d'exemple supprimés, vrais produits et photos en ligne.
- [ ] Plus aucun « À compléter » ni `contact@exemple.fr` (commande `grep` dans PLAN.md).
- [ ] Tarifs de livraison validés.
- [ ] CGV et mentions légales complétées et relues.

## 2. Stripe (compte de la gérante, mode **live**)

Un compte Stripe par entreprise : l'argent est versé sur l'IBAN de la gérante.

- [ ] Compte activé (informations légales, IBAN de versement).
- [ ] Settings → Payment methods : moyens de paiement actifs (CB, Apple Pay…). Si PayPal
      est activé, l'ajouter à l'article 3 des CGV.
- [ ] Settings → Branding : logo et couleurs (page de paiement et reçus).
- [ ] Settings → Customer emails : reçus de paiement activés.
- [ ] Settings → Public details : libellé sur le relevé bancaire (ex. `SARA ATELIER`).
- [ ] Developers → Webhooks → endpoint **live** `https://<domaine>/api/webhooks/stripe`,
      événements `checkout.session.completed` et `checkout.session.async_payment_succeeded`.

## 3. Resend (emails de commande)

- [ ] Domaine ajouté et vérifié (enregistrements DNS chez le registrar). Un même compte
      Resend peut gérer plusieurs domaines.
- [ ] Les commandes de la page Personnalisation passent par les mêmes emails : le
      détail des choix (taille, mesures, tissus, bordure, broderie) et le mot du client y
      figurent, et aussi dans le dashboard Stripe (description et métadonnées du paiement).

## 4. Admin en production (Keystatic + GitHub)

- [ ] Compte GitHub pour la gérante, ajoutée comme collaboratrice du repo `ecom-sara`.
- [ ] App GitHub Keystatic propre à ce repo (procédure guidée : `docs/CONTENU.md`), avec
      l'URL de production autorisée.
- [ ] Sans ces variables, `/keystatic` est volontairement désactivé en production (404).

## 5. Vercel

- [ ] Projet importé dans la **même équipe** que SaPoésie (un seul abonnement Pro).
- [ ] Projet → **Analytics** et **Speed Insights** : cliquer *Enable* (le code est déjà
      en place, rien n'est envoyé tant que ce n'est pas activé). Sans cookie : pas de bandeau.
- [ ] Variables d'environnement, **environnement Production** :

| Variable | Valeur |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://<domaine>` (Production uniquement) |
| `STRIPE_SECRET_KEY` | clé `sk_live_…` |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` de l'endpoint **live** |
| `RESEND_API_KEY` | clé Resend |
| `EMAIL_FROM` | `Sa.Ra Atelier <commandes@<domaine>>` (domaine vérifié) |
| `EMAIL_SHOP_OWNER` | email de la gérante |
| `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO` + 4 `KEYSTATIC_*` | cf. étape 4 |

  Les previews gardent les clés Stripe **test** (variables scope Preview).

## 6. Domaine

- [ ] Vercel → Domains : ajouter `www.<domaine>` et `<domaine>` (redirigé vers `www`).
- [ ] Chez le registrar : DNS vers Vercel (Vercel indique les enregistrements).

## 7. Après la mise en ligne

- [ ] Une vraie commande de quelques euros, puis remboursement : paiement, emails, Stripe.
- [ ] Google Search Console : propriété du domaine + envoi de `/sitemap.xml`.
- [ ] Partage d'un lien (WhatsApp, Instagram) pour vérifier l'image d'aperçu.
