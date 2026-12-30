// Guides ORIMETIER : articles qui répondent aux questions tapées sur Google.
// Lu par tools/generer-fiches.js, qui écrit public/guides/<slug>.html et public/guides.html.
// Règle : chaque règle ou chiffre vient soit d'une source officielle citée en bas du guide,
// soit de l'annuaire ORIMETIER (fiches liées). Ce qui n'est pas vérifié n'est pas écrit comme un fait.

const F = (slug, txt) => `<a href="/fiche-filiere/${slug}.html">${txt}</a>`;
const C = (slug, txt) => `<a href="/fiche-concours/${slug}.html">${txt}</a>`;

const SOURCES = {
  deco2027: ['Examens scolaires session 2027 : inscriptions du 12 octobre au 18 décembre 2026, communiqué de la DECO du 26 octobre 2026 (AllAfrica)', 'https://fr.allafrica.com/stories/202610270193.html'],
  bacLibre: ["Inscription à l'examen du baccalauréat, fiche de démarche (servicepublic.gouv.ci)", 'https://servicepublic.gouv.ci/accueil/detaildemarcheparticulier/national/391/142'],
  ersys: ["Orientation dans l'enseignement technique : la plateforme Ersys officiellement présentée, 22 juin 2022 (Fraternité Matin)", 'https://www.fratmat.info/article/221773/societe/orientation-dans-lenseignement-technique-la-plateforme-ersys-officiellement-presentee'],
  ersys2023: ["Fin des fiches jaunes pour la demande d'orientation, place à la plateforme ERSYS, 15 juin 2023 (KOACI)", 'https://www.koaci.com/article/2023/06/15/cote-divoire/politique/cote-divoire-enseignement-technique-formation-professionnelle-et-apprentissage-fin-de-lusage-des-fiches-jaunes-pour-la-demande-dorientation-place-a-la-plateforme-ersys_170106.html'],
  metfpa: ["Enseignement technique et formation professionnelle : l'accès se fait par voie de concours et d'orientation, METFPA, 20 octobre 2023 (Abidjan.net)", 'https://news.abidjan.net/articles/725030/enseignement-technique-et-formation-professionnelle-lacces-a-la-formation-se-fait-par-voie-de-concours-et-dorientation'],
  mo: ["Après les résultats du BEPC, comment se calcule la moyenne d'orientation en seconde, 10 juillet 2019 (KOACI)", 'https://www.koaci.com/article/2019/07/10/cote-divoire/societe/cote-divoire-apres-la-proclamation-des-resultats-du-bepc-voici-comment-calculer-la-moyenne-dorientation-en-seconde_132803.html'],
};

