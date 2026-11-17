import { renderToString } from 'react-dom/server';
import { Theme } from '@astryxdesign/core/theme';
import { themes } from '../astryx-themes.js';
import { Root } from './Root';

export function render(path = '/'): string {
  return renderToString(
    <Theme theme={themes.noir}>
      <Root path={path} />
    </Theme>,
  );
}
