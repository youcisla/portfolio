import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { App, type Tab } from './App';
import { CasePage } from './CasePage';
import { NotePage } from './NotePage';
import { HirePage } from './HirePage';
import { LegalPage } from './LegalPage';
import type { Locale } from './i18n';

const TAB_ROUTES: Record<string, Tab> = {
  '/': 'work',
  '/experience/': 'experience',
  '/stack/': 'stack',
  '/notes/agent-evaluation/': 'notes',
};

export function Root({ path }: { path: string }) {
  const normal = path.endsWith('/') ? path : `${path}/`;
  const locale: Locale = normal.startsWith('/fr/') ? 'fr' : 'en';
  // Case studies are English-only; every other route exists in both trees.
  const route = locale === 'fr' ? `/${normal.slice(4)}` : normal;
  const match = route.match(/^\/work\/([^/]+)\/$/);
  const content =
    match && match[1] ? (
      <>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <main id="main">
          <CasePage slug={match[1]} locale={locale} />
        </main>
      </>
    ) : route === '/notes/agent-evaluation/' ? (
      <NotePage locale={locale} />
    ) : route === '/hire/' ? (
      <HirePage locale={locale} />
    ) : route === '/mentions-legales/' ? (
      <LegalPage />
    ) : (
      <App tab={TAB_ROUTES[route] ?? 'work'} locale={locale} />
    );

  return (
    <>
      {content}
      <Analytics />
      <SpeedInsights />
    </>
  );
}
