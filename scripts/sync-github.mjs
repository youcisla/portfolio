import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const dryRun = process.argv.includes('--dry-run');
const selfTest = process.argv.includes('--self-test');
const token = () =>
  [process.env.PROFILE_TOKEN, process.env.GITHUB_TOKEN].find(value => value && value.trim()) ??
  execSync('gh auth token', { encoding: 'utf8' }).trim();
const headers = () => ({ Authorization: `Bearer ${token()}`, Accept: 'application/vnd.github+json' });
const LOGIN = process.env.STACK_LOGIN ?? 'youcisla';
const APPROXIMATION = 'repository language bytes at snapshot, attributed to repository creation year (approximation)';
const VOLATILE = new Set(['synced_at', 'sync_run_url']);

const api = async path => {
  const response = await fetch(`https://api.github.com${path}`, { headers: headers(), signal: AbortSignal.timeout(45000) });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
};
const graphql = async (query, variables) => {
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { ...headers(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
    signal: AbortSignal.timeout(45000),
  });
  if (!response.ok) throw new Error(`graphql: ${response.status}`);
  const payload = await response.json();
  if (payload.errors) throw new Error(JSON.stringify(payload.errors));
  return payload.data;
};
const pool = async (items, size, worker) => {
  let index = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (index < items.length) await worker(items[index++]);
    }),
  );
};

const syncRunUrl =
  process.env.GITHUB_RUN_ID && process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY
    ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
    : null;
const syncedAt = new Date().toISOString();
const today = syncedAt.slice(0, 10);

