import { renderToString } from 'react-dom/server';
import { Theme } from '@astryxdesign/core/theme';
import { themes } from '../astryx-themes.js';
import { App } from './App';

export function render(): string {
  return renderToString(
    <Theme theme={themes.noir}>
      <App />
    </Theme>,
  );
}
