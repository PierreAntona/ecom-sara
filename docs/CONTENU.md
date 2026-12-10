# Modifier le contenu

Tout le contenu (produits, catégories, collections, pages, réglages) se gère depuis
l'**admin : `/keystatic`**. Les modifications sont enregistrées dans des fichiers du repo :

```
content/
├─ settings.yaml          nom, menus, email, réseaux, tarifs de livraison
├─ homepage.yaml          sections de la page d'accueil
├─ pages/*.yaml           à propos, CGV, mentions légales…
├─ categories/*.yaml      Sacs, Pochettes, Trousses, Chouchous, Protège-livres
├─ collections/*.yaml     sous-ensembles (ex. « Des filles et des fleurs »)
├─ products/<slug>.md     un fichier par produit (infos en en-tête + description)
├─ events/*.yaml          rendez-vous (marchés…) et annonces (collection, produit à venir)
└─ personnalisation/      modeles/, tissus/, fils/ (page « Personnalisation »)
public/images/
├─ products/<slug>/       images des produits
├─ categories/            images des catégories (médaillons de l'accueil)
├─ events/<slug>/         affiches et photos des stands
├─ personnalisation/      modeles/, tissus/ : un dossier par fiche
└─ pages/                 photos des pages
```

## Comment ça marche

| | En local (`pnpm dev`) | En production |
| --- | --- | --- |
| Adresse | http://localhost:3000/keystatic | https://<domaine>/keystatic |
| Connexion | aucune | compte GitHub (collaborateur du repo) |
| « Sauvegarder » | écrit les fichiers sur le disque | crée un commit sur GitHub |
| Mise en ligne | après ton commit/push | automatique : Vercel redéploie (~1 min) |

Sans base de données : l'historique complet des modifications est dans Git, et on peut
revenir en arrière à tout moment.

## Mettre en place l'accès de la responsable (une fois)

1. Créer un compte GitHub pour la responsable et l'ajouter comme **collaboratrice** du repo.
2. Dans `.env.local`, renseigner `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO=proprietaire/ecom-sara`.
3. `pnpm dev`, puis ouvrir `/keystatic` (Keystatic redirige vers `127.0.0.1`, autorisé
   par `allowedDevOrigins` dans `next.config.ts`) : il propose de **créer l'app GitHub**
   (« Deployed App URL » = adresse du site en ligne, sans `/` final) puis écrit les 4
   variables `KEYSTATIC_*` dans un fichier **`.env`**. Les recopier dans `.env.local` et
   supprimer `.env` : une variable vide dans `.env.local` masque celle de `.env`, et
   l'admin redemande alors de créer l'app (une app de plus à chaque essai).
4. Ajouter ces 5 variables dans Vercel (Settings → Environment Variables), puis redéployer.
5. La responsable se connecte sur `/keystatic` avec son compte GitHub. C'est tout.

## Ajouter un produit

