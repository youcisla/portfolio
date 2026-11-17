import claims from './data/claims.json';

const m = claims.metrics;
const pct = (value: number, digits = 1) => `${(value * 100).toFixed(digits)}%`;

import { track } from '@vercel/analytics';

const EMAIL = 'chehbouby@gmail.com';
const GITHUB = 'https://github.com/youcisla';
const LINKEDIN = 'https://linkedin.com/in/youcisla';
const CV = '/youcef-chehboub-cv.pdf';

type Project = {
  name: string;
  kicker: string;
  body: string;
  tags: string[];
  caseSlug?: string;
  live?: string;
  code?: string;
  image?: string;
  metric?: { value: string; label: string };
  workflows?: string[];
};

const work: Project[] = [
  {
    name: 'Sentio',
    kicker: 'Multi-agent product',
    body: 'Two people each write their side privately. Specialised agents turn both accounts into one shared write-up. Raw notes stay unreadable at the database layer.',
    tags: ['React 19', 'Supabase', 'DeepSeek'],
    caseSlug: 'sentio',
    live: 'https://sentiio.vercel.app',
    image: '/shots/sentio.webp',
  },
  {
    name: 'Agent Foundry',
    kicker: 'Open source runtime',
    body: `A runtime that keeps AI coding agents on task: ${m.af_skills.value} original skills, ${m.af_agents.value} agent roles and ${m.af_gates.value} verification gates.`,
    tags: ['Python', 'npm', 'MCP'],
    caseSlug: 'agent-foundry',
    live: 'https://youcisla-agents.vercel.app',
    code: 'https://github.com/youcisla/Agent-Foundry',
    image: '/shots/agents.webp',
  },
  {
    name: 'Content automation',
    kicker: 'Private n8n stack',
    body: 'Eight workflows that generate and republish AI video and music, with rendering, captions and scheduled publishing.',
    tags: ['n8n', 'Sora 2', 'Veo 3', 'Suno'],
    workflows: ['StorySeries', 'YouTube repost', 'Sora 2', 'Veo 3 long video', 'Suno music', 'Telegram bot', 'Evolution video', 'Practice'],
  },
  {
    name: 'DataLake Météo',
    kicker: 'Data engineering',
    body: 'Météo-France archives and Open-Meteo live feeds land in a medallion lakehouse on HDFS, orchestrated with Airflow and streamed through Kafka and Spark.',
    tags: ['Spark', 'Kafka', 'Airflow'],
    live: 'https://meteo-fr-dt.vercel.app',
    code: 'https://github.com/youcisla/DataLakeHouse',
    image: '/shots/meteo.webp',
  },
  {
    name: 'TradeBot',
    kicker: 'The negative result',
    body: `A trading system measured until it proved itself wrong: ${m.tradebot_positions.value.toLocaleString('en-US')} positions in the committed run, ${pct(m.tradebot_win_rate.value)} win rate, ${m.tradebot_avg_r.value.toFixed(2)}R average.`,
    tags: ['Python', 'MetaTrader 5', 'LSTM'],
    caseSlug: 'tradebot',
    live: 'https://trade-bot-youcefs-projects-0ea59449.vercel.app',
    code: 'https://github.com/youcisla/TradeBot',
    metric: { value: `${m.tradebot_avg_r.value.toFixed(2)}R`, label: `average across ${m.tradebot_positions.value.toLocaleString('en-US')} committed positions` },
  },
];

