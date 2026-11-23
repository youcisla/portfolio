// One env var moves the whole site: canonical, sitemap, llms.txt, JSON-LD and OG URLs
// all read from here. Set SITE_URL when the custom domain lands.
const BASE = (process.env.SITE_URL ?? 'https://youcef-chehboub.vercel.app').replace(/\/+$/, '');
const SITE = { '@type': 'WebSite', name: 'Youcef Chehboub', url: BASE };

const PERSON = {
  '@type': 'Person',
  name: 'Youcef Chehboub',
  jobTitle: ['AI Engineer', 'Full-Stack Developer', 'Automation Engineer'],
  url: BASE,
  sameAs: [
    'https://github.com/youcisla',
    'https://linkedin.com/in/youcisla',
    'https://www.npmjs.com/package/@youcisla/agent-foundry',
    'https://pypi.org/project/agent-foundry-runtime/',
  ],
  address: { '@type': 'PostalAddress', addressLocality: 'Fontainebleau', addressCountry: 'FR' },
  knowsAbout: [
    'AI engineering',
    'multi-agent systems',
    'agent evaluation',
    'Symfony',
    'SQL Server',
    'TypeScript',
    'React',
    'Python',
    'FastAPI',
    'Rust',
    'Go',
    'workflow automation',
    'data pipelines',
  ],
  worksFor: { '@type': 'Organization', name: 'INSEAD' },
  alumniOf: [
    { '@type': 'EducationalOrganization', name: 'IPSSI, Paris' },
    { '@type': 'EducationalOrganization', name: 'ETNA, Ivry-sur-Seine' },
  ],
};

const PERSON_FR = {
  ...PERSON,
  jobTitle: ['Ingénieur IA', 'Développeur full-stack', 'Ingénieur en automatisation'],
  knowsAbout: [
    'ingénierie IA',
    'systèmes multi-agents',
    'évaluation d’agents',
    'Symfony',
    'SQL Server',
    'TypeScript',
    'React',
    'Python',
    'FastAPI',
    'Rust',
    'Go',
    'automatisation des workflows',
    'pipelines de données',
  ],
};

const breadcrumb = (trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name,
    item: `${BASE}${path}`,
  })),
});

const page = (name, description, trail) => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebPage', name, description, url: `${BASE}${trail[trail.length - 1][1]}`, isPartOf: SITE },
    breadcrumb(trail),
  ],
});

// Case studies and notes are articles: they need an author, a publication date and a
// modification date, and they should not claim WebPage.
const article = (headline, description, path, published, updated, trail, extra = {}) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Article',
      headline,
      description,
      url: `${BASE}${path}`,
      mainEntityOfPage: `${BASE}${path}`,
      author: PERSON,
      publisher: PERSON,
      datePublished: published,
      dateModified: updated,
      isPartOf: SITE,
      ...extra,
    },
    breadcrumb(trail),
  ],
});

const service = (name, description, path, trail) => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'ProfessionalService',
      name,
      description,
      url: `${BASE}${path}`,
      founder: PERSON,
      provider: PERSON,
      areaServed: [
        { '@type': 'Country', name: 'France' },
        { '@type': 'AdministrativeArea', name: 'Île-de-France' },
      ],
      availableLanguage: ['en', 'fr'],
      knowsAbout: PERSON.knowsAbout,
    },
    breadcrumb(trail),
  ],
});

const AGENT_FOUNDRY = {
  '@type': 'Organization',
  name: 'Agent Foundry',
  url: 'https://github.com/youcisla/Agent-Foundry',
  sameAs: [
    'https://github.com/youcisla/Agent-Foundry',
    'https://www.npmjs.com/package/@youcisla/agent-foundry',
    'https://pypi.org/project/agent-foundry-runtime/',
  ],
  founder: PERSON,
};

