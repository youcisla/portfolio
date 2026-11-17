import claims from './data/claims.json';

const m = claims.metrics;
const pct = (value: number, digits = 1) => `${(value * 100).toFixed(digits)}%`;

type CaseStudy = {
  slug: string;
  name: string;
  kicker: string;
  summary: string;
  sections: Array<[string, string]>;
  limits: string;
  reproduce: string;
  live?: string;
  code?: string;
};

const cases: CaseStudy[] = [
  {
    slug: 'sentio',
    name: 'Sentio',
    kicker: 'Multi-agent product',
    summary:
      'Two people in conflict each write their side privately. Specialised agents turn both accounts into one shared write-up.',
    sections: [
      ['Problem', "A fair shared summary was needed without exposing either person's raw notes."],
      ['Constraint', 'Privacy had to hold at the database, not in the interface, and crisis language had to be caught before any generation ran.'],
      ['Decision', 'Row-level security per participant, a synthesis as the only content that crosses, and a pre-generation crisis check that short-circuits the pipeline.'],
      ['Result', 'Raw notes stay unreadable to the other participant; only the approved reading is shared.'],
    ],
    limits:
      'Source is private. The RLS policy and the crisis-language evaluation set are not published, so the privacy claim is demonstrated by the live product rather than a public artifact.',
    reproduce: 'Private repository. The live demo is the evidence: open it and write one side.',
    live: 'https://sentiio.vercel.app',
  },
  {
    slug: 'agent-foundry',
    name: 'Agent Foundry',
    kicker: 'Open source runtime',
    summary:
      'A runtime that keeps AI coding agents on task: plan, execute, verify, with skills, agent roles and verification gates.',
    sections: [
      ['Problem', 'Coding agents drift: they over-comment, over-install, and skip verification.'],
      ['Constraint', 'Local-first, no cloud account, no telemetry, one Python package.'],
      ['Decision', `Encode the workflow as skills, ${m.af_agents.value} agent roles, and ${m.af_gates.value} verification gates run from a single script.`],
      ['Result', `${m.af_skills.value} original skills and ${m.af_agents.value} agents, with a routing evaluation at ${pct(m.af_routing_top1.value)} top-1 and ${pct(m.af_routing_top3.value)} top-3 across ${m.af_routing_cases.value} cases (82 dev, 31 holdout).`],
    ],
    limits:
      'No hosted service and no guarantee that a skill helps every task. Two optional skills carry their own Apache-2.0 licence. The routing corpus is small and English-only.',
    reproduce:
      'python scripts/check.py --gate route-eval --json, then compare evals/routing/baseline.json.',
    live: 'https://youcisla-agents.vercel.app',
    code: 'https://github.com/youcisla/Agent-Foundry',
  },
  {
    slug: 'tradebot',
    name: 'TradeBot',
    kicker: 'Negative result',
    summary:
      'A trading system measured until it proved itself wrong. The negative result became the rule that nothing ships without a measured edge.',
    sections: [
      ['Problem', 'A 48k-line trading stack could not connect to a broker; its tests passed only because every test used a mock.'],
      ['Constraint', 'Measure before automating: costs, spread, look-ahead and a frozen holdout before any claim.'],
      ['Decision', 'Rebuild around a committed measurement artifact: as-of slicing, real per-bar costs, limit entries required to be touched, and a risk envelope that cannot be widened at runtime.'],
      ['Result', `The committed run covers ${m.tradebot_positions.value.toLocaleString('en-US')} positions at ${pct(m.tradebot_win_rate.value, 2)} win rate, ${m.tradebot_avg_r.value.toFixed(4)}R average, profit factor ${m.tradebot_profit_factor.value}, with a ${m.tradebot_holdout_positions.value}-position holdout. Negative in every fold.`],
    ],
    limits:
      `The ${m.tradebot_readme_positions.value.toLocaleString('en-US')}-position aggregate quoted in the README is not committed as a raw log; only the ${m.tradebot_positions.value.toLocaleString('en-US')}-position run in state/measurement.json can be reproduced today.`,
    reproduce: 'python scripts/measure.py, then compare state/measurement.json.',
    live: 'https://trade-bot-youcefs-projects-0ea59449.vercel.app',
    code: 'https://github.com/youcisla/TradeBot',
  },
];

export function findCase(slug: string): CaseStudy | undefined {
  return cases.find(item => item.slug === slug);
}

export function CasePage({ slug }: { slug: string }) {
  const study = findCase(slug);
  if (!study) {
    return (
      <section className="tile tile--light">
        <div className="wrap">
          <h1 className="display-lg">Not found</h1>
          <p>
            <a href="/">Back to the portfolio</a>
          </p>
        </div>
      </section>
    );
  }
  return (
    <>
      <nav className="global-nav" aria-label="Primary">
        <a className="brand" href="/">
          Youcef Chehboub
        </a>
        <div className="nav-links">
          <a href="/#work">All work</a>
          <a href="/#experience">Experience</a>
          <a href="/#skills">Skills</a>
          <a href="mailto:chehbouby@gmail.com">Contact</a>
        </div>
      </nav>

      <section className="tile tile--light">
        <div className="wrap">
          <div className="case-header">
            <a href="/">← Back to the portfolio</a>
            <a href="/#work">All work</a>
          </div>
          <div className="stack" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
            <p className="caption muted">{study.kicker}</p>
            <h1 className="display-lg">{study.name}</h1>
            <p className="lead">{study.summary}</p>
            <div className="actions" style={{ justifyContent: 'flex-start' }}>
              {study.live ? (
                <a className="btn btn--primary" href={study.live} target="_blank" rel="noreferrer">
                  Open live
                </a>
              ) : null}
              {study.code ? (
                <a className="btn btn--secondary" href={study.code} target="_blank" rel="noreferrer">
                  Read the code
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section className="tile tile--parchment">
        <div className="wrap">
          <dl>
            {study.sections.map(([term, detail]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="tile tile--dark">
        <div className="wrap">
          <h2 className="display-lg">Limits</h2>
          <p className="lead" style={{ marginTop: 17 }}>
            {study.limits}
          </p>
          <dl style={{ marginTop: 32 }}>
            <dt>Reproduce</dt>
            <dd>{study.reproduce}</dd>
          </dl>
        </div>
      </section>

      <footer className="footer">
        <div className="wrap">
          <p className="heading">Youcef Chehboub</p>
          <a href="/">Back to the portfolio</a>
          <p className="fine muted">Copyright © 2026 Youcef Chehboub. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
