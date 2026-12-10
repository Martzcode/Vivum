# Changelog

Toutes les versions notables de Vivum sont documentées dans ce fichier.
Le format est basé sur [Keep a Changelog](https://keepachangelog.com/).

## [Unreleased]

### Changed
- La Bible malagasy (`baiboly-mg`, ex-`mg1865`) provient du sous-module `vendor/baiboly` (dépôt Baiboly), copié dans `/bibles/baiboly-mg` au build ; Dependabot met le sous-module à jour chaque jour et la PR est fusionnée automatiquement si la CI passe

### Added
- **Plans de lecture** (page `/plans`, lien « Plans » dans la barre de titre) : 7 plans, dont 6 prédéfinis (Bible en 1 an, Ancien et Nouveau Testament en 1 an, Nouveau Testament en 90 jours, Évangiles en 30 jours, épîtres en 40 jours, Psaumes et Proverbes en 31 jours) et un plan personnalisé (un livre réparti sur le nombre de jours choisi)
- Mode « rattrapage » : pas de calendrier ni de retard, le jour courant est le premier jour non terminé
- Un seul plan actif à la fois ; la progression de chaque plan est conservée quand on change de plan, et peut être réinitialisée plan par plan
- Cochage automatique d'un chapitre en fin de lecture, case « Marquer comme lu » et lien « Prochaine lecture du plan » dans le lecteur
- Carte du plan actif sur l'accueil (progression et bouton « Lecture du jour »)
- Icône de corbeille à droite de « Récemment lus » sur l'accueil : elle vide uniquement la liste, sans toucher à la position de lecture ni aux plans
- Libellés `plans.*` dans les locales fr, en, es et de ; la progression est stockée localement (`PRIVACY.md` mis à jour)

### Fixed
- **Textes bibliques nettoyés** (`npm run` non requis : `node scripts/clean-bibles.js`, idempotent, `--check` pour vérifier) : chevrons `‹ ›` retirés de la KJV ; marqueurs de numérotation (`32:1`, `1b`, `{}`) retirés du Luther 1912 ; renvois `(H13-1)`/`(G19-40)` et accolades retirés de la RV 1909 ; balises `<title>` retirées du malgache ; parenthèses ouvrantes et espaces insécables corrigés dans la Louis Segond 1910
- Malgache : Malachie 4 existe désormais (les versets 3:19-24 sont reportés en 4:1-6, comme dans les autres versions)

## [2026.11.02]

### Fixed
- **Écran sans mise en forme en version installée** : la CSP de production (`script-src 'self'`) bloquait le gestionnaire `onload` que l'optimisation Angular ajoutait sur la feuille de style globale, si bien qu'aucun style n'était appliqué (contenu masqué par les icônes SVG non dimensionnées). L'inlining du CSS critique est désactivé et la feuille de style est chargée normalement
- CSP : `base-uri 'none'` remplacé par `base-uri 'self'` pour ne plus invalider le `<base href="/">` de l'application

## [2026.11.01]

### Added
- **Verset du jour** sur l'accueil : pool embarqué de 460 passages (12 thèmes), sélection déterministe hors ligne, changement à minuit local et repli automatique si un passage manque dans une version
- Import d'exports de l'index topique OpenBible.info (`npm run import:daily-verses`) et garde-fou qualité sur toutes les versions installées (`npm run validate:daily-verses`), avec un minimum de 367 passages exigé pour les releases
- Libellés `dailyVerse.*` dans les locales fr, en, es et de ; l'attribution OpenBible.info (CC BY 4.0) est indiquée dans le README
- Documentation locale de conception (`docs/feature-verset-du-jour.md`, dossier `docs/` non versionné)
- Tests unitaires du verset du jour : sélection déterministe, passages de secours et chargement du pool

### Changed
- Accueil compacté : le verset du jour passe en encart principal et les actions du passage (copier, lire) deviennent des boutons-icônes avec infobulle
- Pool du verset du jour porté à 460 passages, avec blocage des passages problématiques et messages de chargement/erreur dédiés

### Fixed
- Environnement de test : `localStorage` fourni aux tests malgré le global expérimental `undefined` de Node 22+ (corrige les tests favoris, progression et traduction)

## [2026.10.05]

### Added
- Menu contextuel applicatif : actions adaptées aux versets (copier le verset ou la sélection, copier la référence, ajouter aux favoris, rechercher ce verset), aux favoris (ouvrir, retirer) et aux résultats de recherche ; navigation au clavier et fermeture par `Échap`
- Reprise de lecture : bouton « Continuer la lecture » et historique « Récemment lus » sur l'accueil
- Export et import des favoris au format JSON depuis la page Favoris
- Page 404 pour les adresses inconnues
- Section « Gérer mes données » dans la politique de confidentialité, avec suppression des favoris et de l'historique
- États de chargement et d'erreur avec bouton « Réessayer » sur le lecteur, les livres, les chapitres et la recherche
- Politique de confidentialité publiée dans le dépôt (`PRIVACY.md`)
- Tests unitaires : favoris et migration, progression de lecture, recherche, menu contextuel, presse-papiers

### Changed
- Les favoris sont identifiés par version + référence : le même verset peut être épinglé dans plusieurs traductions, avec migration automatique de l'ancien format
- Le lecteur, la liste des chapitres et la recherche se rechargent automatiquement au changement de langue
- Les liens de recherche, de favoris et de l'accueil ouvrent le verset ciblé et le surlignent temporairement
- Le menu natif de la WebView est remplacé par le menu contextuel applicatif, sauf dans les champs de saisie (couper/copier/coller)
- Sécurité Tauri : CSP stricte et permissions minimales, ouverture de liens externes limitée au dépôt GitHub du projet
- Politique de confidentialité mise à jour (export des favoris, historique de lecture, suppression des données)

### Fixed
- Recherche : suppression d'`innerHTML`, le surlignage est rendu en segments échappés par Angular
- Navigations obsolètes : requêtes annulées et erreurs affichées explicitement au lieu de listes vides
- Chapitres hors bornes : message dédié au lieu d'un écran vide
- Suppression de l'`alert()` « À propos » et confirmation visible après copie d'un verset

### Removed
- Code mort des menus (`menus`, `onMenuAction`, `menu-button.component.ts`)

## [2026.10.04]

### Changed
- Classement de l'application dans la catégorie « Éducation » des menus d'applications Linux (fichier `.desktop` : `Categories=Education;`) au lieu de la catégorie « Autres ».

## [2026.10.03]

### Fixed
- `PublisherDisplayName` du MSIX : `Vivum` → `Martzcode` pour correspondre au nom d'éditeur du Partner Center (rejet « Package acceptance validation error » à l'upload)
- Identité MSIX : `Identity Name` et `Publisher` lus depuis les secrets, avec les valeurs Partner Center en repli

