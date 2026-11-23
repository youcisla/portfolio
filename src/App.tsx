import type { CSSProperties } from 'react';
import { track } from '@vercel/analytics';
import { CountUp, useAmbientMotion, useReveal } from './motion';
import { MatrixRain } from './MatrixRain';
import { TiltImage } from './TiltImage';
import { ProjectProcess } from './ProjectProcess';
import { ContributionCalendar } from './ContributionCalendar';
import { Moment } from './Moment';
import stack from './data/stack.json';
import extraSkills from './data/extra-skills.json';
import enablement from './data/enablement.json';
import { CV, CV_FR, EMAIL, GITHUB, LINKEDIN, m } from './data/site';
import { moreWork, work, type Project } from './data/projects';
import { copy, frEnablement, frMoreWork, frProjectNames, frProjects, ln, type Locale } from './i18n';

export type Tab = 'work' | 'experience' | 'stack' | 'notes';

const tabs = (locale: Locale): Array<{ id: Tab; href: string; label: string }> => {
  const c = copy[locale].nav;
  return [
    { id: 'work', href: ln(locale, '/'), label: c.work },
    { id: 'experience', href: ln(locale, '/experience/'), label: c.experience },
    { id: 'stack', href: ln(locale, '/stack/'), label: c.stack },
    { id: 'notes', href: ln(locale, '/notes/agent-evaluation/'), label: c.notes },
  ];
};

const statsFor = (locale: Locale) => {
  const labels = copy[locale].home.stats;
  return [
    { value: m.af_routing_top1.value, format: 'percent' as const, label: labels[0] },
    { value: m.af_skills.value, format: 'integer' as const, label: labels[1] },
    { value: m.nyc_parquet_gb.value, format: 'decimal' as const, suffix: copy[locale].home.gbSuffix, label: labels[2] },
    { value: m.datalake_gold_rows.value, format: 'integer' as const, label: labels[3] },
  ];
};

const topLanguages = stack.languages;
const topTools = stack.tools;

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

