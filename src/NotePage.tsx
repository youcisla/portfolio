import { Fragment } from 'react';
import { Footer, Nav } from './App';
import { EMAIL } from './data/site';
import { copy, note, type Locale } from './i18n';

export function NotePage({ locale = 'en' }: { locale?: Locale }) {
  const n = note[locale];
  const c = copy[locale];
  return (
    <>
      <a className="skip-link" href="#main">
        {c.skip}
      </a>
      <Nav tab="notes" locale={locale} />
      <main id="main">
        <section className="tile tile--light note">
          <div className="wrap note-inner">
            <p className="caption muted">{n.kicker}</p>
            <h1 className="display-lg">{n.h1}</h1>
            <p className="lead note-lead">{n.lead}</p>

            {n.sections.map((section, index) => (
              <Fragment key={section.h2}>
                <h2>{section.h2}</h2>
                {section.p.map(paragraph => (
                  <p key={paragraph.slice(0, 32)}>{paragraph}</p>
                ))}
                {index === n.sections.length - 1 ? (
                  <ul className="note-list">
                    {n.list.map(item => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </Fragment>
            ))}

            <p className="note-cta">
              {n.ctaLead}{' '}
              <a href="https://github.com/youcisla/Agent-Foundry">{n.ctaLink}</a>. {n.ctaTail}{' '}
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
            </p>
          </div>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  );
}
