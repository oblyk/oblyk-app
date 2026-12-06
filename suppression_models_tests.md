# Tests navigateur — suppression des models JS

Priorités : **P1** forme de données changée, risque identifié ou bug corrigé · **P2** parcours principal · **P3** écran secondaire.

Pour chaque page : l'ouvrir par navigation interne **et** en F5 (rendu serveur), console ouverte (`Cannot read properties of undefined`, liens vers `undefined`).

## Prérequis

- [x] API locale sur `devel/delete-js-model` avec le diff non commité (dont `app_path` dans `nearest_crag` de `town.rb`)
- [ ] `Rails.cache.clear` lancé
- [ ] `TownJsonObject` des villes testées régénérés (`historize!`) ou supprimés

## Lot 1 — chargement des pages (`_find` → OblykApi)

- [ ] P2 · Falaise (F5, titre d'onglet)
- [ ] P2 · Secteur de falaise
- [ ] P2 · Voie de falaise
- [ ] P2 · Zone
- [ ] P2 · Topo papier
- [ ] P2 · Salle
- [ ] P2 · Espace
- [ ] P2 · Secteur de salle
- [ ] P2 · Voie de salle
- [ ] P2 · Groupe d'espaces
- [ ] P2 · Compétition
- [ ] P2 · Championnat
- [ ] P2 · Grimpeur·euse
- [ ] P2 · Chaîne de salles
- [ ] P2 · Organisation
- [ ] P2 · Lien
- [ ] P2 · Photo
- [ ] P2 · Séance d'escalade
- [ ] P2 · Conversation
- [ ] P2 · Administrateur·rice de salle
- [ ] P2 · Ouvreur·euse
- [ ] P2 · Modèle d'étiquette
- [ ] P2 · `crags/…/routes/new` et `routes/…/edit`

## Lot 0 bis — redirections des formulaires

- [ ] P3 · Créer puis modifier une falaise → bonne page
- [ ] P3 · Créer puis modifier un secteur → bonne page
- [ ] P3 · Créer puis modifier une voie → bonne page
- [ ] P3 · Créer puis modifier un topo → bonne page

## Lot 2 — topos

- [ ] P1 · Pastille et icône de financement dans `/find/guide-books` (`fundingIcon` corrigé)
- [ ] P1 · Onglet articles d'un topo (`articles_count`)
- [ ] P2 · Liste des topos d'une falaise (papier, PDF, web) + liens d'édition PDF/web
- [ ] P2 · Carte « nouvelle version »
- [ ] P2 · Création / modification d'un topo + redirection
- [ ] P3 · Points de vente + popup de carte d'un point de vente

## Lot 2 — falaises

- [ ] P1 · Popup carte : falaise
- [ ] P1 · Popup carte : rocher avec secteur (image + lien)
- [ ] P1 · Popup carte : rocher sans secteur (image + lien)
- [ ] P1 · Popup carte : secteur
- [ ] P1 · Popup carte : parking (bouton éditer)
- [ ] P1 · Popup carte : approche (bouton éditer)
- [ ] P1 · Popup carte : topo
- [ ] P1 · `CragSectorSelector` (formulaire de voie) : libellé nom + cotations, changement de secteur
- [ ] P1 · Lien d'édition d'une voie (`…/routes/:id/:slug/edit`)
- [ ] P1 · Lien d'édition d'un secteur (`…/sectors/:id/:slug/edit`)
- [ ] P2 · Page falaise : types de grimpe, zones, voies, voies par popularité, voies suggérées
- [ ] P2 · Tiroir de voie : description, chiffres, appréciation de difficulté
- [ ] P2 · Formulaire falaise : cocher/décocher des types de grimpe, enregistrer, recharger
- [ ] P2 · Formulaire secteur : cocher/décocher des types de grimpe, enregistrer, recharger
- [ ] P2 · Création d'une voie + redirection
- [ ] P2 · Croix en falaise
- [ ] P3 · Page vidéo (`/videos/:id`)
- [ ] P3 · Favoris falaises

## Lot 2 — compétitions

- [ ] P1 · Classement d'une compétition par équipe (`?by_team=true` présent)
- [ ] P1 · Classement d'une compétition individuelle (plus de `null` en fin d'URL)
- [ ] P1 · Fil d'Ariane de `admins/contests/:id/edit` : « Accueil admin » et « Compétitions » vont vers la salle (bug corrigé)
- [ ] P1 · Admin compétition : supprimer → retour `<admin salle>/contests`
- [ ] P1 · Admin compétition : archiver → retour `<admin salle>/contests`
- [ ] P1 · QR code de la compétition (bonne URL)
- [ ] P1 · QR code des participant·es (bonne URL)
- [ ] P1 · `ContestRouteLine` : modifier une voie, ajouter une photo → la ligne se recharge
- [ ] P1 · `ContestRoutesRealised` : ouvrir la photo d'une voie
- [ ] P2 · Page publique, « ma compétition », résultats
- [ ] P2 · Création d'une compétition → redirection admin
- [ ] P2 · Bannière de compétition
- [ ] P2 · Ajouter une étape
- [ ] P2 · Ajouter un sous-tour
- [ ] P2 · Ajouter une vague
- [ ] P2 · Ajouter une catégorie
- [ ] P2 · Ajouter un groupe de voies
- [ ] P2 · Stats des voies
- [ ] P2 · Page juge
- [ ] P2 · Championnat : création
- [ ] P2 · Championnat : admin
- [ ] P2 · Championnat : tableau de résultats (liens vers les compétitions)
- [ ] P2 · Championnat : ajouter une compétition
- [ ] P2 · Championnat : catégories
- [ ] P3 · Compétitions à venir sur la page salle
- [ ] P3 · Compétitions à venir sur l'accueil utilisateur

