import type { CSSProperties } from 'react';
import { track } from '@vercel/analytics';
import { CountUp, useAmbientMotion, useReveal } from './motion';
import { MatrixRain } from './MatrixRain';
import { TiltImage } from './TiltImage';
import { ProjectProcess } from './ProjectProcess';
import { ContributionCalendar } from './ContributionCalendar';
import { Moment } from './Moment';
import stack from './data/stack.json';
import enablement from './data/enablement.json';
import { CV, CV_FR, EMAIL, GITHUB, LINKEDIN, m } from './data/site';
import { moreWork, work, type Project } from './data/projects';

export type Tab = 'work' | 'experience' | 'stack' | 'notes';

const TABS: Array<{ id: Tab; href: string; label: string }> = [
  { id: 'work', href: '/', label: 'Work' },
  { id: 'experience', href: '/experience/', label: 'Experience' },
  { id: 'stack', href: '/stack/', label: 'Stack' },
  { id: 'notes', href: '/notes/agent-evaluation/', label: 'Notes' },
];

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

const HARNESSES = [
  'Claude Code',
  'Codex',
  'OpenCode',
  'Z Code',
  'MiniMax Code',
  'DeepSeek harness',
  'Hermes Agent',
  'Unsloth',
];

function ProjectTile({ project, index }: { project: Project; index: number }) {
  return (
    <article className="project-card" data-reveal="pending" data-lift data-ambient="paused">
      <div className="project-card-view">
        <div className="project-frame" data-project-frame>
          <div className="project-frame-top" aria-hidden="true"><span><i className="frame-beacon" /> SELECTED WORK</span><span>{String(index + 1).padStart(2, '0')} / {String(work.length).padStart(2, '0')}</span></div>
          <div className="project-frame-window">
            <div className="project-frame-sequence" data-frame-sequence>
              {project.image ? <TiltImage src={project.image} alt={`${project.name} screenshot`} /> : (
                <div className="project-frame-cover" aria-hidden="true"><span>{project.kicker}</span><strong>{project.name}</strong><i>↗</i></div>
              )}
              {project.scrollImage ? <img className="project-frame-alternate" data-frame-alternate src={project.scrollImage} alt="" aria-hidden="true" loading="lazy" decoding="async" /> : null}
            </div>
          </div>
          <div className="project-frame-footer" aria-hidden="true"><span>{project.kicker}</span><span className="project-frame-indicator"><i /><i /><i /><i /><i /><i /></span></div>
        </div>
        <p className="project-kicker">{project.kicker}</p>
        <h3 className="project-name">{project.name}</h3>
        <p className="project-body">{project.body}</p>
        <ProjectProcess project={project.name} />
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
    </article>
  );
}

export function Nav({ tab }: { tab: Tab }) {
  return (
    <nav className="global-nav" aria-label="Primary">
      <a className="brand" href="/">
        Youcef Chehboub
      </a>
      <div className="nav-links">
        {TABS.map(item => (
          <a key={item.id} href={item.href} aria-current={item.id === tab ? 'page' : undefined}>
            {item.label}
          </a>
        ))}
        <a href={`mailto:${EMAIL}`} onClick={() => track('email_click')}>Contact</a>
        <a className="nav-cv" href={CV} onClick={() => track('cv_download')}>Resume</a>
      </div>
    </nav>
  );
}

function PageHead({ title, sub }: { title: string; sub: string }) {
  return (
    <header className="page-head">
      <MatrixRain variant="panel" />
      <div className="page-head-inner">
        <h1 className="page-title">{title}<span aria-hidden="true">.</span></h1>
        <p className="page-sub">{sub}</p>
      </div>
    </header>
  );
}

