# Journal des scripts SQL — base Supabase ORIMETIER

Ce journal note chaque script SQL lancé sur la base Supabase d'ORIMETIER, pour ne jamais en lancer un deux fois ni en oublier un.
Il est hors de `public/` : il n'est **jamais publié** sur le site.

> **Attention : le site de test (`orimetier-simulateur-test`) et orimetier.com utilisent la même base.**
> Tout script lancé touche tout de suite le vrai site.

## Comment s'en servir

**Avant de lancer un script :** cherche son nom dans ce fichier (Ctrl+F).
S'il est déjà noté « lancé », ne le relance pas, sauf si son en-tête dit qu'il est rejouable.

**Après chaque script lancé :** ajoute une ligne **en haut** du tableau 1, avec :
- la date et l'heure (heure d'Abidjan) ;
- le nom du fichier (ou « requête collée dans le chat » s'il n'y a pas de fichier) ;
- ce qu'il fait, en une phrase ;
- le résultat (« Success », la ligne du test à blanc, le contrôle) ;
- le fichier de retour arrière, ou « aucun ».

Note aussi les tests à blanc et les contrôles (lecture seule) : ils montrent dans quel ordre les choses ont été faites.

Modèle de ligne à copier :

```
| 2027-01-05 09:30 | `supabase-migration-2027-01-05-exemple-A.sql` | Ce que fait le script. | Success, contrôle OK | `supabase-migration-2027-01-05-exemple-retour-arriere.sql` |
```

