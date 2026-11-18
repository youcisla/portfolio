import { writeFileSync } from 'node:fs';

const RAW = 'https://raw.githubusercontent.com/youcisla';
const HEADERS = { 'User-Agent': 'portfolio-claims' };

async function text(url) {
  const response = await fetch(url, { headers: HEADERS });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.text();
}

async function json(url) {
  return JSON.parse(await text(url));
}

const today = new Date().toISOString().slice(0, 10);
const metrics = {};

const afReadme = await text(`${RAW}/Agent-Foundry/main/README.md`);
const skills = afReadme.match(/skills-(\d+)-/);
const agents = afReadme.match(/agents-(\d+)-/);
if (!skills || !agents) throw new Error('Agent Foundry README badges not found');
metrics.af_skills = { value: Number(skills[1]), measured_at: today };
metrics.af_agents = { value: Number(agents[1]), measured_at: today };

const checkPy = await text(`${RAW}/Agent-Foundry/main/scripts/check.py`);
const gates = new Set([...checkPy.matchAll(/_gate\(\s*"([a-z0-9-]+)"/g)].map(match => match[1]));
metrics.af_gates = { value: gates.size, measured_at: today };

const routing = await json(`${RAW}/Agent-Foundry/main/evals/routing/baseline.json`);
metrics.af_routing_top1 = { value: routing.metrics.all.top1_rate, measured_at: today };
metrics.af_routing_top3 = { value: routing.metrics.all.top3_rate, measured_at: today };
metrics.af_routing_cases = { value: routing.corpus.cases, measured_at: today };
metrics.af_routing_dev = { value: routing.corpus.splits.dev, measured_at: today };
metrics.af_routing_holdout = { value: routing.corpus.splits.holdout, measured_at: today };

const npmWeek = await json('https://api.npmjs.org/downloads/point/last-week/@youcisla/agent-foundry');
metrics.af_npm_weekly = { value: npmWeek.downloads, measured_at: npmWeek.end };

const repoApi = await json('https://api.github.com/repos/youcisla/Agent-Foundry');
metrics.af_github_stars = { value: repoApi.stargazers_count, measured_at: today };

const measurement = await json(`${RAW}/TradeBot/main/state/measurement.json`);
const measuredAt = measurement.generated_at.slice(0, 10);
metrics.tradebot_positions = { value: measurement.pooled.positions, measured_at: measuredAt };
metrics.tradebot_win_rate = { value: measurement.pooled.win_rate, measured_at: measuredAt };
metrics.tradebot_avg_r = { value: measurement.pooled.avg_r, measured_at: measuredAt };
metrics.tradebot_profit_factor = { value: measurement.pooled.profit_factor, measured_at: measuredAt };
metrics.tradebot_holdout_positions = { value: measurement.holdout.positions, measured_at: measuredAt };

const nycReadme = await text(`${RAW}/DataLakeNYCtaxi/main/README.md`);
const size = nycReadme.match(/(\d+),(\d+)\s*Go/);
if (!size) throw new Error('DataLakeNYCtaxi README size not found');
metrics.nyc_parquet_gb = { value: Number(`${size[1]}.${size[2]}`), measured_at: today };

writeFileSync(
  'src/data/claims.generated.json',
  `${JSON.stringify({ generated_at: new Date().toISOString(), metrics }, null, 2)}\n`,
);
console.log(`claims:regenerate ${Object.keys(metrics).length} metrics`);
