import type { CSSProperties } from 'react';
import stack from './data/stack.json';
import { momentCopy, type Locale } from './i18n';
import './moment.css';

// Deterministic scatter: the same index always lands in the same place, so the
// prerendered HTML and the client render agree without a hydration pass.
const scatter = (index: number) =>
  ({
    '--dx': `${((index * 37) % 180) - 90}px`,
    '--dy': `${((index * 53) % 150) - 75}px`,
    '--rot': `${((index * 29) % 14) - 7}deg`,
  }) as CSSProperties;

const buildColumns = (locale: Locale): string[][] => [
  momentCopy[locale].fragments,
  stack.tools.slice(0, 8).map(tool => tool.name),
  stack.languages.slice(0, 8).map(language => language.name),
];

export function Moment({ locale = 'en' }: { locale?: Locale }) {
  const c = momentCopy[locale];
  const columns = buildColumns(locale);
  return (
    <section data-moment data-motion="moment" aria-label={c.ariaLabel}>
      <div className="moment-layer">
        <p className="moment-line">
          {c.line}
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
            {c.labels.map(label => (
              <span key={label}>{label}</span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
