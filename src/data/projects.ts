import { m, pct } from './site';

export type Project = {
  name: string;
  kicker: string;
  body: string;
  tags: string[];
  caseSlug?: string;
  live?: string;
  code?: string;
  image?: string;
  scrollImage?: string;
  metric?: { value: string; label: string };
  workflows?: string[];
};

export const work: Project[] = [
  {
    name: 'Sentio',
    kicker: 'Multi-agent product',
    body: 'Two people each write their side privately. Specialised agents turn both sides into one shared write-up. Raw notes stay unreadable to the other participant at the database layer.',
    tags: ['React 19', 'Supabase', 'DeepSeek'],
    caseSlug: 'sentio',
    live: 'https://sentiio.vercel.app',
    image: '/shots/sentio.webp',
    scrollImage: '/shots/sentio-scroll.jpg',
  },
  {
    name: 'Agent Foundry',
    kicker: 'Open source runtime',
    body: `A runtime that keeps AI coding agents on task: ${m.af_skills.value} original skills, ${m.af_agents.value} agent roles and ${m.af_gates.value} verification gates.`,
    tags: ['Python', 'npm', 'MCP'],
    caseSlug: 'agent-foundry',
    live: 'https://youcisla-agents.vercel.app',
    code: 'https://github.com/youcisla/Agent-Foundry',
    image: '/shots/agents.webp',
    scrollImage: '/shots/agent-foundry-scroll.jpg',
  },
  {
    name: 'Content automation',
    kicker: 'Private n8n stack',
    body: `${m.n8n_workflows.value} private workflows that generate and republish AI video and music, with rendering, captions and scheduled publishing. Self-reported: the workflows are not publicly reproducible.`,
    tags: ['n8n', 'Sora 2', 'Veo 3', 'Suno'],
    workflows: ['StorySeries', 'YouTube repost', 'Sora 2', 'Veo 3 long video', 'Suno music', 'Telegram bot', 'Evolution video', 'Practice'],
  },
  {
    name: 'DataLake Météo',
    kicker: 'Data engineering',
    body: 'Météo-France archives and Open-Meteo live feeds land in a medallion lakehouse on HDFS, orchestrated with Airflow and streamed through Kafka and Spark.',
    tags: ['Spark', 'Kafka', 'Airflow'],
    live: 'https://meteo-fr-dt.vercel.app',
    code: 'https://github.com/youcisla/DataLakeHouse',
    image: '/shots/meteo.webp',
    scrollImage: '/shots/meteo-scroll.jpg',
  },
  {
    name: 'TradeBot',
    kicker: 'Measured system',
    body: `A trading system measured over a committed run of ${m.tradebot_positions.value.toLocaleString('en-US')} positions: ${pct(m.tradebot_win_rate.value)} win rate, ${m.tradebot_avg_r.value >= 0 ? '+' : ''}${m.tradebot_avg_r.value.toFixed(2)}R average per trade (1R = risk per trade), with an average winner of ~${m.tradebot_avg_win_r.value.toFixed(2)}R and average loser of ~${m.tradebot_avg_loss_r.value.toFixed(2)}R.`,
    tags: ['Python', 'MetaTrader 5', 'LSTM'],
    caseSlug: 'tradebot',
    live: 'https://trade-bot-youcefs-projects-0ea59449.vercel.app',
    code: 'https://github.com/youcisla/TradeBot',
    metric: { value: `${m.tradebot_avg_r.value >= 0 ? '+' : ''}${m.tradebot_avg_r.value.toFixed(2)}R`, label: `average across ${m.tradebot_positions.value.toLocaleString('en-US')} committed positions` },
  },
];

export const moreWork: Array<{ name: string; line: string; live?: string; code?: string }> = [
  { name: 'NYC Taxi × Météo', line: `${m.nyc_parquet_gb.value} GB of TLC parquet reconciled across legacy and modern schemas.`, live: 'https://nyc-taxi-xi.vercel.app', code: 'https://github.com/youcisla/DataLakeNYCtaxi' },
  { name: 'DataLake · Green Taxi', line: 'Millions of trips through Spark on a real cluster.', live: 'https://data-lake-module.vercel.app', code: 'https://github.com/youcisla/DataLakeModule' },
  { name: 'Kafka Weather Streaming', line: 'Open-Meteo to Kafka to Spark Structured Streaming.', live: 'https://kafka-weather-streaming.vercel.app', code: 'https://github.com/youcisla/Kafka' },
  { name: 'Big Data platform', line: 'Medallion lake over multi-gigabyte market and news data.', code: 'https://github.com/youcisla/BigDataProject' },
  { name: 'Rust ETL', line: 'Air-traffic ETL and reporting in Rust.', code: 'https://github.com/youcisla/RustProject' },
  { name: 'Chicago Crimes', line: 'Chicago crime data in pandas, then Spark.', live: 'https://chicagocrimes.vercel.app', code: 'https://github.com/youcisla/ChicagoCrimes' },
  { name: 'NYC Crime in Parks', line: 'NYPD open data, SARIMAX forecast and an Astryx dashboard.', live: 'https://nyc-crimes.vercel.app', code: 'https://github.com/youcisla/NYC-Crime' },
  { name: 'Chapter Zero Studio', line: 'JSON chapters to finished narrated video.', live: 'https://youtube-book-vids.vercel.app', code: 'https://github.com/youcisla/YoutubeVids' },
  { name: 'Zero-Trust Trader', line: 'Autonomous trading research where the AI has no authority to act.', code: 'https://github.com/youcisla/Zero-Trust-Trader' },
  { name: 'UMMG', line: 'One OpenAI-compatible endpoint with shared persistent memory.', code: 'https://github.com/youcisla/UMMG' },
  { name: 'DiaPredict', line: 'Five ML tasks answering one clinical question.', live: 'https://diiapredict.vercel.app' },
  { name: 'Verdictum', line: 'Case-based conflict resolution.', live: 'https://verdictum.vercel.app' },
  { name: 'Data Validator', line: 'Universal data comparison with run history.', live: 'https://data-validator-pi.vercel.app/validator' },
  { name: 'DocFlow', line: 'Intelligent document platform from a hackathon.', live: 'https://docflow-steel-seven.vercel.app' },
  { name: 'Yopem QR', line: 'Open-source QR management platform.', live: 'https://qr.yopem.com', code: 'https://github.com/youcisla/qr' },
  { name: 'ParaHub', line: 'Veterinary parasite directory with a three-layer evidence model.' },
  { name: 'FitVision', line: 'Computer-vision fitness app.', live: 'https://fv-fit-vision.vercel.app' },
  { name: 'EcoPulse', line: 'Flood and drought environmental risk dashboard.', live: 'https://ecoopulse.vercel.app' },
];
