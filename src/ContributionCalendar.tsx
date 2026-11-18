import { useEffect, useState } from 'react';
import contributions from './data/contributions.json';

const GAP = 2;
const LEVELS = 5;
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

const years = contributions.years
  .filter(entry => entry.total > 0)
  .sort((a, b) => b.year - a.year);
const maxYear = Math.max(...years.map(entry => entry.total));

const relative = (iso: string) => {
  const hours = Math.max(0, (Date.now() - Date.parse(iso)) / 3_600_000);
  if (hours < 1) return 'just now';
  if (hours < 24) return `${Math.round(hours)} h ago`;
  return `${Math.round(hours / 24)} d ago`;
};

export function ContributionCalendar() {
  const [selected, setSelected] = useState(years[0]?.year ?? 0);
  const [synced, setSynced] = useState(contributions.synced_at.slice(0, 10));

  useEffect(() => {
    setSynced(relative(contributions.synced_at));
  }, []);

  const yearDays = contributions.days.filter(
    day => Number(day.date.slice(0, 4)) === selected,
  );
  const weeks = weeksOf(yearDays);
  const yearTotal = yearDays.reduce((sum, day) => sum + day.count, 0);
  const width = weeks.length * (LEVELS + GAP);
  const height = 7 * (LEVELS + GAP);

  return (
    <figure className="calendar" data-motion="calendar-select">
      <div className="calendar-head">
        <p className="calendar-total" aria-live="polite">
          {yearTotal.toLocaleString('en-US')} contributions in {selected}
        </p>
        <div className="calendar-years" role="group" aria-label="Choose a year">
          {years.map(entry => (
            <button
              key={entry.year}
              type="button"
              className="calendar-year-button"
              aria-pressed={entry.year === selected}
              onClick={() => setSelected(entry.year)}
            >
              {entry.year}
            </button>
          ))}
        </div>
      </div>
      <svg
        className="calendar-grid"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMinYMid meet"
        role="img"
        aria-label={`${yearTotal} contributions in ${selected}`}
      >
        <title>{`${yearTotal} contributions in ${selected}`}</title>
        {weeks.map((week, column) =>
          week.map((day, row) =>
            day ? (
              <rect
                key={day.date}
                x={column * (LEVELS + GAP)}
                y={row * (LEVELS + GAP)}
                width={LEVELS}
                height={LEVELS}
                rx={1}
                className={`calendar-cell calendar-cell--${level(day.count)}`}
              >
                <title>{`${day.date}: ${day.count} contribution${day.count === 1 ? '' : 's'}`}</title>
              </rect>
            ) : null,
          ),
        )}
      </svg>
      <ul className="calendar-bars" aria-label="Contributions per year">
        {years.map(entry => (
          <li key={entry.year}>
            <button
              type="button"
              className="calendar-bar-year"
              aria-pressed={entry.year === selected}
              onClick={() => setSelected(entry.year)}
            >
              {entry.year}
            </button>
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
