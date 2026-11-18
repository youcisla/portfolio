import { track } from '@vercel/analytics';
import { CountUp, useReveal } from './motion';
import { ContributionCalendar } from './ContributionCalendar';
import stack from './data/stack.json';
import enablement from './data/enablement.json';
import { CV, EMAIL, GITHUB, LEDGER, LINKEDIN, m } from './data/site';
import { moreWork, work, type Project } from './data/projects';

const stats: Array<{ value: number; format: 'percent' | 'integer' | 'decimal'; suffix?: string; label: string }> = [
  { value: m.af_routing_top1.value, format: 'percent', label: `Agent Foundry skill routing: right skill ranked first across ${m.af_routing_cases.value} cases` },
  { value: m.af_skills.value, format: 'integer', label: `Agent Foundry skills, backed by ${m.af_gates.value} verification gates` },
  { value: m.nyc_parquet_gb.value, format: 'decimal', suffix: ' GB', label: 'NYC TLC trip files, 2009 legacy and 2016 schemas, merged by DataLakeNYCtaxi' },
  { value: m.datalake_gold_rows.value, format: 'integer', label: 'weather readings aggregated into the Gold layer of DataLake Météo' },
];

const experience = [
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
];

const month = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const period = (start: string, end?: string) => {
  const from = month(start);
  if (!end) return `From ${from}`;
  const to = month(end);
  return from === to ? from : `${from} to ${to}`;
};

const topLanguages = stack.languages.slice(0, 8);
const topTools = stack.tools.slice(0, 24);

