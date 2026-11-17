import { readFileSync, writeFileSync } from 'node:fs';
import { render } from '../dist-ssr/entry-server.js';

const file = 'dist/index.html';
const html = render();
const source = readFileSync(file, 'utf8');

if (!source.includes('<!--app-html-->')) {
  throw new Error('prerender: <!--app-html--> placeholder missing from dist/index.html');
}

writeFileSync(file, source.replace('<!--app-html-->', html));
console.log(`prerender: ${html.length} chars written into ${file}`);
