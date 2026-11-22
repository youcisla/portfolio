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
    { '@type': 'WebPage', name, description, url: `${BASE}${trail[trail.length - 1][1]}`, isPartOf: SITE },
    breadcrumb(trail),
  ],
});

// Case studies and notes are articles: they need an author, a publication date and a
// modification date, and they should not claim WebPage.
const article = (headline, description, path, published, updated, trail) => ({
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
    },
    breadcrumb(trail),
  ],
});

export const ROUTE_META = {
  '/': {
    title: 'Youcef Chehboub — AI Engineer and Full-Stack Developer',
    description:
      'AI engineer, full-stack developer and automation engineer in Fontainebleau, France. Enterprise platforms at INSEAD, multi-agent products, and every metric published with its source.',
    updated: '2026-11-21',
    jsonLd: { '@context': 'https://schema.org', '@type': 'ProfilePage', mainEntity: PERSON },
  },
  '/experience/': {
    title: 'Experience — Youcef Chehboub, AI and Platform Engineer',
    description:
      'Systems Analyst at INSEAD building Symfony and SQL Server platforms, freelance AI engineering since 2024, and a record of training four interns and two apprentices.',
    updated: '2026-11-21',
    jsonLd: page('Experience', 'Roles held and people trained, by Youcef Chehboub.', [['Home', '/'], ['Experience', '/experience/']]),
  },
  '/stack/': {
    title: 'Stack — languages, tools and contribution history',
    description:
      'Languages and tools measured from public GitHub repositories, plus a contribution calendar that changes daily. No stack list typed by hand.',
    updated: '2026-11-21',
    jsonLd: page('Stack', 'Technology measured from public repositories.', [['Home', '/'], ['Stack', '/stack/']]),
  },
  '/notes/agent-evaluation/': {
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
    },
  },
  '/work/sentio/': {
    title: 'Sentio — multi-agent mediation, case study',
    description:
      'How a multi-agent product turns two private accounts into one shared write-up: database-level privacy, crisis detection before generation, and a page that stays consistent.',
    updated: '2026-11-19',
    jsonLd: article('Sentio — multi-agent mediation', 'Case study of a multi-agent mediation product.', '/work/sentio/', '2026-11-17', '2026-11-19', [['Home', '/'], ['Work', '/'], ['Sentio', '/work/sentio/']]),
  },
  '/work/agent-foundry/': {
    title: 'Agent Foundry — skills, roles and quality gates',
    description:
      'An MIT-licensed agent toolkit: a skill library, three agent roles, a Python orchestrator, a judge on a written rubric and quality gates that run as checks.',
    updated: '2026-11-19',
    jsonLd: article('Agent Foundry — skills, roles and quality gates', 'Case study of an agent skill library and orchestrator.', '/work/agent-foundry/', '2026-11-17', '2026-11-19', [['Home', '/'], ['Work', '/'], ['Agent Foundry', '/work/agent-foundry/']]),
  },
  '/work/tradebot/': {
    title: 'TradeBot — a trading system measured over 1,074 positions',
    description:
      'A trading agent measured over a committed run of 1,074 positions, with real per-bar costs, a frozen holdout and a risk envelope that cannot be widened at runtime.',
    updated: '2026-11-19',
    jsonLd: article('TradeBot — a trading system measured over 1,074 positions', 'Case study of a measured trading system.', '/work/tradebot/', '2026-11-17', '2026-11-19', [['Home', '/'], ['Work', '/'], ['TradeBot', '/work/tradebot/']]),
  },
};

export const ABSOLUTE = BASE;
