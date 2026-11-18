import { useEffect, useState } from 'react';
import { motionAllowed } from './motion';

const ROLES = ['AI engineer', 'Full-stack developer', 'Automation engineer'] as const;

export function Typewriter() {
  const [text, setText] = useState<string>(ROLES[0]);

  useEffect(() => {
    if (!motionAllowed()) return;
    let role = 0;
    let position = ROLES[0].length;
    let deleting = true;
    let timer = 0;

    const tick = () => {
      const word = ROLES[role] ?? ROLES[0];
      if (!deleting) {
        position += 1;
        setText(word.slice(0, position));
        if (position === word.length) {
          deleting = true;
          timer = window.setTimeout(tick, 1500);
          return;
        }
      } else {
        position -= 1;
        setText(word.slice(0, position));
        if (position === 0) {
          deleting = false;
          role = (role + 1) % ROLES.length;
        }
      }
      timer = window.setTimeout(tick, deleting ? 50 : 120 + Math.round(Math.random() * 40));
    };

    timer = window.setTimeout(tick, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <p
      className="lead type-line"
      data-motion="typewriter"
      data-type-delay="120-160"
      data-delete-speed="50"
      data-hold="1500"
    >
      <span aria-hidden="true">
        {text}
        <span className="type-caret" />
      </span>
      <span className="sr-only">AI engineer, full-stack developer and automation engineer.</span>
    </p>
  );
}
