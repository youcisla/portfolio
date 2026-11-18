import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const token = process.env.PROFILE_TOKEN ?? execSync('gh auth token', { encoding: 'utf8' }).trim();
const to = new Date();
const from = new Date(to);
from.setUTCFullYear(from.getUTCFullYear() - 1);

const query = `
query($from: DateTime!, $to: DateTime!) {
  viewer {
    login
    contributionsCollection(from: $from, to: $to) {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount weekday } }
      }
    }
  }
}`;
const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ query, variables: { from: from.toISOString(), to: to.toISOString() } }),
});
if (!response.ok) throw new Error(`graphql: ${response.status}`);
const payload = await response.json();
if (payload.errors) throw new Error(JSON.stringify(payload.errors));
const calendar = payload.data.viewer.contributionsCollection.contributionCalendar;

const days = calendar.weeks.flatMap(week => week.contributionDays);
writeFileSync(
  'src/data/contributions.json',
  JSON.stringify(
    {
      login: payload.data.viewer.login,
      from: days[0]?.date,
      to: days.at(-1)?.date,
      total: calendar.totalContributions,
      weeks: calendar.weeks.map(week => ({
        days: week.contributionDays.map(day => ({ date: day.date, count: day.contributionCount, weekday: day.weekday })),
      })),
      measured_at: new Date().toISOString().slice(0, 10),
      status: 'verified_live',
    },
    null,
    2,
  ) + '\n',
);
console.log(`contributions: ${calendar.totalContributions} across ${days.length} days for ${payload.data.viewer.login}`);