export const ROUTE_META = {
  '/': {
    lang: 'en',
    alternate: { en: '/', fr: '/fr/' },
    title: 'Youcef Chehboub — AI Engineer and Full-Stack Developer',
    description:
      'AI engineer, full-stack developer and automation engineer in Fontainebleau, France. Enterprise platforms at INSEAD, multi-agent products, and every metric published with its source.',
    updated: '2026-11-21',
    jsonLd: { '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: PERSON },
  },
  '/experience/': {
    lang: 'en',
    alternate: { en: '/experience/', fr: '/fr/experience/' },
    title: 'Experience — Youcef Chehboub, AI and Platform Engineer',
    description:
      'Systems Analyst at INSEAD building Symfony and SQL Server platforms, freelance AI engineering since 2024, and a record of training four interns and two apprentices.',
    updated: '2026-11-21',
    jsonLd: page('Experience', 'Roles held and people trained, by Youcef Chehboub.', [['Home', '/'], ['Experience', '/experience/']]),
  },
  '/stack/': {
    lang: 'en',
    alternate: { en: '/stack/', fr: '/fr/stack/' },
    title: 'Stack — languages, tools and contribution history',
    description:
      'Languages and tools measured from public GitHub repositories, plus a contribution calendar that changes daily. No stack list typed by hand.',
    updated: '2026-11-21',
    jsonLd: page('Stack', 'Technology measured from owned repositories, public and private.', [['Home', '/'], ['Stack', '/stack/']]),
  },
  '/notes/agent-evaluation/': {
    lang: 'en',
    alternate: { en: '/notes/agent-evaluation/', fr: '/fr/notes/agent-evaluation/' },
    title: 'How to evaluate an AI agent before you let it act',
    description:
      'Measure routing before answer quality, freeze a holdout before tuning, write the rubric before the judge reads anything, and make every quality gate run on commit.',
    updated: '2026-11-20',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: 'How to evaluate an AI agent before you let it act',
      description:
        'An evaluation method for AI agents: routing accuracy on a frozen case set, a written rubric, and quality gates that execute.',
      author: PERSON,
      publisher: PERSON,
      url: `${BASE}/notes/agent-evaluation/`,
      mainEntityOfPage: `${BASE}/notes/agent-evaluation/`,
      datePublished: '2026-11-20',
      dateModified: '2026-11-20',
      isPartOf: SITE,
      about: [
        { '@type': 'Thing', name: 'agent evaluation' },
        { '@type': 'Thing', name: 'capability routing' },
        { '@type': 'Thing', name: 'quality gates' },
      ],
      mentions: AGENT_FOUNDRY,
    },
  },
  '/hire/': {
    lang: 'en',
    alternate: { en: '/hire/', fr: '/fr/hire/' },
    title: 'Hire an AI engineer — Youcef Chehboub',
    description:
      'Agent systems, full-stack platforms and data pipelines, built in Fontainebleau and delivered with the evaluation that proves they work. Remote across France and the EU.',
    updated: '2026-11-22',
    jsonLd: service('Hire an AI engineer', 'Agent systems, full-stack platforms and data pipelines with the evaluation that proves they work.', '/hire/', [['Home', '/'], ['Hire', '/hire/']]),
  },
  '/mentions-legales/': {
    lang: 'fr',
    title: 'Mentions légales — Youcef Chehboub',
    description:
      'Éditeur, hébergeur, propriété intellectuelle et traitement des données personnelles du site de Youcef Chehboub.',
    updated: '2026-11-23',
    jsonLd: page('Mentions légales', 'Informations légales du site.', [['Accueil', '/fr/'], ['Mentions légales', '/mentions-legales/']]),
  },
  '/work/sentio/': {
    lang: 'en',
    alternate: { en: '/work/sentio/', fr: '/fr/work/sentio/' },
    title: 'Sentio — multi-agent mediation, case study',
    description:
      'How a multi-agent product turns two private accounts into one shared write-up: database-level privacy, crisis detection before generation, and a page that stays consistent.',
    updated: '2026-11-19',
    jsonLd: article('Sentio — multi-agent mediation', 'Case study of a multi-agent mediation product.', '/work/sentio/', '2026-11-17', '2026-11-19', [['Home', '/'], ['Work', '/'], ['Sentio', '/work/sentio/']]),
  },
  '/work/agent-foundry/': {
    lang: 'en',
    alternate: { en: '/work/agent-foundry/', fr: '/fr/work/agent-foundry/' },
    title: 'Agent Foundry — skills, roles and quality gates',
    description:
      'An MIT-licensed agent toolkit: a skill library, three agent roles, a Python orchestrator, a judge on a written rubric and quality gates that run as checks.',
    updated: '2026-11-19',
    jsonLd: article('Agent Foundry — skills, roles and quality gates', 'Case study of an agent skill library and orchestrator.', '/work/agent-foundry/', '2026-11-17', '2026-11-19', [['Home', '/'], ['Work', '/'], ['Agent Foundry', '/work/agent-foundry/']], { about: [AGENT_FOUNDRY], mentions: AGENT_FOUNDRY }),
  },
  '/work/tradebot/': {
    lang: 'en',
    alternate: { en: '/work/tradebot/', fr: '/fr/work/tradebot/' },
    title: 'TradeBot — a trading system measured over 1,074 positions',
    description:
      'A trading agent measured over a committed run of 1,074 positions, with real per-bar costs, a frozen holdout and a risk envelope that cannot be widened at runtime.',
    updated: '2026-11-19',
    jsonLd: article('TradeBot — a trading system measured over 1,074 positions', 'Case study of a measured trading system.', '/work/tradebot/', '2026-11-17', '2026-11-19', [['Home', '/'], ['Work', '/'], ['TradeBot', '/work/tradebot/']]),
  },

  '/fr/': {
    lang: 'fr',
    alternate: { en: '/', fr: '/fr/' },
    title: 'Youcef Chehboub — Ingénieur IA et développeur full-stack',
    description:
      'Ingénieur IA, développeur full-stack et ingénieur en automatisation à Fontainebleau. Plateformes d’entreprise à l’INSEAD, produits multi-agents, et chaque chiffre publié avec sa source.',
    updated: '2026-11-21',
    jsonLd: { '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: PERSON_FR },
  },
  '/fr/experience/': {
    lang: 'fr',
    alternate: { en: '/experience/', fr: '/fr/experience/' },
    title: 'Parcours — Youcef Chehboub, ingénieur IA et plateforme',
    description:
      'Analyste systèmes à l’INSEAD sur des plateformes Symfony et SQL Server, ingénieur IA indépendant depuis 2024, et un suivi de formation de quatre stagiaires et deux alternants.',
    updated: '2026-11-21',
    jsonLd: page('Parcours', 'Postes occupés et personnes formées, par Youcef Chehboub.', [['Accueil', '/fr/'], ['Parcours', '/fr/experience/']]),
  },
  '/fr/stack/': {
    lang: 'fr',
    alternate: { en: '/stack/', fr: '/fr/stack/' },
    title: 'Stack — langages, outils et historique de contributions',
    description:
      'Langages et outils mesurés depuis des dépôts GitHub publics, avec un calendrier de contributions qui évolue chaque jour. Aucune liste saisie à la main.',
    updated: '2026-11-21',
    jsonLd: page('Stack', 'Technologies mesurées depuis mes dépôts, publics et privés.', [['Accueil', '/fr/'], ['Stack', '/fr/stack/']]),
  },
  '/fr/notes/agent-evaluation/': {
    lang: 'fr',
    alternate: { en: '/notes/agent-evaluation/', fr: '/fr/notes/agent-evaluation/' },
    title: 'Comment évaluer un agent IA avant de le laisser agir',
    description:
      'Mesurer le routage avant la qualité des réponses, figer une réserve avant le réglage, écrire la grille avant que le juge ne lise, et faire tourner chaque garde-fou à chaque commit.',
    updated: '2026-11-20',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: 'Comment évaluer un agent IA avant de le laisser agir',
      description:
        'Une méthode d’évaluation pour agents IA : précision de routage sur un ensemble figé, grille écrite et garde-fous qui s’exécutent.',
      author: PERSON_FR,
      publisher: PERSON_FR,
      url: `${BASE}/fr/notes/agent-evaluation/`,
      mainEntityOfPage: `${BASE}/fr/notes/agent-evaluation/`,
      datePublished: '2026-11-20',
      dateModified: '2026-11-20',
      isPartOf: SITE,
      inLanguage: 'fr-FR',
      about: [
        { '@type': 'Thing', name: 'évaluation d’agents' },
        { '@type': 'Thing', name: 'routage de compétences' },
        { '@type': 'Thing', name: 'garde-fous de qualité' },
      ],
      mentions: AGENT_FOUNDRY,
    },
  },
  '/fr/hire/': {
    lang: 'fr',
    alternate: { en: '/hire/', fr: '/fr/hire/' },
    title: 'Engager un ingénieur IA — Youcef Chehboub',
    description:
      'Systèmes d’agents, plateformes full-stack et pipelines de données, construits à Fontainebleau et livrés avec l’évaluation qui prouve qu’ils fonctionnent. À distance en France et dans l’UE.',
    updated: '2026-11-22',
    jsonLd: service('Engager un ingénieur IA', 'Systèmes d’agents, plateformes full-stack et pipelines de données, livrés avec l’évaluation qui prouve qu’ils fonctionnent.', '/fr/hire/', [['Accueil', '/fr/'], ['Engager', '/fr/hire/']]),
  },
  '/fr/work/sentio/': {
    lang: 'fr',
    alternate: { en: '/work/sentio/', fr: '/fr/work/sentio/' },
    title: 'Sentio — médiation multi-agents, étude de cas',
    description:
      'Comment un produit multi-agents transforme deux comptes privés en une synthèse commune : confidentialité au niveau de la base, détection de crise avant génération, et une page qui reste cohérente.',
    updated: '2026-11-19',
    jsonLd: article('Sentio — médiation multi-agents', 'Étude de cas d’un produit de médiation multi-agents.', '/fr/work/sentio/', '2026-11-17', '2026-11-19', [['Accueil', '/fr/'], ['Projets', '/fr/'], ['Sentio', '/fr/work/sentio/']]),
  },
  '/fr/work/agent-foundry/': {
    lang: 'fr',
    alternate: { en: '/work/agent-foundry/', fr: '/fr/work/agent-foundry/' },
    title: 'Agent Foundry — compétences, rôles et garde-fous de qualité',
    description:
      'Une boîte à outils d’agents sous licence MIT : bibliothèque de compétences, trois rôles d’agents, orchestrateur Python, juge sur grille écrite et garde-fous exécutés comme des vérifications.',
    updated: '2026-11-19',
    jsonLd: article('Agent Foundry — compétences, rôles et garde-fous', 'Étude de cas d’une bibliothèque de compétences et de son orchestrateur.', '/fr/work/agent-foundry/', '2026-11-17', '2026-11-19', [['Accueil', '/fr/'], ['Projets', '/fr/'], ['Agent Foundry', '/fr/work/agent-foundry/']], { about: [AGENT_FOUNDRY], mentions: AGENT_FOUNDRY }),
  },
  '/fr/work/tradebot/': {
    lang: 'fr',
    alternate: { en: '/work/tradebot/', fr: '/fr/work/tradebot/' },
    title: 'TradeBot — un système de trading mesuré sur 1 074 positions',
    description:
      'Un agent de trading mesuré sur une exécution versionnée de 1 074 positions, avec les coûts réels par barre, une réserve figée et une enveloppe de risque impossible à élargir à l’exécution.',
    updated: '2026-11-19',
    jsonLd: article('TradeBot — un système de trading mesuré sur 1 074 positions', 'Étude de cas d’un système de trading mesuré.', '/fr/work/tradebot/', '2026-11-17', '2026-11-19', [['Accueil', '/fr/'], ['Projets', '/fr/'], ['TradeBot', '/fr/work/tradebot/']]),
  },
};

export const ABSOLUTE = BASE;