## Lot 2 — utilisateurs et messagerie

- [ ] P1 · Amis suggérés (`/community`) : lien vers le profil (`ClimberProximity.app_path`)
- [ ] P1 · Carte « activer la recherche de partenaire » → `/home/settings/partner` (bug corrigé)
- [ ] P1 · Réglages partenaire : cocher/décocher des types de grimpe, enregistrer, recharger
- [ ] P1 · Cartes grimpeur·euses locaux (tiroir de localité) : types de grimpe, lien profil, âge, niveaux
- [ ] P1 · Cartes grimpeur·euses locaux (`/home/search-climbers`)
- [ ] P2 · Profil : en-tête et onglets
- [ ] P2 · Profil : médias (photos, vidéos)
- [ ] P2 · Profil : croix en salle et en falaise
- [ ] P2 · Profil : abonné·es, abonnements, localités
- [ ] P2 · Accueil `/home` : lien des abonné·es
- [ ] P2 · Messagerie : liste + bouton « nouveau »
- [ ] P2 · Conversation : liens des participant·es, messages, réception en temps réel
- [ ] P2 · Séances d'escalade : liste (filtres salles et falaises)
- [ ] P2 · Séance d'escalade : détail (grimpeur·euses, salles, croix en salle)
- [ ] P3 · Partenaires autour + chiffres partenaires
- [ ] P3 · Abonné·es d'une salle
- [ ] P3 · `/gym-administrations` : lien vers le demandeur
- [ ] P3 · Applications dans les réglages
- [ ] P3 · Libellé « par X » sur commentaires, vidéos, liens, points de vente

## Lot 2 — salles A (Gym et admin)

