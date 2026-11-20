const BASE = 'https://youcef-chehboub.vercel.app';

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
    'Python',
    'workflow automation',
    'data pipelines',
  ],
  worksFor: { '@type': 'Organization', name: 'INSEAD' },
  alumniOf: [
    { '@type': 'EducationalOrganization', name: 'IPSSI, Paris' },
    { '@type': 'EducationalOrganization', name: 'ETNA, Ivry-sur-Seine' },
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
    { '@type': 'WebPage', name, description, url: `${BASE}${trail[trail.length - 1][1]}`, isPartOf: { '@type': 'WebSite', name: 'Youcef Chehboub', url: BASE } },
    breadcrumb(trail),
  ],
});

export const ROUTE_META = {
  '/': {
    title: 'Youcef Chehboub — AI Engineer and Full-Stack Developer',
    description:
      'AI engineer, full-stack developer and automation engineer in Fontainebleau, France. Enterprise platforms at INSEAD, multi-agent products, and every metric published with its source.',
    jsonLd: { '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: PERSON },
  },
  '/experience/': {
    title: 'Experience — Youcef Chehboub, AI and Platform Engineer',
    description:
      'Systems Analyst at INSEAD building Symfony and SQL Server platforms, freelance AI engineering since 2024, and a record of training four interns and two apprentices.',
    jsonLd: page('Experience', 'Roles held and people trained, by Youcef Chehboub.', [['Home', '/'], ['Experience', '/experience/']]),
  },
  '/stack/': {
    title: 'Stack — languages, tools and contribution history',
    description:
      'Languages and tools measured from public GitHub repositories, plus a contribution calendar that changes daily. No stack list typed by hand.',
    jsonLd: page('Stack', 'Technology measured from public repositories.', [['Home', '/'], ['Stack', '/stack/']]),
  },
  '/notes/agent-evaluation/': {
    title: 'How to evaluate an AI agent before you let it act',
    description:
      'Measure routing before answer quality, freeze a holdout before tuning, write the rubric before the judge reads anything, and make every quality gate run on commit.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: 'How to evaluate an AI agent before you let it act',
      description:
        'An evaluation method for AI agents: routing accuracy on a frozen case set, a written rubric, and quality gates that execute.',
      author: PERSON,
      url: `${BASE}/notes/agent-evaluation/`,
    },
  },
  '/work/sentio/': {
    title: 'Sentio — multi-agent mediation, case study',
    description:
      'How a multi-agent product turns two private accounts into one shared write-up: database-level privacy, crisis detection before generation, and a page that stays consistent.',
    jsonLd: page('Sentio', 'Case study of a multi-agent mediation product.', [['Home', '/'], ['Work', '/'], ['Sentio', '/work/sentio/']]),
  },
  '/work/agent-foundry/': {
    title: 'Agent Foundry — skills, roles and quality gates',
    description:
      'An MIT-licensed agent toolkit: a skill library, three agent roles, a Python orchestrator, a judge on a written rubric and quality gates that run as checks.',
    jsonLd: page('Agent Foundry', 'Case study of an agent skill library and orchestrator.', [['Home', '/'], ['Work', '/'], ['Agent Foundry', '/work/agent-foundry/']]),
  },
  '/work/tradebot/': {
    title: 'TradeBot — a trading system measured over 1,074 positions',
    description:
      'A trading agent measured over a committed run of 1,074 positions, with real per-bar costs, a frozen holdout and a risk envelope that cannot be widened at runtime.',
    jsonLd: page('TradeBot', 'Case study of a measured trading system.', [['Home', '/'], ['Work', '/'], ['TradeBot', '/work/tradebot/']]),
  },
};

export const ABSOLUTE = BASE;