## [2026.10.02]

### Added
- Paquet **MSIX** (Desktop Bridge) dans les releases Windows, prêt pour la soumission au Microsoft Store via Partner Center (non signé : le Store re-signe automatiquement ; renseigner `MSIX_IDENTITY_NAME` / `MSIX_PUBLISHER` avec les valeurs Partner Center)
- Page **À propos** dans la navigation (Accueil, Bible, Favoris, À propos) : présentation, points forts, mention « Développé par Martzcode » avec lien vers le profil, lien vers le dépôt GitHub — traduite dans les cinq langues
- Taille minimale de fenêtre (800×600, la taille de lancement) ; fenêtre déplaçable depuis toute la barre de titre (double-clic : agrandir/restaurer) et redimensionnable

### Changed
- Contenu biblique en **malagasy** avec interface en **français** : la langue « Malagasy » affiche le texte mg1865 et les noms de livres malagasy, menus et libellés restant en français ; les autres langues sont inchangées
- Les liens externes (page À propos, aide en ligne) s'ouvrent dans le navigateur par défaut via le plugin Tauri opener

### Removed
- Installeurs piste Store `*-store.msi` / `*-store-setup.exe` des releases : seul le MSIX est conservé pour le Microsoft Store (les MSI/NSIS standards restent disponibles)

## [2026.09.01]

L'application est désormais nommée **Vivum**.

> Le changement d'identifiant Tauri (`com.vivum.app`) et de clés de stockage local font de cette version une application distincte pour le système d'exploitation et pour les données du navigateur : les favoris et la langue mémorisés depuis `Verbum` ne sont pas repris.

### Added
- Nouveau logo de l'application : favicon web, icônes desktop (Windows, macOS, Linux) et barre de titre
- Dossier `docs/` local, exclu du suivi Git

### Changed
- Renommage de l'application **Verbum** → **Vivum** : nom du produit, titre de la fenêtre, textes des cinq langues, noms de paquets (`npm`, Angular, crate Rust) et dossier de build (`dist/vivum`)
- Clés de stockage local : `verbum-favorites` → `vivum-favorites` et `verbum-locale` → `vivum-locale`

### Fixed
- Lien « Aide » du menu de la barre de titre, qui pointait vers une URL inexistante
- Défilement des pages : le conteneur principal gère désormais le scroll, la barre de titre et l'en-tête du lecteur restent fixes et seul le texte des versets défile

## [2026.08.01]

Première release publique.

### Added
- Application de lecture de la Bible multi-langues (français, anglais, espagnol, allemand, malgache)
- Navigation par livres, chapitres et versets
- Recherche textuelle dans les Écritures
- Système de favoris pour sauvegarder des passages
- Interface avec barre de titre personnalisée
- Thème sépia pour une lecture confortable
- Support i18n (français, anglais, espagnol, allemand, malgache)
- Builds Windows (MSI + EXE), Linux (DEB + RPM), macOS (DMG universal)
