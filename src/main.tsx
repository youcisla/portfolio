import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import './motion.css';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { Theme } from '@astryxdesign/core/theme';
import { themes } from '../astryx-themes.js';
import { App } from './App';

const container = document.getElementById('root') as HTMLElement;
const tree = (
  <StrictMode>
    <Theme theme={themes.noir}>
      <App />
    </Theme>
  </StrictMode>
);

if (container.firstElementChild) {
  hydrateRoot(container, tree);
} else {
  createRoot(container).render(tree);
}