**Après un gros changement** (nouvelle table, nouvelles fonctions, nouvelles règles d'accès ou de stockage) :
refais l'export du plan de la base, comme expliqué dans `supabase/plan-base/LISEZMOI.md` (« Mettre le plan à jour »),
puis note-le ici comme une ligne de plus.

Les scripts sont toujours lancés **par toi**, dans le SQL Editor de Supabase. Claude ne lance jamais de SQL sur la base.

---

## 1. Scripts lancés, avec date notée

Le plus récent en haut. Heures d'Abidjan.

| Date | Fichier | Ce qu'il fait | Résultat | Retour arrière |
|---|---|---|---|---|
| 2026-12-24 07:49 | `supabase/plan-base/requete-export-plan.sql` | Lecture seule : export du plan complet de la base (structure, sans données). | 458 lignes, rangées dans `supabase/plan-base/plan-base-2026-12-24.sql` | — |
| 2026-12-24 07:03 | Requête de contrôle collée dans le chat (pas de fichier) | Lecture seule : vérifie le stockage après le fichier A. | Taille max 10 Mo, types autorisés, une seule règle « orimetier-chat depot encadre » | — |
| 2026-12-24 07:03 | `supabase-migration-2026-12-24-stockage-A.sql` (branche `stockage-regles-serrees`, pas dans `main`) | Stockage `orimetier-chat` : 10 Mo maximum, images et PDF sans SVG, dépôt limité aux 4 dossiers du site. Refuse un 2e passage. | Lancé ; vrai envoi réussi sur orimetier.com à 07:18 | `supabase-migration-2026-12-24-stockage-retour-arriere.sql` (même branche) |
| 2026-12-24, avant 07:03 (heure non notée) | `supabase-migration-2026-12-24-stockage-0-test-a-blanc.sql` (branche `stockage-regles-serrees`) | Lecture seule : test à blanc avant le fichier A du stockage. | Envoyé avant A, résultat non noté | — |
| 2026-12-24 06:49 | Requête de contrôle collée dans le chat (pas de fichier) | Lecture seule : état du stockage `orimetier-chat` avant correction. | Stockage public, sans taille max, une règle de dépôt ouverte à tous, 92 fichiers | — |
| 2026-12-24 06:24 | `supabase-migration-2026-12-24-anti-robots-A.sql` | Anti-robots : table `anti_robots_essais` et limites sur les connexions et inscriptions (5 essais en 15 min, 3 inscriptions par heure, 10 par jour). Les fonctions d'origine sont renommées `*_core`. Refuse un 2e passage. | « Success » ; blocage au 6e essai vérifié sur le site de test à 06:36 | `supabase-migration-2026-12-24-anti-robots-retour-arriere.sql` |
| 2026-12-24 06:21 | `supabase-migration-2026-12-24-anti-robots-0-test-a-blanc.sql` | Lecture seule : test à blanc avant l'anti-robots. | `pret_pour_a = true` | — |
| 2026-12-23 vers 10:53 | `supabase-migration-2026-12-22-esas-epge-2-migration.sql` | Ajoute l'ESAS juste après l'ESA dans les grandes écoles publiques, et renomme la CPGE de l'INP-HB en EPGE. | Lancé ; page Supérieur vérifiée par toi | `supabase-migration-2026-12-22-esas-epge-retour-arriere.sql` |
| 2026-12-23 vers 10:53 | `supabase-migration-2026-12-22-esas-epge-1-test-a-blanc.sql` | Test à blanc ESAS / EPGE (rien n'est enregistré). | Réussi | — |

**Pas encore lancé :** `supabase-migration-2026-12-24-anti-robots-controle.sql` (contrôle facultatif, lecture seule).
**À ne pas lancer sauf problème :** les fichiers `…-retour-arriere.sql` ci-dessus.

---

## 2. Scripts plus anciens (avant le 22 déc. 2026)

Avant le 23 décembre, les lancements n'étaient pas notés au fur et à mesure.
La date est celle du nom du fichier (ou de son ajout au dépôt), **pas** forcément celle du lancement.

La colonne « Lancé ? » dit :
- **Lancé …** quand un fichier, une note ou un message de commit l'écrit noir sur blanc ;
- **probablement** quand ce que le script crée (ou retire) correspond au plan de la base du 24 déc. ;
- **pas noté** quand on ne peut pas savoir depuis le dépôt (scripts de données, droits, ou objets remplacés depuis).

En cas de doute, le plan `supabase/plan-base/plan-base-2026-12-24.sql` montre l'état réel de la base au 24 déc.

### 2a. Scripts à la racine du dépôt

| Date du fichier | Fichier | Ce qu'il fait | Lancé ? | Retour arrière |
|---|---|---|---|---|
| 2026-08-03 (ajout au dépôt) | `supabase-list-functions.sql` | Fonctions de lecture list_* pour la clé publique (corrige « permission denied ») | pas noté | aucun fichier |
| 2026-08-11 | `supabase-migration-2026-08-11.sql` | Corrige l'import en masse des établissements (lignes invalides ignorées) | pas noté | aucun fichier |
| 2026-08-12 | `supabase-migration-2026-08-12-codes-etablissements.sql` | Liste de tous les codes de récupération des établissements (admin) | pas noté | aucun fichier |
| 2026-08-15 | `supabase-migration-2026-08-15-admin-only-contact.sql` | Partage des contacts : publics si Premium, réservés à l'admin sinon | Ne pas relancer tel quel (rapport du 16 août : version en base corrigée à la main) | aucun fichier |
| 2026-08-15 | `supabase-migration-2026-08-15-etab-claim-tel.sql` | Récupération de fiche par code, avec le téléphone | pas noté | aucun fichier |
| 2026-08-15 | `supabase-migration-2026-08-15-etab-dashboard-contact-fields.sql` | Tableau de bord établissement aligné sur les nouveaux champs de contact | pas noté | aucun fichier |
| 2026-08-15 | `supabase-migration-2026-08-15-etab-register-tel2-siteweb.sql` | Inscription directe : 2e téléphone et site web | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-08-16 | `supabase-migration-2026-08-16-demandes-inscription-1-table.sql` | Demandes d'inscription d'établissement, 1/3 : la table | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-08-16 | `supabase-migration-2026-08-16-demandes-inscription-2-register-et-verif.sql` | Demandes d'inscription, 2/3 : inscription et contrôle de doublon | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-08-16 | `supabase-migration-2026-08-16-demandes-inscription-3-admin-rpcs.sql` | Demandes d'inscription, 3/3 : fonctions admin | pas noté | aucun fichier |
| 2026-08-16 | `supabase-migration-2026-08-16-etab-register-bloque-doublon.sql` | Inscription bloquée si l'établissement existe déjà | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-08-16 | `supabase-migration-2026-08-16-etab-verifier-doublon.sql` | Contrôle de doublon avant inscription (lecture seule pour le site) | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-08-18 | `supabase-migration-2026-08-18-annonce-1-creation.sql` | Bandeau d'annonce admin : table et fonctions | pas noté | aucun fichier |
| 2026-08-18 | `supabase-migration-2026-08-18-liens-formation-1-creation.sql` | Page Formations : table liens_formation et fonctions admin | pas noté | aucun fichier |
| 2026-08-18 | `supabase-migration-2026-08-18-superieur-tables-1-creation.sql` | Supérieur dans Supabase, 1 : création des tables universités et grandes écoles | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-08-18 | `supabase-migration-2026-08-18-superieur-tables-2-alter-contact.sql` | Supérieur, 2 : colonne contact | pas noté | aucun fichier |
| 2026-08-18 | `supabase-migration-2026-08-18-superieur-tables-3-import.sql` | Supérieur, 3 : import des données | pas noté | aucun fichier |
| 2026-08-18 | `supabase-migration-2026-08-18-superieur-tables-4-alter-ville.sql` | Supérieur, 4 : colonne ville | pas noté | aucun fichier |
| 2026-08-19 | `supabase-migration-2026-08-19-annonce-2-multi.sql` | Annonces : jusqu'à 5 annonces actives | pas noté | aucun fichier |
| 2026-08-19 | `supabase-migration-2026-08-19-visites-1-creation.sql` | Compteur de visites (table et fonctions) | pas noté | aucun fichier |
| 2026-08-21 | `supabase-migration-2026-08-21-mbti.sql` | Test MBTI de l'espace inspecteur | pas noté | aucun fichier |
| 2026-08-22 | `supabase-migration-2026-08-22-fix-ambiguite-id.sql` | Garde la trace d'une correction faite à la main en base | Déjà en base avant le 22 août (en-tête du fichier). Ne pas relancer | aucun fichier |
| 2026-08-22 | `supabase-migration-2026-08-22-lien-demande-etablissement.sql` | Photos et logo de la demande gardés quand l'admin valide | pas noté | aucun fichier |
| 2026-08-22 | `supabase-migration-2026-08-22-logo-etablissement.sql` | Logo d'établissement | pas noté | aucun fichier |
| 2026-09-14 | `supabase-migration-2026-09-14-suivi-eleves-fix-ambiguite-id.sql` | Suivi d'élèves : corrige l'erreur « id ambigu » | pas noté | aucun fichier |
| 2026-09-14 | `supabase-migration-2026-09-14-suivi-eleves-inspecteur.sql` | Suivi d'élèves par inspecteur | pas noté | aucun fichier |
| 2026-09-26 | `supabase-migration-2026-09-26-sessions-1-socle.sql` | Connexions par jeton, phase 1 : socle (table sessions) | En base le 26 sept. (message du commit) | aucun fichier |
| 2026-09-26 | `supabase-migration-2026-09-26-sessions-2a-eleve.sql` | Connexions par jeton, phase 2a : élève | En base depuis le 26 sept. (en-tête du fichier 2b) | aucun fichier |
| 2026-09-26 | `supabase-migration-2026-09-26-sessions-2b-eleve.sql` | Connexions par jeton, phase 2b : retrait des anciennes fonctions élève | probablement (ce qu'il retire n'est plus dans le plan du 24 déc.) | aucun fichier |
| 2026-09-26 | `supabase-migration-2026-09-26-sessions-3-unicite.sql` | Connexions par jeton, phase 3 : e-mail et téléphone uniques | pas noté | aucun fichier |
| 2026-09-27 | `supabase-migration-2026-09-27-reset-4a.sql` | Mot de passe oublié : partie base sécurisée | probablement (le plan du 24 déc. correspond) | aucun fichier |
| 2026-09-28 | `supabase-migration-2026-09-28-admins-5a-0.sql` | Comptes admin nominatifs (table admins) | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-09-28 | `supabase-migration-2026-09-28-admins-5a-1-session.sql` | Sessions admin par jeton | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-09-29 | `supabase-migration-2026-09-29-admins-5a-2a-utilisateurs.sql` | Fonctions admin par jeton : utilisateurs et messagerie | pas noté | aucun fichier |
| 2026-09-29 | `supabase-migration-2026-09-29-admins-5a-2b-lectures.sql` | Fonctions admin par jeton : lectures | pas noté | aucun fichier |
| 2026-09-29 | `supabase-migration-2026-09-29-admins-5a-2c-annonces-liens.sql` | Fonctions admin par jeton : annonces et liens | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-09-29 | `supabase-migration-2026-09-29-admins-5a-2d-etablissements.sql` | Fonctions admin par jeton : établissements | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-09-29 | `supabase-migration-2026-09-29-admins-5a-2e-demandes-import.sql` | Fonctions admin par jeton : demandes et import | pas noté | aucun fichier |
| 2026-09-29 | `supabase-migration-2026-09-29-admins-5a-2f-delete-etablissement.sql` | Fonction admin par jeton : suppression d'établissement | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-09-29 | `supabase-migration-2026-09-29-admins-5a-3-comptes.sql` | Gestion des comptes admin | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-10-17 | `supabase-migration-2026-10-17-nettoyage-6c-0-test-a-blanc.sql` | Nettoyage 6c-1 : retrait des 57 anciennes fonctions à mot de passe (test à blanc, lecture seule) | pas noté | — |
| 2026-10-17 | `supabase-migration-2026-10-17-nettoyage-6c-1.sql` | Nettoyage 6c-1 : retrait des 57 anciennes fonctions à mot de passe | probablement (ce qu'il retire n'est plus dans le plan du 24 déc.) | aucun fichier |
| 2026-10-17 | `supabase-migration-2026-10-17-nettoyage-6c-2-test-a-blanc.sql` | Nettoyage 6c-2 : fin des sessions LYCAM/MBTI par jeton et des 4 dernières anciennes fonctions (test à blanc, lecture seule) | pas noté | — |
| 2026-10-17 | `supabase-migration-2026-10-17-nettoyage-6c-2.sql` | Nettoyage 6c-2 : fin des sessions LYCAM/MBTI par jeton et des 4 dernières anciennes fonctions | probablement (le plan du 24 déc. correspond) | aucun fichier |
| 2026-10-17 | `supabase-migration-2026-10-17-suppression-eleve-0-test-a-blanc.sql` | Suppression du compte élève (test à blanc, lecture seule) | pas noté | — |
| 2026-10-17 | `supabase-migration-2026-10-17-suppression-eleve-controle.sql` | Suppression du compte élève (contrôle, lecture seule) | pas noté | — |
| 2026-10-17 | `supabase-migration-2026-10-17-suppression-eleve-d.sql` | Suppression du compte élève, étape d : coupe les accès publics, sans rien effacer | pas noté | bloc en fin de fichier |
| 2026-10-17 | `supabase-migration-2026-10-17-suppression-eleve-e.sql` | Suppression du compte élève, étape e : fonctions et rôle élève | probablement (le plan du 24 déc. correspond) | aucun fichier |
| 2026-10-17 | `supabase-migration-2026-10-17-suppression-eleve-f-v2.sql` | Suppression du compte élève, étape f : supprime les tables eleves et notes (IRRÉVERSIBLE) | probablement (ce qu'il retire n'est plus dans le plan du 24 déc.) | aucun (irréversible) |
| 2026-10-17 | `supabase-migration-2026-10-17-visites-technique-0-test-a-blanc.sql` | Compteur de visites : ajoute la page technique.html (test à blanc, lecture seule) | pas noté | — |
| 2026-10-17 | `supabase-migration-2026-10-17-visites-technique-1.sql` | Compteur de visites : ajoute la page technique.html | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-10-18 | `supabase-migration-2026-10-18-contacts-inspecteurs-0-test-a-blanc.sql` | Tel et e-mail des inspecteurs hors de la clé publique (test à blanc, lecture seule) | pas noté | — |
| 2026-10-18 | `supabase-migration-2026-10-18-contacts-inspecteurs-A.sql` | Contacts inspecteurs, A : tel et e-mail lus par jeton seulement | Lancé, contrôle 14/14 (notes du 18 oct.) | aucun fichier |
| 2026-10-18 | `supabase-migration-2026-10-18-contacts-inspecteurs-A2.sql` | Contacts inspecteurs, A2 : le profil renvoie aussi le message d'accueil | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-10-18 | `supabase-migration-2026-10-18-contacts-inspecteurs-B.sql` | Contacts inspecteurs, B : retire tel et e-mail de la liste publique | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-10-18 | `supabase-migration-2026-10-18-contacts-inspecteurs-controle-v2.sql` | Tel et e-mail des inspecteurs hors de la clé publique (contrôle, lecture seule) | pas noté | — |
| 2026-10-18 | `supabase-migration-2026-10-18-inscription-inspecteur-0-test-a-blanc.sql` | Inscription inspecteur par fonction (test à blanc, lecture seule) | pas noté | — |
| 2026-10-18 | `supabase-migration-2026-10-18-inscription-inspecteur-A.sql` | Inscription inspecteur, A : fonction inspecteur_register | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-10-18 | `supabase-migration-2026-10-18-inscription-inspecteur-B.sql` | Inscription inspecteur, B : ferme l'ajout direct dans la table | pas noté | aucun fichier |
| 2026-10-18 | `supabase-migration-2026-10-18-inscription-inspecteur-controle.sql` | Inscription inspecteur par fonction (contrôle, lecture seule) | pas noté | — |
| 2026-10-18 | `supabase-migration-2026-10-18-mdp-longueur-0-test-a-blanc.sql` | Mots de passe : 8 caractères minimum pour les nouveaux (test à blanc, lecture seule) | pas noté | — |
| 2026-10-18 | `supabase-migration-2026-10-18-mdp-longueur-A.sql` | Mots de passe : 8 caractères minimum pour les nouveaux | pas noté | aucun fichier |
| 2026-10-18 | `supabase-migration-2026-10-18-mdp-longueur-controle.sql` | Mots de passe : 8 caractères minimum pour les nouveaux (contrôle, lecture seule) | pas noté | — |
| 2026-10-23 | `supabase-migration-2026-10-23-droits-9-tables.sql` | Retrait des droits en trop sur 9 tables | Lancé en base le 23 oct. (en-tête du fichier) | aucun fichier |
| 2026-10-23 | `supabase-migration-2026-10-23-import-mesrs-0-sauvegarde.sql` | Import des filières du ministère (MESRS) (sauvegarde de la table etablissements) | Lancé : la table etablissements_sauvegarde_20261023 existe dans le plan du 24 déc. | — |
| 2026-10-23 | `supabase-migration-2026-10-23-import-mesrs-1-test-a-blanc.sql` | Import des filières du ministère (MESRS) (test à blanc, lecture seule) | pas noté | — |
| 2026-10-23 | `supabase-migration-2026-10-23-import-mesrs-2-migration.sql` | Import des filières du ministère (MESRS) | pas noté | `supabase-migration-2026-10-23-import-mesrs-retour-arriere.sql` |
| 2026-10-23 | `supabase-migration-2026-10-23-import-mesrs-retour-arriere.sql` | Import des filières du ministère (MESRS) (retour arrière, seulement en cas de problème) | normalement jamais (à lancer seulement en cas de problème) | — |
| 2026-10-24 | `supabase-migration-2026-10-24-doublons-1-test-a-blanc.sql` | Suppression de 5 fiches vides en double après l'import (test à blanc, lecture seule) | pas noté | — |
| 2026-10-24 | `supabase-migration-2026-10-24-doublons-2-migration.sql` | Suppression de 5 fiches vides en double après l'import | pas noté | `supabase-migration-2026-10-24-doublons-retour-arriere.sql` |
| 2026-10-24 | `supabase-migration-2026-10-24-doublons-retour-arriere.sql` | Suppression de 5 fiches vides en double après l'import (retour arrière, seulement en cas de problème) | normalement jamais (à lancer seulement en cas de problème) | — |
| 2026-10-24 | `supabase-migration-2026-10-24-doublons2-1-test-a-blanc.sql` | Suppression de 8 fiches « technique » vides en double (test à blanc, lecture seule) | pas noté | — |
| 2026-10-24 | `supabase-migration-2026-10-24-doublons2-2-migration.sql` | Suppression de 8 fiches « technique » vides en double | pas noté | `supabase-migration-2026-10-24-doublons2-retour-arriere.sql` |
| 2026-10-24 | `supabase-migration-2026-10-24-doublons2-retour-arriere.sql` | Suppression de 8 fiches « technique » vides en double (retour arrière, seulement en cas de problème) | normalement jamais (à lancer seulement en cas de problème) | — |
| 2026-10-24 | `supabase-migration-2026-10-24-doublons3-1-test-a-blanc.sql` | Suppression de 2 fiches « supérieur » en double (test à blanc, lecture seule) | pas noté | — |
| 2026-10-24 | `supabase-migration-2026-10-24-doublons3-2-migration.sql` | Suppression de 2 fiches « supérieur » en double | pas noté | `supabase-migration-2026-10-24-doublons3-retour-arriere.sql` |
| 2026-10-24 | `supabase-migration-2026-10-24-doublons3-retour-arriere.sql` | Suppression de 2 fiches « supérieur » en double (retour arrière, seulement en cas de problème) | normalement jamais (à lancer seulement en cas de problème) | — |
| 2026-10-24 | `supabase-migration-2026-10-24-groupeA-1-test-a-blanc.sql` | Reclassement du groupe A en supérieur (+ 2 doublons supprimés) (test à blanc, lecture seule) | pas noté | — |
| 2026-10-24 | `supabase-migration-2026-10-24-groupeA-2-migration.sql` | Reclassement du groupe A en supérieur (+ 2 doublons supprimés) | pas noté | `supabase-migration-2026-10-24-groupeA-retour-arriere.sql` |
| 2026-10-24 | `supabase-migration-2026-10-24-groupeA-retour-arriere.sql` | Reclassement du groupe A en supérieur (+ 2 doublons supprimés) (retour arrière, seulement en cas de problème) | normalement jamais (à lancer seulement en cas de problème) | — |
| 2026-10-24 | `supabase-migration-2026-10-24-reclassement-0-sauvegarde.sql` | Reclassement de 137 fiches en supérieur (sauvegarde de la table etablissements) | Lancé : la table etablissements_sauvegarde_20261024 existe dans le plan du 24 déc. | — |
| 2026-10-24 | `supabase-migration-2026-10-24-reclassement-1-test-a-blanc.sql` | Reclassement de 137 fiches en supérieur (test à blanc, lecture seule) | pas noté | — |
| 2026-10-24 | `supabase-migration-2026-10-24-reclassement-2-migration.sql` | Reclassement de 137 fiches en supérieur | pas noté | `supabase-migration-2026-10-24-reclassement-retour-arriere.sql` |
| 2026-10-24 | `supabase-migration-2026-10-24-reclassement-retour-arriere.sql` | Reclassement de 137 fiches en supérieur (retour arrière, seulement en cas de problème) | normalement jamais (à lancer seulement en cas de problème) | — |
| 2026-11-14 | `supabase-migration-2026-11-14-lot131-0-sauvegarde.sql` | Reclassement de 126 fiches en supérieur (liste du ministère) (sauvegarde de la table etablissements) | Lancé : la table etablissements_sauvegarde_20261114 existe dans le plan du 24 déc. | — |
| 2026-11-14 | `supabase-migration-2026-11-14-lot131-1-test-a-blanc.sql` | Reclassement de 126 fiches en supérieur (liste du ministère) (test à blanc, lecture seule) | pas noté | — |
| 2026-11-14 | `supabase-migration-2026-11-14-lot131-2-migration.sql` | Reclassement de 126 fiches en supérieur (liste du ministère) | pas noté | `supabase-migration-2026-11-14-lot131-retour-arriere.sql` |
| 2026-11-14 | `supabase-migration-2026-11-14-lot131-retour-arriere.sql` | Reclassement de 126 fiches en supérieur (liste du ministère) (retour arrière, seulement en cas de problème) | normalement jamais (à lancer seulement en cas de problème) | — |
| 2026-08-03 (ajout au dépôt) | `supabase-migration.sql` | Bannissement élève, avatar inspecteur, certification, pièces jointes du chat (stockage orimetier-chat) | pas noté | aucun fichier |

### 2b. Scripts du dossier `supabase/historique/`

| Date du fichier | Fichier | Ce qu'il fait | Lancé ? | Retour arrière |
|---|---|---|---|---|
| 2026-10-17 (ajout au dépôt) | `5a-4-admin-principal.sql` | Admin principal unique, transférable | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `6a-1-etablissement-session.sql` | Sessions établissement par jeton | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `6a-2-etablissement-rpc-v2.sql` | 9 fonctions établissement par jeton | Lancé le 2 oct. (en-tête de etab-1-photos-saisie-tout-en-un.sql) | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `7a-1-inspecteur-session.sql` | Sessions inspecteur par jeton | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `7a-2a-inspecteur-rpc-v2.sql` | Fonctions inspecteur par jeton : profil et messagerie | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `7a-2b-tout-en-un.sql` | Fonctions inspecteur par jeton : LYCAM, MBTI, suivi des élèves | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `a4b-2-migration.sql` | Filières par établissement : maximum 10 passe à 15 | pas noté | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `a5-2-migration.sql` | Retrait de l'import en masse des établissements | pas noté | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `codes-2-migration.sql` | Codes de récupération des établissements sécurisés (essais limités, journal) | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `etab-1-photos-saisie-tout-en-un.sql` | Photos ouvertes à tous les établissements | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `etab-3-demandes-tout-en-un.sql` | Validation et refus des demandes d'inscription | probablement (ce qu'il crée est dans le plan du 24 déc.) | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `fuite-2-migration.sql` | Plus d'accès direct de la clé publique à la table etablissements | pas noté | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `fusion-doublons-etablissements-2-migration.sql` | Fusion des doublons d'établissements | pas noté | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `migration-hashing-mots-de-passe.sql` | Mots de passe hachés (bcrypt) | pas noté | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `migration-lycam.sql` | Test LYCAM de l'espace inspecteur | pas noté | aucun fichier |
| 2026-10-17 (ajout au dépôt) | `migration-securisation-rls.sql` | Retrait des règles RLS ouvertes à tous sur 6 tables | pas noté | aucun fichier |

---

## 3. À ne jamais lancer sur la base en service

| Fichier | Pourquoi |
|---|---|
| `supabase/plan-base/plan-base-*.sql` | Recrée toute la base : seulement sur un projet Supabase **neuf** (voir son LISEZMOI). |
| `supabase/reference/live-2026-09-26.sql` | Copie de référence du code de la base au 26 sept. ; son en-tête dit « NE PAS EXÉCUTER TEL QUEL ». |
| `supabase-migration-2026-08-22-fix-ambiguite-id.sql` | Garde seulement la trace d'une correction déjà faite à la main. |
| `supabase-migration-2026-08-15-admin-only-contact.sql` | Le rapport du 16 août (`RAPPORT-ASSAINISSEMENT-2026-08-16.md`) dit de ne pas le relancer tel quel. |

## 4. Ce qui est dans la base sans script dans le dépôt

D'après le plan du 24 déc., ces éléments existent dans la base, mais aucun fichier du dépôt ne les crée.
Ils ont été faits avant le dépôt, ou à la main.

- Tables d'origine : `etablissements`, `inspecteurs`, `admin_config`, `activation_codes`, `messages_inspecteurs`, `messages_prives`, `password_resets`.
- Table `universite_filiere_seuils`.
- Sauvegardes `etablissements_sauvegarde_20261115`, `etablissements_sauvegarde_20261115_ge` et `etablissements_sauvegarde_20261124`.
