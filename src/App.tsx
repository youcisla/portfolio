import { track } from '@vercel/analytics';
import { CV, EMAIL, GITHUB, LEDGER, LINKEDIN, m, pct } from './data/site';
import { moreWork, work, type Project } from './data/projects';

const stats: Array<[string, string]> = [
  [pct(m.af_routing_top1.value), `Agent Foundry skill routing: right skill ranked first across ${m.af_routing_cases.value} cases`],
  [String(m.af_skills.value), `Agent Foundry skills, backed by ${m.af_gates.value} verification gates`],
  [`${m.nyc_parquet_gb.value} GB`, 'NYC TLC trip files, 2009 legacy and 2016 schemas, merged by DataLakeNYCtaxi'],
  [m.datalake_gold_rows.value.toLocaleString('en-US'), 'weather readings aggregated into the Gold layer of DataLake Météo'],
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

const skills: Array<[string, string[]]> = [
  ['Languages', ['TypeScript', 'Python', 'PHP 8', 'SQL', 'T-SQL']],
  ['Frontend', ['React 19', 'Next.js 15', 'Symfony', 'Twig', 'Node.js']],
  ['Backend & data', ['FastAPI', 'Prisma', 'Doctrine', 'PostgreSQL', 'SQL Server', 'MySQL']],
  ['AI engineering', ['multi-agent orchestration', 'structured output', 'prompt evaluation', 'RAG', 'MCP', 'Anthropic', 'OpenAI', 'Ollama']],
  ['Automation', ['n8n', 'Docker', 'GitHub Actions', 'Vercel', 'Supabase', 'Playwright', 'Spark', 'Kafka', 'Airflow']],
];

function ProjectTile({ project, index }: { project: Project; index: number }) {
  const tone = index % 3 === 0 ? 'tile--light' : index % 3 === 1 ? 'tile--dark' : 'tile--parchment';
  return (
    <section className={`tile ${tone}`}>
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
          <a href="#skills">Skills</a>
          <a href={`mailto:${EMAIL}`} onClick={() => track('email_click')}>Contact</a>
        </div>
      </nav>
      <div className="subnav">
        <p className="tagline">AI &amp; Automation Engineer</p>
        <a className="btn btn--utility" href={CV} onClick={() => track('cv_download')}>
          Download CV
        </a>
      </div>

      <main id="main">
        <section className="tile tile--light">
          <div className="wrap stack">
            <h1 className="hero-display">Youcef Chehboub</h1>
            <p className="lead">
              AI &amp; automation engineer. I build enterprise platforms and ship agent products, content
              automations and data pipelines. Measurement first: a number earns trust, or it does not ship.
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

        <section className="tile tile--parchment" aria-label="Key numbers">
          <h2 className="sr-only">Key numbers</h2>
          <div className="wrap grid grid--stats">
            {stats.map(([value, label]) => (
              <div key={label}>
                <p className="stat-value">{value}</p>
                <p className="caption muted">{label}</p>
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
                <article key={item.name} className="card">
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
                <article key={item.role}>
                  <h3 className="tagline">{item.role}</h3>
                  <p className="caption muted">{item.meta}</p>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="tile tile--dark" id="skills">
          <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
            <h2 className="display-lg">Skills</h2>
            {skills.map(([label, items]) => (
              <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <p className="body-strong">{label}</p>
                <div className="chips">
                  {items.map(item => (
                    <span key={item} className="chip">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap">
          <p className="heading">Youcef Chehboub</p>
          <p className="caption">AI &amp; automation engineer. Fontainebleau, France.</p>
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
