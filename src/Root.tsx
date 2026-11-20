import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { App, type Tab } from './App';
import { CasePage } from './CasePage';
import { NotePage } from './NotePage';

const TAB_ROUTES: Record<string, Tab> = {
  '/': 'work',
  '/experience/': 'experience',
  '/stack/': 'stack',
  '/notes/agent-evaluation/': 'notes',
};

export function Root({ path }: { path: string }) {
  const normal = path.endsWith('/') ? path : `${path}/`;
  const match = normal.match(/^\/work\/([^/]+)\/$/);
  const content =
    match && match[1] ? (
      <>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <main id="main">
          <CasePage slug={match[1]} />
        </main>
      </>
    ) : normal === '/notes/agent-evaluation/' ? (
      <NotePage />
    ) : (
      <App tab={TAB_ROUTES[normal] ?? 'work'} />
    );

  return (
    <>
      {content}
      <Analytics />
      <SpeedInsights />
    </>
  );
}
