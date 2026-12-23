// Moteur de diagnostic ORIMETIER, réécrit le 15 déc. 2026 à partir de :
// la grille profils x options (v5), les décisions du 15 déc. et diagnostic-data.json.
// JavaScript pur : marche dans le navigateur et sous Node. Aucun accès réseau, aucune base.
//
// Verdicts : 'oui' | 'oui_concours' | 'oui_condition' | 'a_completer' | 'non_recommande' | 'non' | 'ferme'
//   ferme          : la grille ferme l'option à ce profil
//   non            : l'option est ouverte au profil, mais une condition n'est pas remplie
//   non_recommande : possible, mais déconseillé (concours de niveau BEPC avant 18 ans)
//   a_completer    : une note ou une information manque : il faut la remplir pour trancher
//   oui_condition  : conditions remplies, reste une étape hors des notes (test d'aptitude, BT à vérifier...)
//   oui_concours   : conditions remplies, l'accès se fait par concours (décision du 17 déc. : « Sous réserve » retiré)
//   oui            : toutes les conditions connues sont remplies

(function (root) {
'use strict';

const r2 = x => (x === null || x === undefined || isNaN(x)) ? null : Math.round(x * 100) / 100;
const num = x => (x === null || x === undefined || x === '' || isNaN(Number(x))) ? null : Number(x);
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
  .replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim();
const tokens = s => norm(s).split(' ').filter(Boolean).map(w => w.replace(/s$/, ''));
const memeNom = (a, b) => { const x = tokens(a).join(' '), y = tokens(b).join(' '); return x === y; };

const SERIES_GENERALES = ['A1', 'A2', 'B', 'C', 'D'];
const SERIES_TECHNIQUES = ['G1', 'G2', 'AB', 'E', 'F1', 'F2', 'F3', 'F4', 'F7', 'H'];

// Une série demandée « A » couvre A1 et A2, « F » couvre F1 à F7, « G » couvre G1 et G2, « H » couvre H1 à H3.
function serieCompatible(demandees, serie) {
  if (!demandees || demandees.length === 0) return true;
  if (!serie) return false;
  const s = String(serie).toUpperCase();
  return demandees.some(d => {
    const D = String(d).toUpperCase().trim();
    if (D === 'AUTRES' || D === '*' || D === 'TOUTES') return true;
    if (D === s) return true;
    if (['A', 'F', 'G', 'H'].includes(D) && s.startsWith(D) && s !== 'AB') return true;
    return false;
  });
}

function createEngine(DATA) {
  const OPTIONS = DATA.options.map(o => o.option);
  const NIVEAU_REQUIS = Object.fromEntries(DATA.options.map(o => [o.option, o.niveau_requis]));
  const PROFILS = DATA.profils;
  const MSG_SOUS_NIVEAU = DATA.message_sous_niveau;
  const RIASEC = DATA.familles_riasec;

  const O = {
    seconde: 'Seconde générale (orientation)',
    excellence: "Lycées d'excellence",
    techG: 'Séries techniques G1, G2, AB, F2',
    techT: 'Séries techniques T1, T2, T3',
    privee: 'Seconde au privé',
    reprise: 'Reprise de la 3ème au public',
    btOrient: 'Formation professionnelle publique : BT par orientation',
    btsOrient: 'Formation professionnelle publique : BTS par orientation',
    btsConcours: 'Formation professionnelle publique : BTS par concours',
    btConcours: 'Formation professionnelle publique : BT par concours',
    sansBepc: 'Concours sans BEPC (INFPA, CAP par concours et autres)',
    lea: 'LEA',
    ctaa: 'CTAA, CRAMA',
    bepc: 'Concours de niveau BEPC',
    btPrive: 'Formation professionnelle privée : BT par orientation',
    ensoa: 'ENSOA',
    univ: "Orientation à l'université publique et privée",
    bac: 'Concours de niveau BAC',
    ge: 'Grandes écoles par orientation',
    appr: 'Apprentissage, auto-emploi',
  };
  for (const k in O) if (!OPTIONS.includes(O[k])) throw new Error('Option absente des données : ' + O[k]);

  // ---------- Bloc 1 : profil ----------
  function situer(e) {
    const classe = e.classe;
    const bac = e.bac || null;               // null | 'non' | 'attente' | série
    const bacGen = bac && SERIES_GENERALES.includes(String(bac).toUpperCase());
    const bacTech = bac && SERIES_TECHNIQUES.includes(String(bac).toUpperCase());
    const p = n => ({ n, profil: PROFILS[n - 1].profil });
    if (classe === '6eme') return { n: null, hors_grille: '6eme', profil: 'Élève de 6ème (hors grille)' };
    if (classe === '5eme_4eme') return p(15);
    if (classe === '3eme') return p(e.en_cours ? (e.bepc ? 1 : 2) : (e.bepc ? 3 : 4));
    if (classe === '2nde' || classe === '1ere') return p(e.bepc ? 5 : 6); // 17 déc. : en cours et hors scolarité fusionnés
    if (classe === 'terminale') {
      if (bacTech) return p(18);
      if (bacGen) return p(e.en_cours ? (e.bepc ? 7 : 8) : (e.bepc ? 14 : 12));
      // sans BAC, ou en attente des résultats : comme sans BAC (15 déc.)
      return p(e.en_cours ? (e.bepc ? 9 : 10) : (e.bepc ? 13 : 11));
    }
    if (classe === 'fp3') {
      if (e.bt_cap === 'BT') return p(16);
      if (e.bt_cap === 'CAP') return p(17);
      return { n: null, hors_grille: 'fp_sans_diplome', profil: 'Formation professionnelle sans BT ni CAP (hors grille)' };
    }
    throw new Error('Classe inconnue : ' + classe);
  }

  function niveauEleve(e) {
    const bac = e.bac && !['non', 'attente'].includes(e.bac);
    if (bac || e.bt_cap === 'BT') return 2;
    if (e.bepc || e.bt_cap === 'CAP') return 1;
    return 0;
  }

  function caseGrille(option, prof) {
    if (prof.n) {
      const v = DATA.grille[option][prof.profil] || 'Fermé';
      return v.startsWith('Sous condition') ? 'Sous condition' : v;
    }
    const ouvert = { '6eme': [O.sansBepc, O.appr], 'fp_sans_diplome': [O.sansBepc, O.appr] }[prof.hors_grille];
    if (!ouvert.includes(option)) return 'Fermé';
    return option === O.appr ? 'Éligible' : 'Sous condition';
  }

  // ---------- Calculs ----------
  function anneeReference(e) {
    // Année civile en cours (date du jour). date_du_jour ne sert qu'aux tests.
    const d = e.date_du_jour ? new Date(e.date_du_jour) : new Date();
    return d.getFullYear();
  }
  function ageAu31Dec(e) {
    if (!e.date_naissance) return null;
    const n = new Date(e.date_naissance);
    if (isNaN(n)) return null;
    return anneeReference(e) - n.getFullYear(); // âge atteint au 31 décembre
  }

  const MATS = ['cf', 'orth', 'm', 'pc', 'svt', 'a', 'hg', 'lv2'];
  function moyennes(e) {
    const ma = {}, ex = {}, sel = {};
    const t = e.notes3 || {}, b = e.notes_bepc || {};
    for (const m of MATS) {
      const tr = t[m];
      if (Array.isArray(tr) && tr.length === 3 && tr.every(x => num(x) !== null))
        ma[m] = r2((num(tr[0]) + 2 * num(tr[1]) + 2 * num(tr[2])) / 5);
      else ma[m] = null;
      let x = b[m];
      if (m === 'a' && x && typeof x === 'object') x = (num(x.oral) !== null && num(x.ecrit) !== null) ? (num(x.oral) + num(x.ecrit)) / 2 : null;
      ex[m] = r2(num(x));
      sel[m] = (ma[m] !== null && ex[m] !== null) ? r2((ma[m] + 2 * ex[m]) / 3) : null;
    }
    const ok = (...ks) => ks.every(k => ma[k] !== null && ex[k] !== null);
    const mo = ok('cf', 'm', 'pc', 'a')
      ? r2((2 * (ma.cf + ex.cf) + 2 * (ma.m + ex.m) + (ma.pc + ex.pc) + (ma.a + ex.a)) / 12) : null;
    const bl = ok('cf', 'a') ? r2(((ma.cf + ma.a) / 2 + 2 * (ex.cf + ex.a) / 2) / 3) : null;
    const bs = ok('m', 'pc', 'svt') ? r2(((ma.m + ma.pc + ma.svt) / 3 + 2 * (ex.m + ex.pc + ex.svt) / 3) / 3) : null;
    const ecart = (bl !== null && bs !== null) ? r2(bs - bl) : null;
    return { ma, ex, sel, mo, bl, bs, ecart, annuelle: r2(num(e.moyenne_annuelle)) };
  }

  function serieSeconde(M) {
    if (M.ecart === null) return 'A ou C (bilans incomplets)';
    if (M.ecart > 1) return 'C';
    if (M.ecart < -1) return 'A';
    return 'A ou C';
  }

  // ---------- Classement selon les 3 familles ----------
  function scoreFamille(e, famille, riasec) {
    const f = e.familles || [];
    const i = f.indexOf(famille);
    const score = i === 0 ? 3 : i === 1 ? 2 : i === 2 ? 1 : 0;
    const ref = RIASEC[f[0]] || '';
    const r = riasec || RIASEC[famille] || '';
    const commun = [...new Set(r.split(''))].filter(l => ref.includes(l)).length;
    return { score, commun };
  }
  // Une même spécialité peut venir de plusieurs lignes (établissements différents) : on garde la meilleure, établissements réunis.
  function fusionner(filieres) {
    const rang = { oui: 0, oui_concours: 0, oui_condition: 1, a_completer: 2, non_recommande: 3, non: 4 };
    const par = new Map();
    for (const f of filieres) {
      const k = norm(f.filiere);
      const d = par.get(k);
      if (!d) { par.set(k, Object.assign({}, f)); continue; }
      const etabs = [d.etablissements, f.etablissements].filter(Boolean).join(', ');
      if (rang[f.verdict] < rang[d.verdict]) par.set(k, Object.assign({}, f, { etablissements: etabs }));
      else d.etablissements = etabs;
    }
    return [...par.values()];
  }
  function classer(e, items, famOf, riaOf) {
    const rang = { oui: 0, oui_concours: 0, oui_condition: 1, a_completer: 2, non_recommande: 3, non: 4 };
    const rv = it => (it.verdict in rang ? rang[it.verdict] : 0);
    return items.map(it => ({ it, s: scoreFamille(e, famOf(it), riaOf ? riaOf(it) : null) }))
      .sort((a, b) => rv(a.it) - rv(b.it) || b.s.score - a.s.score || b.s.commun - a.s.commun)
      .map(x => Object.assign({}, x.it, { score_famille: x.s.score, riasec_commun: x.s.commun }));
  }

  // Formation professionnelle et BTS : on ne suggère que les filières des 3 familles choisies.
  // Les autres restent consultables dans autres_familles. Sans famille choisie, ou si aucune filière
  // ne tombe dans ses familles, tout est suggéré.
  function parFamilles(e, liste) {
    const f = (e.familles || []).filter(Boolean);
    const dans = f.length ? liste.filter(x => f.includes(x.famille) || f.includes(x.domaine)) : liste;
    if (!dans.length) return { filieres: liste, autres_familles: [], tri_familles: f.length ? 'aucune filière dans tes familles' : 'aucune famille choisie' };
    return { filieres: dans, autres_familles: liste.filter(x => !dans.includes(x)), tri_familles: f.length ? 'tes 3 familles' : 'aucune famille choisie' };
  }

  // ---------- Aides ----------
  const NOMS_MAT = { cf: 'français', orth: 'orthographe', m: 'maths', pc: 'physique-chimie', svt: 'SVT', a: 'anglais', hg: 'histoire-géo', lv2: 'LV2' };
  function verifMinima(minima, sel) {
    const manque = [], sous = [];
    for (const [m, v] of Object.entries(minima || {})) {
      if (sel[m] === null || sel[m] === undefined) manque.push(NOMS_MAT[m] || m);
      else if (sel[m] < v) sous.push(`${NOMS_MAT[m] || m} ${sel[m]} (il faut ${v})`);
    }
    return { manque, sous };
  }
  function ivoirien(e) { return e.nationalite === 'naissance' || e.nationalite === 'naturalise'; }
  function verifIvoirien(e, motifs, exigence) {
    if (!e.nationalite) { motifs.push({ type: 'manque', texte: 'Nationalité non renseignée.' }); return; }
    if (exigence === 'naissance' && e.nationalite !== 'naissance') motifs.push({ type: 'bloque', texte: 'Il faut être ivoirien de naissance.' });
    else if (!ivoirien(e)) motifs.push({ type: 'bloque', texte: 'Il faut être de nationalité ivoirienne.' });
  }
  function verifAge(age, min, max, motifs, opts) {
    opts = opts || {};
    if ((min || max) && age === null) { motifs.push({ type: 'manque', texte: 'Date de naissance non renseignée.' }); return; }
    if (max && age > max) motifs.push({ type: 'bloque', texte: `Âge : ${age} ans au 31 décembre, ${max} ans au plus.` });
    if (min && age < min) motifs.push({ type: opts.jeune || 'bloque', texte: `Âge : ${age} ans au 31 décembre, ${min} ans au moins.` });
  }
  function verdictDe(motifs) {
    if (motifs.some(m => m.type === 'bloque')) return 'non';
    if (motifs.some(m => m.type === 'manque')) return 'a_completer';
    if (motifs.some(m => m.type === 'verifier')) return 'oui_condition';
    if (motifs.some(m => m.type === 'non_recommande')) return 'non_recommande';
    return 'oui';
  }
  // Une liste de filières : l'option est « oui » s'il y a au moins une filière « oui ».
  function verdictListe(items) {
    if (items.some(i => i.verdict === 'oui')) return 'oui';
    if (items.some(i => i.verdict === 'oui_concours')) return 'oui_concours';
    if (items.some(i => i.verdict === 'oui_condition')) return 'oui_condition';
    if (items.some(i => i.verdict === 'a_completer')) return 'a_completer';
    if (items.some(i => i.verdict === 'non_recommande')) return 'non_recommande';
    return 'non';
  }
  const estBtSansBts = filiere => {
    if (!filiere) return false;
    return Object.entries(DATA.bt_sans_bts_alias).some(([nom, alias]) =>
      memeNom(nom.replace(/^BT /, ''), filiere) || alias.some(a => memeNom(a, filiere)));
  };
  // 17 déc. (sa décision) : CAP obtenu -> BT de la même filière, par concours. Correspondances évidentes quand le nom diffère.
  const CAP_VERS_BT = { 'Mécanique Générale': ['Maintenance Industrielle'], 'Sanitaire et Social': ['Sciences Médico-Sociales'], 'Plomberie Sanitaire': ['Installation Sanitaire'],
    "Électricité d'Équipement": ['Électricité Bâtiment', 'Électrotechnique'], 'Maçonnerie': ['Bâtiment', 'Chantier Gros Œuvres'] }; // 17 déc. 21:38 : ses correspondances
  function btDuCap(v, cap) {
    const noms = [cap].concat(Object.entries(CAP_VERS_BT).filter(([k]) => memeNom(k, cap)).flatMap(([, l]) => l));
    return noms.some(n => memeNom(n, v.filiere) || memeNom(n, v.specialite));
  }
  const familleDuCap = cap => { const c = DATA.formation_pro.find(v => v.diplome === 'CAP' && (memeNom(v.filiere, cap) || memeNom(v.specialite, cap))); return c ? c.famille : null; };
  // BTS : liste des BT et séries de BAC acceptés, lue dans le champ niveau.
  function accesBts(v) {
    const s = v.niveau || '';
    const mBt = s.match(/BT option (.*?)(?:, ou Bac série|$)/);
    const mBac = s.match(/Bac série (.*)$/);
    return {
      bt: mBt ? mBt[1].split(',').map(x => x.trim()).filter(Boolean) : [],
      series: mBac ? mBac[1].split(',').map(x => x.trim()).filter(Boolean) : [],
    };
  }

  // ---------- Évaluation des options ----------
  function evaluer(option, e, ctx) {
    const { prof, age, M } = ctx;
    const motifs = [];
    const res = (verdict, extra) => Object.assign({ verdict, motifs }, extra || {});

    switch (option) {
    case O.seconde: {
      if (M.mo === null) motifs.push({ type: 'manque', texte: "Notes de 3ème ou du BEPC incomplètes : moyenne d'orientation non calculée." });
      else if (M.mo < 10) motifs.push({ type: 'bloque', texte: `Moyenne d'orientation ${M.mo}, il faut au moins 10.` });
      return res(verdictDe(motifs), { serie_suggeree: serieSeconde(M), moyenne_orientation: M.mo, bilan_litteraire: M.bl, bilan_scientifique: M.bs });
    }
    case O.excellence: {
      const C = DATA.excellence_communes;
      const commun = [];
      verifIvoirien(e, commun);
      verifAge(age, null, C.age_max, commun);
      if (e.redouble === true) commun.push({ type: 'bloque', texte: 'Il ne faut avoir repris aucune classe de la 6ème à la 3ème.' });
      else if (e.redouble === undefined || e.redouble === null) commun.push({ type: 'manque', texte: 'Redoublement non renseigné.' });
      const lycees = DATA.lycees_excellence.map(L => {
        const m = commun.slice();
        if (L.public === 'filles') {
          if (!e.sexe) m.push({ type: 'manque', texte: 'Sexe non renseigné.' });
          else if (e.sexe !== 'F') m.push({ type: 'bloque', texte: 'Lycée réservé aux filles.' });
        }
        let ann = L.annuelle, ori = L.orientation;
        if (L.propres_eleves && norm(e.etablissement).includes(L.propres_eleves.cle)) { ann = L.propres_eleves.annuelle; ori = L.propres_eleves.orientation; }
        if (M.annuelle === null) m.push({ type: 'manque', texte: 'Moyenne annuelle non renseignée.' });
        else if (M.annuelle < ann) m.push({ type: 'bloque', texte: `Moyenne annuelle ${String(M.annuelle).replace(".", ",")}, il faut ${String(ann).replace(".", ",")}.` });
        if (M.mo === null) m.push({ type: 'manque', texte: "Moyenne d'orientation non calculée." });
        else if (M.mo < ori) m.push({ type: 'bloque', texte: `Moyenne d'orientation ${M.mo}, il faut ${ori}.` });
        let series = null;
        if (M.bl === null || M.bs === null) m.push({ type: 'manque', texte: 'Bilans non calculés.' });
        else if (L.mode === 'les_deux') {
          if (M.bs < L.bs) m.push({ type: 'bloque', texte: `Bilan scientifique ${M.bs}, il faut ${L.bs}.` });
          if (M.bl < L.bl) m.push({ type: 'bloque', texte: `Bilan littéraire ${M.bl}, il faut ${L.bl}.` });
        } else {
          series = [];
          if (M.bl >= L.bilan) series.push('A');
          if (M.bs >= L.bilan) series.push('C');
          if (!series.length) m.push({ type: 'bloque', texte: `Bilans ${M.bl} (littéraire) et ${M.bs} (scientifique), il faut ${L.bilan} dans l'un des deux.` });
        }
        return { nom: L.nom, verdict: verdictDe(m), motifs: m, series_possibles: series };
      });
      return res(verdictListe(lycees), { lycees, motifs: commun });
    }
    case O.techG:
    case O.techT: {
      const noms = option === O.techG ? ['G1', 'G2', 'AB', 'F2'] : ['T1', 'T2', 'T3'];
      const commun = [];
      verifIvoirien(e, commun);
      const series = noms.map(s => {
        const R = DATA.series_techniques[s];
        const m = commun.slice();
        if (R.bepc && !e.bepc) m.push({ type: 'bloque', texte: 'BEPC exigé.' });
        verifAge(age, null, R.age_max, m);
        if (R.ferme_redoublant) {
          if (e.redouble_3eme === true) m.push({ type: 'bloque', texte: "Fermée à qui a repris la 3ème." });
          else if (e.redouble_3eme === undefined || e.redouble_3eme === null) {
            if (e.redouble === true) m.push({ type: 'manque', texte: "Tu as repris une classe : précise si c'était la 3ème (la série est alors fermée)." });
            else if (e.redouble !== false) m.push({ type: 'manque', texte: 'Redoublement non renseigné.' });
          }
        }
        const v = verifMinima(R.minima, M.sel);
        if (v.manque.length) m.push({ type: 'manque', texte: 'Notes manquantes : ' + v.manque.join(', ') + '.' });
        if (v.sous.length) m.push({ type: 'bloque', texte: 'Moyennes de sélection trop basses : ' + v.sous.join(' ; ') + '.' });
        return { serie: s, verdict: verdictDe(m), motifs: m };
      });
      return res(verdictListe(series), { series, motifs: commun, procedure: 'Orientation sur ersys-ci.net.' });
    }
    case O.privee: {
      // 18/12 13:12 (sa décision) : réservée à l'élève qui a échoué au BEPC avec MO >= 9.
      if (e.bepc === true) { motifs.push({ type: 'bloque', texte: "Réservée à l'élève qui a échoué au BEPC : avec le BEPC, tu n'en as pas besoin." }); return res('ferme', {}); }
      if (M.mo === null) motifs.push({ type: 'manque', texte: "Moyenne d'orientation non calculée." });
      else if (M.mo < 9) motifs.push({ type: 'bloque', texte: `Moyenne d'orientation ${M.mo}, il faut au moins 9.` });
      return res(verdictDe(motifs), { serie_suggeree: serieSeconde(M), moyenne_orientation: M.mo });
    }
    case O.reprise: {
      // Décision du 17/12 : moyenne d'orientation >= 10 = l'élève est orienté, la reprise n'est pas proposée.
      if (M.mo !== null && M.mo >= 10) {
        motifs.push({ type: 'bloque', texte: `Moyenne d'orientation ${String(M.mo).replace(".", ",")} : l'élève est orienté, pas de reprise de la 3ème.` });
        return res('ferme', { moyenne_orientation: M.mo });
      }
      if (M.annuelle === null) motifs.push({ type: 'manque', texte: 'Moyenne annuelle non renseignée.' });
      else if (M.annuelle < 8.5) motifs.push({ type: 'bloque', texte: `Moyenne annuelle ${String(M.annuelle).replace(".", ",")}, il faut au moins 8,5 : l'élève est exclu.` });
      return res(verdictDe(motifs), { moyenne_annuelle: M.annuelle });
    }
    case O.btOrient:
    case O.btPrive: {
      const variantes = DATA.formation_pro.filter(v => /BT/.test(v.diplome) && v.diplome !== 'BTS'
        && (v.niveau === '3ème' || /BEPC/.test(v.niveau)));
      const filieres = variantes.map(v => {
        const m = [];
        if (/BEPC/.test(v.niveau) && !e.bepc) m.push({ type: 'bloque', texte: 'BEPC exigé pour cette filière.' });
        if (/Maintenance Industrielle/i.test(v.specialite)) m.push({ type: 'bloque', texte: 'Réservé aux titulaires du CAP option mécanique générale.' });
        verifAge(age, v.age_min, v.age_max, m);
        const mn = verifMinima(v.minima, M.sel);
        if (mn.manque.length) m.push({ type: 'manque', texte: 'Notes manquantes : ' + mn.manque.join(', ') + '.' });
        if (mn.sous.length) m.push({ type: 'bloque', texte: 'Moyennes de sélection trop basses : ' + mn.sous.join(' ; ') + '.' });
        if (v.test_aptitude) m.push({ type: 'verifier', texte: "Test d'aptitude à passer." });
        return { filiere: v.specialite, famille: v.famille, domaine: v.domaine, etablissements: v.etabs, verdict: verdictDe(m), motifs: m };
      });
      const cl = classer(e, fusionner(filieres), f => f.famille);
      return res(verdictListe(cl), Object.assign(parFamilles(e, cl), { procedure: 'Demande sur ersys-ci.net.' }));
    }
    case O.btsOrient:
    case O.btsConcours: {
      const concours = option === O.btsConcours;
      const bt = e.bt_cap === 'BT';
      const serie = e.bac && !['non', 'attente'].includes(e.bac) ? String(e.bac).toUpperCase() : null;
      verifIvoirien(e, motifs); // 17 déc. : BTS (orientation et concours) réservé aux Ivoiriens
      // 18 déc. : un BT qu'aucun BTS de la liste ne cite est traité comme un BT sans BTS (libre choix par concours).
      const aucunBts = bt && !serie && !!e.bt_filiere && !estBtSansBts(e.bt_filiere)
        && !DATA.formation_pro.some(v => v.diplome === 'BTS' && accesBts(v).bt.some(x => memeNom(x, e.bt_filiere)));
      if (!concours) {
        if (aucunBts) motifs.push({ type: 'bloque', texte: "Ton BT d'origine n'a pas de BTS : pas d'orientation en BTS. Tu peux choisir un autre BTS par concours." });
        if (!e.en_cours) motifs.push({ type: 'bloque', texte: "L'orientation en BTS est réservée à l'année d'obtention du BAC ou du BT ; hors scolarité, passe par le concours." });
        if (bt && !serie && estBtSansBts(e.bt_filiere)) motifs.push({ type: 'bloque', texte: "Ton BT d'origine n'a pas de BTS (note DECOB du 24 juin 2019) : pas d'orientation en BTS. Tu peux choisir un autre BTS par concours." });
        if (bt && !serie && !e.bt_filiere) motifs.push({ type: 'manque', texte: 'Filière du BT non renseignée.' });
      }
      const sansBts = bt && !serie && (estBtSansBts(e.bt_filiere) || aucunBts); // 17 déc. 21:40 : libre choix d'un autre BTS par concours
      const filieres = DATA.formation_pro.filter(v => v.diplome === 'BTS').map(v => {
        const a = accesBts(v);
        const m = [];
        let cite = false;
        if (serie) cite = serieCompatible(a.series, serie);
        if (bt && e.bt_filiere) cite = cite || a.bt.some(x => memeNom(x, e.bt_filiere));
        if (!cite && !(concours && sansBts)) m.push({ type: concours && !(bt && !serie) ? 'verifier' : 'bloque', texte: serie ? `Série ${serie} non citée pour ce BTS.` : 'Ton BT n\'est pas cité pour ce BTS.' }); // 18 déc. : BT avec BTS -> BTS de sa filière seulement
        verifAge(age, v.age_min, concours ? v.age_max : Math.min(v.age_max || 23, 23), m); // 17 déc. : orientation 23 ans, concours 27 ans
        return { filiere: v.specialite, famille: v.famille, domaine: v.domaine, etablissements: v.etabs, acces: v.niveau, verdict: verdictDe(m), motifs: m };
      });
      const cl = classer(e, fusionner(filieres), f => f.famille);
      const v = motifs.some(x => x.type === 'bloque') ? 'non' : motifs.some(x => x.type === 'manque') ? 'a_completer' : motifs.length ? 'oui_condition' : verdictListe(cl);
      const btAvecBts = bt && !serie && !sansBts; // 18 déc. : les BTS de sa filière s'affichent toujours, quelles que soient ses 3 familles
      const extra = Object.assign(btAvecBts ? { filieres: cl, autres_familles: [], tri_familles: 'BTS de ta filière' } : parFamilles(e, cl), { procedure: concours ? 'Concours des établissements publics (BAC ou BT, en cours ou hors scolarité). Inscription sur ersys-ci.net.' : 'Demande sur ersys-ci.net.' });
      if (concours && sansBts) extra.note = "Ton BT d'origine n'a pas de BTS. Tu es libre de choisir un autre BTS qui te plaît, par concours ; sinon, tes études s'arrêtent au BT."; // 18 déc. : même phrase pour tout BT sans BTS (sa demande)
      return res(v, extra);
    }
    case O.btConcours: {
      verifAge(age, 15, 27, motifs);
      const cap = e.classe === 'fp3' && e.bt_cap === 'CAP';
      if (cap) verifIvoirien(e, motifs); // 17 déc. : après le CAP, BT par concours seulement, Ivoiriens seulement
      if (cap && !e.bt_filiere) motifs.push({ type: 'manque', texte: 'Filière du CAP non renseignée.' });
      let variantes = DATA.formation_pro.filter(v => /BT/.test(v.diplome) && v.diplome !== 'BTS' && (v.niveau === '3ème' || /BEPC/.test(v.niveau)));
      let proche = false;
      if (cap && e.bt_filiere) {
        const meme = variantes.filter(v => btDuCap(v, e.bt_filiere));
        if (meme.length) variantes = meme;
        else { const fam = familleDuCap(e.bt_filiere); variantes = variantes.filter(v => fam && v.famille === fam); proche = true; }
      }
      const filieres = variantes.map(v => {
        const m = [];
        if (proche) m.push({ type: 'verifier', texte: "Pas de BT du même nom que ton CAP : ce BT est de la même famille, vérifie que ton CAP y donne accès." });
        if (/BEPC/.test(v.niveau) && !e.bepc && !/CAP/.test(v.niveau)) m.push({ type: 'bloque', texte: 'Attestation du BEPC exigée pour cette filière.' });
        if (/Maintenance Industrielle/i.test(v.specialite)) {
          if (e.bt_cap !== 'CAP') m.push({ type: 'bloque', texte: 'Réservé aux titulaires du CAP option mécanique générale.' });
          else if (!e.bt_filiere) m.push({ type: 'manque', texte: 'Option du CAP non renseignée (il faut mécanique générale).' });
          else if (!/mecanique generale/.test(norm(e.bt_filiere))) m.push({ type: 'bloque', texte: 'Réservé au CAP option mécanique générale.' });
        }
        if (v.test_aptitude) m.push({ type: 'verifier', texte: "Test d'aptitude à passer." });
        return { filiere: v.specialite, famille: v.famille, domaine: v.domaine, etablissements: v.etabs, verdict: verdictDe(m), motifs: m };
      });
      const cl = classer(e, fusionner(filieres), f => f.famille);
      const v = motifs.some(x => x.type === 'bloque') ? 'non' : motifs.length ? verdictDe(motifs) : verdictListe(cl);
      return res(v, Object.assign(parFamilles(e, cl), { procedure: cap ? 'Inscription sur ersys-ci.net, avec ton CAP.' : 'Inscription sur ersys-ci.net, puis dossier à la direction régionale la plus proche ; certificat de scolarité ou bulletin de fin de 3ème.' }));
    }
    case O.sansBepc: {
      if (prof.hors_grille === '6eme') {
        const C = DATA.crama_niveau1, m = [];
        verifIvoirien(e, m); verifAge(age, null, C.age_max, m);
        const concours = [{ nom: C.nom, famille: C.famille, verdict: verdictDe(m), motifs: m, note: C.note }];
        return res(verdictListe(concours), { concours });
      }
      const concours = DATA.concours_sans_bepc.map(c => {
        const m = [];
        return { nom: c.nom, famille: c.famille, verdict: verdictDe(m), motifs: m, note: c.note };
      });
      return res(verdictListe(concours), { concours: classer(e, concours, c => c.famille) });
    }
    case O.lea: {
      if (niveauEleve(e) < 1) motifs.push({ type: 'bloque', texte: 'Il faut le BEPC ou un diplôme plus élevé (CAP, BT, BAC).' });
      verifIvoirien(e, motifs); verifAge(age, null, 19, motifs);
      return res(verdictDe(motifs), { note: 'Épreuves : rédaction, orthographe, spécialité (H1 arts plastiques, H2 musique, H3 arts dramatiques) ; statut boursier.' });
    }
    case O.ctaa: {
      verifIvoirien(e, motifs); verifAge(age, null, 21, motifs);
      return res(verdictDe(motifs), { note: 'CTAA Bingerville, CRAMA Abengourou : mêmes épreuves que le LEA ; statut boursier.' });
    }
    case O.bepc: {
      if (niveauEleve(e) < 1) motifs.push({ type: 'bloque', texte: 'Il faut le BEPC ou un diplôme plus élevé.' });
      const concours = DATA.concours_bepc.map(c => {
        const m = [];
        verifAge(age, c.age_min, c.age_max, m, { jeune: c.sans_alerte_18 ? 'bloque' : 'non_recommande' });
        if (!e.bepc && e.bt_cap === 'CAP') {
          if (c.cap_accepte === 'non') m.push({ type: 'bloque', texte: 'Attestation du BEPC exigée.' });
          else if (c.cap_accepte === 'sanitaire' && !/sanitaire|social/.test(norm(e.bt_filiere)))
            m.push({ type: e.bt_filiere ? 'bloque' : 'manque', texte: 'Il faut le BEPC ou un CAP sanitaire.' });
        }
        if (c.ivoirien) verifIvoirien(e, m, c.ivoirien);
        if (c.taille_min) {
          if (num(e.taille) === null) m.push({ type: 'manque', texte: 'Taille non renseignée.' });
          else if (num(e.taille) < c.taille_min) m.push({ type: 'bloque', texte: `Taille ${e.taille} m, il faut ${c.taille_min} m au moins.` });
        }
        return { nom: c.nom, famille: c.famille, verdict: verdictDe(m), motifs: m, note: c.note };
      });
      const cl = classer(e, concours, c => c.famille);
      const v = motifs.length ? 'non' : verdictListe(cl);
      return res(v, { concours: cl });
    }
    case O.ensoa: {
      verifIvoirien(e, motifs);
      const fp = e.classe === 'fp3'; // 17 déc. : on ne demande ni le BEPC ni l'aptitude aux profils FP
      const bt = e.bt_cap === 'BT'; // 18 déc. 16:18 (son document) : ENSOA ouvert au BT, 18 à 24 ans
      if (!e.bepc && !bt) motifs.push({ type: e.bepc === false ? 'bloque' : fp ? 'verifier' : 'manque', texte: fp ? 'BEPC exigé : il faut l\'avoir.' : 'BEPC exigé.' });
      if (e.classe === '2nde') motifs.push({ type: 'bloque', texte: 'Il faut au moins la classe de 1ère.' });
      if (e.apte === false) motifs.push({ type: 'bloque', texte: 'Aptitude physique exigée.' });
      else if (e.apte !== true) motifs.push({ type: fp ? 'verifier' : 'manque', texte: fp ? 'Aptitude physique exigée.' : 'Aptitude physique non renseignée.' });
      verifAge(age, 18, 24, motifs, { jeune: 'non_recommande' }); // 18 déc. 16:18 : 18 ans au moins (son document)
      return res(verdictDe(motifs));
    }
    case O.univ: {
      const serie = e.bac && !['non', 'attente'].includes(e.bac) ? String(e.bac).toUpperCase() : null;
      if (!e.en_cours) motifs.push({ type: 'bloque', texte: "L'orientation à l'université est réservée au BAC de l'année en cours." });
      if (!serie) motifs.push({ type: 'bloque', texte: 'Il faut être admis au BAC.' });
      const notes = e.notes_bac || {};
      const filieres = DATA.universites.map(u => {
        const m = [];
        if (!serieCompatible(u.series, serie)) m.push({ type: 'bloque', texte: `Série ${serie} non acceptée.` });
        verifAge(age, null, u.age_max, m);
        const propres = u.seuils.filter(s => s.serie && serieCompatible([s.serie], serie) && s.serie !== 'AUTRES');
        const autres = u.seuils.filter(s => s.serie === 'AUTRES');
        const seuils = u.seuils.filter(s => !s.serie).concat(propres.length ? propres : autres);
        const manque = [], sous = [];
        for (const s of seuils) {
          const n = num(notes[s.matiere]);
          if (n === null) manque.push(s.matiere);
          else if (n < s.note_min) sous.push(`${s.matiere} ${n} (il faut ${s.note_min})`);
        }
        if (manque.length) m.push({ type: 'manque', texte: 'Notes du BAC manquantes : ' + manque.join(', ') + '.' });
        if (sous.length) m.push({ type: 'bloque', texte: 'Notes trop basses : ' + sous.join(' ; ') + '.' });
        return { id: idSup(u), universite: u.univ, filiere: u.nom, famille: u.famille, domaine: u.domaine, riasec: u.riasec, verdict: verdictDe(m), motifs: m };
      });
      const cl = classer(e, filieres, f => f.famille, f => f.riasec);
      const prive = classer(e, DATA.universites, u => u.famille, u => u.riasec).slice(0, 5)
        .map(u => ({ filiere: u.nom, famille: u.famille }));
      const v = motifs.some(x => x.type === 'bloque') ? 'non' : verdictListe(cl);
      return res(v, { filieres_publiques: cl, prive: { filieres: prive, note: 'Établissements Premium proches du domicile : à brancher.' } });
    }
    case O.bac: {
      const bt = e.bt_cap === 'BT';
      const serie = e.bac && !['non', 'attente'].includes(e.bac) ? String(e.bac).toUpperCase() : null;
      const concours = DATA.concours_bac.map(c => {
        const m = [];
        if (c.diplome !== 'BAC') m.push({ type: 'bloque', texte: `Ce concours demande plus que le BAC (${c.diplome}).` });
        if (bt && !serie) {
          if (!c.ouvert_bt) m.push({ type: 'bloque', texte: "N'accepte pas le BT." });
          else if (c.bt_filieres && !(e.bt_filiere && c.bt_filieres.some(f => memeNom(f, e.bt_filiere))))
            m.push({ type: e.bt_filiere ? 'bloque' : 'manque', texte: 'BT demandé : ' + c.bt_filieres.join(' ou ') + '.' });
        } else if (c.series && !serieCompatible(c.series, serie)) m.push({ type: 'bloque', texte: `Série ${serie} non acceptée.` });
        verifAge(age, c.age_min, c.age_max, m);
        if (c.ivoirien) verifIvoirien(e, m, c.ivoirien);
        if (c.bac_recent_ans) {
          if (e.en_cours) { /* BAC de l'année */ }
          else if (num(e.annee_bac) === null) m.push({ type: 'manque', texte: `Il faut un BAC de moins de ${c.bac_recent_ans} ans : année du BAC non renseignée.` });
          else if (anneeReference(e) - num(e.annee_bac) >= c.bac_recent_ans) m.push({ type: 'bloque', texte: `Il faut un BAC de moins de ${c.bac_recent_ans} ans.` });
        }
        if (c.note && /vérifier|non précisé/.test(c.note) && !m.some(x => x.type === 'bloque')) m.push({ type: 'verifier', texte: c.note });
        return { nom: c.nom, famille: c.famille, etranger: c.etranger, verdict: verdictDe(m), motifs: m, note: c.note };
      });
      const cl = classer(e, concours, c => c.famille);
      return res(verdictListe(cl), { concours: cl });
    }
    case O.ge: {
      const bt = e.bt_cap === 'BT';
      const serie = e.bac && !['non', 'attente'].includes(e.bac) ? String(e.bac).toUpperCase() : null;
      if (!e.en_cours) motifs.push({ type: 'bloque', texte: "Les grandes écoles sont réservées au BAC ou au BT de l'année en cours." });
      const notes = bt && !serie ? (e.notes_bt || {}) : (e.notes_bac || {});
      const filieres = DATA.grandes_ecoles.map(g => {
        const m = [];
        const brut = String(g.series || '').replace(/\(.*?\)/g, '');
        const toks = brut.split(',').map(x => x.trim()).filter(Boolean);
        const btToks = toks.filter(t => /^BT\b/.test(t));
        const serieToks = toks.filter(t => !/^BT\b/.test(t));
        if (bt && !serie) {
          if (!btToks.length) m.push({ type: 'bloque', texte: "Filière non ouverte au BT." });
          else {
            // 18 déc. (sa décision) : seuls 2 BT entrent en grande école publique : BT Bâtiment, Chantier Gros Œuvres, Topographie -> ESTP ; BT Comptabilité -> ESCAE.
            const ok = btToks.some(t => (DATA.grandes_ecoles_bt_alias[t] || []).some(a => memeNom(a, e.bt_filiere)));
            if (!btToks.some(t => DATA.grandes_ecoles_bt_alias[t])) m.push({ type: 'bloque', texte: "Filière non ouverte au BT." });
            else if (!e.bt_filiere) m.push({ type: 'manque', texte: 'Filière du BT non renseignée.' });
            else if (!ok) m.push({ type: 'bloque', texte: "Ton BT n'est pas accepté dans cette filière." });
          }
        } else if (!serieToks.length || !serieCompatible(serieToks, serie)) m.push({ type: 'bloque', texte: `Série ${serie} non acceptée.` });
        verifAge(age, null, g.age_max, m);
        const manque = [], sous = [];
        if (!(bt && !serie)) for (const mat of g.matieres_selection) { // 18 déc. : pas de notes demandées au BT
          const n = num(notes[mat]);
          if (n === null) manque.push(mat);
          else if (n < g.seuil_par_matiere) sous.push(`${mat} ${n}`);
        }
        if (manque.length) m.push({ type: 'manque', texte: 'Notes manquantes : ' + manque.join(', ') + '.' });
        if (sous.length) m.push({ type: 'bloque', texte: `Moins de ${g.seuil_par_matiere} en : ${sous.join(', ')} ; filière non proposée.` });
        return { id: idSup(g), ecole: g.ecole, filiere: g.filiere, famille: g.famille, domaine: g.domaine, riasec: g.riasec, verdict: verdictDe(m), motifs: m };
      });
      const cl = classer(e, filieres, f => f.famille, f => f.riasec);
      const v = motifs.some(x => x.type === 'bloque') ? 'non' : verdictListe(cl);
      return res(v, { filieres: cl });
    }
    case O.appr:
      return res('oui');
    }
    throw new Error('Option non traitée : ' + option);
  }

  // ---------- Diagnostic complet ----------

  // ---------- Explications à afficher avant le résultat ----------
  const MENTIONS = [
    { verdict: 'oui', libelle: 'Oui (conseillé)', texte: "Tu remplis toutes les conditions connues. Tu peux demander cette voie." },
    { verdict: 'oui_concours', libelle: 'Oui, soumis à concours', texte: "Tu remplis les conditions pour te présenter. Ta place dépend de ta réussite au concours." },
    { verdict: 'oui_condition', libelle: 'Oui, soumis à condition', texte: "Tu remplis les conditions de notes. Il reste une étape écrite sous l'option : test d'aptitude, visite médicale ou BT à faire vérifier." },
    { verdict: 'a_completer', libelle: 'À compléter', texte: "Une note ou une information manque. Remplis-la pour savoir si cette voie t'est ouverte." },
    { verdict: 'non_recommande', libelle: 'Déconseillé', texte: "Tu peux y prétendre, mais tes notes ou ta situation rendent cette voie peu favorable pour toi." },
    { verdict: 'non', libelle: 'Non', texte: "Une condition n'est pas remplie : âge, note, diplôme ou série. La raison est écrite sous l'option." },
    { verdict: 'ferme', libelle: 'Fermé', texte: "Cette voie n'existe pas pour ton profil." }
  ];
  const fr = x => String(x).replace('.', ',');
  function lecture(ctx) {
    const M = ctx.M, bilans = [];
    if (M.mo !== null) bilans.push({ cle: 'mo', libelle: "Moyenne d'orientation", valeur: M.mo,
      texte: "Elle sert à l'orientation après la 3ème et à l'entrée en seconde au privé. Elle additionne, pour chaque matière, la moyenne de l'année et la note du BEPC : français et maths comptent 2 fois, physique-chimie et anglais 1 fois." });
    if (M.bl !== null) bilans.push({ cle: 'bl', libelle: 'Bilan littéraire', valeur: M.bl,
      texte: "C'est ton niveau en français et en anglais : la moyenne de l'année compte 1 fois, les notes du BEPC 2 fois." });
    if (M.bs !== null) bilans.push({ cle: 'bs', libelle: 'Bilan scientifique', valeur: M.bs,
      texte: "C'est ton niveau en maths, physique-chimie et SVT : la moyenne de l'année compte 1 fois, les notes du BEPC 2 fois." });
    if (M.ecart !== null) bilans.push({ cle: 'ecart', libelle: 'Écart entre les deux bilans', valeur: M.ecart,
      texte: M.ecart > 1 ? "Ton bilan scientifique dépasse le littéraire de plus d'un point : la seconde C est conseillée."
        : M.ecart < -1 ? "Ton bilan littéraire dépasse le scientifique de plus d'un point : la seconde A est conseillée."
        : "Tes deux bilans sont à moins d'un point l'un de l'autre : la seconde A et la seconde C te sont conseillées." });
    if (M.annuelle !== null) bilans.push({ cle: 'annuelle', libelle: 'Moyenne annuelle', valeur: M.annuelle,
      texte: "C'est la moyenne de ton année de 3ème. Elle décide si tu peux reprendre la 3ème au public (8,5 au moins)." });
    if (Object.values(M.sel).some(x => x !== null)) bilans.push({ cle: 'sel', libelle: 'Moyennes de sélection', valeur: null,
      texte: "Pour la seconde technique et la formation professionnelle, chaque matière a sa moyenne de sélection : la moyenne de l'année plus 2 fois la note du BEPC, divisé par 3. Elle est comparée au minimum de chaque série ou filière." });
    return { mentions: MENTIONS, bilans, sous_le_niveau: MSG_SOUS_NIVEAU };
  }

  // ---------- Synthèse : une fiche par voie, 3 conseils, le reste hiérarchisé ----------
  const OK = v => ['oui', 'oui_concours', 'oui_condition', 'non_recommande'].includes(v);
  const RANG_V = { oui: 0, oui_concours: 0, oui_condition: 1, a_completer: 2, non_recommande: 3, non: 4, ferme: 5 };
  const meilleur = vs => vs.slice().sort((a, b) => RANG_V[a] - RANG_V[b])[0] || 'ferme';
  const virgule = x => String(x).replace('.', ',');
  const nomItem = it => it.universite ? `${it.universite} : ${it.filiere}` : it.ecole ? `${it.ecole} : ${it.filiere}` : (it.filiere || it.nom || it.serie || '');
  const raisonDe = m => { const x = (m || []).find(y => y.type === 'bloque') || (m || [])[0]; return x ? x.texte : ''; };
  const ligne = (it, acces) => {
    const l = { nom: nomItem(it), verdict: it.verdict };
    if (it.verdict !== 'oui') { const r = raisonDe(it.motifs); if (r) l.raison = r; }
    if (acces && acces.length) l.acces = acces;
    return l;
  };
  const VOIES = [
    { cle: 'seconde', titre: 'Seconde générale par orientation', options: [O.seconde] },
    { cle: 'excellence', titre: "Lycée d'excellence", options: [O.excellence] },
    { cle: 'univ', titre: 'Université publique', options: [O.univ] },
    { cle: 'ge', titre: 'Grandes écoles', options: [O.ge] },
    { cle: 'bts', titre: 'BTS', options: [O.btsOrient, O.btsConcours], acces: { [O.btsOrient]: 'orientation', [O.btsConcours]: 'concours' } },
    { cle: 'bt', titre: 'BT (formation professionnelle)', options: [O.btOrient, O.btConcours, O.btPrive], acces: { [O.btOrient]: 'orientation', [O.btConcours]: 'concours', [O.btPrive]: 'privé' } },
    { cle: 'techniques', titre: 'Seconde technique', options: [O.techG, O.techT] },
    { cle: 'concours', titre: 'Concours', options: [O.bac, O.ensoa, O.lea, O.bepc, O.ctaa, O.sansBepc] },
    { cle: 'privee', titre: 'Seconde au privé', options: [O.privee] },
    { cle: 'appr', titre: 'Apprentissage, auto-emploi', options: [O.appr] },
    { cle: 'reprise', titre: 'Reprise de la 3ème au public', options: [O.reprise], dernier_recours: true },
  ];
  const NOM_COURT = { [O.sansBepc]: 'concours sans BEPC', [O.ctaa]: 'CTAA, CRAMA', [O.lea]: 'LEA', [O.bepc]: 'concours de niveau BEPC', [O.ensoa]: 'ENSOA',
    [O.appr]: 'apprentissage, auto-emploi', [O.btConcours]: 'BT par concours', [O.btOrient]: 'BT par orientation', [O.btPrive]: 'BT privé',
    [O.btsOrient]: 'BTS par orientation', [O.btsConcours]: 'BTS par concours', [O.bac]: 'concours de niveau BAC', [O.techG]: 'séries G1, G2, AB, F2', [O.techT]: 'séries T1, T2, T3' };

  // Fusionne les listes de plusieurs options (BT orientation, concours, privé...) : chaque filière une fois, avec ses voies d'accès.
  function fusionListes(opts, accesDe, champ) {
    const par = new Map();
    for (const o of opts) for (const it of (o[champ] || [])) {
      const k = norm(nomItem(it));
      const d = par.get(k);
      const a = OK(it.verdict) && accesDe[o.option] ? [accesDe[o.option]] : [];
      if (!d) par.set(k, { it, acces: a });
      else { d.acces.push(...a.filter(x => !d.acces.includes(x))); if (RANG_V[it.verdict] < RANG_V[d.it.verdict]) d.it = it; }
    }
    return [...par.values()].sort((x, y) => RANG_V[x.it.verdict] - RANG_V[y.it.verdict]).map(x => ligne(x.it, x.acces));
  }

  function fiche(voie, opts) {
    const f = { voie: voie.cle, titre: voie.titre, verdict: meilleur(opts.map(o => o.verdict)) };
    const ouvertes = opts.filter(o => OK(o.verdict));
    if (voie.acces) {
      f.acces = ouvertes.map(o => voie.acces[o.option]);
      f.items = fusionListes(opts, voie.acces, 'filieres');
      f.autres_familles = fusionListes(opts, voie.acces, 'autres_familles').filter(i => OK(i.verdict));
    } else if (voie.cle === 'concours') {
      f.items = [];
      for (const o of opts) {
        if (o.concours) f.items.push(...o.concours.map(c => ligne(c)));
        else f.items.push(ligne(Object.assign({}, o, { nom: NOM_COURT[o.option] || o.option })));
      }
      f.items.sort((x, y) => RANG_V[x.verdict] - RANG_V[y.verdict]);
    } else {
      const o = opts[0];
      const liste = o.filieres_publiques || o.filieres || o.lycees || o.series || null;
      if (opts.length > 1) f.items = opts.flatMap(x => (x.series || []).map(i => ligne(i))).sort((x, y) => RANG_V[x.verdict] - RANG_V[y.verdict]);
      else if (liste) f.items = liste.map(i => ligne(i)).sort((x, y) => RANG_V[x.verdict] - RANG_V[y.verdict]);
      if (o.serie_suggeree) f.serie_conseillee = o.serie_suggeree;
      if (o.prive) f.prive = o.prive;
    }
    const nOk = (f.items || []).filter(i => OK(i.verdict)).length;
    if (f.items) { f.n_ouverts = nOk; f.n_total = f.items.length; f.apercu = f.items.filter(i => OK(i.verdict)).slice(0, 5); if (!f.apercu.length) f.apercu = f.items.filter(i => i.verdict === 'a_completer').slice(0, 5); } // 18 déc. : sans choix sûr, on montre ceux à compléter
    // Résumé d'une ligne
    const noms = (f.apercu || []).map(i => i.nom);
    const acc = f.acces && f.acces.length ? ', par ' + (f.acces.length > 1 ? f.acces.slice(0, -1).join(', ') + ' ou ' + f.acces.slice(-1) : f.acces[0]) : '';
    switch (voie.cle) {
      case 'seconde': case 'privee': f.resume = !f.serie_conseillee ? '' : /\(/.test(f.serie_conseillee) ? `Série conseillée : ${f.serie_conseillee}.` : `Série ${f.serie_conseillee} conseillée.`; break;
      case 'excellence': case 'techniques': f.resume = (f.items || []).filter(i => OK(i.verdict)).map(i => i.nom).join(', '); break;
      case 'bt': case 'bts': f.resume = `${nOk} filière${nOk > 1 ? 's' : ''}${(e_familles(opts) ? ' dans tes familles' : '')}${acc}.`; { const nt = opts.map(o => o.note).find(Boolean); if (nt) f.raison = nt; } break;
      case 'concours': f.resume = `${nOk} concours ouvert${nOk > 1 ? 's' : ''}.`; break;
      case 'univ': f.resume = `${nOk} filière${nOk > 1 ? 's' : ''} ouverte${nOk > 1 ? 's' : ''} sur ${f.n_total}.`; break;
      case 'ge': f.resume = `${nOk} filière${nOk > 1 ? 's' : ''} ouverte${nOk > 1 ? 's' : ''}.`; break;
      case 'reprise': f.resume = 'En dernier recours.'; break;
      case 'appr': f.resume = 'Ouvert à tous.'; break;
    }
    if (f.verdict !== 'oui') { const r = raisonDe((ouvertes[0] || opts[0]).motifs); if (r) f.raison = r; }
    return f;
  }
  const e_familles = opts => opts.some(o => (o.autres_familles || []).length);

  function synthese(ctx, options) {
    const par = new Map(options.map(o => [o.option, o]));
    const sous = options.filter(o => o.sous_le_niveau);
    const fiches = [];
    for (const voie of VOIES) {
      const opts = voie.options.map(n => par.get(n)).filter(o => o && o.verdict !== 'ferme' && !o.sous_le_niveau);
      if (opts.length) fiches.push(Object.assign(fiche(voie, opts), voie.dernier_recours ? { dernier_recours: true } : {}, voie.cle === 'concours' && ctx.prof.n === 16 ? { titre: 'Concours de la fonction publique avec BT' } : {},
        voie.cle === 'ge' && ctx.prof.n === 16 ? { resume: `${(par.get(O.ge).filieres || []).filter(x => OK(x.verdict)).length} filière ouverte, par concours.` } : {}));
    }
    const conseils = fiches.filter(f => !f.dernier_recours && ['oui', 'oui_concours', 'oui_condition'].includes(f.verdict) && (f.n_ouverts === undefined || f.n_ouverts > 0)).slice(0, 3);
    const autres = fiches.filter(f => !conseils.includes(f)).sort((a, b) => (a.dernier_recours ? 1 : 0) - (b.dernier_recours ? 1 : 0) || (OK(a.verdict) ? 0 : 1) - (OK(b.verdict) ? 0 : 1));
    const M = ctx.M, chiffres = [];
    if (M.mo !== null && M.mo !== undefined) chiffres.push(`moyenne d'orientation ${virgule(M.mo)}`);
    if (M.bs !== null && M.bs !== undefined && M.bl !== null && M.bl !== undefined) chiffres.push(`bilan scientifique ${virgule(M.bs)}, littéraire ${virgule(M.bl)}`);
    if (M.annuelle !== null && M.annuelle !== undefined && ctx.prof.n !== undefined && /3ème/.test(ctx.prof.profil || '')) chiffres.push(`moyenne annuelle ${virgule(M.annuelle)}`);
    return {
      entete: { profil: ctx.prof.profil, chiffres },
      legende: 'Oui = tu remplis les conditions · Oui, soumis à concours = tu peux te présenter au concours · À compléter = une note ou une information manque · Déconseillé = possible mais peu favorable · Non = une condition manque',
      conseils, autres,
      sous_le_niveau: sous.length ? { noms: [...new Set(sous.map(o => NOM_COURT[o.option] || o.option))], message: MSG_SOUS_NIVEAU } : null,
      n_fermees: options.filter(o => o.verdict === 'ferme').length,
    };
  }

  // ---------- Terminale : les 6 filières préférées de l'élève (université et grandes écoles) ----------
  function idSup(x) { return x.univ ? `U|${x.univ}|${x.nom}` : `G|${x.ecole}|${x.filiere}`; }
  const DOMAINES = DATA.domaines_sup || [];
  const MAX_CHOIX = 6;
  // Liste à choisir, rangée par domaine.
  function filieresSup() {
    return DOMAINES.map(domaine => ({
      domaine,
      filieres: DATA.universites.filter(u => u.domaine === domaine).map(u => ({ id: idSup(u), nom: u.nom, etab: u.univ, type: 'Université' }))
        .concat(DATA.grandes_ecoles.filter(g => g.domaine === domaine).map(g => ({ id: idSup(g), nom: g.filiere, etab: g.ecole, type: 'Grande école' })))
    })).filter(d => d.filieres.length);
  }
  const FERME_SUP = { U: "L'université publique est réservée aux bacheliers de l'année.", G: "Les grandes écoles sont réservées au BAC ou au BT de l'année." };
  function mesChoix(e, options) {
    const univ = options.find(o => o.option === O.univ), ge = options.find(o => o.option === O.ge);
    const tous = [].concat((univ && univ.filieres_publiques) || [], (ge && ge.filieres) || []);
    const parId = new Map(tous.map(x => [x.id, x]));
    const ok = x => ['oui', 'oui_concours', 'oui_condition'].includes(x.verdict);
    const rangOk = x => ['oui', 'oui_concours'].includes(x.verdict) ? 0 : 1;
    const nomDe = x => (x.universite || x.ecole) + ' : ' + x.filiere;
    const choix = (Array.isArray(e.choix_filieres) ? e.choix_filieres : []).filter(Boolean).slice(0, MAX_CHOIX);
    const pris = new Set(choix);
    const lignes = choix.map(id => {
      const src = DATA.universites.find(u => idSup(u) === id) || DATA.grandes_ecoles.find(g => idSup(g) === id);
      if (!src) return null;
      const it = parId.get(id);
      const base = { id, nom: (src.univ || src.ecole) + ' : ' + (src.nom || src.filiere), domaine: src.domaine };
      if (!it) return Object.assign(base, { verdict: 'non', raison: FERME_SUP[id[0]] });
      const r = Object.assign(base, { verdict: it.verdict, motifs: it.motifs });
      const bloque = (it.motifs || []).find(m => m.type === 'bloque');
      if (bloque) r.raison = bloque.texte;
      else if ((it.motifs || []).length) r.raison = it.motifs.map(m => m.texte).join(' ');
      if (!ok(it)) r.alternatives = tous.filter(x => x.domaine === src.domaine && ok(x) && !pris.has(x.id))
        .sort((a, b) => rangOk(a) - rangOk(b)).slice(0, 3).map(x => ({ id: x.id, nom: nomDe(x), verdict: x.verdict }));
      return r;
    }).filter(Boolean);
    // « Je ne sais pas » : les domaines où l'élève a le plus de filières ouvertes.
    const domaines = DOMAINES.map(d => {
      const f = tous.filter(x => x.domaine === d && ok(x)).sort((a, b) => rangOk(a) - rangOk(b));
      return { domaine: d, n_ouvertes: f.length, exemples: f.slice(0, 3).map(nomDe) };
    }).filter(d => d.n_ouvertes).sort((a, b) => b.n_ouvertes - a.n_ouvertes);
    return { max: MAX_CHOIX, choix: lignes, n_eligibles: lignes.filter(ok).length, domaines_ouverts: domaines };
  }

  // ---------- Terminale avec BAC : options par établissement public ----------
  // Gratuit : le nombre de filières ouvertes et un exemple. Payant : la liste complète avec les raisons.
  function parEtablissement(options) {
    const univ = options.find(o => o.option === O.univ), ge = options.find(o => o.option === O.ge);
    const ok = x => ['oui', 'oui_concours', 'oui_condition'].includes(x.verdict);
    const RG = { oui: 0, oui_concours: 0, oui_condition: 1, a_completer: 2, non_recommande: 3, non: 4, ferme: 5 };
    const grouper = (liste, cle, type) => {
      const m = new Map();
      for (const f of liste || []) { const k = f[cle]; if (!m.has(k)) m.set(k, []); m.get(k).push(f); }
      return [...m].map(([etab, fs]) => {
        const tri = fs.slice().sort((a, b) => RG[a.verdict] - RG[b.verdict]);
        const ouvertes = tri.filter(ok);
        return {
          etab, type, n_ouvertes: ouvertes.length, n_total: fs.length,
          exemple: ouvertes[0] ? ouvertes[0].filiere : null,
          filieres: tri.map(f => {
            const b = (f.motifs || []).find(m => m.type === 'bloque');
            return { filiere: f.filiere, domaine: f.domaine, verdict: f.verdict, raison: b ? b.texte : (f.motifs || []).map(m => m.texte).join(' ') || null };
          })
        };
      });
    };
    const ouvert = o => o && o.verdict !== 'ferme' && !o.sous_le_niveau;
    const out = [];
    if (ouvert(univ)) out.push(...grouper(univ.filieres_publiques, 'universite', 'Université publique'));
    if (ouvert(ge)) out.push(...grouper(ge.filieres, 'ecole', 'Grande école publique'));
    if (!out.length) return null;
    return { etablissements: out, prives: { recommandes: [], note: "3 établissements privés selon tes familles : liste des établissements privés à recevoir." } };
  }

  // Options où l'accès se fait par concours : « Oui » devient « Oui, soumis à concours ».
  const PAR_CONCOURS = [O.btConcours, O.btsConcours, O.bac, O.ensoa, O.lea, O.bepc, O.ctaa, O.sansBepc, O.ge];
  // Ce qu'il faut remplir pour un diagnostic complet (notes, informations manquantes).
  function aCompleter(options) {
    const t = new Set();
    const prendre = m => (m || []).filter(x => x.type === 'manque').forEach(x => t.add(x.texte));
    for (const o of options) {
      if (o.verdict === 'ferme' || o.sous_le_niveau) continue;
      prendre(o.motifs);
      for (const k of ['concours', 'filieres', 'filieres_publiques', 'lycees', 'series']) (o[k] || []).forEach(x => prendre(x.motifs));
    }
    // Les notes manquantes sont réunies en une seule ligne.
    const notes = new Set(), autres = [];
    for (const x of t) {
      const m = x.match(/^Notes(?: du BAC)? manquantes : (.*)\.$/);
      if (m) m[1].split(',').map(y => y.trim()).filter(Boolean).forEach(y => notes.add(y));
      else autres.push(x);
    }
    const NOMS = { FRANCAIS: 'Français', SVT: 'SVT', LV1: 'LV1', LV2: 'LV2', HISTOIRE_GEO: 'Histoire-géo', MATHS: 'Maths', svt: 'SVT' };
    const joli = y => { if (NOMS[y]) return NOMS[y]; const z = y.replace(/_/g, ' ').toLowerCase(); return z.charAt(0).toUpperCase() + z.slice(1); };
    const sansDerive = autres.filter(x => !/non calculé/.test(x));
    autres.length = 0; autres.push(...sansDerive);
    return (notes.size ? ['Notes à remplir : ' + [...notes].map(joli).join(', ') + '.'] : []).concat(autres);
  }
  // Profil 16 (BT obtenu) : une option non éligible devient fermée, une filière ou un concours non éligible disparaît de la liste.
  // 18 déc. 12:41 (sa décision) : textes des démarches. ETFP = enseignement technique et formation professionnelle.
  const DEMARCHE_ETFP = 'Inscription sur la plateforme ERSYS, dépôt du dossier à la direction régionale la plus proche.';
  const DEMARCHE_CONCOURS = "Prendre attache avec l'établissement pour l'inscription et le dépôt du dossier, ou suivre les communiqués d'ouverture du concours.";
  // 18 déc. (sa décision) : profils 16 (BT) et 17 (CAP), résultat en tableau Options | Conditions, sans mentions oui / soumis à concours.
  const EN_TABLEAU = n => (n >= 1 && n <= 18); // 14:15 : BAC technique (18) aussi // 13:53 : seconde ou première (5, 6) ; 14:08 : terminale (7 à 14) // 18 déc. (sa décision) : 5e/4e (12:47) puis 3ème (12:55) aussi en tableau
  const DEMARCHE_ORIENT = "Tu es éligible à l'orientation, suis la procédure énoncée par la DOB.";
  // 18 déc. 14:08 : texte proposé par moi pour l'université, à valider.
  const DEMARCHE_UNIV = "Préinscription en ligne pour l'orientation des nouveaux bacheliers, selon ta série et tes notes du BAC ; suis les communiqués du ministère de l'Enseignement supérieur.";
  const NOM_MAT = { FRANCAIS: 'français', MATHS: 'maths', PHYSIQUE: 'physique', SVT: 'SVT', ANGLAIS: 'anglais', PHILOSOPHIE: 'philosophie', HISTOIRE_GEO: 'histoire-géo', LV1: 'LV1', LV2: 'LV2', ALLEMAND: 'allemand', ESPAGNOL: 'espagnol', ARTS_PLASTIQUES: 'arts plastiques', MUSIQUE: 'musique', ECONOMIE: 'économie', CHIMIE: 'chimie', SPECIALITE: 'spécialité' };
  function tableauFp(options, n) {
    const par = new Map(options.map(o => [o.option, o]));
    const ouvert = k => { const o = par.get(k); return o && o.verdict !== 'ferme' ? o : null; };
    const notesManq = t => { const x = t.match(/^Notes(?: du BAC)? manquantes : (.*?)\.?$/); return x ? 'notes à saisir : ' + x[1].split(',').map(y => NOM_MAT[y.trim()] || y.trim()).join(', ') : null; };
    const precision = m => notesManq(m.texte) ? notesManq(m.texte) : /(\d+) ans au moins/.test(m.texte) ? `à partir de ${m.texte.match(/(\d+) ans au moins/)[1]} ans` : /;[^;]*(vérifier|non précisé)/.test(m.texte) ? m.texte.split(';').pop().trim().replace(/\.$/, '') : /^Test d'aptitude/i.test(m.texte) ? "test d'aptitude à passer" : /même nom/i.test(m.texte) ? "BT proche de ton CAP, vérifie qu'il y donne accès" : /taille/i.test(m.texte) ? 'taille minimale exigée' : /aptitude/i.test(m.texte) ? 'aptitude physique exigée' : /BEPC/i.test(m.texte) ? 'BEPC exigé' : m.texte.replace(/\.$/, '');
    const precisions = ms => [...new Set((ms || []).filter(m => m.type !== 'ok').map(precision))];
    const items = (o, ks, nom) => [].concat(...ks.map(k => (o && o[k]) || [])).filter(x => x.verdict !== 'non' && x.verdict !== 'ferme').map(x => {
      const p = precisions(x.motifs);
      return p.length ? `${nom(x)} (${p.join(', ')})` : nom(x);
    });
    const lignes = [];
    const ligne = (option, conditions, demarche, l, note) => lignes.push(Object.assign({ option, conditions, demarche, items: l || [] }, note ? { note } : {}));
    if (n === 16) {
      const ge = ouvert(O.ge);
      const lg = items(ge, ['filieres'], x => `${x.ecole} : ${x.filiere}`);
      if (lg.length) ligne('Grandes écoles publiques', 'Par concours', DEMARCHE_CONCOURS, lg);
      const bo = ouvert(O.btsOrient), bc = ouvert(O.btsConcours);
      const lo = items(bo, ['filieres', 'autres_familles'], x => x.filiere), lc = items(bc, ['filieres', 'autres_familles'], x => x.filiere);
      const bts = [...new Set(lo.concat(lc))];
      if (bts.length) ligne('BTS', lc.length && lo.length ? 'Concours et orientation' : lc.length ? 'Par concours' : 'Par orientation', DEMARCHE_ETFP, bts, (bc && bc.note) || (bo && bo.note));
    }
    if (n === 17) {
      const l = items(ouvert(O.btConcours), ['filieres', 'autres_familles'], x => x.filiere);
      if (l.length) ligne('BT', 'Par concours', DEMARCHE_ETFP, l);
    }
    const ligneBt = () => {
      const bo = ouvert(O.btOrient), bc = ouvert(O.btConcours), bp = ouvert(O.btPrive);
      const ok = x => x.verdict !== 'non' && x.verdict !== 'ferme';
      const src = [bo, bc, bp].filter(Boolean);
      const nomBt = x => { const p = precisions(x.motifs); return p.length ? `${x.filiere} (${p.join(', ')})` : x.filiere; };
      const tous = [...new Set([].concat(...src.map(o => (o.filieres || []).concat(o.autres_familles || []).filter(ok).map(x => x.filiere))))];
      const parFam = src.some(o => o.tri_familles === 'tes 3 familles');
      const vus = new Set(), choix = [];
      for (const o of src) for (const x of (parFam ? (o.filieres || []) : (o.filieres || []).concat(o.autres_familles || [])).filter(ok)) if (!vus.has(x.filiere)) { vus.add(x.filiere); choix.push(nomBt(x)); }
      if (choix.length) {
        const orient = !!(bo || bp);
        const reste = tous.length - choix.length;
        const note = parFam
          ? `Ces BT te sont proposés à partir de tes choix de familles de métiers. ${orient ? 'Ils valent pour l\'orientation comme pour le concours. ' : ''}Les autres BT restent possibles${reste > 0 ? ` (${reste} de plus)` : ''}.`
          : `${orient ? 'Valables pour l\'orientation comme pour le concours. ' : ''}${(n >= 7 && n <= 14) || n === 18 ? '' : 'Choisis tes familles de métiers pour voir en premier les BT qui te correspondent.'}`.trim();
        ligne(parFam ? 'BT selon tes familles de métiers' : 'BT', orient ? 'Orientation et concours' : 'Par concours', DEMARCHE_ETFP, choix, note || undefined);
      }
    };
    const n3 = n >= 1 && n <= 4, nT = (n >= 7 && n <= 14) || n === 18, n56 = n === 5 || n === 6 || nT;
    if (nT) { // 18 déc. 14:08 (sa demande) : terminale, mêmes options en tableau
      const lu = items(ouvert(O.univ), ['filieres_publiques'], x => `${x.filiere} (${x.universite})`);
      if (lu.length) ligne('Université publique', 'Par orientation', DEMARCHE_UNIV, lu);
      const lg = items(ouvert(O.ge), ['filieres'], x => `${x.ecole} : ${x.filiere}`);
      if (lg.length) ligne('Grandes écoles publiques', 'Par concours', DEMARCHE_CONCOURS, lg);
      const bo = ouvert(O.btsOrient), bc = ouvert(O.btsConcours);
      const lo = items(bo, ['filieres', 'autres_familles'], x => x.filiere), lc = items(bc, ['filieres', 'autres_familles'], x => x.filiere);
      const bts = [...new Set(lo.concat(lc))];
      if (bts.length) ligne('BTS', lc.length && lo.length ? 'Orientation et concours' : lc.length ? 'Par concours' : 'Par orientation', DEMARCHE_ETFP, bts);
      const lb = items(ouvert(O.bac), ['concours'], x => x.nom);
      if (lb.length) ligne('Concours avec BAC', 'Par concours', DEMARCHE_CONCOURS, lb);
    }
    const SOUS = 'Sous ton niveau actuel, mais possible.';
    const sousNote = k => { const o = ouvert(k); return o && o.sous_le_niveau ? SOUS : undefined; };
    if (n3) { // 18 déc. 12:55 (sa décision) : niveau 3ème, mêmes options en tableau
      // 18 déc. 13:08 (sa demande) : type de seconde selon les bilans. Règle du moteur : écart (scientifique - littéraire) > 1 -> C, < -1 -> A, sinon A ou C.
      const fr = x => String(x).replace('.', ',');
      const so = ouvert(O.seconde), sp = ouvert(O.privee);
      const typeSec = (so || sp || {}).serie_suggeree;
      const bilans = o => o && o.bilan_litteraire !== null && o.bilan_litteraire !== undefined && o.bilan_scientifique !== null && o.bilan_scientifique !== undefined
        ? `Bilan scientifique ${fr(o.bilan_scientifique)}, bilan littéraire ${fr(o.bilan_litteraire)} : ${typeSec === 'C' ? 'les sciences sont nettement devant' : typeSec === 'A' ? 'les lettres sont nettement devant' : "écart d'un point au plus, les deux séries sont possibles"}.`
        : 'Bilans incomplets : remplis les notes pour savoir si c\'est la A ou la C.';
      if (so) ligne(`Seconde générale ${/incomplets/.test(typeSec) ? 'A ou C' : typeSec}`, 'Par orientation', DEMARCHE_ORIENT, [], bilans(so));
      const ex = items(ouvert(O.excellence), ['lycees'], x => x.series_possibles && x.series_possibles.length ? `${x.nom} (série ${x.series_possibles.join(' ou ')})` : x.nom);
      if (ex.length) ligne("Lycées d'excellence", 'Par orientation', DEMARCHE_ORIENT, ex);
      for (const [k, titre] of [[O.techG, 'Séries techniques G1, G2, AB, F2'], [O.techT, 'Séries techniques T1, T2, T3']]) {
        const l = items(ouvert(k), ['series'], x => x.serie);
        if (l.length) ligne(titre, 'Par orientation', DEMARCHE_ETFP, l);
      }
      if (sp) ligne(`Seconde au privé${typeSec && !/incomplets/.test(typeSec) ? ' ' + typeSec : ''}`, 'Inscription directe', "Prendre attache avec l'établissement privé pour l'inscription.");
      // 18 déc. 13:08 (sa décision) : une seule ligne BT (public, privé, orientation et concours : ce sont les mêmes BT),
      // proposés selon ses familles de métiers, sans exclure les autres.
      ligneBt();
      const lb = items(ouvert(O.bepc), ['concours'], x => x.nom);
      if (lb.length) ligne('Concours avec BEPC', 'Par concours', DEMARCHE_CONCOURS, lb);
      if (ouvert(O.lea)) ligne('LEA (lycée d\'enseignement artistique)', 'Par concours', DEMARCHE_CONCOURS);
    }
    if (n56) { // 18 déc. 13:53 (sa demande) : seconde ou première, mêmes options en tableau ; 14:08 terminale aussi
      const nb = lignes.length; ligneBt();
      if (lignes.length > nb && sousNote(O.btConcours)) lignes[lignes.length - 1].note = SOUS + (lignes[lignes.length - 1].note ? ' ' + lignes[lignes.length - 1].note : '');
      const lb = items(ouvert(O.bepc), ['concours'], x => x.nom);
      if (lb.length) ligne('Concours avec BEPC', 'Par concours', DEMARCHE_CONCOURS, lb, sousNote(O.bepc));
      if (ouvert(O.lea)) ligne('LEA (lycée d\'enseignement artistique)', 'Par concours', DEMARCHE_CONCOURS, [], sousNote(O.lea));
      const en = ouvert(O.ensoa);
      if (en) { const p = precisions(en.motifs); ligne('ENSOA (sous-officiers)', 'Par concours' + (p.length ? ', ' + p.join(', ') : ''), DEMARCHE_CONCOURS, [], sousNote(O.ensoa)); }
    }
    if (n === 15 || n3 || n56) { // CAP par concours = ETFP, sur sa propre ligne
      const sb = ouvert(O.sansBepc), cap = ((sb && sb.concours) || []).filter(x => /^CAP/.test(x.nom) && x.verdict !== 'non' && x.verdict !== 'ferme');
      if (cap.length) ligne('CAP (lycées professionnels, centres des métiers)', 'Par concours', DEMARCHE_ETFP, [], ((n3 || n56) && sb.sous_le_niveau ? SOUS + ' ' : '') + 'Avec le certificat de scolarité ou le bulletin de fin de 5ème.');
    }
    if (n3 || n56) {
      const l = items(ouvert(O.sansBepc), ['concours'], x => x.nom).filter(x => !/^CAP/.test(x));
      if (l.length) ligne('Concours sans BEPC', 'Par concours', DEMARCHE_CONCOURS, l, sousNote(O.sansBepc));
      if (ouvert(O.ctaa)) ligne('CTAA, CRAMA (arts)', 'Par concours', DEMARCHE_CONCOURS, ['CTAA Bingerville', 'CRAMA Abengourou'], sousNote(O.ctaa));
      if (ouvert(O.reprise)) ligne('Reprise de la 3ème au public', 'En dernier recours', "Prendre attache avec ton établissement.");
      if (ouvert(O.appr)) ligne('Apprentissage, auto-emploi', 'Accès libre, ni concours ni orientation', '', [], sousNote(O.appr));
      return lignes;
    }
    for (const [k, titre] of [[O.sansBepc, 'Concours sans BEPC'], [O.bepc, 'Concours avec BEPC'], [O.bac, 'Concours avec BT']]) {
      const l = items(ouvert(k), ['concours'], x => x.nom).filter(x => !(n === 15 && /^CAP/.test(x)));
      // 18 déc. 16:18 (son document) : catégorie B ou C avec le BT
      if (l.length) ligne(titre, 'Par concours', DEMARCHE_CONCOURS, l, n === 16 && k === O.bac ? 'Le BT donne accès aux concours de catégorie B ou C : tu es recruté au grade du concours réussi.' : undefined);
    }
    if (n === 15 && ouvert(O.ctaa)) ligne('CTAA, CRAMA (arts)', 'Par concours', DEMARCHE_CONCOURS, ['CTAA Bingerville', 'CRAMA Abengourou']);
    const en = ouvert(O.ensoa);
    if (en) { const p = precisions(en.motifs); ligne('ENSOA (sous-officiers)', 'Par concours' + (p.length ? ', ' + p.join(', ') : ''), DEMARCHE_CONCOURS); }
    if (ouvert(O.appr)) ligne('Apprentissage, auto-emploi', 'Accès libre, ni concours ni orientation', '');
    return lignes;
  }
  function masquerNonEligibles(options) {
    for (const o of options) {
      if (o.verdict === 'ferme') continue;
      if (o.verdict === 'non') { o.verdict = 'ferme'; o.non_eligible = true; continue; }
      for (const k of ['concours', 'filieres', 'autres_familles', 'filieres_publiques', 'lycees', 'series']) if (Array.isArray(o[k])) o[k] = o[k].filter(x => x.verdict !== 'non');
    }
  }
  function diagnostiquer(e) {
    const prof = situer(e);
    if (([15, 16, 17].includes(prof.n) || (prof.n >= 7 && prof.n <= 14) || prof.n === 18) && e.familles) { e = Object.assign({}, e); delete e.familles; } // 18 déc. (sa décision) : BT puis CAP obtenu, plus de familles de métiers
    const ctx = { prof, age: ageAu31Dec(e), M: moyennes(e), niveau: niveauEleve(e) };
    const options = OPTIONS.map(option => {
      const c = caseGrille(option, prof);
      if (c === 'Fermé') return { option, grille: c, verdict: 'ferme', motifs: [] };
      const r = evaluer(option, e, ctx);
      const out = Object.assign({ option, grille: c }, r);
      if (PAR_CONCOURS.includes(option)) { // 18 déc. 12:35 (sa décision) : grandes écoles par concours seulement, BT compris
        const cc = x => { if (x && x.verdict === 'oui') x.verdict = 'oui_concours'; };
        cc(out);
        for (const k of ['concours', 'filieres', 'autres_familles', 'filieres_publiques']) (out[k] || []).forEach(cc);
      }
      if (OK(out.verdict) && NIVEAU_REQUIS[option] < ctx.niveau) {
        out.sous_le_niveau = true;
        out.message = MSG_SOUS_NIVEAU;
      }
      return out;
    });
    if (EN_TABLEAU(prof.n) && !e.voir_non_eligibles) masquerNonEligibles(options); // voir_non_eligibles : tests seulement, pour contrôler les motifs // 18 déc. (sa décision) : ne plus afficher les choix non éligibles (BT, puis CAP)
    const sup = parEtablissement(options);
    let manque = aCompleter(options);
    if (EN_TABLEAU(prof.n)) manque = manque.filter(x => !/taille|aptitude/i.test(x)); // 18 déc. : plus demandées au BT ni au CAP
    return Object.assign({ profil: prof, a_completer: manque, niveau: ctx.niveau, age_au_31_decembre: ctx.age, annee_reference: anneeReference(e), moyennes: ctx.M, synthese: synthese(ctx, options), par_etablissement: sup, lecture: lecture(ctx), options }, EN_TABLEAU(prof.n) ? { tableau: tableauFp(options, prof.n) } : {});
  }

  // Contenu des 13 familles : les filières de formation professionnelle de chacune, pour aider l'élève à choisir.
  function famillesMetiers() {
    const ordre = { CAP: 0, BT: 1, BTS: 2 };
    return Object.keys(RIASEC).map(famille => {
      const par = new Map();
      for (const v of DATA.formation_pro.filter(x => x.famille === famille)) {
        const k = norm(v.specialite);
        const d = par.get(k) || { nom: v.specialite, diplomes: [] };
        for (const dip of String(v.diplome).split('/')) if (!d.diplomes.includes(dip)) d.diplomes.push(dip);
        par.set(k, d);
      }
      const filieres = [...par.values()].map(f => Object.assign(f, { diplomes: f.diplomes.sort((a, b) => (ordre[a] ?? 9) - (ordre[b] ?? 9)) }))
        .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
      return { famille, riasec: RIASEC[famille], filieres };
    });
  }
  // Terminale avec BAC : les familles sont les 11 domaines du supérieur (université, grandes écoles, BTS).
  function famillesSup() {
    return (DATA.domaines_sup || []).map(famille => {
      const par = new Map();
      const add = (nom, etab) => { const k = norm(nom); const x = par.get(k) || { nom, diplomes: [] }; if (!x.diplomes.includes(etab)) x.diplomes.push(etab); par.set(k, x); };
      for (const u of DATA.universites.filter(x => x.domaine === famille)) add(u.nom, u.univ);
      for (const g of DATA.grandes_ecoles.filter(x => x.domaine === famille)) add(g.filiere, g.ecole);
      for (const v of DATA.formation_pro.filter(x => x.domaine === famille)) add(v.specialite, 'BTS');
      return { famille, filieres: [...par.values()].sort((a, b) => a.nom.localeCompare(b.nom, 'fr')) };
    });
  }
  const FAMILLES_SUP_AIDE = "Choisis 3 familles de formation, de la plus à la moins souhaitée. Ce choix sert à te suggérer des BTS et des établissements privés proches de tes goûts ; ouvre une famille pour voir ses filières (université, grande école ou BTS).";
  const FAMILLES_AIDE = "Choisis 3 familles de métiers, de la plus à la moins souhaitée. Ce choix sert à sélectionner les filières de formation professionnelle (CAP, BT, BTS) adaptées pour toi ; ouvre une famille pour voir ses filières.";

  return { diagnostiquer, situer, moyennes, niveauEleve, serieCompatible, famillesMetiers, aideFamilles: FAMILLES_AIDE, filieresSup, maxChoix: MAX_CHOIX, famillesSup, aideFamillesSup: FAMILLES_SUP_AIDE };
}

const api = { createEngine, serieCompatible };
if (typeof module !== 'undefined' && module.exports) module.exports = api;
else root.OrimetierMoteur = api;
})(typeof window !== 'undefined' ? window : this);
