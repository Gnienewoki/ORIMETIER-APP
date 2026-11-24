// Écoles d'excellence (onglet de la page Enseignement Général, cf. general.js).
// Seules les conditions d'admission sont ici : nom, ville et quartier de chaque lycée
// viennent de la table etablissements (recherche par id). Ni adresse, ni téléphone, ni URL.
// Référence : arrêté n° 0033/MENA/DOB du 23 juillet 2021.

// Conditions communes aux cinq lycées (affichées une seule fois, en tête de l'onglet).
const EXCELLENCE_COMMUNES = {
  criteres: [
    "Accès par orientation directe de la Commission Nationale d'Orientation à l'issue de la 3e",
    "Nationalité ivoirienne",
    "Titulaire du BEPC",
    "Aucun redoublement durant tout le premier cycle",
    "16 ans au plus au 31 décembre de l'année en cours",
  ],
  cumulatif: "Les critères sont cumulatifs.",
  reference: "Arrêté n° 0033/MENA/DOB du 23 juillet 2021",
};

// public : 'mixte' (filles et garçons) ou 'filles' (filles uniquement).
const EXCELLENCE_LYCEES = [
  { // Lycée d'Excellence Alassane Ouattara de Grand-Bassam
    id: 'id1786276859195713',
    public: 'mixte',
    conditions: [
      "Moyenne générale annuelle ≥ 14/20",
      "Moyenne d'orientation ≥ 14/20",
      "Bilan scientifique ≥ 14/20",
      "Bilan littéraire ≥ 12/20",
    ],
    note: "Admission au mérite, dans la limite des places disponibles.",
  },
  { // Lycée Scientifique de Yamoussoukro
    id: 'id178627685938885',
    public: 'mixte',
    conditions: [
      "Moyenne générale annuelle ≥ 14/20",
      "Moyenne d'orientation ≥ 14/20",
      "Bilan scientifique ≥ 14/20",
      "Bilan littéraire ≥ 12/20",
    ],
    note: "Admission au mérite, dans la limite des places disponibles.",
  },
  { // Lycée Sainte Marie d'Abidjan
    id: 'id1786276707199452',
    public: 'filles',
    groupes: [
      { titre: "Candidates externes", conditions: ["Moyenne générale annuelle ≥ 15/20", "Moyenne d'orientation ≥ 15/20"] },
      { titre: "Élèves déjà scolarisées au premier cycle de l'établissement", conditions: ["Moyenne générale annuelle ≥ 10/20", "Moyenne d'orientation ≥ 12/20"] },
    ],
    series: ["Série A : bilan littéraire ≥ 12/20", "Série C : bilan scientifique ≥ 12/20"],
  },
  { // Lycée Mamie Adjoua de Yamoussoukro
    id: 'id1786276859510387',
    public: 'filles',
    conditions: ["Moyenne générale annuelle ≥ 12/20", "Moyenne d'orientation ≥ 12/20"],
    series: ["Série A : bilan littéraire ≥ 12/20", "Série C : bilan scientifique ≥ 12/20"],
  },
  { // Lycée Classique d'Abidjan
    id: 'lyc_classique_abidjan',
    public: 'mixte',
    conditions: ["Moyenne générale annuelle ≥ 12/20", "Moyenne d'orientation ≥ 12/20"],
    series: ["Série A : bilan littéraire ≥ 12/20", "Série C : bilan scientifique ≥ 12/20"],
  },
];
