import './apple.css';
import './modern.css';
import './scroll-cards.css';
import './alive.css';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { Root } from './Root';

if (window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  document.documentElement.dataset.motion = 'ready';
}

const container = document.getElementById('root') as HTMLElement;
const tree = (
  <StrictMode>
    <Root path={window.location.pathname} />
  </StrictMode>
);

const auditVariant = new URLSearchParams(window.location.search).has('variant');

if (container.firstElementChild && !auditVariant) {
  hydrateRoot(container, tree);
} else {
  createRoot(container).render(tree);
}
