#!/usr/bin/env node
// ============================================================
// ORIMETIER — Génération des pages fiches (référencement Google, étape 2)
//
// Fabrique des pages HTML déjà remplies (lisibles par Google sans JavaScript)
// à partir des données que l'annuaire affiche déjà :
//   - public/data-formations.js : filières techniques (CAP, BT, BTS, 2nde technique),
//     fiches métiers et conditions d'accès ;
//   - public/data-concours.js   : concours et écoles de formation initiale.
//
// Sorties (toutes dans public/) :
//   fiche-filiere/<slug>.html   une page par fiche métier / filière
//   fiche-concours/<slug>.html  une page par concours
//   liste-filieres.html         page qui relie toutes les fiches filières
//   liste-concours.html         page qui relie toutes les fiches concours
//   fiche-universite/<slug>.html, fiche-grande-ecole/<id>.html et liste-superieur.html
//                               à partir de tools/donnees-superieur.json (copie des
//                               tables du supérieur, voir la clé _source de ce fichier)
//   sitemap.xml                 pages du site + toutes les fiches
//
// Aucune base de données n'est lue : rien vers Supabase, aucun SQL.
// Les pages décrivent les filières et concours (informations publiques de
// l'annuaire) ; le calcul personnalisé du simulateur d'options n'y figure pas.
//
// À relancer après chaque mise à jour de data-formations.js ou data-concours.js :
//   node tools/generer-fiches.js
// ============================================================
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const PUB = path.join(__dirname, '..', 'public');
const BASE = 'https://orimetier.com';
const TODAY = new Date().toISOString().slice(0, 10);
const OGIMG = BASE + '/images/og-orimetier.jpg';

// ---------- Chargement des données (mêmes fichiers que le site) ----------
const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ['data-formations.js', 'data-concours.js']) {
  const src = fs.readFileSync(path.join(PUB, f), 'utf8').replace(/^const ([A-Z_]+)\s*=/gm, 'this.$1 =');
  vm.runInContext(src, ctx);
}
const { DATA, FICHES, CONDITIONS_ACCES, CONDITIONS_COMMUNES, ALIASES, CONCOURS_DATA, CC_LEVEL_LABELS } = ctx;

// ---------- Outils ----------
const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
function slugify(s, max = 80) {
  let out = norm(s).replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (out.length > max) out = out.slice(0, max).replace(/-[^-]*$/, '');
  return out;
}
const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const escBr = (s) => esc(s).replace(/\n/g, '<br>');
function cut(s, n) {
  s = String(s || '').replace(/\s+/g, ' ').trim();
  if (s.length <= n) return s;
  return s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';
}
// « LES MÉTIERS DU GÉNIE CIVIL » -> « Les métiers du génie civil »
function phrase(s) {
  const t = String(s || '').toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
}
// « LP DIVO » -> garde les sigles, met la ville en forme : « LP Divo »
function etab(s) {
  if (/^ETABLISSEMENTS PRIVES$/i.test(s)) return 'Établissements privés';
  return String(s).split(' ').map((w) => {
    if (/^(LP|LT|LTP|LPC\d?|LPI|LPM|LPMA|LPMMS|LPMME|LPMI|LPH|LPS|LTS|LPCD|LPLIA|CFPT|EIBMA|CPTPB|BAT|FPA)$/.test(w)) return w;
    if (/^\d+$/.test(w)) return w;
    return w.charAt(0) + w.slice(1).toLowerCase();
  }).join(' ').replace(/\/(\w)/g, (m, c) => '/' + c.toUpperCase());
}
function writeFile(rel, content) {
  const p = path.join(PUB, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content, 'utf8');
}

