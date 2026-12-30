// Guides ORIMETIER : articles qui répondent aux questions tapées sur Google.
// Lu par tools/generer-fiches.js, qui écrit public/guides/<slug>.html et public/guides.html.
// Règle : chaque règle ou chiffre vient soit d'une source officielle citée en bas du guide,
// soit de l'annuaire ORIMETIER (fiches liées). Ce qui n'est pas vérifié n'est pas écrit comme un fait.

const F = (slug, txt) => `<a href="/fiche-filiere/${slug}.html">${txt}</a>`;
const C = (slug, txt) => `<a href="/fiche-concours/${slug}.html">${txt}</a>`;
const G = (slug, txt) => `<a href="/fiche-grande-ecole/${slug}.html">${txt}</a>`;

const SOURCES = {
  deco2027: ['Examens scolaires session 2027 : inscriptions du 12 octobre au 18 décembre 2026, communiqué de la DECO du 26 octobre 2026 (AllAfrica)', 'https://fr.allafrica.com/stories/202610270193.html'],
  bacLibre: ["Inscription à l'examen du baccalauréat, fiche de démarche (servicepublic.gouv.ci)", 'https://servicepublic.gouv.ci/accueil/detaildemarcheparticulier/national/391/142'],
  ersys: ["Orientation dans l'enseignement technique : la plateforme Ersys officiellement présentée, 22 juin 2022 (Fraternité Matin)", 'https://www.fratmat.info/article/221773/societe/orientation-dans-lenseignement-technique-la-plateforme-ersys-officiellement-presentee'],
  ersys2023: ["Fin des fiches jaunes pour la demande d'orientation, place à la plateforme ERSYS, 15 juin 2023 (KOACI)", 'https://www.koaci.com/article/2023/06/15/cote-divoire/politique/cote-divoire-enseignement-technique-formation-professionnelle-et-apprentissage-fin-de-lusage-des-fiches-jaunes-pour-la-demande-dorientation-place-a-la-plateforme-ersys_170106.html'],
  metfpa: ["Enseignement technique et formation professionnelle : l'accès se fait par voie de concours et d'orientation, METFPA, 20 octobre 2023 (Abidjan.net)", 'https://news.abidjan.net/articles/725030/enseignement-technique-et-formation-professionnelle-lacces-a-la-formation-se-fait-par-voie-de-concours-et-dorientation'],
  mo: ["Après les résultats du BEPC, comment se calcule la moyenne d'orientation en seconde, 10 juillet 2019 (KOACI)", 'https://www.koaci.com/article/2019/07/10/cote-divoire/societe/cote-divoire-apres-la-proclamation-des-resultats-du-bepc-voici-comment-calculer-la-moyenne-dorientation-en-seconde_132803.html'],
  dob2026: ["Orientation en 6e et en seconde : les recours qui s'offrent aux parents, avec le directeur de l'Orientation et des Bourses, 15 juillet 2026 (Fraternité Matin, AllAfrica)", 'https://fr.allafrica.com/stories/202607160565.html'],
  excellence2026: ["BEPC 2026, orientation en seconde A et C : les conditions d'accès aux établissements d'excellence, 6 juillet 2026 (Fraternité Matin, AllAfrica)", 'https://fr.allafrica.com/stories/202607060749.html'],
  fp2026: ["Plus de 400 concours ouverts en 2026, inscriptions du 16 mars au 30 avril, ministère de la Fonction publique, 11 mars 2026 (KOACI)", 'https://www.koaci.com/article/2026/03/11/cote-divoire/societe/cote-divoire-plus-de-400-concours-ouverts-en-2026-anne-ouloto-les-concours-administratifs-ne-sachetent-pas-ils-se-meritent_195021.html'],
  gend2026: ["Concours direct d'entrée dans les écoles de gendarmerie, inscriptions du 30 mars au 19 avril 2026, 28 mars 2026 (Fraternité Matin, AllAfrica)", 'https://fr.allafrica.com/stories/202603290088.html'],
  presup2026: ["Préinscriptions universitaires 2026 : le ministre met en garde les nouveaux bacheliers, aucun délai ne sera prolongé, 31 juillet 2026 (KOACI)", 'https://www.koaci.com/article/2026/07/31/cote-divoire/societe/cote-divoire-preinscriptions-universitaires-2026-adama-diawara-met-en-garde-les-nouveaux-bacheliers-aucun-delai-ne-sera-prolonge-respectez-les-dates_199111.html'],
  affect2026: ["Enseignement supérieur : 88 848 nouveaux bacheliers affectés, 26 août 2026 (Fraternité Matin, AllAfrica)", 'https://fr.allafrica.com/stories/202608270220.html'],
  rentree2026: ["Rentrée universitaire 2026-2027 : le 14 septembre, les campus reprennent vie, 21 août 2026 (AllAfrica)", 'https://fr.allafrica.com/stories/202608210619.html'],
  inphb2026: ["Concours directs d'entrée à l'INP-HB, baccalauréat 2026 : les préinscriptions prennent fin le 22 juillet, 14 juillet 2026 (Fraternité Matin, AllAfrica)", 'https://fr.allafrica.com/stories/202607140459.html'],
  esatic2026: ["Concours d'entrée à l'ESATIC : 2 083 candidats pour 300 places, 4 août 2026 (Fraternité Matin, AllAfrica)", 'https://fr.allafrica.com/stories/202608040527.html'],
  istc2025: ["Ouverture des inscriptions au concours d'entrée 2025 de l'ISTC Polytechnique, 6 août 2025 (AIP)", 'https://www.aip.ci/cote-divoire-aip-ouverture-des-inscriptions-au-concours-dentree-2025-de-listc-polytechnique/'],
  ersys2025: ["Orientation dans l'enseignement technique et la formation professionnelle après la 3e : la collecte des vœux a démarré, 1er mai 2025 (Fraternité Matin)", 'https://www.fratmat.info/article/2633550/societe/orientation-dans-lenseignement-technique-et-la-formation-professionnelle-apres-la-3e-la-collecte-des-vux-a-demarre'],
  oat2026: ["Orientations à l'enseignement technique et professionnel : les résultats de la session 2026 disponibles, 7 septembre 2026 (Le Mandat Express)", 'https://www.lemandatexpress.net/2026/09/07/orientations-a-lenseignement-technique-et-professionnel-les-resultats-de-la-session-2026-disponibles-voici-comment-consulter/'],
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
        <p>Après la 3ème, tu peux aussi aller vers un lycée technique, qui prépare un BAC technique. L'enseignement technique se fait uniquement par <strong>orientation, sur étude de dossier</strong>. Il compte deux groupes de filières.</p>
        <p><strong>Les filières tertiaires</strong></p>
        <ul>
          <li>${F('2nde-g1-techniques-administratives-et-bureautiques', 'Seconde G1')} : techniques administratives et bureautiques, vers le BAC G1</li>
          <li>${F('2nde-g2-techniques-comptables-et-de-gestion', 'Seconde G2')} : techniques comptables et de gestion, vers le BAC G2</li>
          <li>${F('2nde-ab-filiere-economie', 'Seconde AB')} : économie, vers le BAC B (on ne dit pas « BAC AB »)</li>
        </ul>
        <p><strong>Les filières industrielles</strong> : il faut avoir le <strong>BEPC</strong> pour entrer en T1, T2 ou T3.</p>
        <ul>
          <li>${F('2nde-t1-tronc-commun-industriel-mecanique-electrotechnique', 'Seconde T1')} : vers le BAC E (maths et technologie), F1 (construction mécanique), F2 (électronique) ou F3 (électrotechnique)</li>
          <li>${F('2nde-t2-genie-civil-batiment-et-travaux-publics', 'Seconde T2')} : vers le BAC F4 (génie civil)</li>
          <li>Seconde T3 : vers le BAC F7 (biochimie)</li>
          <li>${F('2nde-f2-electronique', 'Seconde F2')} : électronique, vers le BAC F2, dans les établissements privés seulement (elle est à part de la seconde T1)</li>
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
  {
    slug: 'calcul-moyenne-orientation-seconde',
    titre: "La moyenne d'orientation en seconde : ce qui compte",
    title: "Moyenne d'orientation en seconde : ce qui compte (BEPC, Côte d'Ivoire)",
    description: "La moyenne d'orientation décide de l'entrée en seconde au public. Les matières qui comptent, le rôle du BEPC et de l'année, et la suite : l'affectation.",
    chapo: "Après le BEPC, c'est la moyenne d'orientation qui décide si tu peux entrer en seconde au public. Voici ce qui la compose, pourquoi chaque note compte, et ce qui se passe ensuite.",
    maj: '30 décembre 2026',
    sections: [
      ['Ce qui entre dans la moyenne d\'orientation', `
        <p>Elle ne prend pas toutes tes matières. Elle s'appuie sur quatre matières : le <strong>français</strong>, les <strong>mathématiques</strong>, la <strong>physique-chimie</strong> et l'<strong>anglais</strong>, et le français et les maths y pèsent le plus.</p>
        <p>Pour chacune, elle réunit deux choses : <strong>ta moyenne de l'année de 3ème</strong> et <strong>ta note au BEPC</strong>. Un bon BEPC peut donc rattraper une année moyenne, et une bonne année peut amortir un BEPC raté.</p>`],
      ['Pourquoi ton année de 3ème compte autant', `
        <p>Comme ta moyenne de l'année entre dans le calcul, chaque trimestre compte, pas seulement le jour de l'examen. Les élèves qui travaillent le français et les maths toute l'année partent avec un avantage net.</p>`],
      ['La moyenne demandée pour la seconde', `
        <p>Elle est fixée chaque année par le ministère et annoncée après le BEPC par la Direction de l'Orientation et des Bourses (DOB). En <strong>2026</strong>, la DOB a indiqué qu'il fallait <strong>au moins 10 sur 20</strong> de moyenne d'orientation et <strong>20 ans au plus</strong>. Les chiffres de 2027 seront annoncés après le BEPC 2027.</p>`],
      ['Les lycées d\'excellence', `
        <p>Les lycées d'excellence demandent plus, avec des conditions d'âge et de résultats qui sont <strong>cumulatives</strong> : si une seule manque, le lycée n'apparaît pas dans la liste proposée à l'élève. L'annuaire ORIMETIER en présente cinq, dans la rubrique <a href="/general.html">Enseignement général</a> : le Lycée d'Excellence Alassane Ouattara de Grand-Bassam, le Lycée Scientifique de Yamoussoukro, le Lycée Classique d'Abidjan, le Lycée Mamie Adjoua de Yamoussoukro et le Lycée Sainte Marie d'Abidjan.</p>`],
      ['Après les résultats : l\'affectation', `
        <p>Une fois orienté, l'élève ou son parent choisit ses établissements pendant la période d'affectation, en suivant la procédure annoncée par la DOB. En 2026, les candidats avaient 14 jours pour exprimer leurs vœux, et une seule réaffectation était possible pendant cette période. Les cas particuliers sont examinés ensuite, pendant la post-orientation, dans la limite des places.</p>
        <p>Si la seconde au public ne s'ouvre pas, d'autres voies existent : lis le guide <a href="/guides/que-faire-apres-le-bepc.html">Que faire après le BEPC ?</a></p>`],
      ['Calcule ton cas sur le simulateur', `
        <p>Le simulateur ORIMETIER calcule ta moyenne d'orientation à partir de tes notes, te dit si la seconde t'est ouverte, en série A ou C, et te montre les autres voies qui te restent.</p>`],
    ],
    sources: ['dob2026', 'excellence2026'],
  },
  {
    slug: 'concours-accessibles-avec-le-bepc',
    titre: 'Les concours accessibles avec le BEPC en 2027',
    title: "Concours avec le BEPC en 2027 : lesquels viser (Côte d'Ivoire)",
    description: "Fonction publique, police, gendarmerie, armée, santé, social, justice, agriculture, arts : les concours qui recrutent avec le BEPC, et ce qu'il faut savoir avant.",
    chapo: "Avec le BEPC, tu peux déjà te présenter à plusieurs concours de l'État et des écoles publiques. Voici lesquels, ce qu'ils préparent, et ce qu'il faut savoir avant de t'inscrire.",
    maj: '30 décembre 2026',
    sections: [
      ['Avant de choisir', `
        <ul>
          <li><strong>L'âge compte :</strong> la plupart de ces concours fixent un âge minimum et un âge maximum. Avant l'âge demandé, d'autres voies sont souvent plus adaptées, comme le BT.</li>
          <li><strong>La nationalité aussi :</strong> beaucoup de concours de l'État sont réservés aux Ivoiriens.</li>
          <li><strong>Les dates :</strong> chaque concours ouvre ses inscriptions par un communiqué. Les dates de 2027 ne sont pas encore toutes connues. En 2026, les concours de la fonction publique s'inscrivaient du 16 mars au 30 avril, et ceux de la gendarmerie du 30 mars au 19 avril, en ligne.</li>
        </ul>`],
      ['Les concours qui recrutent avec le BEPC', `
        <ul>
          <li>${C('concours-fonction-publique', 'Fonction publique')} : agent administratif, agent de bureau, commis du trésor, agent des douanes et des impôts, entre autres.</li>
          <li>${C('institut-national-de-formation-des-agents-de-sante-infas-auxiliaires', 'INFAS, auxiliaires de santé')} : soins infirmiers, soins obstétricaux, pharmacie, laboratoire, imagerie.</li>
          <li>${C('institut-national-de-formation-sociale-infs-assistant-social-adjoint', 'INFS')} : assistant social adjoint, éducateur préscolaire adjoint.</li>
          <li>${C('instituteur-adjoint-ia', 'Instituteur adjoint')} : enseigner à l'école primaire.</li>
          <li>${C('ecole-nationale-de-police-enp-sous-officier', 'Police nationale (ENP)')} : sous-officier de police.</li>
          <li>${C('ecole-nationale-de-gendarmerie-egn-sous-officier', 'Gendarmerie (EGN)')} : sous-officier de gendarmerie.</li>
          <li>${C('ecole-nationale-des-sous-officiers-d-active-ensoa-caporal-chef', 'Armée (ENSOA)')} : sous-officier d'active.</li>
          <li>${C('institut-national-de-formation-judiciaire-infj-agent-d-encadrement', 'INFJ')} : agent d'encadrement des établissements pénitentiaires.</li>
          <li>${C('infpa-voie-concours-niveau-bepc-agriculture-elevage-foresterie', 'INFPA')} : agriculture, élevage, forêt, environnement.</li>
          <li>${C('concours-lycees-professionnels-filiere-medico-sociale', 'Lycées professionnels')} : BT Sciences médico-sociales.</li>
          <li>${C('lycee-d-enseignement-artistique-lea-abidjan', "Lycée d'enseignement artistique (LEA) d'Abidjan")} : arts plastiques, musique, arts dramatiques.</li>
        </ul>
        <p>Tous les concours, y compris ceux du niveau BAC, sont dans la <a href="/liste-concours.html">liste des concours</a>.</p>`],
      ['Méfie-toi des promesses payantes', `
        <p>La ministre de la Fonction publique l'a rappelé en mars 2026 : les concours administratifs ne s'achètent pas. Ne paie personne qui te promet une place. Les seuls frais sont ceux annoncés dans le communiqué officiel du concours.</p>`],
      ['Calcule ton cas sur le simulateur', `
        <p>Selon ton âge, ta nationalité et ton parcours, tous ces concours ne te sont pas ouverts. Le simulateur ORIMETIER vérifie ton profil et te dit lesquels tu peux présenter.</p>`],
    ],
    sources: ['fp2026', 'gend2026'],
  },
  {
    slug: 'orientation-post-bac',
    titre: 'Orientation post-BAC 2027 : étapes, plateforme, calendrier',
    title: "Orientation post-BAC 2027 en Côte d'Ivoire : étapes, plateforme, calendrier",
    description: "Après le BAC : la préinscription en ligne, les vœux, l'affectation, la post-orientation, les grandes écoles et les BTS. Les étapes et le calendrier de 2026 pour te repérer.",
    chapo: "Tu as ton BAC, ou tu l'attends. L'entrée dans le supérieur se joue en quelques semaines, entre juillet et septembre. Voici les étapes, avec le calendrier de 2026 pour te repérer avant les dates de 2027.",
    maj: '30 décembre 2026',
    sections: [
      ['Les trois grandes voies après le BAC', `
        <ul>
          <li><strong>L'université et les établissements privés</strong>, par l'orientation des nouveaux bacheliers du ministère de l'Enseignement supérieur. Voir les <a href="/liste-superieur.html">universités et grandes écoles</a>.</li>
          <li><strong>Les grandes écoles publiques</strong>, comme l'INP-HB, l'ESATIC ou l'ISTC, qui recrutent par concours, chacune avec son calendrier. Voir le guide <a href="/guides/inp-hb-esatic-istc.html">INP-HB, ESATIC, ISTC</a>.</li>
          <li><strong>Le BTS</strong> dans les établissements de l'enseignement technique, et les <a href="/liste-concours.html">concours de niveau BAC</a> : santé, enseignement, administration, armée, et d'autres.</li>
        </ul>`],
      ['Étape 1 : la préinscription en ligne', `
        <p>Le nouveau bachelier fait <strong>lui-même</strong> sa préinscription sur la plateforme d'orientation du ministère. En 2026, elle était ouverte du <strong>17 juillet au 16 août</strong>, et le ministre avait prévenu qu'aucun délai ne serait prolongé.</p>
        <ul>
          <li><strong>Payer les frais</strong> par TrésorPay : tu reçois une référence de paiement par SMS.</li>
          <li><strong>Te connecter</strong> avec ton matricule, cette référence, ton numéro de téléphone et ton numéro de jury, qui figure sur ta collante du BAC.</li>
          <li><strong>Compléter tes informations</strong>, dont la commune où tu souhaites étudier.</li>
        </ul>`],
      ['Étape 2 : les vœux', `
        <p>Pour les universités publiques, en 2026, il fallait choisir une filière et faire <strong>trois vœux obligatoires</strong>, plus un quatrième facultatif. Les établissements privés suivaient une procédure proche. Tu classes ensuite tes vœux par ordre de préférence, tu valides, puis tu <strong>imprimes ta fiche de préinscription</strong> : c'est ta preuve officielle.</p>
        <p>Le ministère affecte ensuite chaque bachelier selon sa série, ses notes du BAC et les places disponibles.</p>`],
      ['Étape 3 : l\'affectation et la post-orientation', `
        <p>En 2026, 88 848 nouveaux bacheliers ont été orientés dans le supérieur, dont environ 30 % dans le public et 70 % dans le privé. Une <strong>post-orientation</strong> a eu lieu du 28 août au 2 septembre : le bachelier qui voulait changer d'orientation pouvait le demander en ligne, <strong>gratuitement</strong>, uniquement sur la plateforme officielle. Les résultats définitifs étaient annoncés pour le 4 septembre, et la rentrée universitaire était fixée au 14 septembre 2026.</p>`],
      ['Ce qu\'il faut retenir pour 2027', `
        <ul>
          <li>Les préinscriptions commencent peu après les résultats du BAC : prépare tes documents avant.</li>
          <li>Les concours des grandes écoles ont leurs propres dates, souvent en même temps que la préinscription : ne choisis pas l'un en oubliant l'autre.</li>
          <li>Ne passe que par la plateforme officielle et les communiqués du ministère.</li>
        </ul>`],
      ['Calcule ton cas sur le simulateur', `
        <p>Selon ta série, tes notes du BAC et ton âge, toutes les filières ne te sont pas ouvertes. Le simulateur ORIMETIER croise ton profil avec les universités, les grandes écoles, les BTS et les concours, et te dit où tu peux postuler.</p>`],
    ],
    sources: ['presup2026', 'affect2026', 'rentree2026'],
  },
  {
    slug: 'inp-hb-esatic-istc',
    titre: "INP-HB, ESATIC, ISTC : présentation, filières et démarche",
    title: "INP-HB, ESATIC, ISTC : filières, séries acceptées et démarche (Côte d'Ivoire)",
    description: "Trois grandes écoles publiques très demandées après le BAC : ce qu'elles enseignent, quelles séries elles visent, comment se passe le concours et quand.",
    chapo: "L'INP-HB, l'ESATIC et l'ISTC font partie des grandes écoles publiques les plus demandées après le BAC. Toutes les trois recrutent par concours. Voici ce qu'elles enseignent, à qui elles s'adressent et comment se passe l'entrée.",
    maj: '30 décembre 2026',
    sections: [
      ['L\'INP-HB de Yamoussoukro', `
        <p>L'Institut national polytechnique Félix Houphouët-Boigny regroupe plusieurs écoles. Après le BAC, on y entre par deux cycles :</p>
        <ul>
          <li><strong>Le cycle court</strong>, qui prépare un DTS (diplôme de technicien supérieur, grade de licence) : ${G('escae','ESCAE')} (commerce et gestion), ${G('esi','ESI')} (industrie, informatique), ${G('estp','ESTP')} (travaux publics), ${G('esmg','ESMG')} (mines et géologie), ${G('escpe','ESCPE')} (chimie, pétrole, énergie), ${G('esa','ESA')} (agronomie) et ${G('esas','ESAS')} (aéronautique).</li>
          <li><strong>Le cycle long</strong>, par l'${G('epge-inphb','EPGE')}, l'école préparatoire aux grandes écoles (ex-CPGE), qui mène ensuite au cycle des ingénieurs.</li>
        </ul>
        <p><strong>Séries :</strong> la plupart des filières visent les BAC scientifiques et techniques. L'ESCAE est l'une des rares à accepter aussi les séries A et B. Le concours est ouvert aux titulaires du BAC ou du BT, avec des limites d'âge.</p>
        <p><strong>Démarche :</strong> en 2026, la préinscription en ligne sur le site de l'INP-HB allait du 2 au 22 juillet, puis le dossier se déposait à Yamoussoukro jusqu'au 25 juillet. La sélection se fait en deux temps : une étude des dossiers, puis des épreuves écrites pour les candidats retenus.</p>`],
      ['L\'ESATIC, à Abidjan', `
        <p>L'École supérieure africaine des TIC forme aux métiers du numérique : ${G('esatic','développement d\'applications et systèmes d\'information, réseaux et télécommunications, technologies du web et images numériques')}. Elle recrute en Licence 1, en Master 1 et en classe préparatoire.</p>
        <p><strong>Séries :</strong> elle vise surtout les BAC scientifiques (C, D, E).</p>
        <p><strong>Démarche :</strong> l'entrée se fait par concours. En 2026, les épreuves écrites ont commencé le 4 août à Abidjan, avec 2 083 candidats pour 300 places.</p>`],
      ['L\'ISTC Polytechnique', `
        <p>L'Institut des sciences et techniques de la communication forme aux métiers des médias : ${G('istc-polytechnique','journalisme, production audiovisuelle, arts et images numériques, publicité et marketing, télécommunications')}, en licence professionnelle puis en master.</p>
        <p><strong>Séries :</strong> la plupart des écoles de l'ISTC acceptent les séries A, B, C et D.</p>
        <p><strong>Démarche :</strong> préinscription en ligne sur le site de l'ISTC, puis dossier, visite médicale et épreuves écrites et orales. En 2025, les préinscriptions ont couru d'août au 7 octobre, avec les épreuves fin septembre.</p>`],
      ['Bien préparer sa candidature', `
        <ul>
          <li>Les trois écoles ont des calendriers différents, souvent en même temps que la <a href="/guides/orientation-post-bac.html">préinscription universitaire</a> : suis leurs communiqués dès les résultats du BAC.</li>
          <li>Garde tes bulletins de seconde, première et terminale : l'INP-HB, par exemple, les demande dans le dossier.</li>
          <li>Les places sont limitées et les candidats nombreux : prévois toujours une autre voie en parallèle.</li>
        </ul>`],
      ['Calcule ton cas sur le simulateur', `
        <p>Chaque école a ses propres exigences de série, de notes et d'âge. Le simulateur ORIMETIER vérifie ton profil et te dit à quelles écoles et à quelles filières tu peux postuler.</p>`],
    ],
    sources: ['inphb2026', 'esatic2026', 'istc2025'],
  },
  {
    slug: 'inscription-ersys-bt-bts',
    titre: "Inscription sur ERSYS pour un BT ou un BTS : mode d'emploi",
    title: "ERSYS : s'inscrire pour un BT ou un BTS, mode d'emploi (Côte d'Ivoire)",
    description: "ERSYS est la plateforme du ministère de l'Enseignement technique pour l'orientation après la 3e, les concours et les inscriptions. À quoi elle sert, les étapes, le calendrier.",
    chapo: "Pour entrer dans l'enseignement technique ou la formation professionnelle, tout passe par ERSYS, la plateforme en ligne du ministère. Voici à quoi elle sert, comment se passe la demande et quand.",
    maj: '30 décembre 2026',
    sections: [
      ['ERSYS, c\'est quoi ?', `
        <p>ERSYS est la plateforme du ministère de l'Enseignement technique, de la Formation professionnelle et de l'Apprentissage (METFPA). Elle a été présentée en 2022 et a remplacé les anciennes « fiches jaunes » de demande d'orientation. L'adresse donnée par le ministère est <strong>www.ersys-ci.net</strong>.</p>
        <p>Elle sert à plusieurs démarches :</p>
        <ul>
          <li>la <strong>demande d'orientation après la 3e</strong> vers l'enseignement technique et la formation professionnelle ;</li>
          <li>les <strong>inscriptions aux concours</strong> d'entrée, par exemple en ${C('concours-lycees-professionnels-centres-des-metiers-voie-bt', 'BT')} ou en ${C('concours-lycees-professionnels-centres-des-metiers-voie-cap', 'CAP')} ;</li>
          <li>les <strong>inscriptions et réinscriptions</strong> dans les établissements, et les inscriptions aux examens.</li>
        </ul>`],
      ['Qui fait la demande ?', `
        <p>C'est <strong>l'élève lui-même</strong> qui fait sa demande sur la plateforme, comme l'a rappelé le ministère en 2023. Son identité est vérifiée par un <strong>code envoyé par SMS</strong>.</p>`],
      ['Les étapes de la demande d\'orientation après la 3e', `
        <ul>
          <li><strong>Se connecter</strong> à ERSYS pendant la période annoncée par le ministère.</li>
          <li><strong>Confirmer son identité</strong> avec le code reçu par SMS.</li>
          <li><strong>Choisir ses filières</strong> par ordre de préférence. Lors de la présentation de la plateforme en 2022, il fallait en indiquer entre 5 et 9, et le ministère a précisé que ces choix comptent dans la délibération.</li>
          <li><strong>Valider</strong> sa demande avant la date limite.</li>
        </ul>
        <p>Pour un BT ou un BTS, l'annuaire ORIMETIER indique ensuite un <strong>dépôt du dossier à la direction régionale la plus proche</strong>.</p>`],
      ['Le calendrier', `
        <p>En 2025, la collecte des vœux après la 3e a duré du <strong>10 avril au 11 juillet</strong>. En 2026, les résultats d'orientation ont été publiés début septembre, à consulter en ligne avec le numéro matricule de l'élève. Les dates de 2027 seront annoncées par communiqué du ministère.</p>`],
      ['Bien choisir ses filières', `
        <ul>
          <li>Pars de ce que tu aimes faire : chaque filière a sa page dans la <a href="/liste-filieres.html">liste des filières techniques</a>, avec ses débouchés.</li>
          <li>Regarde où elle est enseignée : <a href="/liste-villes.html">les formations ville par ville</a> t'aident à choisir des établissements proches de chez toi.</li>
          <li>Ne laisse personne faire la demande à ta place contre de l'argent, et ne passe que par la plateforme officielle.</li>
        </ul>`],
      ['Calcule ton cas sur le simulateur', `
        <p>Toutes les filières ne sont pas ouvertes à tous : diplôme, âge et notes comptent. Le simulateur ORIMETIER te dit quelles filières de BT ou de BTS te sont ouvertes, avant que tu fasses tes choix sur ERSYS.</p>`],
    ],
    sources: ['ersys2025', 'ersys', 'ersys2023', 'oat2026', 'metfpa'],
  },
  {
    slug: 'se-former-abengourou-indenie-djuablin',
    titre: "Se former à Abengourou et dans l'Indénié-Djuablin",
    title: "Se former à Abengourou et dans l'Indénié-Djuablin : établissements et filières",
    description: "Lycée professionnel d'Abengourou, CRAMA, apprentissage, et les villes proches : les formations publiques à Abengourou et dans la région de l'Indénié-Djuablin.",
    chapo: "Tu vis à Abengourou, à Agnibilékrou, à Bettié, à Niablé ou à Zaranou ? Voici les formations publiques que l'annuaire ORIMETIER référence dans la région de l'Indénié-Djuablin, et où aller si ta filière n'y est pas.",
    maj: '30 décembre 2026',
    sections: [
      ['Le lycée professionnel d\'Abengourou', `
        <p>Le <strong>LP Abengourou</strong> prépare à des métiers du bâtiment, de l'électricité et du bois :</p>
        <ul>
          <li><strong>BT :</strong> ${F('construction-metallique','Construction métallique')}, ${F('electricite-batiment','Électricité bâtiment')}.</li>
          <li><strong>CAP :</strong> ${F('construction-metallique','Construction métallique')}, ${F('electricite-d-equipement','Électricité d\'équipement')}, ${F('maconnerie','Maçonnerie')}, ${F('menuiserie-ebenisterie','Menuiserie ébénisterie')}.</li>
        </ul>
        <p>L'entrée se fait par orientation après la 3e ou par concours, sur la plateforme ERSYS : voir le guide <a href="/guides/inscription-ersys-bt-bts.html">Inscription sur ERSYS</a>. Le détail est sur la page <a href="/ville/abengourou.html">Se former à Abengourou</a>.</p>`],
      ['Les arts et métiers d\'art : le CRAMA', `
        <p>Le <strong>Conservatoire régional des arts et métiers (CRAMA) d'Abengourou</strong> recrute par concours, comme le CTAA de Bingerville, pour les arts appliqués et les métiers d'art. Il est ouvert aussi aux élèves qui n'ont pas le BEPC. Voir la fiche ${C('centre-technique-des-arts-appliques-ctaa-conservatoire-regional-des', 'CTAA et CRAMA')}.</p>`],
      ['L\'apprentissage', `
        <p>L'apprentissage permet d'apprendre un métier auprès d'un professionnel de ta ville, avec ou sans diplôme. Les liens utiles sont dans la rubrique <a href="/liens-formation.html">Formation et auto-emploi</a>.</p>`],
      ['Si ta filière n\'est pas dans la région', `
        <p>Beaucoup de filières, comme la comptabilité, le secrétariat, la mécanique automobile ou les BTS, ne sont pas proposées à Abengourou. Les villes les plus proches qui ont une page sur ORIMETIER :</p>
        <ul>
          <li><a href="/ville/bondoukou.html">Bondoukou</a>, qui a aussi une université publique</li>
          <li><a href="/ville/daoukro.html">Daoukro</a></li>
          <li><a href="/ville/bongouanou.html">Bongouanou</a></li>
          <li><a href="/ville/adzope.html">Adzopé</a></li>
        </ul>
        <p>Toutes les villes sont dans <a href="/liste-villes.html">les formations ville par ville</a>.</p>`],
      ['Après le BAC', `
        <p>L'annuaire ORIMETIER ne référence pas d'université publique dans l'Indénié-Djuablin ; la plus proche est à Bondoukou. Après le BAC, les bacheliers de l'Indénié-Djuablin passent par l'orientation nationale ou par les concours des grandes écoles : voir le guide <a href="/guides/orientation-post-bac.html">Orientation post-BAC</a> et la liste des <a href="/liste-superieur.html">universités et grandes écoles</a>.</p>`],
      ['Calcule ton cas sur le simulateur', `
        <p>Le simulateur ORIMETIER vérifie ton profil et te montre les filières et les concours qui te sont ouverts, à Abengourou et dans tout le pays.</p>`],
    ],
    sources: ['ersys2025'],
  },
];

module.exports = { GUIDES, SOURCES };
