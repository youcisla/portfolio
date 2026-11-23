import { Footer, Nav } from './App';
import { CV, EMAIL } from './data/site';
import { copy, hire, hireStacks, ln, type Locale } from './i18n';
import { useReveal } from './motion';

export function HirePage({ locale = 'en' }: { locale?: Locale }) {
  useReveal();
  const h = hire[locale];
  const c = copy[locale];
  return (
    <>
      <a className="skip-link" href="#main">
        {c.skip}
      </a>
      <Nav tab="work" locale={locale} />
      <main id="main">
        <section className="tile tile--light note">
          <div className="wrap note-inner">
            <h1 className="display-lg">{h.title}</h1>
            <p className="lead note-lead">{h.lead}</p>

            {h.sections.map(section => (
              <div key={section.h2}>
                <h2>{section.h2}</h2>
                {section.p.map(paragraph => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
              </div>
            ))}

            <h2>{hireStacks[locale].h2}</h2>
            <dl className="hire-stacks">
              {hireStacks[locale].groups.map(group => (
                <div key={group.label}>
                  <dt>{group.label}</dt>
                  <dd>{group.items}</dd>
                </div>
              ))}
            </dl>
            <p className="caption muted">
              {hireStacks[locale].summary}{' '}
              <a href={ln(locale, '/stack/')}>{locale === 'fr' ? 'Voir le détail' : 'See the full breakdown'}</a>.
            </p>

            <h2>{h.emailLabel}</h2>
            <p>{h.cta}</p>
            <p className="note-cta">
              <a className="btn btn--primary" href={`mailto:${EMAIL}`}>
                {EMAIL}
              </a>{' '}
              <a className="btn btn--secondary" href={CV}>
                {c.footer.cvEn}
              </a>
            </p>
            <p className="caption muted">{h.ctaNote}</p>
          </div>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  );
}