// ---------- Gabarit commun ----------
const MENU = [
  ['/index.html', 'Accueil'],
  ['/general.html', 'Enseignement Général'],
  ['/technique.html', 'Technique et Formation Pro.'],
  ['/superieur.html', 'Supérieur'],
  ['/concours.html', 'Concours et Écoles'],
  ['/liens-formation.html', 'Formation et auto-emploi'],
  ['/test.html', 'Test de personnalité'],
  ['/espaces.html', 'Espaces'],
];
function page({ urlPath, title, description, crumbs, body }) {
  const url = BASE + urlPath;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[1], item: BASE + c[0] })),
  };
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<!-- Page générée par tools/generer-fiches.js : ne pas modifier à la main, relancer le script. -->
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="ORIMETIER">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${OGIMG}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ff7a1a">
<link rel="icon" type="image/png" sizes="192x192" href="/icons/icon-192.png">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap">
<link rel="stylesheet" href="/accueil.css">
<link rel="stylesheet" href="/fiches.css">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<div class="a-page">
  <div class="a-liseret" aria-hidden="true"><span class="a-or"></span><span class="a-bl"></span><span class="a-ve"></span></div>
  <header class="a-entete">
    <div class="a-entete-in">
      <a href="/index.html" class="a-marque" aria-label="ORIMETIER — accueil">
        <svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><circle cx="24" cy="24" r="21" fill="none" stroke="#14513a" stroke-width="3"/><circle cx="24" cy="24" r="14" fill="none" stroke="#ff7a1a" stroke-width="2"/><polygon points="24,9 29,24 24,39 19,24" fill="#14513a"/><polygon points="24,9 29,24 19,24" fill="#ff7a1a"/></svg>
        <span class="a-marque-txt"><span class="a-nom">ORI<span>METIER</span></span><span class="a-slogan">ORIMETIER, choisissez votre avenir</span></span>
      </a>
      <nav class="a-menu" aria-label="Menu principal">
${MENU.map(([h, t]) => `        <a href="${h}">${t}</a>`).join('\n')}
      </nav>
    </div>
  </header>
  <main class="f-main">
    <nav class="f-fil" aria-label="Fil d'Ariane">${crumbs.map((c, i) => i < crumbs.length - 1 ? `<a href="${c[0]}">${esc(c[1])}</a>` : `<span aria-current="page">${esc(c[1])}</span>`).join(' <span aria-hidden="true">›</span> ')}</nav>
${body}
  </main>
  <footer class="f-pied">
    <p>Informations tirées de l'annuaire ORIMETIER. Vérifie toujours les communiqués officiels avant de t'inscrire.</p>
    <p>© ORIMETIER · <a href="/index.html">orimetier.com</a></p>
  </footer>