function ProjectTile({ project, index, locale }: { project: Project; index: number; locale: Locale }) {
  const c = copy[locale].home;
  const local = locale === 'fr' ? frProjects[project.name] : undefined;
  const kicker = local?.kicker ?? project.kicker;
  const body = local?.body ?? project.body;
  return (
    <article className="project-card" data-reveal="pending" data-lift data-ambient="paused">
      <div className="project-card-view">
        <div className="project-frame" data-project-frame>
          <div className="project-frame-top" aria-hidden="true"><span><i className="frame-beacon" /> {c.selectedWorkTag}</span><span>{String(index + 1).padStart(2, '0')} / {String(work.length).padStart(2, '0')}</span></div>
          <div className="project-frame-window">
            <div className="project-frame-sequence" data-frame-sequence>
              {project.image ? <TiltImage src={project.image} alt={`${project.name} ${c.screenshot}`} /> : (
                <div className="project-frame-cover" aria-hidden="true"><span>{kicker}</span><strong>{project.name}</strong><i>↗</i></div>
              )}
              {project.scrollImage ? <img className="project-frame-alternate" data-frame-alternate src={project.scrollImage} alt="" aria-hidden="true" loading="lazy" decoding="async" /> : null}
            </div>
          </div>
          <div className="project-frame-footer" aria-hidden="true"><span>{kicker}</span><span className="project-frame-indicator"><i /><i /><i /><i /><i /><i /></span></div>
        </div>
        <p className="project-kicker">{kicker}</p>
        <h3 className="project-name">{locale === 'fr' ? frProjectNames[project.name] ?? project.name : project.name}</h3>
        <p className="project-body">{body}</p>
        <ProjectProcess project={project.name} locale={locale} />
        <div className="chips">
          {project.tags.map(tag => (
            <span key={tag} className="chip">
              {tag}
            </span>
          ))}
        </div>
        <div className="actions">
          {project.caseSlug ? (
            <a className="btn btn--primary" href={ln(locale, `/work/${project.caseSlug}/`)} onClick={() => track('case_study_open', { slug: project.caseSlug ?? '' })}>
              {c.caseStudy}
            </a>
          ) : null}
          {project.live ? (
            <a className="btn btn--secondary" href={project.live} target="_blank" rel="noreferrer" onClick={() => track('demo_click', { project: project.name })}>
              {c.openLive}
            </a>
          ) : null}
          {project.code && !project.live ? (
            <a className="btn btn--secondary" href={project.code} target="_blank" rel="noreferrer" onClick={() => track('code_click', { project: project.name })}>
              {c.readCode}
            </a>
          ) : null}
        </div>
        {project.metric ? (
          <div>
            <p className="stat-value">{local?.metricValue ?? project.metric.value}</p>
            <p className="caption muted">{local?.metricLabel ?? project.metric.label}</p>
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

export function Nav({ tab, locale = 'en' }: { tab: Tab; locale?: Locale }) {
  const c = copy[locale].nav;
  return (
    <nav className="global-nav" aria-label={c.label}>
      <a className="brand" href={ln(locale, '/')}>
        Youcef Chehboub
      </a>
      <div className="nav-links">
        {tabs(locale).map(item => (
          <a key={item.id} href={item.href} aria-current={item.id === tab ? 'page' : undefined}>
            {item.label}
          </a>
        ))}
        <a href={ln(locale, '/hire/')}>{c.hire}</a>
        <a href={`mailto:${EMAIL}`} onClick={() => track('email_click')}>{c.contact}</a>
        <a className="nav-cv" href={CV} onClick={() => track('cv_download')}>{c.resume}</a>
        <a className="nav-lang" href={ln(locale === 'fr' ? 'en' : 'fr', '/')} hrefLang={locale === 'fr' ? 'en' : 'fr'} aria-label={c.languageLabel}>
          {c.language}
        </a>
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

export function App({ tab = 'work', locale = 'en' }: { tab?: Tab; locale?: Locale }) {
  useReveal();
  useAmbientMotion();
  const c = copy[locale];
  const stats = statsFor(locale);
  return (
    <>
      <a className="skip-link" href="#main">
        {c.skip}
      </a>
      <div className="scroll-progress" aria-hidden="true" />
      <Nav tab={tab} locale={locale} />

      <main id="main">
        {tab === 'work' ? (
          <>
            <section className="hero" data-ambient="paused">
              <MatrixRain />
              <div className="hero-inner hero-intro" data-motion="hero-intro">
                <div className="hero-copy">
                  <p className="hero-greeting">{c.home.greeting} <span aria-hidden="true">/</span> {c.home.location}</p>
                  <h1 className="hero-name">Youcef<br />Chehboub<span aria-hidden="true">.</span></h1>
                  <p className="lead type-line">{c.home.lead}</p>
                  <p className="hero-lead">
                    {c.home.leadBody}
                  </p>
                  <div className="hero-actions">
                    <a className="btn btn--primary" href="#work">
                      {c.home.ctaWork}
                    </a>
                    <a className="btn btn--ghost" href={`mailto:${EMAIL}`} onClick={() => track('email_click')}>
                      {c.home.ctaEmail}
                    </a>
                  </div>
                  <div className="social-row">
                    <a className="social-dot" href={GITHUB} target="_blank" rel="noreferrer" aria-label="GitHub" onClick={() => track('social_click', { network: 'github' })}>GH</a>
                    <a className="social-dot" href={LINKEDIN} target="_blank" rel="noreferrer" aria-label="LinkedIn" onClick={() => track('social_click', { network: 'linkedin' })}>LI</a>
                    <a className="social-dot" href={`mailto:${EMAIL}`} aria-label="Email" onClick={() => track('email_click')}>@</a>
                  </div>
                </div>
                <aside className="hero-index" aria-label={c.home.areasLabel}>
                  <p className="hero-index-label">{c.home.indexLabel}</p>
                  <a href="#work"><span>{c.home.indexAi}</span><span aria-hidden="true">↗</span></a>
                  <a href={ln(locale, '/experience/')}><span>{c.home.indexFullStack}</span><span aria-hidden="true">↗</span></a>
                  <a href={ln(locale, '/stack/')}><span>{c.home.indexAutomation}</span><span aria-hidden="true">↗</span></a>
                  <p className="hero-index-note">{c.home.indexNote}</p>
                </aside>
              </div>
            </section>

            <section className="tile tile--parchment" aria-label={c.home.numbersLabel} data-reveal="pending">
              <h2 className="sr-only">{c.home.numbersLabel}</h2>
              <div className="wrap grid grid--stats">
                {stats.map(item => (
                  <div key={item.label}>
                    <p className="stat-value">
                      <CountUp value={item.value} format={item.format} locale={locale} />
                      {item.suffix ?? ''}
                    </p>
                    <p className="caption muted">{item.label}</p>
                  </div>
                ))}
              </div>
            </section>

            <Moment locale={locale} />

            <section className="project-section" id="work" data-reveal="pending">
              <div className="section-inner">
                <div className="section-heading"><h2 className="section-title">{c.home.selectedWork}<span aria-hidden="true">.</span></h2><p className="section-sub">{c.home.selectedWorkSub}</p></div>
                <div className="project-grid">
                  {work.map((project, index) => (
                    <ProjectTile key={project.name} project={project} index={index} locale={locale} />
                  ))}
                </div>
              </div>
            </section>

            <section className="tile tile--parchment">
              <div className="wrap stack--tight" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                <h2 className="display-lg">{c.home.moreWork}</h2>
                <div className="grid grid--cards">
                  {moreWork.map(item => (
                    <article key={item.name} className="card" data-reveal="pending">
                      <h3>{locale === 'fr' ? frProjectNames[item.name] ?? item.name : item.name}</h3>
                      <p>{locale === 'fr' ? frMoreWork[item.name] ?? item.line : item.line}</p>
                      <div>
                        {item.live ? (
                          <a href={item.live} target="_blank" rel="noreferrer" onClick={() => track('demo_click', { project: item.name })}>
                            {c.home.live}
                          </a>
                        ) : null}
                        {item.live && item.code ? ' · ' : null}
                        {item.code ? (
                          <a href={item.code} target="_blank" rel="noreferrer" onClick={() => track('code_click', { project: item.name })}>
                            {c.home.code}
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
            <PageHead title={c.experience.title} sub={c.experience.sub} />
            <section className="tile tile--light" id="experience">
              <div className="wrap" style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
                <h2 className="display-lg">{c.experience.roles}</h2>
                <div className="grid grid--two">
                  {c.experience.entries.map(item => (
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
                <h2 className="display-lg">{c.experience.enablement}</h2>
                <p className="note-body">
                  {c.experience.enablementBody1}
                </p>
                <p className="note-body">
                  {c.experience.enablementBody2}
                </p>
                <p className="caption muted">
                  {c.experience.enablementNote}
                </p>
                <ol className="timeline">
                  {enablement.entries.map(entry => {
                    const fr = locale === 'fr' ? frEnablement[entry.name] : undefined;
                    return (
                      <li key={entry.name} className="timeline-item">
                        <p className="caption muted">{c.period(entry.period.start, entry.period.end)}</p>
                        <p className="body-strong">
                          {entry.name} · {fr?.kind ?? entry.kind}
                        </p>
                        <p className="caption muted">{fr?.level ?? entry.level_before}</p>
                        <p>{fr?.outcome ?? entry.outcome}</p>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </section>
          </>
        ) : null}

        {tab === 'stack' ? (
          <>
            <PageHead title={c.stack.title} sub={c.stack.sub} />
            <section className="tile tile--dark" id="skills" data-reveal="pending">
              <div className="wrap stack" style={{ gap: 32 }}>
                <h2 className="display-lg">{c.stack.whatIUse}</h2>
                <p className="caption">
                  {c.stack.measured(stack.measured_at, stack.repositories)}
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
                <ul className="stack-tools" data-motion="stack-wrap" aria-label={`${c.stack.toolsLabel}: ${topTools.map(tool => tool.name).join(', ')}`}>
                  {topTools.map((tool, index) => (
                    <li key={tool.name} style={{ '--delay': `${index * 30}ms` } as CSSProperties}>
                      {tool.name}
                    </li>
                  ))}
                </ul>
                <p className="caption">
                  {c.stack.alsoUsed} {extraSkills.tools.join(', ')}.
                </p>

                <h3 className="stack-sub">{c.stack.harnesses}</h3>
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
                  {c.stack.reading(stack.n8n.workflows)}
                </p>
                <ContributionCalendar />
              </div>
            </section>
          </>
        ) : null}
      </main>

      <Footer locale={locale} />
    </>
  );
}

export function Footer({ locale = 'en' }: { locale?: Locale }) {
  const c = copy[locale].footer;
  return (
    <footer className="footer">
      <MatrixRain variant="panel" />
      <div className="wrap">
        <p className="heading">Youcef Chehboub</p>
        <p className="caption">{c.tagline}</p>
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
          <a href={CV} onClick={() => track('cv_download', { language: 'en' })}>{c.cvEn}</a>
          <br />
          <a href={CV_FR} onClick={() => track('cv_download', { language: 'fr' })}>{c.cvFr}</a>
        </div>
        <p className="fine muted">
          {c.copyright} <a href="/mentions-legales/">Mentions légales</a>
        </p>
      </div>
    </footer>
  );
}
