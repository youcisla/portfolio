import { Footer, Nav } from './App';
import { EMAIL, m, pct } from './data/site';

const top1 = pct(m.af_routing_top1.value);
const top3 = pct(m.af_routing_top3.value);
const cases = m.af_routing_cases.value;
const dev = m.af_routing_dev.value;
const holdout = m.af_routing_holdout.value;

export function NotePage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Nav tab="notes" />
      <main id="main">
      <section className="tile tile--light note">
        <div className="wrap note-inner">
          <p className="caption muted">Note · agent evaluation</p>
          <h1 className="display-lg">How to evaluate an AI agent before you let it act</h1>
          <p className="lead note-lead">
            An agent that is wrong looks exactly like an agent that is right until you measure it.
            Everything below comes from Agent Foundry, a skill library of {m.af_skills.value} skills,
            {' '}{m.af_agents.value} agent roles and {m.af_gates.value} quality gates, with a published routing
            baseline behind it.
          </p>

          <h2>Start with the cheapest question, not the hardest one</h2>
          <p>
            Most teams begin by grading answer quality, which is slow and subjective. The first thing
            worth measuring is narrower: given a task, does the system pick the right capability at all?
            If it routes to the wrong skill, the quality of that skill never matters.
          </p>
          <p>
            Agent Foundry ships {cases} routing cases. On the frozen set, the correct skill ranks first
            {' '}{top1} of the time and appears in the top three {top3} of the time. That number is the
            foundation the rest of the evaluation stands on, and it costs a fraction of what answer grading costs.
          </p>

          <h2>Split the cases before you have results to like</h2>
          <p>
            The {cases} cases are split {dev} development and {holdout} holdout. The split is fixed before
            tuning starts. A number produced on cases you have already adjusted against is a memory of your
            changes, not a measurement.
          </p>
          <p>
            This is the same rule a trading system needs: measure the holdout first, then decide whether
            the system has earned the right to run. TradeBot's committed run covers
            {' '}{m.tradebot_positions.value.toLocaleString('en-US')} positions with a
            {' '}{m.tradebot_holdout_positions.value}-position holdout kept out of the tuning loop.
          </p>

          <h2>Write the rubric before the judge reads anything</h2>
          <p>
            A model grading another model without a written rubric grades style. Put the criteria in text
            first: what the answer must contain, what makes it wrong, what counts as unverifiable. The judge
            receives the rubric and the output, nothing else. When a result surprises you, the argument is
            about the rubric, which can be edited and re-run, not about the judge's mood.
          </p>

          <h2>Make the gates run</h2>
          <p>
            A quality gate in a document is a wish. In Agent Foundry the {m.af_gates.value} gates are
            executable checks: a skill that fails one does not ship. The difference shows up the first time
            a change looks harmless and a gate fails anyway.
          </p>

          <h2>Then, and only then, the answer quality</h2>
          <p>
            With routing and gates stable, answer grading becomes useful rather than noisy. It also becomes
            cheap to interpret: a regression is a regression against a fixed set, not a feeling about a demo.
          </p>

          <h2>What to copy even if you build none of this</h2>
          <ul className="note-list">
            <li>Measure the routing or selection step before the output step.</li>
            <li>Freeze a holdout before you start tuning, and never move its boundary.</li>
            <li>Write the rubric in prose first, and version it with the code.</li>
            <li>Turn every gate into something that runs on commit.</li>
            <li>Keep the numbers somewhere you can cite, so a claim is checkable later.</li>
          </ul>

          <p className="note-cta">
            The library, roles, gates and routing harness are open: <a href="https://github.com/youcisla/Agent-Foundry">github.com/youcisla/Agent-Foundry</a>.
            If you want the same discipline applied to a system you are shipping, <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
          </p>
        </div>
      </section>
      </main>
      <Footer />
    </>
  );
}
