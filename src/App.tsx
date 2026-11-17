import type { CSSProperties } from 'react';
import { VStack } from '@astryxdesign/core/VStack';
import { HStack } from '@astryxdesign/core/HStack';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { Link } from '@astryxdesign/core/Link';
import { Badge } from '@astryxdesign/core/Badge';
import { Grid } from '@astryxdesign/core/Grid';
import { Card } from '@astryxdesign/core/Card';
import { Section } from '@astryxdesign/core/Section';
import { AspectRatio } from '@astryxdesign/core/AspectRatio';
import { Divider } from '@astryxdesign/core/Divider';
import { Collapsible } from '@astryxdesign/core/Collapsible';

const shell: CSSProperties = { maxWidth: 1160, marginInline: 'auto', width: '100%' };
const frame: CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  borderRadius: 'var(--radius-page)',
  border: '1px solid var(--color-border)',
};

const EMAIL = 'chehbouby@gmail.com';
const GITHUB = 'https://github.com/youcisla';
const LINKEDIN = 'https://linkedin.com/in/youcisla';
const CV = '/youcef-chehboub-cv.pdf';

type Media =
  | { kind: 'image'; src: string; width: number; height: number }
  | { kind: 'workflows'; items: string[] }
  | { kind: 'metric'; value: string; label: string };

type Project = {
  name: string;
  kicker: string;
  body: string;
  tags: string[];
  media: Media;
  caseSlug?: string;
  proof?: { value: string; label: string };
  decision?: Array<[string, string]>;
  live?: string;
  code?: string;
};

const work: Project[] = [
  {
    name: 'Sentio',
    kicker: 'Multi-agent product · Postgres row-level security',
    body: 'Two people each write their side privately. Specialised agents — advocates, psychological analysis, common ground, jury, judge — turn both accounts into one shared write-up. Raw notes are unreadable to the other person at the database layer. Crisis language is caught before generation runs.',
    tags: ['React 19', 'Supabase', 'DeepSeek', 'Deno Edge Functions'],
    media: { kind: 'image', src: '/shots/sentio.webp', width: 1280, height: 800 },
    caseSlug: 'sentio',
    proof: { value: '0', label: 'raw notes that reach the other person' },
    decision: [
      ['Problem', 'Two people in conflict needed one fair shared summary without exposing private notes.'],
      ['Constraint', 'Privacy had to hold at the database, not in the interface.'],
      ['Decision', 'Row-level security per participant, and a crisis-language check that runs before generation.'],
      ['Result', 'Only the synthesis crosses between participants; raw notes stay unreadable.'],
    ],
    live: 'https://sentiio.vercel.app',
  },
  {
    name: 'Agent Foundry',
    kicker: 'Open source · MIT · npm @youcisla/agent-foundry',
    body: 'A runtime that keeps AI coding agents on task: plan, execute, verify. Forty-one original skills, three agent roles and twenty verification gates, installed from one Python package.',
    tags: ['Python', 'npm', 'Claude Code', 'MCP'],
    media: { kind: 'image', src: '/shots/agents.webp', width: 1440, height: 900 },
    caseSlug: 'agent-foundry',
    proof: { value: '41', label: 'original skills, 3 agents, 20 gates' },
    live: 'https://youcisla-agents.vercel.app',
    code: 'https://github.com/youcisla/Agent-Foundry',
  },
  {
    name: 'Content automation',
    kicker: 'Private n8n stack · 8 workflows',
    body: 'Workflows that generate and republish AI video and music, with ffmpeg rendering, captions and scheduled publishing.',
    tags: ['n8n', 'Sora 2', 'Veo 3', 'Suno', 'ffmpeg'],
    media: {
      kind: 'workflows',
      items: ['StorySeries', 'YouTube repost', 'Sora 2', 'Veo 3 long video', 'Suno music', 'Telegram bot', 'Evolution video', 'Practice'],
    },
    proof: { value: '8', label: 'workflows on a schedule' },
  },
  {
    name: 'DataLake Météo',
    kicker: 'Data engineering · Bronze / Silver / Gold',
    body: 'Météo-France archives and Open-Meteo live feeds land in a medallion lakehouse on HDFS, orchestrated with Airflow and streamed through Kafka and Spark.',
    tags: ['Spark', 'Kafka', 'Airflow', 'HDFS', 'XGBoost'],
    media: { kind: 'image', src: '/shots/meteo.webp', width: 1440, height: 900 },
    proof: { value: '13,425', label: 'observations aggregated in the Gold layer' },
    live: 'https://meteo-fr-dt.vercel.app',
    code: 'https://github.com/youcisla/DataLakeHouse',
  },
  {
    name: 'TradeBot',
    kicker: 'Measurement first · The negative result',
    body: 'A trading system measured until it proved itself wrong: 1,074 positions in the committed run, 38.6% win rate, -0.49R average. The negative result became the rule that nothing ships without a measured edge.',
    tags: ['Python', 'MetaTrader 5', 'LSTM', 'LightGBM'],
    media: { kind: 'metric', value: '-0.49R', label: 'average result across 1,074 committed positions' },
    caseSlug: 'tradebot',
    proof: { value: '38.6%', label: 'win rate in the committed run' },
    live: 'https://trade-bot-ki33.vercel.app',
    code: 'https://github.com/youcisla/TradeBot',
  },
];

