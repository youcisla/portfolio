// The noir theme. `astryx experimental theme editor` wrote this file once and never changes it again.
// The checked settings live in noir.settings.json and the generated noir.settings.ts;
// change them with `astryx experimental theme editor set noir ...`. Add your own changes below: they win over the settings.
import {defineTheme} from '@astryxdesign/core/theme';
import {noirSettings} from './noir.settings';

export const noirTheme = defineTheme({
  extends: noirSettings,
  name: 'noir',
});
