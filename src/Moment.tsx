import type { CSSProperties } from 'react';
import stack from './data/stack.json';
import { m, pct } from './data/site';
import './moment.css';

// Deterministic scatter: the same index always lands in the same place, so the
// prerendered HTML and the client render agree without a hydration pass.
const scatter = (index: number) =>
  ({
    '--dx': `${((index * 37) % 180) - 90}px`,
    '--dy': `${((index * 53) % 150) - 75}px`,
    '--rot': `${((index * 29) % 14) - 7}deg`,
  }) as CSSProperties;

const columns: string[][] = [
  [
    `${m.af_skills.value} skills`,
    `${m.af_agents.value} agents`,
    `${m.af_gates.value} gates`,
    `${m.af_routing_cases.value} routed`,
    pct(m.af_routing_top1.value),
    pct(m.af_routing_top3.value),
    `${m.af_npm_weekly.value}/week`,
    `${m.af_github_stars.value} stars`,
  ],
  stack.tools.slice(0, 8).map(tool => tool.name),
  stack.languages.slice(0, 8).map(language => language.name),
];

export function Moment() {
  return (
    <section data-moment data-motion="moment" aria-label="How the work fits together">
      <div className="moment-layer">
        <p className="moment-line">
          The same move every time: raw input, a system, something you can operate.
        </p>
        <div className="moment-columns" aria-hidden="true">
          {columns.map((column, columnIndex) => (
            <div className="moment-col" key={columnIndex} data-column={columnIndex}>
              {column.map((token, tokenIndex) => (
                <span
                  className="moment-frag"
                  key={token}
                  style={scatter(columnIndex * column.length + tokenIndex)}
                >
                  {token}
                </span>
              ))}
            </div>
          ))}
        </div>
        <div className="moment-foot">
          <div className="moment-rule" aria-hidden="true" />
          <p className="moment-labels">
            <span>agents</span>
            <span>automation</span>
            <span>data</span>
          </p>
        </div>
      </div>
    </section>
  );
}