type MoreItem = { name: string; line: string; code?: string; live?: string };

const moreGroups: Array<{ label: string; items: MoreItem[] }> = [
  {
    label: 'Data & big data',
    items: [
      {
        name: 'NYC Taxi × Météo',
        line: '~7.8 GB of TLC parquet reconciled across legacy and modern schemas, then aggregated in Spark.',
        live: 'https://nyc-taxi-xi.vercel.app',
        code: 'https://github.com/youcisla/DataLakeNYCtaxi',
      },
      {
        name: 'DataLake · Green Taxi',
        line: '~29M trips through Spark on a real cluster, with an interactive NYC map.',
        live: 'https://data-lake-module.vercel.app',
        code: 'https://github.com/youcisla/DataLakeModule',
      },
      {
        name: 'Kafka Weather Streaming',
        line: 'Open-Meteo to Kafka to Spark Structured Streaming, with sliding-window alerts.',
        live: 'https://kafka-pearl.vercel.app',
        code: 'https://github.com/youcisla/Kafka',
      },
      {
        name: 'Big Data platform',
        line: 'Medallion lake over 5 GB+ of market and news data, monitored with Grafana and Prometheus.',
        code: 'https://github.com/youcisla/BigDataProject',
      },
      {
        name: 'Rust ETL',
        line: 'Air-traffic ETL and reporting in Rust for a simulated Aéroports de Paris mission.',
        code: 'https://github.com/youcisla/RustProject',
      },
      {
        name: 'Chicago Crimes',
        line: 'Chicago crime data in pandas, then rewritten for Spark.',
        live: 'https://chicagocrimes.vercel.app',
        code: 'https://github.com/youcisla/ChicagoCrimes',
      },
      {
        name: 'NYC Crime in Parks',
        line: 'NYPD open data into a spatial and time-series study: Python pipeline, SARIMAX forecast, Astryx dashboard and a Streamlit view.',
        live: 'https://nyc-crimes.vercel.app',
        code: 'https://github.com/youcisla/NYC-Crime',
      },
    ],
  },
  {
    label: 'Automation & content',
    items: [
      {
        name: 'ContentFactory',
        line: 'Automated educational video pipeline: 9:16 Shorts and 16:9 long-form, with 3D animatics and JSON-driven shots.',
        code: 'https://github.com/youcisla/ContentFactory',
      },
      {
        name: 'Chapter Zero Studio',
        line: 'JSON chapter files to finished narrated video: TTS, captions, thumbnails and render.',
        live: 'https://youtube-vids-rho.vercel.app',
        code: 'https://github.com/youcisla/YoutubeVids',
      },
      { name: 'AutoMusic', line: 'Music video generation driven by n8n workflows and verification scripts.' },
      { name: 'YouTube automation', line: 'n8n workflow plus a worker server for scheduled publishing.' },
      { name: 'Sora 2 workflows', line: 'Sora 2 generation workflows, credentials setup and docs.' },
      { name: 'FFPmeg n8n', line: 'Dockerized n8n instance with eight workflows and a backup routine.' },
    ],
  },
  {
    label: 'AI systems',
    items: [
      {
        name: 'Zero-Trust Trader',
        line: 'Autonomous trading research where the AI has no authority to act.',
        code: 'https://github.com/youcisla/Zero-Trust-Trader',
      },
      {
        name: 'UMMG',
        line: 'One OpenAI-compatible endpoint giving several model providers a shared persistent memory.',
        code: 'https://github.com/youcisla/UMMG',
      },
      {
        name: 'LiveInsta',
        line: 'Live-stream simulator: Whisper transcribes your voice, GPT-4o writes in-language comments.',
        code: 'https://github.com/youcisla/liveInsta',
      },
      {
        name: 'APOL Graph',
        line: 'A repository turned into a navigable graph of its own structure.',
        live: 'https://apo-lgraph.vercel.app',
        code: 'https://github.com/youcisla/APOLgraph',
      },
      {
        name: 'DiaPredict',
        line: 'Five ML tasks answering one clinical question: risk stratification from patient profiles.',
        live: 'https://diiapredict.vercel.app',
      },
    ],
  },
  {
    label: 'Products',
    items: [
      {
        name: 'Verdictum',
        line: 'Case-based conflict resolution: create a case, invite the other side, read the verdict.',
        live: 'https://verdictum.vercel.app',
      },
      {
        name: 'Data Validator',
        line: 'Universal data comparison with run history.',
        live: 'https://data-validator-pi.vercel.app/validator',
      },
      {
        name: 'DocFlow',
        line: 'Intelligent document platform built during a hackathon.',
        live: 'https://docflow-steel-seven.vercel.app',
      },
      {
        name: 'Yopem QR',
        line: 'Open-source QR management platform: design, track and scan.',
        live: 'https://qr.yopem.com',
        code: 'https://github.com/youcisla/qr',
      },
      { name: 'ParaHub', line: 'Veterinary parasite directory with a three-layer evidence model.' },
      { name: 'Alle Epstein Files', line: 'Investigative document explorer with a network graph, timeline and map.' },
      {
        name: 'FitVision',
        line: 'Computer-vision fitness app.',
        live: 'https://fv-fit-vision.vercel.app',
      },
      {
        name: 'EcoPulse',
        line: 'Flood and drought environmental risk dashboard.',
        live: 'https://ecoopulse.vercel.app',
      },
    ],
  },
];