</div>
</body>
</html>
`;
}

const CTA = `
    <aside class="f-cta">
      <p class="f-cta-titre">Cette option est-elle ouverte pour toi ?</p>
      <p>Le simulateur d'options vérifie ton profil (classe, diplôme, notes, âge) et te montre les filières et concours qui te sont ouverts.</p>
      <a class="f-cta-btn" href="/simulateur.html">Découvrir mes options</a>
    </aside>`;

function list(items) {
  if (!items || !items.length) return '';
  return '<ul>' + items.map((x) => `<li>${esc(x)}</li>`).join('') + '</ul>';
}

// ---------- Filières techniques ----------
const ficheByNorm = {};
FICHES.forEach((f) => { ficheByNorm[norm(f.formation)] = f; });
function ficheFor(filiere) {
  if (ficheByNorm[norm(filiere)]) return ficheByNorm[norm(filiere)];
  if (ALIASES[filiere] && ficheByNorm[norm(ALIASES[filiere])]) return ficheByNorm[norm(ALIASES[filiere])];
  return null;
}
// rows de DATA par fiche
const rowsByFiche = new Map();
for (const [filiere, diplome, et] of DATA) {
  const f = ficheFor(filiere);
  if (!f) { console.warn('Sans fiche :', filiere); continue; }
  if (!rowsByFiche.has(f)) rowsByFiche.set(f, []);
  rowsByFiche.get(f).push({ filiere, diplome, etab: et });
}
const DIPLOME_ORDRE = ['CAP', 'BT', 'BTS'];
function diplomesDe(rows) {
  const set = [...new Set(rows.map((r) => r.diplome))];
  return set.sort((a, b) => {
    const ia = DIPLOME_ORDRE.indexOf(a), ib = DIPLOME_ORDRE.indexOf(b);
    return (ia < 0 ? 9 : ia) - (ib < 0 ? 9 : ib) || a.localeCompare(b);
  });
}
const usedSlugs = new Set();
function uniqueSlug(s) {
  let out = s, i = 2;
  while (usedSlugs.has(out)) out = s + '-' + (i++);
  usedSlugs.add(out);
  return out;
}

const filierePages = [];
for (const f of FICHES) {
  const rows = rowsByFiche.get(f) || [];
  if (!rows.length) continue;
  const isSeconde = f.type === 'filiere';
  const slug = uniqueSlug(slugify(isSeconde ? f.titre : f.formation));
  const dips = diplomesDe(rows);
  const nom = isSeconde ? f.titre.replace(/\s+—\s+/, ' : ') : f.formation;
  const ca = CONDITIONS_ACCES[f.formation];
  filierePages.push({ f, rows, slug, dips, nom, isSeconde, cat: ca ? ca.categorie : (isSeconde ? 'CLASSES DE SECONDE TECHNIQUE' : 'AUTRES MÉTIERS') });
}

function pageFiliere(p) {
  const { f, rows, slug, dips, nom, isSeconde } = p;
  const urlPath = `/fiche-filiere/${slug}.html`;
  const dipTxt = dips.join(', ');
  const tete = isSeconde ? nom : `${nom} (${dipTxt})`;
  const title = [`${tete} en Côte d'Ivoire : où se former`, `${tete} en Côte d'Ivoire`, tete]
    .find((t) => t.length <= 68) || cut(tete, 68);
  const description = cut(isSeconde
    ? `${f.titre} : lycées techniques, conditions d'orientation après la 3ème, programme et débouchés en Côte d'Ivoire.`
    : `Formation ${nom} (${dipTxt}) en Côte d'Ivoire : établissements publics, conditions d'accès, métier de ${f.titre.toLowerCase()}, débouchés.`, 158);

  // Où se former : par diplôme
  const parDip = dips.map((d) => {
    const ets = [...new Set(rows.filter((r) => r.diplome === d).map((r) => etab(r.etab)))].sort((a, b) => a.localeCompare(b, 'fr'));
    const specs = [...new Set(rows.filter((r) => r.diplome === d).map((r) => r.filiere))];
    return `<tr><th scope="row">${esc(d)}</th><td>${esc(ets.join(', '))}${specs.length > 1 ? `<br><span class="f-petit">Spécialités : ${esc(specs.map((s) => phrase(s)).join(', '))}</span>` : ''}</td></tr>`;
  }).join('\n');

  // Conditions d'accès
  const ca = CONDITIONS_ACCES[f.formation];
  let condHtml;
  if (ca && ca.variants && ca.variants.length) {
    condHtml = `<p>${esc(CONDITIONS_COMMUNES)}</p>` + ca.variants.map((v) => `
      <div class="f-variante">
        <p class="f-variante-tete"><b>${esc(v.diplome)}</b>${ca.approx ? ` <span class="f-petit">(spécialité la plus proche dans le référentiel officiel : ${esc(v.specialite)})</span>` : ''}</p>
        <p><b>Niveau et âge :</b> ${escBr(v.niveau_age)}</p>
        <p><b>Moyennes demandées :</b> ${esc(v.moyennes)}</p>
        <p><b>Établissements d'accueil :</b> ${esc(v.etablissements)}</p>
      </div>`).join('');
  } else {
    condHtml = `<p>Les conditions d'accès détaillées de cette filière ne sont pas encore disponibles sur ORIMETIER.</p>`;
  }

  const demarche = isSeconde
    ? `Formule ce vœu lors de l'orientation en seconde, après la 3ème, en suivant la procédure de la Direction de l'Orientation et des Bourses (DOB).`
    : `Inscription sur la plateforme ERSYS, dépôt du dossier à la direction régionale la plus proche.`;

  const sameCat = filierePages.filter((x) => x !== p && x.cat === p.cat).slice(0, 8);
  const autres = sameCat.length ? `
    <section class="f-bloc">
      <h2>Autres filières : ${esc(phrase(p.cat))}</h2>
      <ul class="f-liens">${sameCat.map((x) => `<li><a href="/fiche-filiere/${x.slug}.html">${esc(x.nom)}</a></li>`).join('')}</ul>
    </section>` : '';

  const L = isSeconde
    ? { desc: 'Présentation de la filière', miss: 'Programme et matières clés', comp: 'Compétences développées', qual: 'Profil recommandé', env: 'Cadre de formation', deb: 'Débouchés après le BAC', evo: 'Poursuite d\'études' }
    : { desc: 'Le métier', miss: 'Missions principales', comp: 'Compétences requises', qual: 'Qualités personnelles', env: 'Environnement de travail', deb: 'Débouchés et employeurs', evo: 'Évolution de carrière' };

  const body = `
    <article class="f-article">
      <p class="f-sur-titre">${esc(phrase(p.cat))}</p>
      <h1>${esc(isSeconde ? nom : `${nom} : formation ${dipTxt} en Côte d'Ivoire`)}</h1>
      <p class="f-chapo">${esc(isSeconde ? f.niveau : `Métier visé : ${f.titre.toLowerCase()}.`)} ${esc(cut(f.description, 260))}</p>

      <section class="f-bloc">
        <h2>Où se former</h2>
        <table class="f-table"><thead><tr><th scope="col">Diplôme</th><th scope="col">Établissements</th></tr></thead><tbody>
