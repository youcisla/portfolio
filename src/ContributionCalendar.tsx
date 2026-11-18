import contributions from './data/contributions.json';

const level = (count: number) => (count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 10 ? 3 : 4);

export function ContributionCalendar() {
  const weeks = contributions.weeks;
  const cell = 10;
  const gap = 3;
  const width = weeks.length * (cell + gap);
  const height = 7 * (cell + gap);
  const summary = `${contributions.total} GitHub contributions between ${contributions.from} and ${contributions.to}`;

  return (
    <figure className="calendar" data-motion="contributions">
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={summary}
        preserveAspectRatio="xMinYMin meet"
      >
        <title>{summary}</title>
        {weeks.map((week, column) =>
          week.days.map(day => (
            <rect
              key={day.date}
              x={column * (cell + gap)}
              y={day.weekday * (cell + gap)}
              width={cell}
              height={cell}
              rx={1.5}
              className={`calendar-cell calendar-cell--${level(day.count)}`}
            >
              <title>{`${day.date}: ${day.count} contribution${day.count === 1 ? '' : 's'}`}</title>
            </rect>
          )),
        )}
      </svg>
      <figcaption className="caption muted">
        {summary}. Snapshot {contributions.measured_at}.
      </figcaption>
    </figure>
  );
}