const stats: Array<[string, string]> = [
  ['8', 'n8n workflows in a private content stack, run on a schedule'],
  ['1,074', 'positions in the committed measurement run before any order was allowed'],
  ['7.8 GB', 'of NYC taxi parquet reconciled across legacy and modern schemas'],
  ['41', 'original skills in Agent Foundry, across 3 agent roles'],
];

const experience = [
  {
    role: 'Systems Analyst — INSEAD',
    meta: 'Fontainebleau · Dec 2023 – Present',
    body: 'Enterprise platform engineering and data integration on APOL (Symfony, SQL Server): domain features end to end, award and budget integrity, a funding dashboard and a paginated catalogue API. Led the PeopleSoft to Salesforce data review and own the SQL Server schema changes each release depends on.',
  },
  {
    role: 'Independent AI & Automation Engineer',
    meta: 'Freelance · 2024 – Present',
    body: 'Builds and ships agent systems with limited authority: schema-validated output, evaluation harnesses, human approval gates and audit trails. Products include Sentio, Agent Foundry and TradeBot, alongside the n8n content stack.',
  },
];

const skills: Array<[string, string]> = [
  ['Languages', 'TypeScript, Python, PHP 8, SQL, T-SQL'],
  ['Frontend', 'React 19, Next.js 15, Symfony, Twig, Node.js'],
  ['Backend & data', 'FastAPI, Prisma, Doctrine, PostgreSQL, SQL Server, MySQL'],
  ['AI engineering', 'multi-agent orchestration, structured output, prompt evaluation, RAG, MCP, Anthropic / OpenAI APIs, Ollama'],
  ['Automation', 'n8n, Docker, GitHub Actions, Vercel, Supabase, Playwright, Spark, Kafka, Airflow'],
];

function Shot({ src, alt, width, height }: { src: string; alt: string; width: number; height: number }) {
  return (
    <figure className="shot">
      <AspectRatio ratio={16 / 10}>
        <img src={src} alt={alt} width={width} height={height} style={frame} loading="lazy" decoding="async" />
      </AspectRatio>
    </figure>
  );
}

