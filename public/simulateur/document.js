/* ORIMETIER — document imprimable et PDF des résultats du simulateur (25 déc. 2026, sa demande).
 * Logique de mise en page seule : la page simulateur.html construit le « modèle » et appelle ces fonctions.
 * modele = { eleve, profil, niveau, date, ref, rubriques: [{ titre, demarche, lignes: [], note }], lexique: [[sigle, sens]] }
 */
(function (root) {
  'use strict';
  var VERT = '#14513a', ORANGE = '#ff7a1a', SLOGAN = 'Choisissez votre avenir';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var LOGO = '<svg width="44" height="44" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="none" stroke="' + VERT + '" stroke-width="3"/><circle cx="24" cy="24" r="14" fill="none" stroke="' + ORANGE + '" stroke-width="2"/><polygon points="24,9 29,24 24,39 19,24" fill="' + VERT + '"/><polygon points="24,9 29,24 19,24" fill="' + ORANGE + '"/></svg>';

  // Poids approximatif d'une rubrique, pour répartir les rubriques sur deux colonnes équilibrées.
  function poids(r) { var p = 2.2 + (r.demarche ? Math.ceil(r.demarche.length / 55) : 0) + (r.note ? Math.ceil(r.note.length / 55) : 0); (r.lignes || []).forEach(function (l) { p += Math.ceil(String(l).length / 48); }); return p; }
  function deuxColonnes(R) {
    var total = R.reduce(function (s, r) { return s + poids(r); }, 0), g = [], d = [], acc = 0;
    R.forEach(function (r) { (acc < total / 2 ? g : d).push(r); acc += poids(r); });
    return [g, d];
  }
  function rubriqueHtml(r) {
    return '<section class="pd-rub"><h3>' + esc(r.titre) + '</h3>' + (r.demarche ? '<p class="pd-dem">' + esc(r.demarche) + '</p>' : '')
      + (r.lignes && r.lignes.length ? '<ul>' + r.lignes.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '')
      + (r.note ? '<p class="pd-dem">' + esc(r.note) + '</p>' : '') + '</section>';
  }
  function html(m) {
    var c = deuxColonnes(m.rubriques || []);
    return '<div class="pd-band"></div><div class="pd-tete"><div class="pd-logo">' + LOGO + '<div><div class="pd-nom">ORI<span>METIER</span></div><div class="pd-slogan">' + esc(SLOGAN) + '</div></div></div>'
      + '<div class="pd-titre">Mes options d\'orientation</div></div>'
      + '<div class="pd-eleve"><div><b>Élève :</b> ' + esc(m.eleve || '') + '</div><div><b>Profil :</b> ' + esc(m.profil || '') + '</div>'
      + (m.niveau ? '<div><b>' + esc(m.niveauLib || 'Série') + ' :</b> ' + esc(m.niveau) + '</div>' : '') + '<div><b>Date :</b> ' + esc(m.date || '') + '</div><div><b>Réf. :</b> ' + esc(m.ref || '') + '</div></div>'
      + '<div class="pd-cols"><div>' + c[0].map(rubriqueHtml).join('') + '</div><div>' + c[1].map(rubriqueHtml).join('') + '</div></div>'
      + (m.lexique && m.lexique.length ? '<div class="pd-lex"><h4>Signification des sigles</h4><p>' + m.lexique.map(function (x) { return '<b>' + esc(x[0]) + '</b> : ' + esc(x[1]); }).join(' · ') + '</p></div>' : '')
      + '<div class="pd-pied"><div>Document établi par ORIMETIER · orimetier.com · Réf. ' + esc(m.ref || '') + '</div><div class="pd-sig">@powered by gnienewoki</div></div>';
  }

  // ---------- PDF (jsPDF, texte vectoriel) ----------
  // Les polices de base du PDF ne connaissent que l'alphabet latin courant : on remplace les quelques signes qu'elles ignorent.
  function latin(s) {
    return String(s == null ? '' : s).replace(/[\u2018\u2019\u02BC]/g, "'").replace(/[\u201C\u201D\u00AB\u00BB]/g, '"').replace(/[\u2013\u2014]/g, '-').replace(/\u2026/g, '...')
      .replace(/\u2265/g, '>=').replace(/\u2264/g, '<=').replace(/[\u2192\u2794]/g, '->').replace(/\u0153/g, 'oe').replace(/\u0152/g, 'OE').replace(/[\u00A0\u202F\u2009]/g, ' ')
      .replace(/[^\u0000-\u00FF]/g, '');
  }
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function logoPdf(doc, x, y, r) { // la boussole du site, dessinée en vecteurs (centre x, y ; rayon r)
    var k = r / 21, V = rgb(VERT), O = rgb(ORANGE);
    doc.setLineWidth(3 * k * 0.6); doc.setDrawColor(V[0], V[1], V[2]); doc.circle(x, y, 21 * k, 'S');
    doc.setLineWidth(2 * k * 0.6); doc.setDrawColor(O[0], O[1], O[2]); doc.circle(x, y, 14 * k, 'S');
    doc.setFillColor(V[0], V[1], V[2]); doc.triangle(x, y - 15 * k, x + 5 * k, y, x, y + 15 * k, 'F'); doc.triangle(x, y - 15 * k, x - 5 * k, y, x, y + 15 * k, 'F');
    doc.setFillColor(O[0], O[1], O[2]); doc.triangle(x, y - 15 * k, x + 5 * k, y, x - 5 * k, y, 'F');
  }
  function pdf(jsPDF, m) {
    var doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
    var W = 210, H = 297, MG = 12, GAP = 6, CW = (W - 2 * MG - GAP) / 2, BAS = H - 18, V = rgb(VERT), O = rgb(ORANGE);
    var y, col, x0, haut;
    function teteCourte() { // pages suivantes : bandeau fin
      doc.setFillColor(V[0], V[1], V[2]); doc.rect(0, 0, W, 3, 'F'); doc.setFillColor(O[0], O[1], O[2]); doc.rect(0, 3, W, 1, 'F');
      logoPdf(doc, MG + 4, 11, 4); doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(V[0], V[1], V[2]); doc.text('ORI', MG + 10, 12.5);
      doc.setTextColor(O[0], O[1], O[2]); doc.text('METIER', MG + 10 + doc.getTextWidth('ORI'), 12.5);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(90, 100, 95); doc.text(latin('Mes options d\'orientation - ' + (m.eleve || '')), W - MG, 12.5, { align: 'right' });
      return 19;
    }
    // Première page : en-tête complet
    doc.setFillColor(V[0], V[1], V[2]); doc.rect(0, 0, W, 5, 'F'); doc.setFillColor(O[0], O[1], O[2]); doc.rect(0, 5, W, 1.5, 'F');
    logoPdf(doc, MG + 7, 19, 7);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.setTextColor(V[0], V[1], V[2]); doc.text('ORI', MG + 17, 19.5);
    doc.setTextColor(O[0], O[1], O[2]); doc.text('METIER', MG + 17 + doc.getTextWidth('ORI'), 19.5);
    doc.setFont('helvetica', 'italic'); doc.setFontSize(9.5); doc.setTextColor(V[0], V[1], V[2]); doc.text(latin(SLOGAN), MG + 17, 25);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text(latin('Mes options d\'orientation'), W - MG, 20, { align: 'right' });
    // Bloc élève
    var lignesEl = [['Élève', m.eleve || ''], ['Profil', m.profil || '']].concat(m.niveau ? [[m.niveauLib || 'Série', m.niveau]] : []).concat([['Date', m.date || ''], ['Réf.', m.ref || '']]);
    doc.setFontSize(9); var hEl = 0, txtEl = lignesEl.map(function (l) { var t = doc.splitTextToSize(latin(l[1]), W - 2 * MG - 30); hEl += t.length * 4.2; return [l[0], t]; });
    doc.setFillColor(241, 247, 243); doc.setDrawColor(225, 233, 227); doc.roundedRect(MG, 31, W - 2 * MG, hEl + 5, 2, 2, 'FD');
    y = 35.5; txtEl.forEach(function (l) { doc.setFont('helvetica', 'bold'); doc.setTextColor(V[0], V[1], V[2]); doc.text(latin(l[0] + ' :'), MG + 4, y); doc.setFont('helvetica', 'normal'); doc.setTextColor(28, 42, 35); doc.text(l[1], MG + 26, y); y += l[1].length * 4.2; });
    haut = 31 + hEl + 5 + 6; y = haut; col = 0; x0 = MG;
    function place(h) { // place un bloc de hauteur h dans la colonne courante, sinon passe à la colonne / page suivante
      if (y + h <= BAS) return;
      if (col === 0) { col = 1; x0 = MG + CW + GAP; y = haut; } else { doc.addPage(); haut = teteCourte(); y = haut; col = 0; x0 = MG; }
    }
    (m.rubriques || []).forEach(function (r) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(10); var tT = doc.splitTextToSize(latin(r.titre), CW);
      doc.setFont('helvetica', 'italic'); doc.setFontSize(7.5); var tD = r.demarche ? doc.splitTextToSize(latin(r.demarche), CW) : [];
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); var L = (r.lignes || []).map(function (l) { return doc.splitTextToSize(latin(l), CW - 3.5); });
      var hTete = tT.length * 4.4 + tD.length * 3.3 + 1.5, h1 = L.length ? L[0].length * 3.7 : 0;
      place(hTete + h1);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(V[0], V[1], V[2]); doc.text(tT, x0, y + 3.2); y += tT.length * 4.4;
      doc.setDrawColor(O[0], O[1], O[2]); doc.setLineWidth(0.4); doc.line(x0, y - 0.6, x0 + 14, y - 0.6);
      if (tD.length) { doc.setFont('helvetica', 'italic'); doc.setFontSize(7.5); doc.setTextColor(91, 103, 95); doc.text(tD, x0, y + 2.6); y += tD.length * 3.3; }
      y += 1.5;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(28, 42, 35);
      L.forEach(function (t) { var h = t.length * 3.7; place(h); doc.setFillColor(O[0], O[1], O[2]); doc.circle(x0 + 1, y + 1.6, 0.55, 'F'); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(28, 42, 35); doc.text(t, x0 + 3.5, y + 2.6); y += h; });
      if (r.note) { doc.setFont('helvetica', 'italic'); doc.setFontSize(7.5); var tN = doc.splitTextToSize(latin(r.note), CW); place(tN.length * 3.3); doc.setTextColor(91, 103, 95); doc.text(tN, x0, y + 2.6); y += tN.length * 3.3; }
      y += 3;
    });
    if (m.lexique && m.lexique.length) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9); place(8); doc.setTextColor(V[0], V[1], V[2]); doc.text(latin('Signification des sigles'), x0, y + 3); y += 5.5;
      m.lexique.forEach(function (s) {
        doc.setFontSize(7.2); doc.setFont('helvetica', 'normal'); var t = doc.splitTextToSize(latin(s[0] + ' : ' + s[1]), CW); var h = t.length * 3.1; place(h);
        doc.setTextColor(60, 70, 65); doc.text(t, x0, y + 2.4); y += h;
      });
    }
    // Pied de page sur chaque page
    var n = doc.getNumberOfPages();
    for (var i = 1; i <= n; i++) {
      doc.setPage(i); doc.setDrawColor(225, 233, 227); doc.setLineWidth(0.3); doc.line(MG, H - 14, W - MG, H - 14);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(91, 103, 95);
      doc.text(latin('Document établi par ORIMETIER · orimetier.com · Réf. ' + (m.ref || '')), MG, H - 10);
      doc.text('Page ' + i + ' / ' + n, W - MG, H - 10, { align: 'right' });
      doc.setFontSize(6); doc.setTextColor(170, 178, 173); doc.text('@powered by gnienewoki', W / 2, H - 6, { align: 'center' });
    }
    return doc;
  }
  var api = { html: html, pdf: pdf, latin: latin, deuxColonnes: deuxColonnes, SLOGAN: SLOGAN };
  root.OrimetierDoc = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