const GUIDES = [
  {
    slug: 'que-faire-apres-le-bepc',
    titre: "Que faire après le BEPC en Côte d'Ivoire ? Toutes les options",
    title: "Que faire après le BEPC en Côte d'Ivoire ? Toutes les options",
    description: "Après la 3ème : seconde générale, séries techniques, BT, concours de niveau BEPC, arts, apprentissage. Toutes les voies, avec ou sans le BEPC.",
    chapo: "Après la 3ème, il n'y a pas qu'une seule porte. Selon ton résultat au BEPC, ta moyenne, ton âge et ce que tu aimes faire, plusieurs voies s'ouvrent : la seconde générale, les séries techniques, la formation professionnelle, les concours et l'apprentissage. Voici les options, une par une.",
    maj: '30 décembre 2026',
    sections: [
      ['La seconde générale (séries A ou C)', `
        <p>C'est la voie la plus connue. L'entrée en seconde au public se fait par <strong>orientation</strong> : le ministère calcule ta <strong>moyenne d'orientation</strong>, qui réunit ta moyenne de l'année et tes notes du BEPC en français, mathématiques, physique-chimie et anglais.</p>
        <p>La moyenne demandée pour passer en seconde est <strong>fixée chaque année</strong> par le ministère. Une fois orienté, suis la procédure annoncée par la DOB (Direction de l'Orientation et des Bourses).</p>
        <p>Les meilleurs élèves peuvent aussi viser un <strong>lycée d'excellence</strong>, qui demande des moyennes élevées. Ils sont présentés dans la rubrique <a href="/general.html">Enseignement général</a>.</p>`],
      ['Les séries techniques au lycée', `
        <p>Après la 3ème, tu peux aussi aller vers un lycée technique, qui prépare un BAC technique. L'enseignement technique se fait uniquement par <strong>orientation, sur étude de dossier</strong>.</p>
        <ul>
          <li>${F('2nde-g1-techniques-administratives-et-bureautiques', 'Seconde G1')} : techniques administratives et bureautiques</li>
          <li>${F('2nde-g2-techniques-comptables-et-de-gestion', 'Seconde G2')} : techniques comptables et de gestion</li>
          <li>${F('2nde-ab-filiere-economie', 'Seconde AB')} : économie</li>
          <li>${F('2nde-f2-electronique', 'Seconde F2')} : électronique</li>
          <li>${F('2nde-t1-tronc-commun-industriel-mecanique-electrotechnique', 'Seconde T1')} : industriel, mécanique, électrotechnique</li>
          <li>${F('2nde-t2-genie-civil-batiment-et-travaux-publics', 'Seconde T2')} : génie civil, bâtiment et travaux publics</li>
        </ul>`],
      ['Le BT dans un lycée professionnel', `
        <p>Le <strong>BT</strong> (brevet de technicien) forme à un métier : électricité, mécanique, comptabilité, hôtellerie, bâtiment et bien d'autres. On y entre de deux façons :</p>
        <ul>
          <li><strong>Par orientation :</strong> l'élève de 3ème fait sa demande sur la plateforme <strong>ERSYS</strong> du ministère de l'Enseignement technique et choisit entre 5 et 9 filières. Les anciennes « fiches jaunes » ne sont plus utilisées.</li>
          <li><strong>Par concours :</strong> le concours d'entrée dans les lycées professionnels, aussi par ERSYS. Voir la fiche ${C('concours-lycees-professionnels-centres-des-metiers-voie-bt', 'concours voie BT')}.</li>
        </ul>
        <p>Certaines filières de BT demandent le BEPC, d'autres acceptent le niveau 3ème. Chaque filière a sa page dans la <a href="/liste-filieres.html">liste des filières techniques</a>, et tu peux voir <a href="/liste-villes.html">les formations ville par ville</a>. Avec un BT, tu pourras ensuite viser un BTS.</p>`],
      ['Les concours de niveau BEPC', `
        <p>Avec le BEPC, plusieurs écoles publiques recrutent par concours. La plupart demandent d'avoir <strong>au moins 18 ans</strong>, et beaucoup sont réservées aux Ivoiriens : l'âge et les conditions sont précisés sur chaque fiche.</p>
        <ul>
          <li>${C('concours-fonction-publique', 'Concours de la fonction publique')}</li>
          <li>${C('institut-national-de-formation-des-agents-de-sante-infas-auxiliaires', 'INFAS, auxiliaires de santé')}</li>
          <li>${C('institut-national-de-formation-sociale-infs-assistant-social-adjoint', 'INFS, assistant social adjoint')}</li>
          <li>${C('instituteur-adjoint-ia', 'Instituteur adjoint')}</li>
          <li>${C('ecole-nationale-de-police-enp-sous-officier', 'École nationale de police, sous-officier')}</li>
          <li>${C('ecole-nationale-de-gendarmerie-egn-sous-officier', 'Gendarmerie, sous-officier')}</li>
          <li>${C('institut-national-de-formation-judiciaire-infj-agent-d-encadrement', "INFJ, agent d'encadrement")}</li>
          <li>${C('infpa-voie-concours-niveau-bepc-agriculture-elevage-foresterie', 'INFPA, agriculture, élevage, forêt')}</li>
          <li>${C('concours-lycees-professionnels-filiere-medico-sociale', 'Lycées professionnels, filière médico-sociale')}</li>
        </ul>
        <p>Tous les concours sont dans la <a href="/liste-concours.html">liste des concours</a>.</p>`],
      ['Les écoles d\'art', `
        <ul>
          <li>${C('lycee-d-enseignement-artistique-lea-abidjan', 'Lycée d\'enseignement artistique (LEA) d\'Abidjan')} : arts plastiques, musique ou arts dramatiques, avec le BEPC.</li>
          <li>${C('centre-technique-des-arts-appliques-ctaa-conservatoire-regional-des', 'CTAA de Bingerville et CRAMA d\'Abengourou')} : arts appliqués et métiers d'art, ouverts aussi sans le BEPC.</li>
        </ul>`],
      ['Si tu n\'as pas eu le BEPC', `
        <p>Ton parcours continue. Plusieurs voies restent ouvertes :</p>
        <ul>
          <li><strong>Reprendre la 3ème</strong> au public, selon ta moyenne de l'année : renseigne-toi auprès de ton collège.</li>
          <li><strong>Repasser le BEPC en candidat libre :</strong> les inscriptions se font auprès de la DECO, sur men-deco.org. Pour la session 2027, elles étaient ouvertes du 12 octobre au 18 décembre 2026.</li>
          <li><strong>Le BT</strong> dans les filières qui acceptent le niveau 3ème, par orientation ou par concours.</li>
          <li><strong>Le CAP par concours</strong> dans les lycées professionnels et centres des métiers : voir ${C('concours-lycees-professionnels-centres-des-metiers-voie-cap', 'concours voie CAP')}.</li>
          <li><strong>Les concours ouverts sans diplôme</strong>, comme l'${C('institut-national-de-formation-professionnelle-agricole-infpa', 'INFPA')} en agriculture, élevage ou pisciculture.</li>
          <li><strong>Les métiers d'art</strong> au CTAA ou au CRAMA.</li>
        </ul>`],
      ['L\'apprentissage et l\'auto-emploi', `
        <p>L'apprentissage permet d'apprendre un métier auprès d'un professionnel. Il est ouvert à tous, avec ou sans diplôme. Les liens utiles sont dans la rubrique <a href="/liens-formation.html">Formation et auto-emploi</a>.</p>`],
    ],
    sources: ['mo', 'ersys', 'ersys2023', 'metfpa', 'deco2027'],
  },
  {
    slug: 'echec-bepc-ou-bac-que-faire',
    titre: 'Échec au BEPC ou au BAC : que faire ?',
    title: 'Échec au BEPC ou au BAC : que faire ? Les options en Côte d\'Ivoire',
    description: "Pas admis au BEPC ou au BAC ? Ton avenir ne s'arrête pas là : repasser l'examen, BT, CAP, concours, métiers d'art, apprentissage. Les voies possibles.",
    chapo: "Admis ou pas à ton examen, ton avenir ne s'arrête pas là. Un échec au BEPC ou au BAC ferme une porte, pas toutes. Voici ce qui reste possible, selon le diplôme que tu as déjà.",
    maj: '30 décembre 2026',
    sections: [
      ['D\'abord, souffle', `
        <p>Beaucoup d'élèves échouent une année et trouvent ensuite leur voie. Prends quelques jours, puis regarde tes options avec calme, avec tes parents ou un conseiller d'orientation. Les inscriptions et les concours ont des dates : ne les laisse pas passer.</p>`],
      ['Après un échec au BEPC', `
        <ul>
          <li><strong>Reprendre la 3ème</strong> au public, selon ta moyenne de l'année : renseigne-toi auprès de ton collège.</li>
          <li><strong>Repasser le BEPC en candidat libre</strong>, en t'inscrivant auprès de la DECO sur men-deco.org. Pour la session 2027, les inscriptions étaient ouvertes du 12 octobre au 18 décembre 2026.</li>
          <li><strong>Le BT</strong> dans les filières qui acceptent le niveau 3ème, par orientation sur la plateforme ERSYS ou par ${C('concours-lycees-professionnels-centres-des-metiers-voie-bt', 'concours')}.</li>
          <li><strong>Le CAP par concours</strong> : voir ${C('concours-lycees-professionnels-centres-des-metiers-voie-cap', 'concours voie CAP')}.</li>
          <li><strong>Les concours ouverts sans diplôme</strong>, comme l'${C('institut-national-de-formation-professionnelle-agricole-infpa', 'INFPA')}.</li>
          <li><strong>Les métiers d'art</strong> au ${C('centre-technique-des-arts-appliques-ctaa-conservatoire-regional-des', 'CTAA ou au CRAMA')}.</li>
          <li><strong>L'apprentissage</strong>, ouvert à tous.</li>
        </ul>
        <p>Le détail de chaque voie est dans le guide <a href="/guides/que-faire-apres-le-bepc.html">Que faire après le BEPC ?</a></p>`],
      ['Après un échec au BAC', `
        <p><strong>Repasser le BAC.</strong> Tu peux reprendre la Terminale, ou te présenter en <strong>candidat libre</strong> : la préinscription se fait en ligne sur men-deco.org, le site de la DECO, avec notamment une attestation de fréquentation de la seconde, de la première et de la terminale.</p>
        <p><strong>Ton BEPC garde toute sa valeur.</strong> Si tu l'as, les concours de niveau BEPC te restent ouverts : fonction publique, INFAS, INFS, instituteur adjoint, police, gendarmerie et d'autres. Avec le BEPC et au moins le niveau de première, tu peux aussi viser l'${C('ecole-nationale-des-sous-officiers-d-active-ensoa-caporal-chef', 'ENSOA')}.</p>
        <p><strong>Le BT par concours.</strong> Un élève de Terminale sans le BAC peut passer le ${C('concours-lycees-professionnels-centres-des-metiers-voie-bt', 'concours d\'entrée en BT')}. Avec un BT, tu pourras ensuite viser un BTS, par orientation l'année de ton BT ou par concours.</p>
        <p><strong>Si tu n'as pas le BEPC non plus</strong>, le BT par concours, le CAP, les concours ouverts sans diplôme, les métiers d'art et l'apprentissage restent possibles.</p>
        <p>Les âges et les conditions changent d'un concours à l'autre : vérifie-les sur chaque fiche de la <a href="/liste-concours.html">liste des concours</a>.</p>`],
      ['Un dernier conseil', `
        <p>Méfie-toi de quiconque te promet une place contre de l'argent. Les concours publics s'annoncent par des communiqués officiels : vérifie toujours la date et la source avant de payer quoi que ce soit.</p>`],
    ],
    sources: ['deco2027', 'bacLibre', 'ersys', 'metfpa'],
  },
];

module.exports = { GUIDES, SOURCES };
