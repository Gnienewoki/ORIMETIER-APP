/* Calcul de la moyenne de dossier INP-HB (bacheliers de l'année).
 * Formules reprises du calculateur Excel « Calcul-moyenne-dossier-INPHB.xlsx » (fourni le 24 déc. 2026).
 * Logique pure, sans DOM : elle pourra passer telle quelle côté serveur avec le paiement.
 *   MC  = (2nde x2 + 1ère x3 + Tle x5) / 10          (moyenne de classe, par matière)
 *   MGM = (MC + BAC x3) / 4                            (moyenne générale par matière)
 *   MG  = moyenne pondérée des MGM, selon le concours  (moyenne générale du concours)
 * Seuil : MG >= 13 -> conseiller de postuler au concours.
 */
(function (root) {
  'use strict';
  var SEUIL = 13;
  var MATIERES = {
    MATHS: 'Mathématiques', PHYSIQUE: 'Physique', FRANCAIS: 'Français', ANGLAIS: 'Anglais',
    SVT: 'SVT', MT: 'Matière technique de ta spécialité', ECO: 'Sciences économiques'
  };
  // c = coefficients par matière ; nom = nom complet ; confirmer = sigle à confirmer sur le communiqué officiel
  var GAE_FCA = { id: 'gae_fca', cycle: 'Cycle court', sigle: 'GAE / FCA', nom: "Gestion et Administration des Entreprises (GAE) ou Finance, Comptabilité et Assurance (FCA), à l'ESCAE", confirmer: true };
  var DTS = { id: 'dts', cycle: 'Cycle court', sigle: 'DTS', nom: "Diplôme de Technicien Supérieur (DTS) : École Supérieure d'Industrie (ESI), Génie Civil (ESTP), Mines et Géologie (ESMG), Technicien Supérieur en Aéronautique (TS Aéro)", confirmer: true };
  var TSA = { id: 'tsa', cycle: 'Cycle court', sigle: 'TSA', nom: "Technicien Supérieur en Agriculture (TSA), à l'ESA", confirmer: true };
  var PCSI = { id: 'pcsi', cycle: 'Cycle long', sigle: 'PCSI', nom: "Prépa PCSI (Physique, Chimie et Sciences de l'Ingénieur)" };
  var BCPST = { id: 'bcpst', cycle: 'Cycle long', sigle: 'BCPST', nom: 'Prépa BCPST (Biologie, Chimie, Physique et Sciences de la Terre)' };
  var ECG = { id: 'ecg', cycle: 'Cycle long', sigle: 'ECG', nom: 'Prépa ECG (Économique et Commerciale, voie Générale)' };
  var MPSI = { id: 'mpsi', cycle: 'Cycle long', sigle: 'MPSI', nom: "Prépa MPSI (Mathématiques, Physique et Sciences de l'Ingénieur)" };
  var MPSI_PCSI = { id: 'mpsi_pcsi', cycle: 'Cycle long', sigle: 'MPSI / PCSI', nom: "Prépa MPSI ou PCSI (Mathématiques ou Physique, Chimie, et Sciences de l'Ingénieur)" };
  var FCA = { id: 'fca', cycle: 'Cycle court', sigle: 'FCA', nom: "Finance, Comptabilité et Assurance (FCA), à l'ESCAE", confirmer: false };
  var GAE = { id: 'gae', cycle: 'Cycle court', sigle: 'GAE', nom: "Gestion et Administration des Entreprises (GAE), à l'ESCAE", confirmer: true };
  function avec(base, c) { var o = {}; for (var k in base) o[k] = base[k]; o.c = c; return o; }

  var CD = [
    avec(GAE_FCA, { FRANCAIS: 2, ANGLAIS: 2, MATHS: 3 }),
    avec(DTS, { FRANCAIS: 1, ANGLAIS: 1, MATHS: 2, PHYSIQUE: 2 }),
    avec(TSA, { FRANCAIS: 1, ANGLAIS: 1, MATHS: 2, PHYSIQUE: 2, SVT: 2 }),
    avec(PCSI, { FRANCAIS: 1, ANGLAIS: 1, MATHS: 4, PHYSIQUE: 4 }),
    avec(BCPST, { FRANCAIS: 1, ANGLAIS: 1, MATHS: 3, PHYSIQUE: 3, SVT: 3 }),
    avec(ECG, { FRANCAIS: 3, ANGLAIS: 3, MATHS: 5 })
  ];
  var EF_DTS = avec(DTS, { FRANCAIS: 1, ANGLAIS: 1, MATHS: 2, PHYSIQUE: 2, MT: 3 });
  var SERIES = {
    C: CD.concat([avec(MPSI, { FRANCAIS: 1, ANGLAIS: 1, MATHS: 4, PHYSIQUE: 4 })]),
    D: CD,
    B: [avec(GAE_FCA, { FRANCAIS: 2, ANGLAIS: 2, MATHS: 3, ECO: 3 }), avec(ECG, { FRANCAIS: 3, ANGLAIS: 3, MATHS: 5, ECO: 5 })],
    E: [EF_DTS, avec(MPSI_PCSI, { FRANCAIS: 1, ANGLAIS: 1, MATHS: 4, PHYSIQUE: 4, MT: 2 })],
    F1: [EF_DTS], F2: [EF_DTS], F3: [EF_DTS], F4: [EF_DTS], F7: [EF_DTS],
    G2: [avec(FCA, { FRANCAIS: 2, ANGLAIS: 2, MATHS: 3, MT: 3 })],
    A1: [avec(GAE, { FRANCAIS: 2, ANGLAIS: 2, MATHS: 3 }), avec(ECG, { FRANCAIS: 3, ANGLAIS: 3, MATHS: 5 })],
    A2: [avec(GAE, { FRANCAIS: 2, ANGLAIS: 2, MATHS: 3 })]
  };

  function concoursPour(serie) { return SERIES[serie] || []; }
  function matieresPour(serie) {
    var vu = {}, l = [];
    concoursPour(serie).forEach(function (c) { Object.keys(c.c).forEach(function (m) { if (!vu[m]) { vu[m] = 1; l.push(m); } }); });
    var ordre = ['MATHS', 'PHYSIQUE', 'SVT', 'MT', 'ECO', 'FRANCAIS', 'ANGLAIS'];
    return l.sort(function (a, b) { return ordre.indexOf(a) - ordre.indexOf(b); });
  }
  function ok(x) { return typeof x === 'number' && isFinite(x) && x >= 0 && x <= 20; }
  // notes = { MATHS: { s: 2nde, p: 1ère, t: Tle, bac: note BAC }, ... }
  function mgm(n) {
    if (!n || !ok(n.s) || !ok(n.p) || !ok(n.t) || !ok(n.bac)) return null;
    var mc = (n.s * 2 + n.p * 3 + n.t * 5) / 10;
    return (mc + n.bac * 3) / 4;
  }
  function calculer(serie, notes) {
    notes = notes || {};
    var M = {};
    matieresPour(serie).forEach(function (m) { M[m] = mgm(notes[m]); });
    return concoursPour(serie).map(function (c) {
      var manque = [], s = 0, w = 0;
      Object.keys(c.c).forEach(function (m) { if (M[m] === null) manque.push(m); else { s += M[m] * c.c[m]; w += c.c[m]; } });
      var mg = manque.length ? null : s / w;
      return { id: c.id, cycle: c.cycle, sigle: c.sigle, nom: c.nom, confirmer: !!c.confirmer, mg: mg, conseil: mg !== null && mg >= SEUIL, manque: manque };
    });
  }
  root.OrimetierInphb = { SEUIL: SEUIL, MATIERES: MATIERES, concoursPour: concoursPour, matieresPour: matieresPour, mgm: mgm, calculer: calculer };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.OrimetierInphb;
})(typeof window !== 'undefined' ? window : globalThis);
