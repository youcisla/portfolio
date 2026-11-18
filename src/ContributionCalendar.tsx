import { useEffect, useState } from 'react';
import contributions from './data/contributions.json';

const CELL = 10;
const GAP = 3;
const SYNC_URL =
  contributions.sync_run_url ?? 'https://github.com/youcisla/portfolio/actions/workflows/sync.yml';

const level = (count: number) => (count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 10 ? 3 : 4);

const weeksOf = (days: Array<{ date: string; count: number; weekday: number }>) => {
  const weeks: Array<Array<{ date: string; count: number; weekday: number } | null>> = [];
  let current: Array<{ date: string; count: number; weekday: number } | null> | null = null;
  for (const day of days) {
    if (!current || day.weekday === 0) {
      current = [];
      weeks.push(current);
    }
    current[day.weekday] = day;
  }
  return weeks;
};

const byYear = () => {
  const groups = new Map<string, typeof contributions.days>();
  for (const day of contributions.days) {
    const year = day.date.slice(0, 4);
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year)!.push(day);
  }
  return [...groups.entries()].map(([year, days]) => ({ year, days, weeks: weeksOf(days) }));
};

const relative = (iso: string) => {
  const hours = Math.max(0, (Date.now() - Date.parse(iso)) / 3_600_000);
  if (hours < 1) return 'just now';
  if (hours < 24) return `${Math.round(hours)} h ago`;
  return `${Math.round(hours / 24)} d ago`;
};

export function ContributionCalendar() {
  const [synced, setSynced] = useState(contributions.synced_at.slice(0, 10));

  useEffect(() => {
    setSynced(relative(contributions.synced_at));
  }, []);

  const years = byYear();
  const maxYear = Math.max(...contributions.years.map(entry => entry.total));

  return (
    <figure className="calendar" data-motion="contributions">
      <div
        className="calendar-scroll"
        tabIndex={0}
        role="group"
        aria-label={`Contribution calendar from ${contributions.created_at} to ${contributions.to}`}
      >
        {years.map(group => {
          const total = group.days.reduce((sum, day) => sum + day.count, 0);
          const width = group.weeks.length * (CELL + GAP);
          return (
            <div className="calendar-year" key={group.year}>
              <p className="calendar-year-label">{group.year}</p>
              <svg
                width={width}
                height={7 * (CELL + GAP)}
                viewBox={`0 0 ${width} ${7 * (CELL + GAP)}`}
                role="img"
                aria-label={`${total} contributions in ${group.year}`}
                preserveAspectRatio="xMinYMin meet"
              >
                <title>{`${total} contributions in ${group.year}`}</title>
                {group.weeks.map((week, column) =>
                  week.map((day, row) =>
                    day ? (
                      <rect
                        key={day.date}
                        x={column * (CELL + GAP)}
                        y={row * (CELL + GAP)}
                        width={CELL}
                        height={CELL}
                        rx={2}
                        className={`calendar-cell calendar-cell--${level(day.count)}`}
                      >
                        <title>{`${day.date}: ${day.count} contribution${day.count === 1 ? '' : 's'}`}</title>
                      </rect>
                    ) : null,
                  ),
                )}
              </svg>
            </div>
          );
        })}
      </div>
      <ul className="calendar-years" aria-label="Contributions per year">
        {contributions.years.map(entry => (
          <li key={entry.year}>
            <span className="calendar-bar-year">{entry.year}</span>
            <span className="calendar-bar-track">
              <span className="calendar-bar-fill" style={{ width: `${(entry.total / maxYear) * 100}%` }} />
            </span>
            <span className="calendar-bar-count">{entry.total}</span>
          </li>
        ))}
      </ul>
      <figcaption className="caption muted">
        {contributions.total} contributions since {contributions.created_at}. Synced{' '}
        <time dateTime={contributions.synced_at}>{synced}</time> by the{' '}
        <a href={SYNC_URL}>daily sync run</a>.
      </figcaption>
    </figure>
  );
}
