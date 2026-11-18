import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const token =
  [process.env.PROFILE_TOKEN, process.env.GITHUB_TOKEN].find(value => value && value.trim()) ??
  execSync('gh auth token', { encoding: 'utf8' }).trim();
const LOGIN = process.env.STACK_LOGIN ?? 'youcisla';
const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' };
const api = async path => {
  const response = await fetch(`https://api.github.com${path}`, { headers });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
};
const pool = async (items, size, worker) => {
  const results = [];
  let index = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (index < items.length) {
        const item = items[index++];
        results.push(await worker(item));
      }
    }),
  );
  return results;
};

const repos = [];
let listPath = '/user/repos?affiliation=owner&per_page=100&page=';
try {
  await api(`${listPath}1`);
} catch {
  // Actions installation tokens cannot read /user/repos; fall back to the public owner listing.
  listPath = `/users/${LOGIN}/repos?type=owner&per_page=100&page=`;
}
for (let page = 1; ; page += 1) {
  const batch = await api(`${listPath}${page}`);
  repos.push(...batch);
  if (batch.length < 100) break;
}
const owned = repos.filter(repo => !repo.fork);
// Tools come from the repositories the site links to; languages cover every owned repository.
const SITE_REPOS = new Set([
  'Agent-Foundry', 'TradeBot', 'DataLakeHouse', 'DataLakeNYCtaxi', 'DataLakeModule', 'Kafka',
  'BigDataProject', 'RustProject', 'ChicagoCrimes', 'NYC-Crime', 'YoutubeVids', 'Zero-Trust-Trader',
  'UMMG', 'qr', 'portfolio', 'Sentio', 'DiaPredict', 'Verdictum', 'DocFlow', 'UMMG-', 'ParaHub',
]);

const languageBytes = {};
await pool(owned, 8, async repo => {
  const languages = await api(`/repos/${repo.full_name}/languages`);
  for (const [name, bytes] of Object.entries(languages)) {
    languageBytes[name] = (languageBytes[name] ?? 0) + bytes;
  }
  return null;
});

const manifestNames = new Map();
const workflowFiles = new Set();
await pool(owned.filter(repo => SITE_REPOS.has(repo.name)), 8, async repo => {
  let contents;
  try {
    contents = await api(`/repos/${repo.full_name}/contents`);
  } catch {
    return null;
  }
  const files = new Map(contents.map(item => [item.name, item]));
  const local = new Set();
  const readManifest = async (name, parse) => {
    const entry = files.get(name);
    if (!entry) return;
    try {
      const file = await api(`/repos/${repo.full_name}/contents/${name}`);
      const text = Buffer.from(file.content, 'base64').toString('utf8');
      parse(text).forEach(name => local.add(name));
    } catch {
      // unreadable manifest
    }
  };
  await readManifest('package.json', text => {
    const pkg = JSON.parse(text);
    return Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
  });
  await readManifest('requirements.txt', text =>
    text.split('\n').map(line => line.trim().split(/[=<>\[\s]/)[0]).filter(name => name && !name.startsWith('#')),
  );
  await readManifest('pyproject.toml', text => {
    const names = [];
    let section = '';
    for (const raw of text.split('\n')) {
      const line = raw.trim();
      if (line.startsWith('[')) {
        section = line;
        continue;
      }
      const quoted = line.match(/^"([A-Za-z0-9_.-]+)\s*[<>=~!\[]/);
      if (quoted) names.push(quoted[1]);
      if (section.startsWith('[tool.poetry.dependencies]')) {
        const key = line.match(/^([A-Za-z0-9_.-]+)\s*=/);
        if (key && key[1] !== 'python') names.push(key[1]);
      }
    }
    return names;
  });
  if (files.has('Dockerfile')) local.add('Docker');
  if (files.has('docker-compose.yml') || files.has('docker-compose.yaml')) local.add('Docker Compose');
  try {
    const workflows = await api(`/repos/${repo.full_name}/contents/.github/workflows`);
    if (Array.isArray(workflows)) {
      workflowFiles.add(repo.full_name);
      local.add('GitHub Actions');
    }
  } catch {
    // no workflows
  }
  for (const name of local) manifestNames.set(name, (manifestNames.get(name) ?? 0) + 1);
  return null;
});

const IGNORED = /^(private|@types\/|@vercel\/|eslint|prettier|typescript$|vite$|vitest|playwright|@playwright\/)/;
const dependencyNoise = /^(webpack|autoprefixer|postcss|tailwindcss|rimraf|nodemon|concurrently|husky|lint-staged)$/;
const tools = [...manifestNames]
  .filter(([name]) => !IGNORED.test(name) && !dependencyNoise.test(name))
  .map(([name, repos]) => ({
    name: name.startsWith('@radix-ui/') ? 'Radix UI' : name.replace(/^@[^/]+\//, ''),
    repos,
  }))
  .filter(tool => tool.name.length > 1 && !/^\d/.test(tool.name))
  .sort((a, b) => b.repos - a.repos || a.name.localeCompare(b.name))
  .slice(0, 48);

const languageTotal = Object.values(languageBytes).reduce((sum, bytes) => sum + bytes, 0);
const languages = Object.entries(languageBytes)
  .sort((a, b) => b[1] - a[1])
  .map(([name, bytes]) => ({ name, bytes, share: Number((bytes / languageTotal).toFixed(4)) }));

const today = new Date().toISOString().slice(0, 10);
const stack = {
  languages,
  tools: [...tools.reduce((map, tool) => map.set(tool.name.toLowerCase(), tool), new Map()).values()],
  repositories: owned.length,
  repositoryLanguages: owned.map(repo => ({ name: repo.name, language: repo.language })),
  workflowRepositories: [...workflowFiles].length,
  n8n: { workflows: 8, status: 'unverified_private' },
  sources: ['https://api.github.com/user/repos', 'https://api.github.com/repos/{repo}/languages', 'repository manifests'],
  measured_at: today,
  status: 'verified',
};
writeFileSync('src/data/stack.json', JSON.stringify(stack, null, 2) + '\n');
console.log(`stack: ${languages.length} languages, ${stack.tools.length} tools, ${owned.length} repositories`);