Admin → **Produits** → **Ajouter** :
- **Nom** (l'adresse URL est générée automatiquement, ne plus la changer ensuite)
- **Catégorie**, éventuellement **Collections**
- **Images** : la première sert de vignette. Remplir la *description de l'image*
  (accessibilité : « Illustration Psaume 23 encadrée dans un salon »).
- **Prix et choix** : un choix par format/taille (ex. A5 / A4 / A3). Pour un produit
  sans option, un seul choix avec le libellé vide.
- **Blocs d'informations** : laisser vide pour reprendre ceux de la catégorie
  (caractéristiques, livraison…), ou en saisir de spécifiques.
- **Description** : l'éditeur à gauche (gras, listes, liens).

Autres réglages utiles : **Visible sur le site** (brouillon), **Mis en avant sur
l'accueil**, **Disponible** (par choix), **Prix barré**, **Frais de port inclus**.

> ⚠️ Ne pas renommer le libellé d'un choix (ex. « A4 ») d'un produit en ligne : il sert
> d'identifiant dans les paniers en cours.

## Rendez-vous et annonces

Admin → **Rendez-vous et annonces** → **Ajouter**. Un même type de fiche sert pour :
- un **évènement** (marché de créateurs, salon…) : nom, **date** (et date de fin s'il dure
  plusieurs jours), horaires, lieu, ville, texte, éventuellement un bouton (page de
  l'évènement) ;
- l'annonce d'une **nouvelle collection** ou d'un **nouveau produit** : la date est
  optionnelle (sans date, le site affiche « Bientôt »).

Où ça s'affiche, sans rien faire de plus :

| Section | Page | Contenu |
| --- | --- | --- |
| Prochains rendez-vous / annonces | accueil, sous les catégories | le prochain rendez-vous (ou plusieurs, du plus proche au plus lointain : nombre réglable), en carte paysage ; la section disparaît s'il n'y a rien à venir |
| Derniers rendez-vous | L'atelier | les derniers évènements passés, en cartes : la 1re **photo du stand** en grand, les suivantes en vignettes (6 max par évènement) |

Après un marché : rouvrir sa fiche et ajouter les **photos du stand** (avec leur
description). Il passe tout seul de l'accueil à la page « L'atelier » le lendemain de sa
date de fin.

> Les pages sont générées à chaque mise en ligne. Un rendez-vous terminé est masqué
> d'office dans le navigateur, mais n'apparaît dans « Derniers rendez-vous » qu'à la mise
> en ligne suivante (n'importe quelle modification enregistrée dans l'admin suffit).

## Personnalisation (pièce sur mesure)

La page `/personnalisation` (section « Personnalisation » d'une page) propose :
I. un **modèle**, II. une **taille** et les mesures du livre, III. le **tissu extérieur**
et la **doublure**, IV. une **bordure froufrou** (ou non, dans l'un des deux tissus),
V. une **broderie** (texte + couleur du fil), VI. un mot pour l'atelier, puis le
**paiement** Stripe. La commande arrive comme les autres (email, dashboard Stripe), avec
le détail des choix.

Admin → **Personnalisation** :

- **Modèles personnalisables** : nom, description, photo d'une pièce déjà cousue (bien de
  face), silhouette de l'aperçu (couverture ou pochette), et :
  - **Tailles** (de la plus petite à la plus grande) : libellé (S, M, L…), guide (« Livre
    de poche, petit carnet (A6) »), dimensions maximales du livre (hauteur, largeur,
    épaisseur, en cm) et **prix**. Avec les maxima, le site conseille la bonne taille et
    refuse un livre trop grand pour la taille choisie.
  - **Suppléments** bordure froufrou et broderie (€), nombre de caractères brodés maximum.
  - Décocher « Proposé sur le site » pour le retirer.
- **Tissus** : nom, courte description, **échantillon** (photo carrée du tissu à plat,
  sans pli, bien éclairée, montrée pour choisir), et **rendu dans l'aperçu dessiné**, en
  couches (couleurs en codes `#rrggbb`) : la couleur du fond ; un fond à motif
  facultatif (vichy, rayures, pois) et sa couleur ; le motif principal le plus proche
  (uni, pois, rayures, vichy, écossais, fleurettes, grandes fleurs, toile, cerises,
  fraises), sa couleur et une 2e couleur facultative (cœur des fleurs, feuilles…).
  Ex. vichy cerises : fond blanc, fond à motif vichy rose, motif cerises rouges. Proposés pour
  l'extérieur comme pour la doublure. Décocher
  « En stock » quand il n'en reste plus.
- **Fils à broder** : nom de la couleur et code couleur (`#7b2338`) pour la pastille.
  Sans aucun fil en stock, l'étape broderie disparaît.
- L'**aperçu** de la page se dessine tout seul à partir de ces éléments : silhouette du
  modèle (réglage « Silhouette de l'aperçu »), rendu des tissus, couleur du fil. Rien à
  préparer par association.

La mention « non contractuel » sous l'aperçu et le texte au-dessus du bouton de paiement
(délai de fabrication…) se règlent dans la section de la page.

## Pages et sections

Chaque page est une pile de **sections** (bouton *Add*, glisser-déposer pour réordonner) :

| Section | Usage |
| --- | --- |
| Bandeau d'ouverture | `split` (texte + image), `editorial` (grand titre centré + photo large), `arch` (photo dans le cadre signature : coins de coussin, contour cousu), `overlay` (photo pleine largeur, texte par-dessus sur un voile sombre : photo en paysage, ≥ 2400 px de large, sujet plutôt à droite), `panel` (photo pleine largeur sans filtre, texte dans une étiquette crème qui chevauche le bas de la photo : photo en paysage, ≥ 2000 px de large, sujet dans les deux tiers supérieurs), `framed` (texte + photo dans le cadre ornemental à rinceaux de `--frame-ornament`, theme.css ; photo en portrait) |
| Texte + image | photo dans le cadre signature, petite fiche optionnelle (ex. Tissus : lin, coton) |
| Texte | standard ou « titre à gauche », intro mise en avant, sommaire (CGV) |
| Citation / verset | encadré ou bandeau pleine largeur |
| Produits | grille, carrousel ou mosaïque ; mis en avant, récents, catégorie, collection ou sélection |
| Catégories de la boutique | les catégories en médaillons ronds (accueil) |
| Offres | 2 ou 3 « vitraux » avec image, texte et lien |
| Manifeste | une lettre signée avec cachet + les valeurs |
| Grande phrase / Valeurs | variantes plus simples |
| Appel à l'action | bloc foncé avec bouton ; format « Petit encart » : bandeau rose thé discret, petite image en arche facultative (texte et bouton à côté), sinon texte à gauche et bouton à droite (ex. lien vers SaPoésie en bas de l'accueil) |
| Prochains rendez-vous / annonces | évènements et/ou annonces à venir (cf. ci-dessus) |
| Derniers rendez-vous | évènements passés et photos des stands (cf. ci-dessus) |

Dans les titres, `*un mot*` s'affiche en italique (accent typographique).

## Référencement et partage

Chaque page génère automatiquement son titre (« Nom de la page | Sa.Ra Atelier »), sa
description, son adresse canonique et son image de partage (réseaux sociaux, WhatsApp…) :

| Page | Description | Image de partage |
| --- | --- | --- |
| Accueil | Accueil → *Description pour Google* | image par défaut (`public/images/og-default.jpg`) |
| Pages | Pages → *Description pour Google* | 1re photo de la page |
| Catégories | Catégories → *Description* | *Image* de la catégorie, sinon vignette du produit le plus récent |
| Collections | *Description*, sinon générée (nombre et noms des produits) | 1re image de la collection |
| Produits | accroche + nom + choix et prix (toujours unique) | 1re image du produit |

Pour soigner une description de produit, il suffit d'écrire une accroche plus précise.

## Garde-fous

`pnpm test` (lancé en CI sur chaque commit) vérifie : images présentes, catégories et
collections existantes, prix valides, pas de choix en double, adresses réservées… Si
une modification casse quelque chose, le déploiement échoue et le site en ligne reste
sur la version précédente.