async function contributions() {
  const { viewer } = await graphql('query { viewer { login createdAt } }');
  const created = new Date(viewer.createdAt);
  const now = new Date();
  const days = new Map();
  for (let start = created; start < now; ) {
    const windowLabel = start.toISOString().slice(0, 10);
    const end = new Date(start);
    end.setUTCFullYear(end.getUTCFullYear() + 1);
    if (end > now) end.setTime(now.getTime());
    if (end <= start) break;
    const { viewer: window } = await graphql(
      `query($from: DateTime!, $to: DateTime!) {
        viewer { contributionsCollection(from: $from, to: $to) {
          contributionCalendar { weeks { contributionDays { date contributionCount weekday } } }
        } }
      }`,
      { from: start.toISOString(), to: end.toISOString() },
    );
    for (const week of window.contributionsCollection.contributionCalendar.weeks) {
      for (const day of week.contributionDays) days.set(day.date, { date: day.date, count: day.contributionCount, weekday: day.weekday });
    }
    console.log(`contributions: window ${windowLabel} ok`);
    await new Promise(resolve => setTimeout(resolve, 1500));
    start = end;
  }
  const sorted = [...days.values()]
    .filter(day => day.date <= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const yearly = new Map();
  for (const day of sorted) {
    const year = day.date.slice(0, 4);
    yearly.set(year, (yearly.get(year) ?? 0) + day.count);
  }
  const latest = [...sorted].reverse().find(day => day.count > 0);
  return {
    login: viewer.login,
    created_at: viewer.createdAt.slice(0, 10),
    from: sorted[0]?.date,
    to: sorted.at(-1)?.date,
    total: sorted.reduce((sum, day) => sum + day.count, 0),
    years: [...yearly].map(([year, total]) => ({ year: Number(year), total })),
    days: sorted,
    latest_contribution_at: latest?.date ?? null,
    synced_at: syncedAt,
    sync_run_url: syncRunUrl,
    status: 'verified_live',
  };
}

async function stack() {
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

  const languageBytes = {};
  const byYear = new Map();
  console.log(`stack: ${owned.length} owned repositories`);
  await pool(owned, 8, async repo => {
    const languages = await api(`/repos/${repo.full_name}/languages`);
    const year = new Date(repo.created_at).getUTCFullYear();
    if (!byYear.has(year)) byYear.set(year, {});
    for (const [name, bytes] of Object.entries(languages)) {
      languageBytes[name] = (languageBytes[name] ?? 0) + bytes;
      byYear.get(year)[name] = (byYear.get(year)[name] ?? 0) + bytes;
    }
  });

  const total = Object.values(languageBytes).reduce((sum, bytes) => sum + bytes, 0);
  const share = entries => {
    const sum = Object.values(entries).reduce((acc, bytes) => acc + bytes, 0);
    return Object.entries(entries)
      .sort((a, b) => b[1] - a[1])
      .map(([name, bytes]) => ({ name, bytes, share: Number((bytes / sum).toFixed(4)) }));
  };

  const SITE_REPOS = new Set([
    'Agent-Foundry', 'TradeBot', 'DataLakeHouse', 'DataLakeNYCtaxi', 'DataLakeModule', 'Kafka',
    'BigDataProject', 'RustProject', 'ChicagoCrimes', 'NYC-Crime', 'YoutubeVids', 'Zero-Trust-Trader',
    'UMMG', 'qr', 'portfolio', 'Sentio', 'DiaPredict', 'Verdictum', 'DocFlow', 'UMMG-', 'ParaHub',
  ]);
  const manifestNames = new Map();
  let workflowRepositories = 0;
  await pool(owned.filter(repo => SITE_REPOS.has(repo.name)), 8, async repo => {
    let contents;
    try {
      contents = await api(`/repos/${repo.full_name}/contents`);
    } catch {
      return;
    }
    const files = new Map(contents.map(item => [item.name, item]));
    const local = new Set();
    const readManifest = async (name, parse) => {
      if (!files.has(name)) return;
      try {
        const file = await api(`/repos/${repo.full_name}/contents/${name}`);
        parse(Buffer.from(file.content, 'base64').toString('utf8')).forEach(entry => local.add(entry));
      } catch {
        // unreadable manifest
      }
    };
    await readManifest('package.json', text => {
      const pkg = JSON.parse(text);
      return Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    });
    await readManifest('requirements.txt', text =>
      text
        .split('\n')
        .map(line => line.trim())
        .filter(line => line && !line.startsWith('#') && !line.startsWith('-') && !line.includes('://'))
        .map(line => line.split(/[=<>~!\[\s;]/)[0].trim())
        .filter(name => /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name)),
    );
    // Only the two real dependency sections are read. Scanning every line picked up
    // unrelated quoted keys from [tool.*] blocks ("Development", "Environment", "core").
    await readManifest('pyproject.toml', text => {
      const names = [];
      let inProject = false;
      let inProjectDeps = false;
      let inPoetryDeps = false;
      for (const raw of text.split('\n')) {
        const line = raw.trim();
        if (line.startsWith('[')) {
          inProject = line === '[project]' || line === '[project.dependencies]';
          inProjectDeps = false;
          inPoetryDeps = line.startsWith('[tool.poetry.dependencies]') || line.startsWith('[tool.poetry.dev-dependencies]');
          continue;
        }
        if (inPoetryDeps) {
          const key = line.match(/^([A-Za-z0-9_.-]+)\s*=/);
          if (key && key[1] !== 'python') names.push(key[1]);
          continue;
        }
        if (!inProject) continue;
        if (line.startsWith('dependencies')) inProjectDeps = true;
        if (!inProjectDeps) continue;
        if (line.startsWith(']')) inProjectDeps = false;
        const quoted = line.match(/"([A-Za-z0-9][A-Za-z0-9._-]*)\s*(?:[<>=~!\[; ]|")/);
        if (quoted) names.push(quoted[1]);
      }
      return names;
    });
    if (files.has('Dockerfile')) local.add('Docker');
    if (files.has('docker-compose.yml') || files.has('docker-compose.yaml')) local.add('Docker Compose');
    try {
      const workflows = await api(`/repos/${repo.full_name}/contents/.github/workflows`);
      if (Array.isArray(workflows)) {
        workflowRepositories += 1;
        local.add('GitHub Actions');
      }
    } catch {
      // no workflows
    }
    for (const name of local) manifestNames.set(name, (manifestNames.get(name) ?? 0) + 1);
  });

  const IGNORED = /^(private|@types\/|@vercel\/|eslint|prettier|typescript$|vite$|vitest|playwright|@playwright\/)/;
  const NOISE = /^(webpack|autoprefixer|postcss|tailwindcss|rimraf|nodemon|concurrently|husky|lint-staged)$/;
  // Scoped packages keep their scope. Stripping it turned "@testing-library/dom" into
  // "dom" and "@react-three/fiber" into "fiber", which read as noise rather than tools.
  const GENERIC = /^(cli|core|dom|app|server|client|api|web|shared|utils|lib|src|main)$/i;
  const tools = [...manifestNames]
    .filter(([name]) => !IGNORED.test(name) && !NOISE.test(name))
    .map(([name, repos]) => ({
      name: name.startsWith('@radix-ui/') ? 'Radix UI' : name,
      repos,
    }))
    .filter(tool => !(GENERIC.test(tool.name) && tool.repos < 2))
    .filter(tool => tool.name.length > 1 && !/^\d/.test(tool.name))
    .sort((a, b) => b.repos - a.repos || a.name.localeCompare(b.name));

  return {
    languages: share(languageBytes),
    languagesByYear: [...byYear]
      .filter(([, entries]) => Object.values(entries).some(bytes => bytes > 0))
      .sort((a, b) => a[0] - b[0])
      .map(([year, entries]) => ({
        year,
        bytes: Object.values(entries).reduce((sum, bytes) => sum + bytes, 0),
        languages: share(entries),
        method: APPROXIMATION,
      })),
    languageTotal: total,
    tools: [...tools.reduce((map, tool) => map.set(tool.name.toLowerCase(), tool), new Map()).values()],
    repositories: owned.length,
    repositoryLanguages: owned.map(repo => ({ name: repo.name, language: repo.language, created_at: repo.created_at.slice(0, 10) })),
    workflowRepositories,
    n8n: { workflows: 8, status: 'unverified_private' },
    sources: [
      'https://api.github.com/user/repos',
      'https://api.github.com/repos/{repo}/languages',
      'repository manifests',
    ],
    measured_at: today,
    synced_at: syncedAt,
    sync_run_url: syncRunUrl,
    status: 'verified',
  };
}