function MediaBlock({ media, name }: { media: Media; name: string }) {
  if (media.kind === 'image') {
    return <Shot src={media.src} alt={`${name} screenshot`} width={media.width} height={media.height} />;
  }
  if (media.kind === 'metric') {
    return (
      <VStack gap={1}>
        <Heading level={3} type="display-3">
          {media.value}
        </Heading>
        <Text type="supporting">{media.label}</Text>
      </VStack>
    );
  }
  return (
    <VStack gap={2}>
      <Text type="label">Workflows in the stack</Text>
      <HStack gap={1.5} wrap="wrap">
        {media.items.map(item => (
          <Badge
            key={item}
            label={item}
            variant="gray"
          />
        ))}
      </HStack>
      <Text type="supporting">Private repository. Rendered, captioned and published on a schedule.</Text>
    </VStack>
  );
}

function WorkCard({ project }: { project: Project }) {
  return (
    <Card padding={4}>
      <VStack gap={3}>
        <MediaBlock media={project.media} name={project.name} />
        <Text type="code" color="secondary">
          {project.kicker}
        </Text>
        <Heading level={3}>{project.name}</Heading>
        <Text type="body" color="secondary">
          {project.body}
        </Text>
        {project.proof ? (
          <HStack gap={2} vAlign="end">
            <Heading level={4}>{project.proof.value}</Heading>
            <Text type="supporting">{project.proof.label}</Text>
          </HStack>
        ) : null}
        {project.decision ? (
          <Collapsible trigger="Decision record" defaultIsOpen={false}>
            <VStack gap={2}>
              {project.decision.map(([term, detail]) => (
                <VStack key={term} gap={0.5}>
                  <Text type="code" color="secondary">
                    {term}
                  </Text>
                  <Text type="body" color="secondary">
                    {detail}
                  </Text>
                </VStack>
              ))}
            </VStack>
          </Collapsible>
        ) : null}
        <HStack gap={1.5} wrap="wrap">
          {project.tags.map(tag => (
            <Badge key={tag} label={tag} variant="gray" />
          ))}
        </HStack>
        {project.live || project.code || project.caseSlug ? (
          <HStack gap={4} wrap="wrap">
            {project.caseSlug ? (
              <Link href={`/work/${project.caseSlug}/`} isStandalone>
                Case study
              </Link>
            ) : null}
            {project.live ? (
              <Link href={project.live} isExternalLink isStandalone>
                Live demo
              </Link>
            ) : null}
            {project.code ? (
              <Link href={project.code} isExternalLink isStandalone>
                GitHub
              </Link>
            ) : null}
          </HStack>
        ) : null}
      </VStack>
    </Card>
  );
}

