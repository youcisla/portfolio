import { App } from './App';
import { CasePage } from './CasePage';

export function Root({ path }: { path: string }) {
  const match = path.match(/^\/work\/([^/]+)\/?$/);
  if (match && match[1]) {
    return (
      <>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <main id="main" className="page">
          <CasePage slug={match[1]} />
        </main>
      </>
    );
  }
  return <App />;
}
