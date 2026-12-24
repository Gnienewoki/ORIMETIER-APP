import csv,sys
src,dst=sys.argv[1],sys.argv[2]
rows=list(csv.DictReader(open(src,newline='',encoding='utf-8')))
titres={1:'Extensions',2:'Types',3:'Séquences',4:'Tables et colonnes',5:'Commentaires des tables et colonnes',
6:'Contraintes (clés primaires, uniques, vérifications)',7:'Clés étrangères',8:'Index',9:'Fonctions',10:'Vues',
11:'Déclencheurs (triggers)',12:'Sécurité par ligne (RLS)',13:"Règles d'accès (policies) : public et stockage",
14:'Droits sur les tables',15:'Droits sur les fonctions',16:'Dossiers de stockage (buckets)',17:'Tables suivies en temps réel'}
from collections import Counter
c=Counter(r['type'] for r in rows)
head=f"""-- =====================================================================
-- ORIMETIER : plan complet de la base Supabase (structure seule)
-- Export du 24/12/2026, projet Supabase ORIMETIER.
-- Contenu : {c['table']} tables, {c['fonction']} fonctions, {c['declencheur']} déclencheurs,
--   {c['policy']} règles d'accès, {c['index']} index, droits, stockage, temps réel.
-- AUCUNE DONNÉE, AUCUN MOT DE PASSE, AUCUN SECRET.
--
-- À QUOI ÇA SERT : recréer la base si le projet Supabase était perdu.
-- NE JAMAIS LANCER SUR LA BASE EN SERVICE. Seulement sur un projet
-- Supabase NEUF et vide, dans le SQL Editor (voir LISEZMOI.md).
-- =====================================================================

SET check_function_bodies = false;
"""
rows.sort(key=lambda r:(int(r['ordre']), 1 if (r['ordre']=='9' and r['type']=='commentaire') else 0, r['nom']))
out=[head]; cur=None
for r in rows:
    o=int(r['ordre'])
    if o!=cur:
        cur=o; out.append(f"\n-- ---------------------------------------------------------------------\n-- {o}. {titres.get(o,'')}\n-- ---------------------------------------------------------------------\n")
    out.append(r['definition'].rstrip()+"\n")
open(dst,'w',encoding='utf-8',newline='\n').write("\n".join(out))
print(len(rows),dict(c))