export function App() {
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <main id="main" className="page">
      <VStack gap={10} style={shell}>
        <nav className="sticky-nav">
          <HStack gap={4} vAlign="center" wrap="wrap" justify="between">
            <Text type="label">Youcef Chehboub</Text>
            <HStack gap={4} wrap="wrap">
              <Link href="#work" isStandalone>
                Work
              </Link>
              <Link href="#experience" isStandalone>
                Experience
              </Link>
              <Link href="#skills" isStandalone>
                Skills
              </Link>
              <Link href={`mailto:${EMAIL}`} isStandalone>
                Contact
              </Link>
            </HStack>
          </HStack>
        </nav>

        <section className="reveal">
          <VStack gap={5}>
            <HStack>
              <Badge label="Open to AI engineering roles" variant="success" />
            </HStack>
            <Heading level={1} type="display-1" textWrap="balance">
              Youcef Chehboub
            </Heading>
            <Text type="large" color="secondary" textWrap="balance">
              AI &amp; automation engineer. I build enterprise platforms, and ship
              agent products, content automations and data pipelines. Measurement
              first: a number earns trust, or it does not ship.
            </Text>
            <HStack gap={3} wrap="wrap">
              <Button label="View selected work" variant="primary" href="#work" />
              <Button label="Email me" variant="secondary" href={`mailto:${EMAIL}`} />
              <Button label="Download CV" variant="ghost" href={CV} />
            </HStack>
          </VStack>
        </section>

        <section className="reveal" aria-label="Key numbers">
          <h2 className="sr-only">Key numbers</h2>
          <Grid columns={{ minWidth: 160, max: 4 }} gap={6}>
            {stats.map(([value, label]) => (
              <VStack key={label} gap={1}>
                <Heading level={2} type="display-3">
                  {value}
                </Heading>
                <Text type="supporting">{label}</Text>
              </VStack>
            ))}
          </Grid>
        </section>

        <Divider />

        <section className="reveal" id="work">
          <VStack gap={6}>
            <VStack gap={2}>
              <Text type="code" color="secondary">
                01 — Selected work
              </Text>
              <Heading level={2} type="display-2" textWrap="balance">
                Things I built, and what they do.
              </Heading>
            </VStack>
            <Grid columns={{ minWidth: 300, max: 3 }} gap={4} align="stretch">
              <article className="bento-wide">
                <WorkCard project={work[0]} />
              </article>
              {work.slice(1).map(project => (
                <WorkCard key={project.name} project={project} />
              ))}
            </Grid>
          </VStack>
        </section>

        <Divider />

        <section className="reveal">
          <VStack gap={4}>
            <Text type="code" color="secondary">
              02 — More work
            </Text>
            <Grid columns={{ minWidth: 300, max: 2 }} gap={6} align="start">
              {moreGroups.map(group => (
                <VStack key={group.label} gap={3}>
                  <Text type="label">{group.label}</Text>
                  <VStack gap={3}>
                    {group.items.map(item => (
                      <VStack key={item.name} gap={0.5}>
                        <Heading level={4}>{item.name}</Heading>
                        <Text type="supporting">{item.line}</Text>
                        {item.code || item.live ? (
                          <HStack gap={3}>
                            {item.live ? (
                              <Link href={item.live} isExternalLink isStandalone>
                                Live
                              </Link>
                            ) : null}
                            {item.code ? (
                              <Link href={item.code} isExternalLink isStandalone>
                                Code
                              </Link>
                            ) : null}
                          </HStack>
                        ) : null}
                      </VStack>
                    ))}
                  </VStack>
                </VStack>
              ))}
            </Grid>
          </VStack>
        </section>

        <Divider />

        <section className="reveal" id="experience">
          <VStack gap={5}>
            <Text type="code" color="secondary">
              03 — Experience
            </Text>
            <Grid columns={{ minWidth: 320, max: 2 }} gap={8} align="start">
              {experience.map(item => (
                <VStack key={item.role} gap={2}>
                  <Heading level={3}>{item.role}</Heading>
                  <Text type="supporting">{item.meta}</Text>
                  <Text type="body" color="secondary">
                    {item.body}
                  </Text>
                </VStack>
              ))}
            </Grid>
          </VStack>
        </section>

        <Divider />

        <section className="reveal" id="skills">
          <VStack gap={5}>
            <Text type="code" color="secondary">
              04 — Skills
            </Text>
            <Grid columns={{ minWidth: 280, max: 2 }} gap={5}>
              {skills.map(([label, value]) => (
                <VStack key={label} gap={2}>
                  <Text type="label">{label}</Text>
                  <HStack gap={1.5} wrap="wrap">
                    {value.split(',').map(item => (
                      <Badge key={item} label={item.trim()} variant="gray" />
                    ))}
                  </HStack>
                </VStack>
              ))}
            </Grid>
          </VStack>
        </section>

        <Divider />

        <section className="reveal">
          <VStack gap={5}>
            <Heading level={2} type="display-2" textWrap="balance">
              Let&apos;s build something that holds up.
            </Heading>
            <Text type="body" color="secondary">
              Based in Fontainebleau, France. Open to AI engineering and platform roles.
            </Text>
            <HStack gap={4} wrap="wrap">
              <Link href={`mailto:${EMAIL}`} isStandalone>
                {EMAIL}
              </Link>
              <Link href={GITHUB} isExternalLink isStandalone>
                github.com/youcisla
              </Link>
              <Link href={LINKEDIN} isExternalLink isStandalone>
                linkedin.com/in/youcisla
              </Link>
            </HStack>
          </VStack>
        </section>
      </VStack>
      </main>
    </>
  );
}
