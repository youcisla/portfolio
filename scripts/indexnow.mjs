import { readFileSync } from 'node:fs';
import { ROUTES } from './routes.mjs';

const BASE = (process.env.SITE_URL ?? 'https://youcef-chehboub.vercel.app').replace(/\/+$/, '');
const HOST = new URL(BASE).host;
const key = readFileSync('scripts/indexnow.key', 'utf8').trim();

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key,
    keyLocation: `${BASE}/${key}.txt`,
    urlList: ROUTES.map(route => `${BASE}${route}`),
  }),
});

const body = await response.text();
console.log(`indexnow: ${response.status} ${response.statusText}${body ? ` — ${body.slice(0, 200)}` : ''}`);
if (response.status >= 400) process.exit(1);
