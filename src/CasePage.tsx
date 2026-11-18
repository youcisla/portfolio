import { EMAIL, LEDGER, m, pct } from './data/site';
import { useReveal } from './motion';
import { work } from './data/projects';

type CaseStudy = {
  slug: string;
  summary: string;
  sections: Array<[string, string]>;
  limits: string;
  reproduce: string;
  packages?: Array<[string, string]>;
};

const cases: CaseStudy[] = [
  {
    slug: 'sentio',
    summary:
      'Two people in conflict each write their side privately. Specialised agents turn both sides into one shared write-up.',
    sections: [
      ['Problem', "A fair shared summary was needed without exposing either person's raw notes."],
      ['Constraint', 'Privacy had to hold at the database, not in the interface, and crisis language had to be caught before any generation ran.'],
      ['Decision', 'Row-level security per participant, a synthesis as the only content that crosses, and a pre-generation crisis check that short-circuits the pipeline.'],
      ['Result', 'Raw notes stay unreadable to the other participant; only the approved reading is shared.'],
    ],
    limits:
      'Source is private. The RLS policy and the crisis-language evaluation set are not published, so the privacy claim is demonstrated by the live product rather than a public artifact.',
    reproduce: 'Private repository. The live demo is the evidence: open it and write one side.',
  },
  {
    slug: 'agent-foundry',
    summary:
      'A runtime that keeps AI coding agents on task: plan, execute, verify, with skills, agent roles and verification gates.',
    sections: [
      ['Problem', 'Coding agents drift: they over-comment, over-install, and skip verification.'],
      ['Constraint', 'Local-first, no cloud account, no telemetry, one Python package.'],
      ['Decision', `Encode the workflow as skills, ${m.af_agents.value} agent roles, and ${m.af_gates.value} verification gates run from a single script.`],
      ['Result', `${m.af_skills.value} original skills and ${m.af_agents.value} agent roles, with a routing evaluation at ${pct(m.af_routing_top1.value)} top-1 and ${pct(m.af_routing_top3.value)} top-3 across ${m.af_routing_cases.value} cases (${m.af_routing_dev.value} dev, ${m.af_routing_holdout.value} holdout). Published on npm and PyPI with ${m.af_github_stars.value} GitHub star and ${m.af_npm_weekly.value} npm downloads in the last week at snapshot.`],
    ],
    limits:
      'No hosted service and no guarantee that a skill helps every task. Two optional skills carry their own Apache-2.0 licence. The routing corpus is small and English-only.',
    reproduce:
      'python scripts/check.py --gate route-eval --json, then compare evals/routing/baseline.json.',
    packages: [
      ['npm', 'https://www.npmjs.com/package/@youcisla/agent-foundry'],
      ['PyPI', 'https://pypi.org/project/agent-foundry-runtime/'],
    ],
  },
  {
    slug: 'tradebot',
    summary:
      'A trading system measured until it proved itself wrong. The negative result became the rule that nothing ships without a measured edge.',
    sections: [
      ['Problem', 'A large trading stack could not connect to a broker; its tests passed only because every test used a mock.'],
      ['Constraint', 'Measure before automating: costs, spread, look-ahead and a frozen holdout before any claim.'],
      ['Decision', 'Rebuild around a committed measurement artifact: as-of slicing, real per-bar costs, limit entries required to be touched, and a risk envelope that cannot be widened at runtime.'],
      ['Result', `The committed run covers ${m.tradebot_positions.value.toLocaleString('en-US')} positions at ${pct(m.tradebot_win_rate.value, 2)} win rate, ${m.tradebot_avg_r.value.toFixed(4)}R average, profit factor ${m.tradebot_profit_factor.value}, with a ${m.tradebot_holdout_positions.value}-position holdout. Negative in every fold.`],
    ],
    limits:
      `The ${m.tradebot_readme_positions.value.toLocaleString('en-US')}-position aggregate quoted in the README is not committed as a raw log; only the ${m.tradebot_positions.value.toLocaleString('en-US')}-position run in state/measurement.json can be reproduced today.`,
    reproduce: 'python scripts/measure.py, then compare state/measurement.json.',
  },
];

export function findCase(slug: string): CaseStudy | undefined {
  return cases.find(item => item.slug === slug);
}

export function CasePage({ slug }: { slug: string }) {
  useReveal();
  const study = findCase(slug);
  const project = work.find(item => item.caseSlug === slug);
  if (!study || !project) {
    return (
      <section className="tile tile--light" data-reveal="pending">
        <div className="wrap">
          <h1 className="display-lg">Not found</h1>
          <p>
            <a href="/">Back to the portfolio</a>
          </p>
        </div>
      </section>
    );
  }
  const { name, kicker, live, code } = project;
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
          <a href={`mailto:${EMAIL}`}>Contact</a>
        </div>
      </nav>

      <section className="tile tile--light">
        <div className="wrap">
          <div className="case-header">
            <a href="/">← Back to the portfolio</a>
            <a href="/#work">All work</a>
          </div>
          <div className="stack" style={{ alignItems: 'flex-start', textAlign: 'left' }}>
            <p className="caption muted">{kicker}</p>
            <h1 className="display-lg">{name}</h1>
            <p className="lead">{study.summary}</p>
            <div className="actions" style={{ justifyContent: 'flex-start' }}>
              {live ? (
                <a className="btn btn--primary" href={live} target="_blank" rel="noreferrer">
                  Open live
                </a>
              ) : null}
              {code ? (
                <a className="btn btn--secondary" href={code} target="_blank" rel="noreferrer">
                  Read the code
                </a>
              ) : null}
            </div>
            {study.packages ? (
              <p className="caption">
                Published on{' '}
                {study.packages.map(([label, href], index) => (
                  <span key={label}>
                    {index > 0 ? ' and ' : ''}
                    <a href={href} target="_blank" rel="noreferrer">
                      {label}
                    </a>
                  </span>
                ))}
                .
              </p>
            ) : null}
          </div>
        </div>
      </section>

      <section className="tile tile--parchment" data-reveal="pending">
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
          <a href={LEDGER}>Claims ledger</a>
          <p className="fine muted">Copyright © 2026 Youcef Chehboub. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