const moreWork: Array<{ name: string; line: string; live?: string; code?: string }> = [
  { name: 'NYC Taxi × Météo', line: '7.8 GB of TLC parquet reconciled across legacy and modern schemas.', live: 'https://nyc-taxi-xi.vercel.app', code: 'https://github.com/youcisla/DataLakeNYCtaxi' },
  { name: 'DataLake · Green Taxi', line: '29M trips through Spark on a real cluster.', live: 'https://data-lake-module.vercel.app', code: 'https://github.com/youcisla/DataLakeModule' },
  { name: 'Kafka Weather Streaming', line: 'Open-Meteo to Kafka to Spark Structured Streaming.', live: 'https://kafka-weather-streaming.vercel.app', code: 'https://github.com/youcisla/Kafka' },
  { name: 'Big Data platform', line: 'Medallion lake over 5 GB+ of market and news data.', code: 'https://github.com/youcisla/BigDataProject' },
  { name: 'Rust ETL', line: 'Air-traffic ETL and reporting in Rust.', code: 'https://github.com/youcisla/RustProject' },
  { name: 'Chicago Crimes', line: 'Chicago crime data in pandas, then Spark.', live: 'https://chicagocrimes.vercel.app', code: 'https://github.com/youcisla/ChicagoCrimes' },
  { name: 'NYC Crime in Parks', line: 'NYPD open data, SARIMAX forecast and an Astryx dashboard.', live: 'https://nyc-crimes.vercel.app', code: 'https://github.com/youcisla/NYC-Crime' },
  { name: 'Chapter Zero Studio', line: 'JSON chapters to finished narrated video.', live: 'https://youtube-book-vids.vercel.app', code: 'https://github.com/youcisla/YoutubeVids' },
  { name: 'Zero-Trust Trader', line: 'Autonomous trading research where the AI has no authority to act.', code: 'https://github.com/youcisla/Zero-Trust-Trader' },
  { name: 'UMMG', line: 'One OpenAI-compatible endpoint with shared persistent memory.', code: 'https://github.com/youcisla/UMMG' },
  { name: 'LiveInsta', line: 'Whisper transcription with GPT-4o in-language comments.', code: 'https://github.com/youcisla/liveInsta' },
  { name: 'APOL Graph', line: 'A repository turned into a navigable graph.', live: 'https://apol-graph.vercel.app', code: 'https://github.com/youcisla/APOLgraph' },
  { name: 'DiaPredict', line: 'Five ML tasks answering one clinical question.', live: 'https://diiapredict.vercel.app' },
  { name: 'Verdictum', line: 'Case-based conflict resolution.', live: 'https://verdictum.vercel.app' },
  { name: 'Data Validator', line: 'Universal data comparison with run history.', live: 'https://data-validator-pi.vercel.app/validator' },
  { name: 'DocFlow', line: 'Intelligent document platform from a hackathon.', live: 'https://docflow-steel-seven.vercel.app' },
  { name: 'Yopem QR', line: 'Open-source QR management platform.', live: 'https://qr.yopem.com', code: 'https://github.com/youcisla/qr' },
  { name: 'ParaHub', line: 'Veterinary parasite directory with a three-layer evidence model.' },
  { name: 'Alle Epstein Files', line: 'Investigative document explorer with a network graph and timeline.' },
  { name: 'FitVision', line: 'Computer-vision fitness app.', live: 'https://fv-fit-vision.vercel.app' },
  { name: 'EcoPulse', line: 'Flood and drought environmental risk dashboard.', live: 'https://ecoopulse.vercel.app' },
];

const stats: Array<[string, string]> = [
  [String(m.n8n_workflows.value), 'n8n workflows in a private content stack, run on a schedule'],
  [m.tradebot_positions.value.toLocaleString('en-US'), 'positions in the committed measurement run before any order was allowed'],
  [`${m.nyc_parquet_gb.value} GB`, 'of NYC taxi parquet reconciled across legacy and modern schemas'],
  [String(m.af_skills.value), `original skills in Agent Foundry, across ${m.af_agents.value} agent roles`],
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
        <div className="nav-links">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#skills">Skills</a>
          <a className="btn btn--utility" href={CV} onClick={() => track('cv_download')}>
            Download CV
          </a>
        </div>
      </div>

      <main id="main">
        <section className="tile tile--light">
          <div className="wrap stack">
            <h1 className="hero-display">Youcef Chehboub</h1>
            <p className="lead">
              AI &amp; automation engineer. I build enterprise platforms, and ship agent products, content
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
            <img className="product" src="/shots/sentio.webp" alt="Sentio product screenshot" loading="eager" decoding="async" />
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
          </div>
          <p className="fine muted">Copyright © 2026 Youcef Chehboub. All rights reserved.</p>
        </div>
      </footer>
    </>
  );
}
