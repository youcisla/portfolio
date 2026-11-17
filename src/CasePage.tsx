import type { CSSProperties } from 'react';
import { VStack } from '@astryxdesign/core/VStack';
import { HStack } from '@astryxdesign/core/HStack';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Link } from '@astryxdesign/core/Link';
import { Badge } from '@astryxdesign/core/Badge';
import { Divider } from '@astryxdesign/core/Divider';

const shell: CSSProperties = { maxWidth: 820, marginInline: 'auto', width: '100%' };

type CaseStudy = {
  slug: string;
  name: string;
  kicker: string;
  summary: string;
  sections: Array<[string, string]>;
  limits: string;
  reproduce: string;
  live?: string;
  code?: string;
};

const cases: CaseStudy[] = [
  {
    slug: 'sentio',
    name: 'Sentio',
    kicker: 'Multi-agent product',
    summary:
      'Two people in conflict each write their side privately. Specialised agents turn both accounts into one shared write-up.',
    sections: [
      ['Problem', 'A fair shared summary was needed without exposing either person\'s raw notes.'],
      ['Constraint', 'Privacy had to hold at the database, not in the interface, and crisis language had to be caught before any generation ran.'],
      ['Decision', 'Row-level security per participant, a synthesis as the only content that crosses, and a pre-generation crisis check that short-circuits the pipeline.'],
      ['Result', 'Raw notes stay unreadable to the other participant; only the approved reading is shared.'],
    ],
    limits:
      'Source is private. The RLS policy and the crisis-language evaluation set are not published, so the privacy claim is demonstrated by the live product rather than a public artifact.',
    reproduce: 'Private repository. The live demo is the evidence: open it and write one side.',
    live: 'https://sentiio.vercel.app',
  },
  {
    slug: 'agent-foundry',
    name: 'Agent Foundry',
    kicker: 'Open source runtime',
    summary:
      'A runtime that keeps AI coding agents on task: plan, execute, verify, with skills, agent roles and verification gates.',
    sections: [
      ['Problem', 'Coding agents drift: they over-comment, over-install, and skip verification.'],
      ['Constraint', 'Local-first, no cloud account, no telemetry, one Python package.'],
      ['Decision', 'Encode the workflow as skills, three agent roles, and twenty verification gates run from a single script.'],
      ['Result', '41 original skills and 3 agents, with a routing evaluation at 85.8% top-1 and 99.1% top-3 across 113 cases (82 dev, 31 holdout).'],
    ],
    limits:
      'No hosted service and no guarantee that a skill helps every task. Two optional skills carry their own Apache-2.0 licence. The routing corpus is small and English-only.',
    reproduce:
      'python scripts/check.py --gate route-eval --json, then compare evals/routing/baseline.json.',
    live: 'https://youcisla-agents.vercel.app',
    code: 'https://github.com/youcisla/Agent-Foundry',
  },
  {
    slug: 'tradebot',
    name: 'TradeBot',
    kicker: 'Negative result',
    summary:
      'A trading system measured until it proved itself wrong. The negative result became the rule that nothing ships without a measured edge.',
    sections: [
      ['Problem', 'A 48k-line trading stack could not connect to a broker; its tests passed only because every test used a mock.'],
      ['Constraint', 'Measure before automating: costs, spread, look-ahead and a frozen holdout before any claim.'],
      ['Decision', 'Rebuild around a committed measurement artifact: as-of slicing, real per-bar costs, limit entries required to be touched, and a risk envelope that cannot be widened at runtime.'],
      ['Result', 'The committed run covers 1,074 positions at 38.64% win rate, -0.4868R average, profit factor 0.4183, with a 217-position holdout. Negative in every fold.'],
    ],
    limits:
      'The 3,271-position aggregate quoted in the README is not committed as a raw log; only the 1,074-position run in state/measurement.json can be reproduced today.',
    reproduce: 'python scripts/measure.py, then compare state/measurement.json.',
    live: 'https://trade-bot-ki33.vercel.app',
    code: 'https://github.com/youcisla/TradeBot',
  },
];

export function findCase(slug: string): CaseStudy | undefined {
  return cases.find(item => item.slug === slug);
}

export function CasePage({ slug }: { slug: string }) {
  const study = findCase(slug);
  if (!study) {
    return (
      <VStack gap={4} style={shell}>
        <Heading level={1}>Not found</Heading>
        <Link href="/" isStandalone>
          Back to the portfolio
        </Link>
      </VStack>
    );
  }
  return (
    <VStack gap={8} style={shell}>
      <HStack gap={4} vAlign="center" wrap="wrap" justify="between">
        <Link href="/" isStandalone>
          Youcef Chehboub
        </Link>
        <Link href="/#work" isStandalone>
          All work
        </Link>
      </HStack>
      <VStack gap={3}>
        <Badge label={study.kicker} variant="gray" />
        <Heading level={1} type="display-2" textWrap="balance">
          {study.name}
        </Heading>
        <Text type="large" color="secondary">
          {study.summary}
        </Text>
        {study.live || study.code ? (
          <HStack gap={4} wrap="wrap">
            {study.live ? (
              <Link href={study.live} isExternalLink isStandalone>
                Open live
              </Link>
            ) : null}
            {study.code ? (
              <Link href={study.code} isExternalLink isStandalone>
                Read the code
              </Link>
            ) : null}
          </HStack>
        ) : null}
      </VStack>
      <Divider />
      <VStack gap={5}>
        {study.sections.map(([term, detail]) => (
          <VStack key={term} gap={1}>
            <Text type="code" color="secondary">
              {term}
            </Text>
            <Text type="body">{detail}</Text>
          </VStack>
        ))}
      </VStack>
      <Divider />
      <VStack gap={4}>
        <VStack gap={1}>
          <Text type="code" color="secondary">
            Limits
          </Text>
          <Text type="body" color="secondary">
            {study.limits}
          </Text>
        </VStack>
        <VStack gap={1}>
          <Text type="code" color="secondary">
            Reproduce
          </Text>
          <Text type="body" color="secondary">
            {study.reproduce}
          </Text>
        </VStack>
      </VStack>
      <Divider />
      <Link href="/" isStandalone>
        Back to the portfolio
      </Link>
    </VStack>
  );
}