function ProjectTile({ project, index }: { project: Project; index: number }) {
  const tone = index % 3 === 0 ? 'tile--light' : index % 3 === 1 ? 'tile--dark' : 'tile--parchment';
  return (
    <section className={`tile ${tone}`} data-reveal="pending" data-lift>
      <div className="wrap stack">
        <p className="caption muted">{project.kicker}</p>
        <h2 className="display-lg">{project.name}</h2>
        <p className="lead">{project.body}</p>
        <div className="chips">
          {project.tags.map(tag => (
            <span key={tag} className="chip">
              {tag}
            </span>
          ))}
        </div>
        <div className="actions">
          {project.caseSlug ? (
            <a className="btn btn--primary" href={`/work/${project.caseSlug}/`} onClick={() => track('case_study_open', { slug: project.caseSlug ?? '' })}>
              Case study
            </a>
          ) : null}
          {project.live ? (
            <a className="btn btn--secondary" href={project.live} target="_blank" rel="noreferrer" onClick={() => track('demo_click', { project: project.name })}>
              Open live
            </a>
          ) : null}
          {project.code && !project.live ? (
            <a className="btn btn--secondary" href={project.code} target="_blank" rel="noreferrer" onClick={() => track('code_click', { project: project.name })}>
              Read the code
            </a>
          ) : null}
        </div>
        {project.image ? (
          <img
            className="product product--inset"
            src={project.image}
            alt={`${project.name} screenshot`}
            loading="lazy"
            decoding="async"
          />
        ) : null}
        {project.metric ? (
          <div>
            <p className="stat-value">{project.metric.value}</p>
            <p className="caption muted">{project.metric.label}</p>
          </div>
        ) : null}
        {project.workflows ? (
          <div className="chips">
            {project.workflows.map(name => (
              <span key={name} className="chip">
                {name}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function App() {
  useReveal();
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <nav className="global-nav" aria-label="Primary">
        <a className="brand" href="/">
          Youcef Chehboub
        </a>
        <div className="nav-links">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#enablement">Enablement</a>
          <a href="#skills">Stack</a>
          <a href={`mailto:${EMAIL}`} onClick={() => track('email_click')}>Contact</a>
        </div>
      </nav>
      <div className="subnav">
        <p className="tagline">AI Engineer · Full-Stack Developer · Automation Engineer</p>
        <a className="btn btn--utility" href={CV} onClick={() => track('cv_download')}>
          Download CV
        </a>
      </div>

      <main id="main">
        <section className="tile tile--light">
          <div className="wrap stack hero-intro" data-motion="hero-intro">
            <h1 className="hero-display">Youcef Chehboub</h1>
            <p className="lead">
              AI engineer, full-stack developer and automation engineer. I build agent products, web
              platforms and the data pipelines behind them. Measurement first: a number earns trust, or
              it does not ship.
            </p>
            <div className="actions">
              <a className="btn btn--primary" href="#work">
                View selected work
              </a>
              <a className="btn btn--secondary" href={`mailto:${EMAIL}`} onClick={() => track('email_click')}>
                Email me
              </a>
            </div>
          </div>
        </section>

        <section className="tile tile--parchment" aria-label="Key numbers" data-reveal="pending">
          <h2 className="sr-only">Key numbers</h2>
          <div className="wrap grid grid--stats">
            {stats.map(item => (
              <div key={item.label}>
                <p className="stat-value">
                  <CountUp value={item.value} format={item.format} />
                  {item.suffix ?? ''}
                </p>
                <p className="caption muted">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        <div id="work">
          {work.map((project, index) => (
            <ProjectTile key={project.name} project={project} index={index} />
          ))}
        </div>

        <section className="tile tile--parchment">
          <div className="wrap stack--tight" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            <h2 className="display-lg">More work</h2>
            <div className="grid grid--cards">
              {moreWork.map(item => (
                <article key={item.name} className="card" data-reveal="pending">
                  <h3>{item.name}</h3>
                  <p>{item.line}</p>
                  <div>
                    {item.live ? (
                      <a href={item.live} target="_blank" rel="noreferrer" onClick={() => track('demo_click', { project: item.name })}>
                        Live
                      </a>
                    ) : null}
                    {item.live && item.code ? ' · ' : null}
                    {item.code ? (
                      <a href={item.code} target="_blank" rel="noreferrer" onClick={() => track('code_click', { project: item.name })}>
                        Code
                      </a>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="tile tile--light" id="experience">
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            <h2 className="display-lg">Experience</h2>
            <div className="grid grid--two">
              {experience.map(item => (
                <article key={item.role} data-reveal="pending">
                  <h3 className="tagline">{item.role}</h3>
                  <p className="caption muted">{item.meta}</p>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="tile tile--parchment" id="enablement" data-reveal="pending">
          <div className="wrap stack" style={{ gap: 24 }}>
            <h2 className="display-lg">AI enablement</h2>
            <p className="caption muted">
              First-hand mentoring record. Builds stayed private at the interns&rsquo; request; apprentice
              evidence is a private commit log, so nothing here is externally verifiable.
            </p>
            <ol className="timeline">
              {enablement.entries.map(entry => (
                <li key={entry.name} className="timeline-item">
                  <p className="caption muted">{period(entry.period.start, entry.period.end)}</p>
                  <p className="body-strong">
                    {entry.name} · {entry.kind}
                  </p>
                  <p className="caption muted">{entry.level_before}</p>
                  <p>{entry.outcome}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="tile tile--dark" id="skills" data-reveal="pending">
          <div className="wrap stack" style={{ gap: 32 }}>
            <h2 className="display-lg">Stack</h2>
            <p className="caption">
              Measured {stack.measured_at} from {stack.repositories} public repositories: language bytes
              from the GitHub API, tools from repository manifests; the snapshot is src/data/stack.json.
            </p>
            <div className="chips">
              {topLanguages.map(language => (
                <span key={language.name} className="chip">
                  {language.name} {(language.share * 100).toFixed(1)}%
                </span>
              ))}
            </div>
            <div className="marquee" data-motion="marquee" aria-label={`Tools: ${topTools.map(tool => tool.name).join(', ')}`}>
              <div className="marquee-track">
                {[0, 1].map(copy => (
                  <ul key={copy} aria-hidden={copy === 1}>
                    {topTools.map(tool => (
                      <li key={tool.name}>{tool.name}</li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
            <p className="caption">
              Also {stack.n8n.workflows} private n8n workflows (self-reported, not publicly reproducible).
            </p>
            <ContributionCalendar />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap">
          <p className="heading">Youcef Chehboub</p>
          <p className="caption">AI engineer, full-stack developer and automation engineer. Fontainebleau, France.</p>
          <div>
            <a href={`mailto:${EMAIL}`} onClick={() => track('email_click')}>{EMAIL}</a>
            <br />
            <a href={GITHUB} target="_blank" rel="noreferrer" onClick={() => track('social_click', { network: 'github' })}>
              github.com/youcisla
            </a>
            <br />
            <a href={LINKEDIN} target="_blank" rel="noreferrer" onClick={() => track('social_click', { network: 'linkedin' })}>
              linkedin.com/in/youcisla
            </a>
            <br />
            <a href={CV} onClick={() => track('cv_download')}>Download CV</a>
            <br />
            <a href={LEDGER}>Claims ledger</a>
          </div>
          <p className="fine muted">Copyright © 2026 Youcef Chehboub. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