- [ ] P1 · Impression d'étiquettes depuis le tableau de voies
- [ ] P1 · Impression d'étiquettes depuis le menu d'un secteur
- [ ] P1 · Impression rapide avec un seul modèle d'étiquette
- [ ] P1 · Accueil admin : toutes les cartes et leurs liens
- [ ] P1 · Fil d'Ariane admin : ouvreur·euses
- [ ] P1 · Fil d'Ariane admin : fiches d'ouverture
- [ ] P1 · Fil d'Ariane admin : étiquettes
- [ ] P1 · Fil d'Ariane admin : compétitions
- [ ] P1 · Fil d'Ariane admin : championnats
- [ ] P1 · Fil d'Ariane admin : administrateur·rices (édition)
- [ ] P1 · Fil d'Ariane admin : groupes d'espaces
- [ ] P1 · Fil d'Ariane admin : systèmes de cotation, niveaux, styles
- [ ] P1 · Fil d'Ariane admin : abonnements
- [ ] P1 · Fil d'Ariane admin : vidéos, commentaires
- [ ] P1 · Fil d'Ariane admin : assets 3D
- [ ] P1 · Fil d'Ariane admin : spray walls
- [ ] P1 · Formulaire salle : modifier les types de grimpe
- [ ] P1 · Formulaire salle : salles autour à la création
- [ ] P2 · Page salle : en-tête, contact, menu éditer / logo / bannière
- [ ] P2 · Page salle : lien vers la chaîne (`back_to`)
- [ ] P2 · Popup de carte salle
- [ ] P2 · Carrousel salles proches
- [ ] P2 · Carrousel salles favorites
- [ ] P2 · Tiroir « mes salles »
- [ ] P2 · Liste des ouvreur·euses (avatar, lien d'édition)
- [ ] P2 · Création d'une fiche d'ouverture
- [ ] P2 · Enregistrement d'un modèle d'étiquette
- [ ] P2 · Page chaîne de salles (éditer, logo, bannière)
- [ ] P2 · `/ascents/indoor/new` (choix bloc / voie)
- [ ] P2 · Modification d'une croix en salle (`climbable_types`)
- [ ] P3 · `/gyms/starter`
- [ ] P3 · Demande d'administration
- [ ] P3 · Favoris salles
- [ ] P3 · Abonnements d'un·e grimpeur·euse (cartes salle)

## Lot 2 — salles B (espaces et secteurs)

- [ ] P1 · Vignettes d'espace (liste) : image seulement si elle existe
- [ ] P1 · Vignettes d'espace (`select-space`)
- [ ] P1 · Vignettes d'espace (arborescence)
- [ ] P1 · Vignettes d'espace (tableau de voies)
- [ ] P1 · Menu admin secteur : « créer » / « modifier » le polygone selon le cas
- [ ] P1 · Menu admin secteur : éditer, ajouter une voie, ajouter à une publication
- [ ] P1 · Séparateur de secteur : lien « ajouter une voie » (corrigé)
- [ ] P1 · Plan 2D : polygones affichés + clic sur un secteur
- [ ] P1 · Vue 3D : lien de l'étiquette d'un espace (`three_d` → `app_path`)
- [ ] P1 · Vue 3D : clic sur un espace
- [ ] P2 · Page espace : menu d'actions (éditer, plan, choisir un secteur, nouveau secteur, nouvel espace)
- [ ] P2 · Création / modification d'un espace + redirection
- [ ] P2 · Envoi d'un plan + redirection
- [ ] P2 · Création d'un secteur → nouvelle voie ou espace
- [ ] P2 · Arborescence : lien d'édition d'un groupe d'espaces
- [ ] P2 · `edit-three-d` global
- [ ] P2 · `edit-three-d` par espace
- [ ] P2 · `take-three-d-picture`
- [ ] P3 · Couleurs des secteurs
- [ ] P3 · Tableau d'édition des secteurs
- [ ] P3 · `select-sector`

## Lot 2 — salles C (voies et croix)

- [ ] P1 · Fiche voie : lien vers l'espace
- [ ] P1 · Fiche voie : section styles (`has_styles`)
- [ ] P1 · Boutons éditer / photo / miniature d'une voie
- [ ] P1 · Création d'une voie : lien « voir dans l'espace » + redirection (`gym_space_app_path`)
- [ ] P1 · Lien court `/gr/:gymId-:routeId` (redirection)
- [ ] P2 · Tableau de voies (espaces, croix d'une voie)
- [ ] P2 · Formulaire photo d'une voie
- [ ] P2 · Formulaire miniature d'une voie
- [ ] P2 · `/grs/:gymId`
- [ ] P2 · Dialogue de voie dans l'admin commentaires
- [ ] P2 · Dialogue de voie dans l'admin vidéos
- [ ] P2 · Aperçu d'impression d'étiquettes
- [ ] P3 · Carte de croix en salle (nombre de longueurs)
- [ ] P3 · Voies dans le détail d'une séance

## Lot 2 — les 3 composants des falaises

- [ ] P1 · Colonne « temps d'approche » (`approaches`) : page ville
- [ ] P1 · Colonne « temps d'approche » : zone
- [ ] P1 · Colonne « temps d'approche » : topo
- [ ] P1 · Colonne « temps d'approche » : recherche avancée de falaises
- [ ] P1 · Page ville : lien du département
- [ ] P1 · Page ville : lien de la voie la plus dure et de sa falaise
- [ ] P1 · Ville sans falaise proche : lien « falaise la plus proche » (`nearest_crag.app_path`)
- [ ] P2 · Tableaux de falaises : lien, styles, boussole, saisons, distance, niveaux
- [ ] P2 · Retirer une falaise d'une zone
- [ ] P2 · Retirer une falaise d'un topo
- [ ] P2 · Info d'une photo dans la visionneuse : lien falaise / secteur / voie

## Lot 3

- [ ] P1 · Lien « modifier » d'une photo depuis la visionneuse
- [ ] P1 · Lien « modifier » d'une photo depuis `/photos/:id`
- [ ] P1 · Lien « modifier » depuis les photos d'un article
- [ ] P1 · Info d'une photo d'article (plantait avant)
- [ ] P2 · Notes en étoiles (infobulle)
- [ ] P2 · Libellé de note sur une carte de croix en falaise
- [ ] P2 · Liens : liste, carte (édition), page
- [ ] P2 · Organisation : page, menu éditer
- [ ] P2 · Organisation : création + redirection
- [ ] P2 · Tiroir « mes organisations »
