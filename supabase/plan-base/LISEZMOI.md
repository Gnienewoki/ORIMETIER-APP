# Plan de la base ORIMETIER

Ce dossier garde la **structure complète** de la base Supabase d'ORIMETIER,
pour pouvoir la recréer si le projet Supabase était perdu.
Il est hors de `public/`, donc il n'est **jamais publié** sur le site.

## Contenu

- `plan-base-2026-12-24.sql` : le plan au 24/12/2026 (34 tables, 107 fonctions,
  11 déclencheurs, 10 règles d'accès, 22 index, contraintes, RLS, droits,
  bucket `orimetier-chat`, tables suivies en temps réel).
  **Aucune donnée, aucun mot de passe, aucun secret.**
- `requete-export-plan.sql` : la requête en lecture seule qui a produit ce plan.
- `csv-vers-sql.py` : transforme le CSV de la requête en fichier `.sql`.

## Recréer la base (seulement sur un projet NEUF)

**Ne jamais lancer `plan-base-*.sql` sur la base en service.**

1. Créer un nouveau projet Supabase vide.
2. SQL Editor > New query : coller tout `plan-base-2026-12-24.sql`, puis Run.
   (Si Supabase affiche « Potential issue detected… RLS », choisir « Run without RLS » :
   le RLS est déjà activé par le fichier, section 12.)
3. Ensuite, à refaire à la main (pas dans ce fichier) :
   - remettre les données (export séparé) ;
   - créer le premier compte administrateur ;
   - redéployer la fonction Edge `supabase/functions/request-password-reset`
     et remettre ses secrets (ex. `APP_URL`) dans les réglages Supabase ;
   - réglages Auth (Site URL, redirections) ;
   - mettre la nouvelle URL et la clé publique du projet dans le site.

## Mettre le plan à jour

1. SQL Editor : coller `requete-export-plan.sql`, Run (« Run without RLS » si l'alerte apparaît,
   la requête ne fait que lire ; choisir « No limit » s'il y a une limite de lignes).
2. Export > Download CSV.
3. `python3 csv-vers-sql.py plan-base.csv plan-base-AAAA-MM-JJ.sql`

## Vérification faite le 24/12/2026

Le plan a été rejoué sur une base PostgreSQL vide, puis réexporté avec la même requête :
résultat identique à l'export d'origine (458 lignes). Seules différences dues au test local :
l'extension `supabase_vault` (propre à Supabase) et le droit `MAINTAIN` (PostgreSQL 17,
version de Supabase).
