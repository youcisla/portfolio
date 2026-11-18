p = 'src/App.tsx'
s = open(p, encoding='utf-8').read()

old_tile_start = """function ProjectTile({ project, index }: { project: Project; index: number }) {
  const tone = index % 3 === 0 ? 'tile--light' : index % 3 === 1 ? 'tile--dark' : 'tile--parchment';
  return (
    <section className={`tile ${tone}`} data-reveal="pending" data-lift>
      <div className="wrap stack">
        <p className="caption muted">{project.kicker}</p>
        <h2 className="display-lg">{project.name}</h2>
        <p className="lead">{project.body}</p>"""
new_tile_start = """function ProjectTile({ project }: { project: Project; index: number }) {
  return (
    <article className="project-card" data-reveal="pending" data-lift>
      <div className="project-card-view">
        {project.image ? <TiltImage src={project.image} alt={`${project.name} screenshot`} /> : null}
        <p className="project-kicker">{project.kicker}</p>
        <h3 className="project-name">{project.name}</h3>
        <p className="project-body">{project.body}</p>"""
assert old_tile_start in s
s = s.replace(old_tile_start, new_tile_start)

s = s.replace("""        {project.image ? <TiltImage src={project.image} alt={`${project.name} screenshot`} /> : null}
        {project.metric ? (""", """        {project.metric ? (""")

s = s.replace("""      </div>
    </section>
  );
}
export function App() {""", """      </div>
    </article>
  );
}
export function App() {""")

s = s.replace("""        <div className="nav-links">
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
      </div>""", """        <div className="nav-links">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#enablement">Enablement</a>
          <a href="#skills">Stack</a>
          <a href={`mailto:${EMAIL}`} onClick={() => track('email_click')}>Contact</a>
          <a className="nav-cv" href={CV} onClick={() => track('cv_download')}>Resume</a>
        </div>
      </nav>""")

old_hero = """        <section className="tile tile--light hero">
          <ParticleField />
          <div className="wrap stack hero-intro" data-motion="hero-intro">
            <h1 className="hero-display">Youcef Chehboub</h1>
            <Typewriter />
            <p className="lead">
              I build agent products, web platforms and the data pipelines behind them. Measurement
              first: a number earns trust, or it does not ship.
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
        </section>"""
new_hero = """        <section className="hero">
          <ParticleField />
          <div className="hero-inner hero-intro" data-motion="hero-intro">
            <div className="hero-copy">
              <p className="hero-greeting">Hi there, I am</p>
              <h1 className="hero-name">Youcef Chehboub</h1>
              <Typewriter />
              <p className="hero-lead">
                I build agent products, web platforms and the data pipelines behind them. Measurement
                first: a number earns trust, or it does not ship.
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
            <div className="hero-visual" aria-hidden="true">
              <span className="hero-monogram">YC</span>
            </div>
          </div>
        </section>"""
assert old_hero in s
s = s.replace(old_hero, new_hero)

s = s.replace("""        <div id="work">
          {work.map((project, index) => (
            <ProjectTile key={project.name} project={project} index={index} />
          ))}
        </div>""", """        <section className="project-section" id="work" data-reveal="pending">
          <div className="section-inner">
            <h2 className="section-title">My recent work</h2>
            <p className="section-sub">Selected systems, each with its evidence.</p>
            <div className="project-grid">
              {work.map((project, index) => (
                <ProjectTile key={project.name} project={project} index={index} />
              ))}
            </div>
          </div>
        </section>""")

open(p, 'w', encoding='utf-8').write(s)
print('App reference layout applied')