${parDip}
        </tbody></table>
      </section>

      <section class="f-bloc">
        <h2>Conditions d'accès</h2>
        ${condHtml}
        <p><b>Démarche :</b> ${esc(demarche)}</p>
      </section>
${CTA}
      <section class="f-bloc">
        <h2>${L.desc}</h2>
        <p>${esc(f.description)}</p>
        <h3>${L.miss}</h3>${list(f.missions)}
        <h3>${L.comp}</h3>${list(f.competences)}
        <h3>${L.qual}</h3>${list(f.qualites)}
        <h3>${L.env}</h3><p>${esc(f.environnement)}</p>
      </section>

      <section class="f-bloc">
        <h2>${L.deb}</h2>${list(f.debouches)}
        <h3>${L.evo}</h3><p>${esc(f.evolution)}</p>
      </section>
${autres}
    </article>`;
  return { urlPath, html: page({ urlPath, title, description, crumbs: [['/index.html', 'Accueil'], ['/liste-filieres.html', 'Filières techniques'], [urlPath, nom]], body }) };
}

// ---------- Concours ----------
const NIVEAUX = Object.keys(CONCOURS_DATA);
const concoursPages = [];
const usedC = new Set();
for (const niv of NIVEAUX) {
  for (const c of CONCOURS_DATA[niv]) {
    let s = slugify(c.nom, 70), out = s, i = 2;
    while (usedC.has(out)) out = s + '-' + (i++);
    usedC.add(out);
    concoursPages.push({ c, niv, slug: out });
  }
}
function pageConcours(p) {
  const { c, niv, slug } = p;
  const urlPath = `/fiche-concours/${slug}.html`;
  const lvl = CC_LEVEL_LABELS[niv] || niv;
  const nomCourt = cut(c.nom, 70);
  // Titre court : le nom s'il tient, sinon le sigle (+ la précision après « — »).
  let court = c.nom;
  if (court.length > 48) {
    const sig = c.nom.match(/\(([A-Z][A-Z0-9-]{1,9})\)/);
    const apres = c.nom.split(/\s+—\s+/)[1];
    court = sig ? sig[1] + (apres ? ' — ' + apres : '') : cut(c.nom, 48);
    if (court.length > 48) court = cut(court, 48);
  }
  const title = `${court} : conditions d'accès`;
  const description = cut(`${c.nom} en Côte d'Ivoire (${lvl}) : ${c.conditions}`, 158);
  const sameLvl = concoursPages.filter((x) => x !== p && x.niv === niv && x.c.categorie === c.categorie).slice(0, 6);
  const others = sameLvl.length ? sameLvl : concoursPages.filter((x) => x !== p && x.niv === niv).slice(0, 6);
  const body = `
    <article class="f-article">
      <p class="f-sur-titre">${esc(lvl)} · ${esc(c.categorie)}</p>
      <h1>${esc(c.nom)}</h1>
      <p class="f-chapo">${esc({ sans_bepc: 'Concours ou formation accessible sans le BEPC, en Côte d\'Ivoire.', bepc: 'Concours ou formation accessible avec le niveau BEPC, en Côte d\'Ivoire.', bac: 'Concours ou formation accessible avec le BAC, en Côte d\'Ivoire.' }[niv] || '')}</p>

      <section class="f-bloc">
        <h2>Filières et spécialités</h2>
        <p>${esc(c.filiere)}</p>
      </section>

      <section class="f-bloc">
        <h2>Conditions d'accès</h2>
        <p>${esc(c.conditions)}</p>
        <p><b>Démarche :</b> Prendre attache avec l'établissement pour l'inscription et le dépôt du dossier, ou suivre les communiqués d'ouverture du concours.</p>
      </section>

      <section class="f-bloc">
        <h2>Établissement${/,/.test(c.etablissements) ? 's' : ''}</h2>
        <p>${esc(c.etablissements || '—')}</p>
      </section>
${c.debouches ? `
      <section class="f-bloc">
        <h2>Débouchés</h2>
        <p>${esc(c.debouches)}</p>
      </section>` : ''}
${CTA}
      <section class="f-bloc">
        <h2>Autres concours : ${esc(lvl)}</h2>
        <ul class="f-liens">${others.map((x) => `<li><a href="/fiche-concours/${x.slug}.html">${esc(cut(x.c.nom, 90))}</a></li>`).join('')}</ul>
      </section>
    </article>`;
  return { urlPath, html: page({ urlPath, title, description, crumbs: [['/index.html', 'Accueil'], ['/liste-concours.html', 'Concours'], [urlPath, nomCourt]], body }) };
}

