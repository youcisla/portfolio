import { readFile, mkdir, writeFile, unlink } from 'node:fs/promises';
import { createReadStream, createWriteStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { createGzip, createGunzip } from 'node:zlib';
import { pipeline } from 'node:stream/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Run from the repository root with DEPLOYED_URL set to the verified deployment.
const url = new URL(process.env.DEPLOYED_URL ?? '');
if (url.protocol !== 'https:' || url.username || url.password) throw new Error('DEPLOYED_URL must be an HTTPS URL without credentials');
const directory = join('audit', 'artifacts', 'deployed-scroll-cards');
await mkdir(directory, { recursive: true });
let source = await readFile(join('audit', 'trace-local.mjs'), 'utf8');
for (const [before, after] of [
  ["const url = 'http://127.0.0.1:4173/';", `const url = ${JSON.stringify(url.href)};`],
  ["join('audit', 'artifacts', 'local-trace')", "join('audit', 'artifacts', 'deployed-scroll-cards')"],
  ["'Local preview only: this is not the requested deployed-build trace.'", "'This is one synthetic deployed-build sample, not real-user field data.'"],
]) {
  if (!source.includes(before)) throw new Error(`Local trace harness changed: ${before}`);
  source = source.replace(before, after);
}
const runner = join(directory, 'runner.mjs');
await writeFile(runner, source);
await import(pathToFileURL(resolve(runner)).href);

// Preserve the trace losslessly without adding a large uncompressed JSON file.
const raw = join(directory, 'trace.json');
const compressed = `${raw}.gz`;
await pipeline(createReadStream(raw), createGzip(), createWriteStream(compressed));
async function hash(stream) {
  const digest = createHash('sha256');
  for await (const chunk of stream) digest.update(chunk);
  return digest.digest('hex');
}
const [originalHash, compressedHash] = await Promise.all([
  hash(createReadStream(raw)),
  hash(createReadStream(compressed).pipe(createGunzip())),
]);
if (originalHash !== compressedHash) throw new Error('Compressed trace verification failed');
await writeFile(join(directory, 'trace.sha256'), `${originalHash}  trace.json\n`);
await unlink(raw);
await unlink(runner);
console.log(`Verified compressed trace SHA-256: ${originalHash}`);
