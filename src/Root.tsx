import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { App } from './App';
import { CasePage } from './CasePage';

export function Root({ path }: { path: string }) {
  const match = path.match(/^\/work\/([^/]+)\/?$/);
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
    ) : (
      <App />
    );

  return (
    <>
      {content}
      <Analytics />
      <SpeedInsights />
    </>
  );
}