// ---------- Pages listes ----------
function pageListeFilieres() {
  const urlPath = '/liste-filieres.html';
  const cats = [...new Set(filierePages.map((p) => p.cat))];
  const blocs = cats.map((cat) => {
    const items = filierePages.filter((p) => p.cat === cat).sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
    return `
      <section class="f-bloc">
        <h2>${esc(phrase(cat))}</h2>
        <ul class="f-liens">${items.map((p) => `<li><a href="/fiche-filiere/${p.slug}.html">${esc(p.nom)}</a>${p.isSeconde ? '' : ` <span class="f-petit">(${esc(p.dips.join(', '))})</span>`}</li>`).join('')}</ul>
      </section>`;
  }).join('');
  const body = `
    <article class="f-article">
      <h1>Filières de l'enseignement technique et de la formation professionnelle en Côte d'Ivoire</h1>
      <p class="f-chapo">${filierePages.length} filières, de la 2nde technique au BTS : pour chacune, les établissements publics, les conditions d'accès, le métier et les débouchés. Tu peux aussi chercher dans <a href="/technique.html">l'annuaire technique</a>.</p>
${blocs}
${CTA}
    </article>`;
  return { urlPath, html: page({ urlPath, title: 'Filières techniques CAP, BT, BTS en Côte d\'Ivoire : la liste complète', description: cut(`Toutes les filières de l'enseignement technique et de la formation professionnelle en Côte d'Ivoire (2nde technique, CAP, BT, BTS) : établissements, conditions d'accès et débouchés.`, 158), crumbs: [['/index.html', 'Accueil'], [urlPath, 'Filières techniques']], body }) };
}
function pageListeConcours() {
  const urlPath = '/liste-concours.html';
  const blocs = NIVEAUX.map((niv) => {
    const items = concoursPages.filter((p) => p.niv === niv);
    return `
      <section class="f-bloc">
        <h2>${esc(CC_LEVEL_LABELS[niv] || niv)} <span class="f-petit">(${items.length})</span></h2>
        <ul class="f-liens">${items.map((p) => `<li><a href="/fiche-concours/${p.slug}.html">${esc(p.c.nom)}</a></li>`).join('')}</ul>
      </section>`;
  }).join('');
  const body = `
    <article class="f-article">
      <h1>Concours et écoles de formation en Côte d'Ivoire, sans BEPC, avec le BEPC ou avec le BAC</h1>
      <p class="f-chapo">${concoursPages.length} concours et écoles classés par diplôme demandé : conditions, âge, épreuves, établissements et débouchés. Tu peux aussi chercher dans <a href="/concours.html">l'annuaire des concours</a>.</p>
${blocs}
${CTA}
    </article>`;
  return { urlPath, html: page({ urlPath, title: 'Concours en Côte d\'Ivoire après la 3ème, le BEPC ou le BAC : la liste', description: cut(`Liste des concours et écoles de formation en Côte d'Ivoire accessibles sans BEPC, avec le BEPC ou avec le BAC : conditions d'accès, âge, établissements et débouchés.`, 158), crumbs: [['/index.html', 'Accueil'], [urlPath, 'Concours']], body }) };
}