export function App({ tab = 'work' }: { tab?: Tab }) {
  useReveal();
  useAmbientMotion();
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="scroll-progress" aria-hidden="true" />
      <Nav tab={tab} />

      <main id="main">
        {tab === 'work' ? (
          <>
            <section className="hero" data-ambient="paused">
              <MatrixRain />
              <div className="hero-inner hero-intro" data-motion="hero-intro">
                <div className="hero-copy">
                  <p className="hero-greeting">Independent engineer <span aria-hidden="true">/</span> Fontainebleau, France</p>
                  <h1 className="hero-name">Youcef<br />Chehboub<span aria-hidden="true">.</span></h1>
                  <p className="lead type-line">AI engineer, full-stack developer and automation engineer.</p>
                  <p className="hero-lead">
                    I build agent products, web platforms and the data pipelines behind them, from the first idea to the systems that run it.
                  </p>
                  <div className="hero-actions">
                    <a className="btn btn--primary" href="#work">
                      View selected work
                    </a>
                    <a className="btn btn--ghost" href={`mailto:${EMAIL}`} onClick={() => track('email_click')}>
                      Email me
                    </a>
                  </div>
                  <div className="social-row">
                    <a className="social-dot" href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub" onClick={() => track('social_click', { network: 'github' })}>GH</a>
                    <a className="social-dot" href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn" onClick={() => track('social_click', { network: 'linkedin' })}>LI</a>
                    <a className="social-dot" href={`mailto:${EMAIL}`} aria-label="Email" onClick={() => track('email_click')}>@</a>
                  </div>
                </div>
                <aside className="hero-index" aria-label="Areas of work">
                  <p className="hero-index-label">A practice in building</p>
                  <a href="#work"><span>AI products</span><span aria-hidden="true">↗</span></a>
                  <a href="/experience/"><span>Full-stack systems</span><span aria-hidden="true">↗</span></a>
                  <a href="/stack/"><span>Automation &amp; data</span><span aria-hidden="true">↗</span></a>
                  <p className="hero-index-note">Selected work below</p>
                </aside>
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

            <Moment />

            <section className="project-section" id="work" data-reveal="pending">
              <div className="section-inner">
                <div className="section-heading"><h2 className="section-title">Selected work<span aria-hidden="true">.</span></h2><p className="section-sub">Projects spanning agents, data pipelines and automation.</p></div>
                <div className="project-grid">
                  {work.map((project, index) => (
                    <ProjectTile key={project.name} project={project} index={index} />
                  ))}
                </div>
              </div>
            </section>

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
          </>
        ) : null}

        {tab === 'experience' ? (
          <>
            <PageHead title="Experience" sub="The roles I have held, and the people I trained along the way." />
            <section className="tile tile--light" id="experience">
              <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                <h2 className="display-lg">Roles</h2>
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
                <p className="note-body">
                  The interns and apprentices below are the formal part. The rest is day to day: answering
                  AI questions from colleagues and team members across the teams I work with, usually the
                  same ones until they stick. Which model to use for what, where an AI step saves an hour,
                  and where it looks faster and costs more later.
                </p>
                <p className="note-body">
                  I share what I know without holding it back, and without judgement about who is asking or
                  what they build with it. Knowledge that stays with one person is a single point of failure.
                </p>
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
          </>
        ) : null}

        {tab === 'stack' ? (
          <>
            <PageHead title="Stack" sub="Measured from public repositories, not typed by hand." />
            <section className="tile tile--dark" id="skills" data-reveal="pending">
              <div className="wrap stack" style={{ gap: 32 }}>
                <h2 className="display-lg">What I use</h2>
                <p className="caption">
                  Measured {stack.measured_at} from {stack.repositories} public repositories: language bytes
                  from the GitHub API, tools from repository manifests; the snapshot is src/data/stack.json.
                </p>
                <div className="chips chips--lang">
                  {topLanguages.map((language, index) => (
                    <span
                      key={language.name}
                      className="chip chip--lang"
                      style={{ '--delay': `${index * 45}ms` } as CSSProperties}
                    >
                      <span className="chip-name">{language.name}</span>
                      <span className="chip-pct">{(language.share * 100).toFixed(1)}%</span>
                      <i
                        className="chip-bar"
                        style={{ '--share': `${(language.share * 100).toFixed(1)}%` } as CSSProperties}
                        aria-hidden="true"
                      />
                    </span>
                  ))}
                </div>
                <ul className="stack-tools" data-motion="stack-wrap" aria-label={`Tools: ${topTools.map(tool => tool.name).join(', ')}`}>
                  {topTools.map((tool, index) => (
                    <li key={tool.name} style={{ '--delay': `${index * 30}ms` } as CSSProperties}>
                      {tool.name}
                    </li>
                  ))}
                </ul>
                <h3 className="stack-sub">Harnesses I have run</h3>
                <div className="chips chips--harness">
                  {HARNESSES.map((name, index) => (
                    <span
                      key={name}
                      className="chip chip--harness"
                      style={{ '--delay': `${index * 60}ms` } as CSSProperties}
                    >
                      {name}
                    </span>
                  ))}
                </div>
                <p className="caption">
                  I try new models the week they land, and check Hugging Face most days for what the community
                  ships next. Also {stack.n8n.workflows} private n8n workflows (self-reported, not publicly reproducible).
                </p>
                <ContributionCalendar />
              </div>
            </section>
          </>
        ) : null}
      </main>

      <Footer />
    </>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <MatrixRain variant="panel" />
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
          <a href={CV} onClick={() => track('cv_download', { language: 'en' })}>Download CV (EN)</a>
          <br />
          <a href={CV_FR} onClick={() => track('cv_download', { language: 'fr' })}>Télécharger le CV (FR)</a>
        </div>
        <p className="fine muted">Copyright © 2026 Youcef Chehboub. All rights reserved.</p>
      </div>
    </footer>
  );
}