function diff(left, right, path = '') {
  if (typeof left !== typeof right || left === null || right === null) {
    return left === right ? null : `${path || 'root'}: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`;
  }
  if (typeof left !== 'object') return left === right ? null : `${path}: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`;
  const keys = new Set([...Object.keys(left), ...Object.keys(right)]);
  for (const key of keys) {
    if (VOLATILE.has(key)) continue;
    const result = diff(left[key], right[key], path ? `${path}.${key}` : key);
    if (result) return result;
  }
  return null;
}

function changed(target, payload) {
  if (!existsSync(target)) return `${target} does not exist`;
  return diff(JSON.parse(readFileSync(target, 'utf8')), payload);
}

if (selfTest) {
  const current = JSON.parse(readFileSync('src/data/contributions.json', 'utf8'));
  if (changed('src/data/contributions.json', current)) throw new Error('self-test: identical payload reported a diff');
  const mutated = { ...current, total: current.total + 1 };
  if (!changed('src/data/contributions.json', mutated)) throw new Error('self-test: mutated payload reported no diff');
  console.log('sync:self-test PASS (identity same, mutation detected)');
  process.exit(0);
}

const only = (process.argv.find(arg => arg.startsWith('--only=')) ?? '').split('=')[1];
const contributionsPayload = only === 'stack' ? null : await contributions();
const stackPayload = only === 'contributions' ? null : await stack();
if (only === 'contributions' || only === 'stack') {
  const single = only === 'contributions'
    ? ['src/data/contributions.json', contributionsPayload]
    : ['src/data/stack.json', stackPayload];
  if (dryRun) {
    const difference = changed(single[0], single[1]);
    if (difference) {
      console.error(`sync: DRIFT ${difference}`);
      process.exit(1);
    }
    console.log('sync: no drift');
    process.exit(0);
  }
  writeFileSync(single[0], JSON.stringify(single[1], null, 2) + '\n');
  console.log(`sync: wrote ${single[0]}`);
  process.exit(0);
}
const targets = [
  ['src/data/contributions.json', contributionsPayload],
  ['src/data/stack.json', stackPayload],
];

if (dryRun) {
  const differences = targets.map(([target, payload]) => changed(target, payload)).filter(Boolean);
  if (differences.length) {
    console.error('sync: DRIFT');
    for (const difference of differences) console.error(`  ${difference}`);
    process.exit(1);
  }
  console.log('sync: no drift');
  process.exit(0);
}

for (const [target, payload] of targets) {
  writeFileSync(target, JSON.stringify(payload, null, 2) + '\n');
}
console.log(
  `sync: ${contributionsPayload.total} contributions since ${contributionsPayload.created_at}, ${stackPayload.languages.length} languages, ${stackPayload.tools.length} tools`,
);
