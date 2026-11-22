import { m, pct } from './data/site';

export type Locale = 'en' | 'fr';

export const isLocale = (value: string): value is Locale => value === 'en' || value === 'fr';

/** Prefix an app path with the locale segment. English is the default, unprefixed tree. */
export const ln = (locale: Locale, path: string) => (locale === 'fr' ? `/fr${path}` : path);

/** Numbers follow the locale: French uses comma decimals, narrow spaces for groups
 *  and a space before the percent sign. */
export const num = (locale: Locale, value: number, digits = 0) =>
  value.toLocaleString(locale === 'fr' ? 'fr-FR' : 'en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

export const pctL = (locale: Locale, value: number, digits = 1) =>
  `${num(locale, value * 100, digits)}${locale === 'fr' ? ' %' : '%'}`;

const month = (locale: Locale, iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleString(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

const en = {
  skip: 'Skip to content',
  nav: {
    label: 'Primary',
    work: 'Work',
    experience: 'Experience',
    stack: 'Stack',
    notes: 'Notes',
    contact: 'Contact',
    resume: 'Resume',
    language: 'Français',
    languageLabel: 'Switch to French',
  },
  home: {
    greeting: 'Independent engineer',
    location: 'Fontainebleau, France',
    lead: 'AI engineer, full-stack developer and automation engineer.',
    leadBody:
      'I build agent products, web platforms and the data pipelines behind them, from the first idea to the systems that run it.',
    ctaWork: 'View selected work',
    ctaEmail: 'Email me',
    areasLabel: 'Areas of work',
    indexLabel: 'A practice in building',
    indexAi: 'AI products',
    indexFullStack: 'Full-stack systems',
    indexAutomation: 'Automation & data',
    indexNote: 'Selected work below',
    numbersLabel: 'Key numbers',
    stats: [
      `Agent Foundry skill routing: right skill ranked first across ${m.af_routing_cases.value} cases`,
      `Agent Foundry skills, backed by ${m.af_gates.value} verification gates`,
      'NYC TLC trip files, 2009 legacy and 2016 schemas, merged by DataLakeNYCtaxi',
      'weather readings aggregated into the Gold layer of DataLake Météo',
    ],
    selectedWork: 'Selected work',
    selectedWorkSub: 'Projects spanning agents, data pipelines and automation.',
    moreWork: 'More work',
    live: 'Live',
    code: 'Code',
    caseStudy: 'Case study',
    openLive: 'Open live',
    readCode: 'Read the code',
    selectedWorkTag: 'SELECTED WORK',
    screenshot: 'screenshot',
    gbSuffix: ' GB',
  },
  experience: {
    title: 'Experience',
    sub: 'The roles I have held, and the people I trained along the way.',
    roles: 'Roles',
    entries: [
      {
        role: 'Systems Analyst — INSEAD',
        meta: 'Fontainebleau · Dec 2023 – Present',
        body: 'Enterprise platform engineering and data integration on APOL (Symfony, SQL Server): domain features end to end, award and budget integrity, a funding dashboard and a paginated catalogue API. Led the PeopleSoft to Salesforce data review and own the SQL Server schema changes each release depends on.',
      },
      {
        role: 'Independent AI & Automation Engineer',
        meta: 'Freelance · 2024 – Present',
        body: 'Builds and ships agent systems with limited authority: schema-validated output, evaluation harnesses, human approval gates and audit trails. Products include Sentio, Agent Foundry and TradeBot, alongside the n8n content stack.',
      },
    ],
    enablement: 'AI enablement',
    enablementBody1:
      'The interns and apprentices below are the formal part. The rest is day to day: answering AI questions from colleagues and team members across the teams I work with, usually the same ones until they stick. Which model to use for what, where an AI step saves an hour, and where it looks faster and costs more later.',
    enablementBody2:
      'I share what I know without holding it back, and without judgement about who is asking or what they build with it. Knowledge that stays with one person is a single point of failure.',
    enablementNote:
      "First-hand mentoring record. Builds stayed private at the interns' request; apprentice evidence is a private commit log, so nothing here is externally verifiable.",
  },
  stack: {
    title: 'Stack',
    sub: 'Measured from public repositories, not typed by hand.',
    whatIUse: 'What I use',
    measured: (date: string, repositories: number) =>
      `Measured ${date} from ${repositories} public repositories: language bytes from the GitHub API, tools from repository manifests; the snapshot is src/data/stack.json.`,
    toolsLabel: 'Tools',
    harnesses: 'Harnesses I have run',
    reading: (workflows: number) =>
      `I try new models the week they land, and check Hugging Face most days for what the community ships next. Also ${workflows} private n8n workflows (self-reported, not publicly reproducible).`,
  },
  footer: {
    tagline: 'AI engineer, full-stack developer and automation engineer. Fontainebleau, France.',
    cvEn: 'Download CV (EN)',
    cvFr: 'Télécharger le CV (FR)',
    copyright: 'Copyright © 2026 Youcef Chehboub. All rights reserved.',
  },
  casePage: {
    allWork: 'All work',
    back: '← Back to the portfolio',
    backShort: 'Back to the portfolio',
    publishedOn: 'Published on',
    and: ' and ',
    limits: 'Limits',
    reproduce: 'Reproduce',
    notFound: 'Not found',
    copyright: 'Copyright © 2026 Youcef Chehboub. All rights reserved.',
  },
  period: (start: string, end?: string) => {
    const from = `From ${month('en', start)}`;
    if (!end) return from;
    const to = month('en', end);
    return month('en', start) === to ? from : `${from} to ${to}`;
  },
  kinds: { intern: 'intern', apprentice: 'apprentice' },
};

const fr: typeof en = {
  skip: 'Aller au contenu',
  nav: {
    label: 'Principale',
    work: 'Projets',
    experience: 'Parcours',
    stack: 'Stack',
    notes: 'Notes',
    contact: 'Contact',
    resume: 'CV',
    language: 'English',
    languageLabel: 'Passer en anglais',
  },
  home: {
    greeting: 'Ingénieur indépendant',
    location: 'Fontainebleau, France',
    lead: 'Ingénieur IA, développeur full-stack et ingénieur en automatisation.',
    leadBody:
      "Je construis des produits à base d'agents, des plateformes web et les pipelines de données qui les alimentent, de la première idée aux systèmes qui les font tourner.",
    ctaWork: 'Voir les projets',
    ctaEmail: "M'écrire",
    areasLabel: "Domaines d'activité",
    indexLabel: 'Concevoir et construire',
    indexAi: 'Produits IA',
    indexFullStack: 'Systèmes full-stack',
    indexAutomation: 'Automatisation et données',
    indexNote: 'Projets ci-dessous',
    numbersLabel: 'Chiffres clés',
    stats: [
      `Routage des compétences d'Agent Foundry : la bonne compétence classée première sur ${num('fr', m.af_routing_cases.value)} cas`,
      `compétences Agent Foundry, adossées à ${num('fr', m.af_gates.value)} garde-fous de vérification`,
      'fichiers de trajets NYC TLC, schémas 2009 et 2016 fusionnés par DataLakeNYCtaxi',
      'relevés météo agrégés dans la couche Gold de DataLake Météo',
    ],
    gbSuffix: ' Go',
    selectedWork: 'Projets sélectionnés',
    selectedWorkSub: 'Des projets entre agents, pipelines de données et automatisation.',
    moreWork: 'Autres projets',
    live: 'En ligne',
    code: 'Code',
    caseStudy: "Étude de cas",
    openLive: 'Ouvrir',
    readCode: 'Lire le code',
    selectedWorkTag: 'PROJETS',
    screenshot: 'capture d’écran',
  },
  experience: {
    title: 'Parcours',
    sub: 'Les postes occupés, et les personnes formées en chemin.',
    roles: 'Postes',
    entries: [
      {
        role: 'Analyste systèmes — INSEAD',
        meta: 'Fontainebleau · déc. 2023 – aujourd’hui',
        body: "Ingénierie de plateforme et intégration de données sur APOL (Symfony, SQL Server) : fonctionnalités métier de bout en bout, intégrité des primes et des budgets, tableau de bord de financement et API de catalogue paginée. J'ai piloté la revue des données PeopleSoft vers Salesforce et je porte les évolutions de schéma SQL Server dont chaque mise en production dépend.",
      },
      {
        role: 'Ingénieur IA et automatisation indépendant',
        meta: 'Freelance · 2024 – aujourd’hui',
        body: "Conception et livraison de systèmes d'agents à autorité limitée : sorties validées par schéma, harnais d'évaluation, validations humaines et pistes d'audit. Produits : Sentio, Agent Foundry et TradeBot, ainsi que la chaîne de contenu n8n.",
      },
    ],
    enablement: "Transmission de l'IA",
    enablementBody1:
      "Les stagiaires et alternants ci-dessous sont la partie formelle. Le reste se joue au quotidien : répondre aux questions sur l'IA de collègues et de membres d'équipes avec lesquels je travaille, souvent les mêmes jusqu'à ce qu'elles tiennent. Quel modèle pour quel usage, où une étape d'IA fait gagner une heure, et où elle paraît plus rapide mais coûte davantage plus tard.",
    enablementBody2:
      "Je partage ce que je sais sans le retenir, et sans jugement sur qui pose la question ni sur ce qu'il en construit. Une connaissance qui reste chez une seule personne est un point de défaillance unique.",
    enablementNote:
      "Suivi de mentorat direct. Les réalisations sont restées privées à la demande des stagiaires ; les preuves pour l'alternance sont un journal de commits privé, donc rien ici n'est vérifiable de l'extérieur.",
  },
  stack: {
    title: 'Stack',
    sub: 'Mesuré depuis des dépôts publics, pas saisi à la main.',
    whatIUse: "Ce que j'utilise",
    measured: (date: string, repositories: number) =>
      `Mesuré le ${date} sur ${repositories} dépôts publics : octets par langage via l'API GitHub, outils via les manifestes des dépôts ; l'instantané est src/data/stack.json.`,
    toolsLabel: 'Outils',
    harnesses: "Harnais que j'ai utilisés",
    reading: (workflows: number) =>
      `J'essaie les nouveaux modèles la semaine de leur sortie, et je regarde Hugging Face presque tous les jours pour voir ce que la communauté publie ensuite. Également ${workflows} workflows n8n privés (déclaratif, non reproductible publiquement).`,
  },
  footer: {
    tagline: 'Ingénieur IA, développeur full-stack et ingénieur en automatisation. Fontainebleau, France.',
    cvEn: 'Download CV (EN)',
    cvFr: 'Télécharger le CV (FR)',
    copyright: 'Copyright © 2026 Youcef Chehboub. Tous droits réservés.',
  },
  casePage: {
    allWork: 'Tous les projets',
    back: '← Retour au portfolio',
    backShort: 'Retour au portfolio',
    publishedOn: 'Publié sur',
    and: ' et ',
    limits: 'Limites',
    reproduce: 'Reproduire',
    notFound: 'Page introuvable',
    copyright: 'Copyright © 2026 Youcef Chehboub. Tous droits réservés.',
  },
  period: (start: string, end?: string) => {
    const from = `Depuis ${month('fr', start)}`;
    if (!end) return from;
    const to = month('fr', end);
    return month('fr', start) === to ? from : `${month('fr', start)} – ${to}`;
  },
  kinds: { intern: 'stage', apprentice: 'alternance' },
};

export const copy = { en, fr } as const;

// French copy for the project records and the mentoring timeline, keyed by their English
// name. Overlaying keeps the source data files single-language and lets a missing entry
// fall back to English instead of rendering a blank card.
export const frProjects: Record<string, { kicker: string; body: string; metricValue?: string; metricLabel?: string }> = {
  Sentio: {
    kicker: 'Produit multi-agents',
    body: "Deux personnes écrivent chacune leur version en privé. Des agents spécialisés en font une synthèse commune. Les notes brutes restent illisibles pour l'autre participant, au niveau de la base de données.",
  },
  'Agent Foundry': {
    kicker: 'Runtime open source',
    body: `Un runtime qui garde les agents de code sur la tâche : ${m.af_skills.value} compétences originales, ${m.af_agents.value} rôles d'agents et ${m.af_gates.value} garde-fous de vérification.`,
  },
  'Content automation': {
    kicker: 'Stack n8n privée',
    body: `${m.n8n_workflows.value} workflows privés qui génèrent et republient des vidéos et de la musique IA, avec rendu, sous-titres et publication planifiée. Déclaratif : les workflows ne sont pas reproductibles publiquement.`,
  },
  'DataLake Météo': {
    kicker: 'Ingénierie de données',
    body: "Les archives Météo-France et les flux temps réel Open-Meteo arrivent dans un lac de données en médaillon sur HDFS, orchestré par Airflow et diffusé via Kafka et Spark.",
  },
  TradeBot: {
    kicker: 'Système mesuré',
    body: `Un système de trading mesuré sur une exécution versionnée de ${num('fr', m.tradebot_positions.value)} positions : ${pctL('fr', m.tradebot_win_rate.value)} de trades gagnants, ${m.tradebot_avg_r.value >= 0 ? '+' : ''}${num('fr', m.tradebot_avg_r.value, 2)}R en moyenne par trade (1R = risque par trade), avec un gagnant moyen de ~${num('fr', m.tradebot_avg_win_r.value, 2)}R et un perdant moyen de ~${num('fr', m.tradebot_avg_loss_r.value, 2)}R.`,
    metricValue: `${m.tradebot_avg_r.value >= 0 ? '+' : ''}${num('fr', m.tradebot_avg_r.value, 2)}R`,
    metricLabel: `moyenne sur ${num('fr', m.tradebot_positions.value)} positions versionnées`,
  },
};

type CaseCopy = {
  summary: string;
  sections: Array<[string, string]>;
  limits: string;
  reproduce: string;
};

export const casesFr: Record<string, CaseCopy> = {
  sentio: {
    summary:
      'Deux personnes en conflit écrivent chacune leur version en privé. Des agents spécialisés transforment les deux versions en une synthèse commune.',
    sections: [
      ['Problème', 'Il fallait une synthèse commune équitable sans exposer les notes brutes de l’un ou de l’autre.'],
      ['Contrainte', 'La confidentialité devait tenir au niveau de la base de données, pas dans l’interface, et le langage de crise devait être détecté avant toute génération.'],
      ['Décision', 'Sécurité au niveau des lignes par participant, une synthèse comme seul contenu qui traverse, et un contrôle de crise avant génération qui court-circuite le pipeline.'],
      ['Résultat', 'Les notes brutes restent illisibles pour l’autre participant ; seule la lecture approuvée est partagée.'],
    ],
    limits:
      'Le code source est privé. La politique RLS et l’ensemble d’évaluation du langage de crise ne sont pas publiés : l’affirmation de confidentialité est démontrée par le produit en ligne, non par un artefact public.',
    reproduce: 'Dépôt privé. La démo en ligne fait foi : ouvrez-la et écrivez une version.',
  },
  'agent-foundry': {
    summary:
      'Un runtime qui garde les agents de code IA sur la tâche : planifier, exécuter, vérifier, avec des compétences, des rôles d’agents et des garde-fous de vérification.',
    sections: [
      ['Problème', 'Les agents de code dérivent : ils sur-commentent, sur-installent et sautent la vérification.'],
      ['Contrainte', 'Local d’abord, sans compte cloud, sans télémétrie, un seul paquet Python.'],
      ['Décision', `Encoder le workflow en compétences, ${m.af_agents.value} rôles d’agents et ${m.af_gates.value} garde-fous exécutés depuis un seul script.`],
      ['Résultat', `${num('fr', m.af_skills.value)} compétences originales et ${num('fr', m.af_agents.value)} rôles d’agents, avec une évaluation de routage à ${pctL('fr', m.af_routing_top1.value)} top-1 et ${pctL('fr', m.af_routing_top3.value)} top-3 sur ${num('fr', m.af_routing_cases.value)} cas (${num('fr', m.af_routing_dev.value)} développement, ${num('fr', m.af_routing_holdout.value)} réserve). Publié sur npm et PyPI avec ${num('fr', m.af_github_stars.value)} étoile GitHub et ${num('fr', m.af_npm_weekly.value)} téléchargements npm la dernière semaine à l’instantané.`],
    ],
    limits:
      'Aucun service hébergé, et aucune garantie qu’une compétence aide sur toutes les tâches. Deux compétences optionnelles portent leur propre licence Apache-2.0. Le corpus de routage est petit et uniquement en anglais.',
    reproduce: 'python scripts/check.py --gate route-eval --json, puis comparer evals/routing/baseline.json.',
  },
  tradebot: {
    summary:
      'Un système de trading mesuré sur une exécution versionnée. Chaque chiffre de cette page vient de l’artefact de mesure, pas d’un résumé de backtest écrit à la main.',
    sections: [
      ['Problème', 'Une stack de trading volumineuse ne pouvait pas se connecter à un courtier ; ses tests ne passaient que parce qu’ils utilisaient tous un mock.'],
      ['Contrainte', 'Mesurer avant d’automatiser : coûts, spread, anticipation et réserve figée avant toute affirmation.'],
      ['Décision', 'Reconstruire autour d’un artefact de mesure versionné : découpage au fil de l’eau, coûts réels par barre, entrées à cours limite devant être touchées, et une enveloppe de risque impossible à élargir à l’exécution.'],
      ['Résultat', `L’exécution versionnée couvre ${num('fr', m.tradebot_positions.value)} positions avec ${pctL('fr', m.tradebot_win_rate.value, 2)} de trades gagnants, ${m.tradebot_avg_r.value >= 0 ? '+' : ''}${num('fr', m.tradebot_avg_r.value, 2)}R en moyenne par trade, et une réserve de ${num('fr', m.tradebot_holdout_positions.value)} positions.`],
    ],
    limits:
      `L’agrégat de ${m.tradebot_readme_positions.value.toLocaleString('fr-FR')} positions cité dans le README n’est pas versionné comme journal brut ; seule l’exécution de ${m.tradebot_positions.value.toLocaleString('fr-FR')} positions dans state/measurement.json est reproductible aujourd’hui.`,
    reproduce: 'python scripts/measure.py, puis comparer state/measurement.json.',
  },
};

// Display names only; the English name stays the key so overlays and component
// lookups keep working. Brand-like names (TradeBot, Sentio, UMMG) are not listed.
export const frProjectNames: Record<string, string> = {
  'Content automation': 'Automatisation de contenu',
  'Kafka Weather Streaming': 'Streaming météo Kafka',
  'Big Data platform': 'Plateforme Big Data',
  'Data Validator': 'Validateur de données',
};

export const frMoreWork: Record<string, string> = {
  'NYC Taxi × Météo': `${num('fr', m.nyc_parquet_gb.value, 1)} Go de parquet TLC réconciliés entre schémas anciens et récents.`,
  'DataLake · Green Taxi': 'Des millions de trajets à travers Spark sur un vrai cluster.',
  'Kafka Weather Streaming': 'Open-Meteo vers Kafka, puis Spark Structured Streaming.',
  'Big Data platform': 'Lac de données en médaillon sur plusieurs gigaoctets de données de marché et d’actualité.',
  'Rust ETL': 'ETL et reporting de trafic aérien en Rust.',
  'Chicago Crimes': 'Données criminelles de Chicago en pandas, puis en Spark.',
  'NYC Crime in Parks': 'Données ouvertes du NYPD, prévision SARIMAX et tableau de bord Astryx.',
  'Chapter Zero Studio': 'Des chapitres JSON à une vidéo narrée terminée.',
  'Zero-Trust Trader': 'Recherche de trading autonome où l’IA n’a pas l’autorité d’agir.',
  UMMG: 'Un point d’entrée compatible OpenAI avec mémoire persistante partagée.',
  DiaPredict: 'Cinq tâches de machine learning pour une seule question clinique.',
  Verdictum: 'Résolution de conflits par analyse de cas.',
  'Data Validator': 'Comparaison universelle de données avec historique d’exécution.',
  DocFlow: 'Plateforme intelligente de documents née d’un hackathon.',
  'Yopem QR': 'Plateforme open source de gestion de QR codes.',
  ParaHub: 'Annuaire vétérinaire de parasites avec un modèle de preuve à trois niveaux.',
  FitVision: 'Application de fitness par vision par ordinateur.',
  EcoPulse: 'Tableau de bord des risques environnementaux, inondations et sécheresses.',
};

export const frEnablement: Record<string, { kind: string; level: string; outcome: string }> = {
  Nataël: {
    kind: 'stage',
    level: 'Lycéen, aucune expérience du code',
    outcome: 'A livré une application web de tâches assistée par IA.',
  },
  Kelyane: {
    kind: 'stage',
    level: 'Lycéenne, aucune expérience du code',
    outcome: 'A livré un labyrinthe et un jeu de serpent avec des adversaires IA, puis les a fusionnés en une variante de Pac-Man où l’IA joue le fantôme et le joueur.',
  },
  Max: {
    kind: 'stage',
    level: 'Lycéen, aucune expérience du code',
    outcome: 'A livré une application mobile de tâches assistée par IA qui bloque les applications distrayantes pour réduire les pertes de concentration.',
  },
  Tene: {
    kind: 'alternance',
    level: 'Aucune expérience de plateforme',
    outcome: 'Traite des tickets Jira de bout en bout sur une plateforme d’entreprise, 80 % frontend et 20 % backend, de la lecture du ticket au déploiement et aux tests avant/après déploiement, avec des commits quotidiens.',
  },
  Georges: {
    kind: 'alternance',
    level: 'Aucune expérience de plateforme',
    outcome: 'Traite des tickets Jira de bout en bout, 80 % backend et 20 % frontend, selon la même boucle de déploiement et de tests avant/après déploiement, avec des commits quotidiens.',
  },
};

export type Copy = typeof en;

export const momentCopy: Record<Locale, { line: string; labels: string[]; fragments: string[]; ariaLabel: string }> = {
  en: {
    line: 'The same move every time: raw input, a system, something you can operate.',
    ariaLabel: 'How the work fits together',
    labels: ['agents', 'automation', 'data'],
    fragments: [
      `${m.af_skills.value} skills`,
      `${m.af_agents.value} agents`,
      `${m.af_gates.value} gates`,
      `${m.af_routing_cases.value} routed`,
      pct(m.af_routing_top1.value),
      pct(m.af_routing_top3.value),
      `${m.af_npm_weekly.value}/week`,
      `${m.af_github_stars.value} stars`,
    ],
  },
  fr: {
    line: 'Le même geste à chaque fois : une entrée brute, un système, quelque chose que vous pouvez piloter.',
    ariaLabel: 'Comment le travail s’articule',
    labels: ['agents', 'automatisation', 'données'],
    fragments: [
      `${num('fr', m.af_skills.value)} compétences`,
      `${num('fr', m.af_agents.value)} agents`,
      `${num('fr', m.af_gates.value)} garde-fous`,
      `${num('fr', m.af_routing_cases.value)} routés`,
      pctL('fr', m.af_routing_top1.value),
      pctL('fr', m.af_routing_top3.value),
      `${num('fr', m.af_npm_weekly.value)}/semaine`,
      `${num('fr', m.af_github_stars.value)} étoile`,
    ],
  },
};

type NoteSection = { h2: string; p: string[] };
type NoteCopy = {
  kicker: string;
  h1: string;
  lead: string;
  sections: NoteSection[];
  list: string[];
  ctaLead: string;
  ctaLink: string;
  ctaTail: string;
};

const cases = m.af_routing_cases.value;
const dev = m.af_routing_dev.value;
const holdout = m.af_routing_holdout.value;
const top1 = pct(m.af_routing_top1.value);
const top3 = pct(m.af_routing_top3.value);
const positions = m.tradebot_positions.value.toLocaleString('en-US');
const holdoutPositions = m.tradebot_holdout_positions.value;

export const note: Record<Locale, NoteCopy> = {
  en: {
    kicker: 'Note · agent evaluation',
    h1: 'How to evaluate an AI agent before you let it act',
    lead: `An agent that is wrong looks exactly like an agent that is right until you measure it. Everything below comes from Agent Foundry, a skill library of ${m.af_skills.value} skills, ${m.af_agents.value} agent roles and ${m.af_gates.value} quality gates, with a published routing baseline behind it.`,
    sections: [
      {
        h2: 'Start with the cheapest question, not the hardest one',
        p: [
          'Most teams begin by grading answer quality, which is slow and subjective. The first thing worth measuring is narrower: given a task, does the system pick the right capability at all? If it routes to the wrong skill, the quality of that skill never matters.',
          `Agent Foundry ships ${cases} routing cases. On the frozen set, the correct skill ranks first ${top1} of the time and appears in the top three ${top3} of the time. That number is the foundation the rest of the evaluation stands on, and it costs a fraction of what answer grading costs.`,
        ],
      },
      {
        h2: 'Split the cases before you have results to like',
        p: [
          `The ${cases} cases are split ${dev} development and ${holdout} holdout. The split is fixed before tuning starts. A number produced on cases you have already adjusted against is a memory of your changes, not a measurement.`,
          `This is the same rule a trading system needs: measure the holdout first, then decide whether the system has earned the right to run. TradeBot's committed run covers ${positions} positions with a ${holdoutPositions}-position holdout kept out of the tuning loop.`,
        ],
      },
      {
        h2: 'Write the rubric before the judge reads anything',
        p: [
          "A model grading another model without a written rubric grades style. Put the criteria in text first: what the answer must contain, what makes it wrong, what counts as unverifiable. The judge receives the rubric and the output, nothing else. When a result surprises you, the argument is about the rubric, which can be edited and re-run, not about the judge's mood.",
        ],
      },
      {
        h2: 'Make the gates run',
        p: [
          `A quality gate in a document is a wish. In Agent Foundry the ${m.af_gates.value} gates are executable checks: a skill that fails one does not ship. The difference shows up the first time a change looks harmless and a gate fails anyway.`,
        ],
      },
      {
        h2: 'Then, and only then, the answer quality',
        p: [
          'With routing and gates stable, answer grading becomes useful rather than noisy. It also becomes cheap to interpret: a regression is a regression against a fixed set, not a feeling about a demo.',
        ],
      },
      {
        h2: 'What to copy even if you build none of this',
        p: [],
      },
    ],
    list: [
      'Measure the routing or selection step before the output step.',
      'Freeze a holdout before you start tuning, and never move its boundary.',
      'Write the rubric in prose first, and version it with the code.',
      'Turn every gate into something that runs on commit.',
      'Keep the numbers somewhere you can cite, so a claim is checkable later.',
    ],
    ctaLead:
      'The library, roles, gates and routing harness are open:',
    ctaLink: 'github.com/youcisla/Agent-Foundry',
    ctaTail:
      'If you want the same discipline applied to a system you are shipping,',
  },
  fr: {
    kicker: 'Note · évaluation d’agents',
    h1: 'Comment évaluer un agent IA avant de le laisser agir',
    lead: `Un agent qui se trompe ressemble exactement à un agent qui a raison, tant qu’on ne l’a pas mesuré. Tout ce qui suit vient d’Agent Foundry : une bibliothèque de ${m.af_skills.value} compétences, ${m.af_agents.value} rôles d’agents et ${m.af_gates.value} garde-fous de qualité, adossée à une base de référence de routage publiée.`,
    sections: [
      {
        h2: 'Commencer par la question la moins chère, pas la plus difficile',
        p: [
          'La plupart des équipes commencent par noter la qualité des réponses : c’est lent et subjectif. La première chose à mesurer est plus étroite : face à une tâche, le système choisit-il seulement la bonne capacité ? S’il route vers la mauvaise compétence, la qualité de cette compétence n’entre jamais en jeu.',
          `Agent Foundry embarque ${num('fr', cases)} cas de routage. Sur l’ensemble figé, la bonne compétence arrive en tête ${pctL('fr', m.af_routing_top1.value)} du temps et figure dans les trois premières ${pctL('fr', m.af_routing_top3.value)} du temps. Ce chiffre est le socle sur lequel repose le reste de l’évaluation, et il coûte une fraction de ce que coûte la notation des réponses.`,
        ],
      },
      {
        h2: 'Séparer les cas avant d’avoir des résultats qui plaisent',
        p: [
          `Les ${num('fr', cases)} cas se répartissent en ${num('fr', dev)} cas de développement et ${num('fr', holdout)} cas de réserve. La séparation est figée avant le réglage. Un chiffre obtenu sur des cas déjà ajustés est le souvenir de vos modifications, pas une mesure.`,
          `C’est la même règle qu’un système de trading : mesurer d’abord la réserve, puis décider si le système a mérité le droit de tourner. L’exécution versionnée de TradeBot couvre ${num('fr', m.tradebot_positions.value)} positions, avec une réserve de ${num('fr', holdoutPositions)} positions tenue hors de la boucle de réglage.`,
        ],
      },
      {
        h2: 'Écrire la grille avant que le juge ne lise quoi que ce soit',
        p: [
          'Un modèle qui en note un autre sans grille écrite note le style. Posez d’abord les critères par écrit : ce que la réponse doit contenir, ce qui la rend fausse, ce qui compte comme non vérifiable. Le juge reçoit la grille et la sortie, rien de plus. Quand un résultat surprend, le débat porte sur la grille, qui se modifie et se relance, pas sur l’humeur du juge.',
        ],
      },
      {
        h2: 'Faire tourner les garde-fous',
        p: [
          `Un garde-fou de qualité dans un document est un vœu. Dans Agent Foundry, les ${m.af_gates.value} garde-fous sont des vérifications exécutables : une compétence qui en échoue une ne part pas. La différence apparaît la première fois qu’un changement paraît anodin et qu’un garde-fou échoue quand même.`,
        ],
      },
      {
        h2: 'Ensuite, et seulement ensuite, la qualité des réponses',
        p: [
          'Une fois le routage et les garde-fous stables, noter les réponses devient utile plutôt que bruyant. Cela devient aussi peu coûteux à interpréter : une régression est une régression face à un ensemble fixe, pas un sentiment sur une démo.',
        ],
      },
      {
        h2: 'Ce qu’il faut copier même si vous ne construisez rien de tout ça',
        p: [],
      },
    ],
    list: [
      'Mesurer l’étape de routage ou de sélection avant l’étape de sortie.',
      'Figer une réserve avant de commencer le réglage, et ne jamais déplacer sa frontière.',
      'Écrire la grille en prose d’abord, et la versionner avec le code.',
      'Transformer chaque garde-fou en quelque chose qui tourne à chaque commit.',
      'Garder les chiffres dans un endroit citable, pour qu’une affirmation reste vérifiable plus tard.',
    ],
    ctaLead:
      'La bibliothèque, les rôles, les garde-fous et le harnais de routage sont ouverts :',
    ctaLink: 'github.com/youcisla/Agent-Foundry',
    ctaTail:
      'Si vous voulez la même discipline appliquée à un système que vous livrez,',
  },
};