// ---------- Supérieur (universités et grandes écoles publiques) ----------
const SUP = JSON.parse(fs.readFileSync(path.join(__dirname, 'donnees-superieur.json'), 'utf8'));
const SOURCE_SUP = "Données extraites de « Universités et Grandes Écoles : Filières – Conditions – Critères d'accès – Débouchés », Édition 2025, DOB / MESRS.";
const DEMARCHE_UNIV = "Préinscription en ligne pour l'orientation des nouveaux bacheliers, selon ta série et tes notes du BAC ; suis les communiqués du ministère de l'Enseignement supérieur.";
const DEMARCHE_GE = "Prendre attache avec l'établissement pour l'inscription et le dépôt du dossier, ou suivre les communiqués d'ouverture du concours.";
const byOrdre = (a, b) => (a.ordre ?? 0) - (b.ordre ?? 0);
const debByNom = {};
SUP.debouches_filieres.forEach((d) => { debByNom[d.nom] = d.debouches; });
const univPages = SUP.universites.slice().sort(byOrdre).map((u) => ({
  u, slug: slugify(u.nom.replace(/\s*\(.*\)\s*$/, '') + ' ' + u.code),
  filieres: SUP.universite_filieres.filter((f) => f.universite_code === u.code).sort(byOrdre),
})).filter((p) => p.filieres.length);
const gePages = SUP.grandes_ecoles.slice().sort(byOrdre).map((g) => ({
  g, slug: slugify(g.id === 'cpge-inphb' ? 'epge-inphb' : g.id),
  filieres: SUP.grande_ecole_filieres.filter((f) => f.grande_ecole_id === g.id).sort(byOrdre),
})).filter((p) => p.filieres.length);
const CRUMB_SUP = ['/liste-superieur.html', 'Universités et grandes écoles'];

function pageUniversite(p) {
  const { u, slug, filieres } = p;
  const urlPath = `/fiche-universite/${slug}.html`;
  const court = u.nom.replace(/\s*\(.*\)\s*$/, '');
  const ville = (u.nom.match(/\(([^)]*)\)\s*$/) || [])[1] || u.ville || '';
  const title = [`${court} (${u.code}) : filières et conditions d'accès`, `${court} (${u.code}) : conditions d'accès`, `${court} : filières et conditions d'accès`, `${u.code} : filières et conditions d'accès`]
    .find((t) => t.length <= 70) || cut(court, 68);
  const description = cut(`${u.nom} : ${filieres.length} filières pour les nouveaux bacheliers, séries du BAC acceptées, âge maximum et moyennes demandées, débouchés.`, 158);
  const nd = (v) => (!v || /^\s*-\s*$/.test(v)) ? 'Non précisé' : v;
  const rows = filieres.map((f) => `<tr><th scope="row">${esc(f.nom)}</th><td>${esc(nd(f.bac))}</td><td>${esc(nd(f.age))}</td><td>${esc(nd(f.criteres))}</td></tr>`).join('\n');
  const debs = filieres.filter((f) => debByNom[f.nom]);
  const autres = univPages.filter((x) => x !== p);
  const body = `
    <article class="f-article">
      <p class="f-sur-titre">Université publique${ville ? ' · ' + esc(ville) : ''}</p>
      <h1>${esc(u.nom)} : filières et conditions d'accès</h1>
      <p class="f-chapo">${filieres.length} filière${filieres.length > 1 ? 's' : ''} ouverte${filieres.length > 1 ? 's' : ''} aux nouveaux bacheliers, avec les séries du BAC acceptées, l'âge maximum et les moyennes demandées (notes du BAC).</p>

      <section class="f-bloc">
        <h2>Filières et conditions d'accès</h2>
        <div class="f-defile"><table class="f-table f-table-sup"><thead><tr><th scope="col">Filière</th><th scope="col">Séries du BAC</th><th scope="col">Âge maximum</th><th scope="col">Moyennes demandées</th></tr></thead><tbody>
${rows}
        </tbody></table></div>
        <p class="f-petit">${esc(SOURCE_SUP)}</p>
        <p><b>Démarche :</b> ${esc(DEMARCHE_UNIV)}</p>
      </section>
${CTA}
${debs.length ? `
      <section class="f-bloc">
        <h2>Débouchés par filière</h2>
