import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import './motion.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Theme } from '@astryxdesign/core/theme';
import { themes } from '../astryx-themes.js';
import { App } from './App';

createRoot(document.getElementById('root') as HTMLElement).render(
  <StrictMode>
    <Theme theme={themes.noir}>
      <App />
    </Theme>
  </StrictMode>,
);
