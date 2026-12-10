# Démarrage de la boutique Sa.Ra Atelier

Le site est construit sur la base de SaPoésie : même fonctionnement (catalogue en
fichiers, admin `/keystatic`, paiement Stripe Checkout, emails Resend), nouvelle identité.

## Déjà en place

- [x] Identité de départ : palette lin / terracotta / sauge, polices Fraunces + DM Sans,
      cadres aux coins de coussin et contours « cousus », logo typographique, favicon
      « S.R », image de partage.
- [x] Catégories : Sacs, Pochettes, Trousses, Chouchous, Protège-livres.
- [x] 8 **produits d'exemple** avec des visuels « Photo à venir », pour voir la mise en page.
- [x] Accueil, page « L'atelier », CGV et mentions légales : structure prête, textes
      à compléter (repérables par « À compléter »).
- [x] Textes de l'email de confirmation modifiables dans **Réglages** (admin).

## À faire avec la gérante

1. **Identité** : logo fourni (`src/assets/logo.svg` dans l'en-tête,
   `logo-vertical.svg` dans le pied de page ; favicon = le bouton du logo).
   Reste à valider couleurs et polices.
2. **Produits** : supprimer les 8 exemples et saisir les vrais produits avec leurs photos
   (admin `/keystatic` → Produits). Photos au format portrait 4:5 de préférence.
3. **Catégories** : ajuster la liste (ex. ajouter « Accessoires ») et compléter les blocs
   « Fabrication et entretien » et « Livraison ».
4. **Textes** : accueil (« Bienvenue à l'atelier »), page « L'atelier », email de
   contact, réseaux sociaux (Réglages), textes de l'email de confirmation.
5. **Photos des pages** : bandeau d'accueil, atelier, portrait (`public/images/pages/`).
6. **Livraison** : tarifs repris de SaPoésie (Lettre suivie 4,50 €, Colissimo 7,90 €
   offert dès 60 €), à adapter au poids des sacs. Pays livrés : `src/config/site.ts`.
7. **Juridique** : compléter CGV et mentions légales (statut, SIREN, adresse, médiateur
   de la consommation), vérifier la mention de TVA (`src/config/site.ts` → `taxNotice`).

8. **Personnalisation** : remplacer les exemples `demo-*` (admin → Personnalisation :
   modèles avec leurs tailles, guides et prix, tissus avec leur rendu dessiné, fils à
   broder) par les vrais, avec des échantillons de tissu photographiés à plat.
   Appellations des modèles à revoir. CGV : prévoir l'exclusion du droit de rétractation pour les pièces
   personnalisées (art. L221-28 3° du Code de la consommation), à faire valider.

Pour vérifier qu'il ne reste rien à compléter :

```bash
grep -rn "À compléter\|à compléter\|exemple.fr\|photo à venir" content
```

Ensuite : [MISE-EN-PRODUCTION.md](MISE-EN-PRODUCTION.md).