${debs.map((f) => `        <h3>${esc(f.nom)}</h3><p>${esc(debByNom[f.nom])}</p>`).join('\n')}
      </section>` : ''}
      <section class="f-bloc">
        <h2>Autres universités publiques</h2>
        <ul class="f-liens">${autres.map((x) => `<li><a href="/fiche-universite/${x.slug}.html">${esc(x.u.nom)}</a></li>`).join('')}</ul>
      </section>
    </article>`;
  return { urlPath, html: page({ urlPath, title, description, crumbs: [['/index.html', 'Accueil'], CRUMB_SUP, [urlPath, court]], body }) };
}

function pageGrandeEcole(p) {
  const { g, slug, filieres } = p;
  const urlPath = `/fiche-grande-ecole/${slug}.html`;
  const sigle = g.nom.split(/\s+—\s+/)[0];
  const title = [`${g.nom} : filières et conditions d'accès`, `${sigle} : filières, conditions d'accès et débouchés`, `${sigle} : filières et conditions d'accès`]
    .find((t) => t.length <= 70) || cut(g.nom, 68);
  const description = cut(`${g.nom} (${g.tutelle}) : filières, séries du BAC acceptées, âge limite et débouchés pour les nouveaux bacheliers en Côte d'Ivoire.`, 158);
  const autres = gePages.filter((x) => x !== p);
  const body = `
    <article class="f-article">
      <p class="f-sur-titre">Grande école publique · ${esc(g.tutelle)}</p>
      <h1>${esc(g.nom)}</h1>
      <p class="f-chapo">Filières accessibles après le BAC, avec les séries acceptées, l'âge limite et les débouchés.</p>

      <section class="f-bloc">
        <h2>Filières et conditions d'accès</h2>
${filieres.map((f) => `        <div class="f-variante">
          <p class="f-variante-tete"><b>${esc(f.nom)}</b></p>
          <p><b>Séries du BAC :</b> ${esc(f.bac)}</p>
          <p><b>Âge limite :</b> ${esc(f.age)}</p>
          <p><b>Débouchés :</b> ${esc(f.debouches)}</p>
        </div>`).join('\n')}
        <p class="f-petit">${esc(SOURCE_SUP)}</p>
        <p><b>Démarche :</b> ${esc(DEMARCHE_GE)}</p>
      </section>
${CTA}
      <section class="f-bloc">
        <h2>Autres grandes écoles publiques</h2>
        <ul class="f-liens">${autres.map((x) => `<li><a href="/fiche-grande-ecole/${x.slug}.html">${esc(x.g.nom)}</a></li>`).join('')}</ul>
      </section>
    </article>`;
  return { urlPath, html: page({ urlPath, title, description, crumbs: [['/index.html', 'Accueil'], CRUMB_SUP, [urlPath, sigle]], body }) };
}

