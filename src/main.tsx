import './apple.css';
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

if (container.firstElementChild) {
  hydrateRoot(container, tree);
} else {
  createRoot(container).render(tree);
}