function pageListeSuperieur() {
  const urlPath = '/liste-superieur.html';
  const body = `
    <article class="f-article">
      <h1>Universités et grandes écoles publiques de Côte d'Ivoire : filières et conditions d'accès</h1>
      <p class="f-chapo">Pour chaque université et grande école publique : les filières ouvertes aux nouveaux bacheliers, les séries du BAC acceptées, l'âge maximum, les moyennes demandées et les débouchés. Tu peux aussi chercher dans <a href="/superieur.html">l'annuaire du supérieur</a>.</p>
      <section class="f-bloc">
        <h2>Universités publiques <span class="f-petit">(${univPages.length})</span></h2>
        <ul class="f-liens">${univPages.map((p) => `<li><a href="/fiche-universite/${p.slug}.html">${esc(p.u.nom)}</a> <span class="f-petit">(${p.filieres.length} filières)</span></li>`).join('')}</ul>
      </section>
      <section class="f-bloc">
        <h2>Grandes écoles publiques <span class="f-petit">(${gePages.length})</span></h2>
        <ul class="f-liens">${gePages.map((p) => `<li><a href="/fiche-grande-ecole/${p.slug}.html">${esc(p.g.nom)}</a></li>`).join('')}</ul>
      </section>
      <section class="f-bloc">
        <h2>Voir aussi</h2>
        <ul class="f-liens"><li><a href="/liste-concours.html">Les concours après le BAC</a></li><li><a href="/liste-filieres.html">Les filières BTS de l'enseignement technique</a></li></ul>
      </section>
${CTA}
    </article>`;
  return { urlPath, html: page({ urlPath, title: "Universités et grandes écoles publiques de Côte d'Ivoire : la liste", description: cut("Liste des universités et grandes écoles publiques de Côte d'Ivoire : filières, séries du BAC, âge maximum, moyennes demandées et débouchés pour les nouveaux bacheliers.", 158), crumbs: [['/index.html', 'Accueil'], [urlPath, 'Universités et grandes écoles']], body }) };
}

// ---------- Écriture ----------
for (const dir of ['fiche-filiere', 'fiche-concours', 'fiche-universite', 'fiche-grande-ecole']) {
  const d = path.join(PUB, dir);
  if (fs.existsSync(d)) for (const f of fs.readdirSync(d)) if (f.endsWith('.html')) fs.unlinkSync(path.join(d, f));
}
const out = [];
for (const p of filierePages) out.push(pageFiliere(p));
for (const p of concoursPages) out.push(pageConcours(p));
for (const p of univPages) out.push(pageUniversite(p));
for (const p of gePages) out.push(pageGrandeEcole(p));
out.push(pageListeFilieres(), pageListeConcours(), pageListeSuperieur());
for (const o of out) writeFile(o.urlPath.slice(1), o.html);

// ---------- Sitemap ----------
const base = [
  ['/', '1.0'], ['/simulateur.html', '0.9'], ['/technique.html', '0.8'], ['/superieur.html', '0.8'],
  ['/concours.html', '0.8'], ['/general.html', '0.8'], ['/test.html', '0.7'], ['/liens-formation.html', '0.6'],
  ['/liste-filieres.html', '0.8'], ['/liste-concours.html', '0.8'], ['/liste-superieur.html', '0.8'],
];
const urls = base.map(([u, pr]) => [u, pr])
  .concat(filierePages.map((p) => [`/fiche-filiere/${p.slug}.html`, '0.6']))
  .concat(concoursPages.map((p) => [`/fiche-concours/${p.slug}.html`, '0.6']))
  .concat(univPages.map((p) => [`/fiche-universite/${p.slug}.html`, '0.7']))
  .concat(gePages.map((p) => [`/fiche-grande-ecole/${p.slug}.html`, '0.7']));
writeFile('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
  + urls.map(([u, pr]) => `  <url><loc>${BASE}${u}</loc><lastmod>${TODAY}</lastmod><priority>${pr}</priority></url>`).join('\n')
  + '\n</urlset>\n');

console.log(`Filières : ${filierePages.length} pages · Concours : ${concoursPages.length} pages · Universités : ${univPages.length} · Grandes écoles : ${gePages.length} · Sitemap : ${urls.length} adresses`);
