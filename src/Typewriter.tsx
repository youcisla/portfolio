import { useEffect, useState } from 'react';
import { motionAllowed } from './motion';
import { variant } from './variant';

const ROLES = ['AI engineer', 'Full-stack developer', 'Automation engineer'] as const;

const TIMING =
  variant === 'restrained'
    ? { typeMin: 55, typeMax: 55, deleteMs: 35, holdMs: 1600 }
    : { typeMin: 120, typeMax: 160, deleteMs: 50, holdMs: 1500 };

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
          timer = window.setTimeout(tick, TIMING.holdMs);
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
      timer = window.setTimeout(tick, deleting ? TIMING.deleteMs : TIMING.typeMin + Math.round(Math.random() * (TIMING.typeMax - TIMING.typeMin)));
    };

    timer = window.setTimeout(tick, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <p
      className="lead type-line"
      data-motion="typewriter"
      data-type-delay={`${TIMING.typeMin}-${TIMING.typeMax}`}
      data-delete-speed={TIMING.deleteMs}
      data-hold={TIMING.holdMs}
      data-variant={variant}
    >
      <span aria-hidden="true">
        {text}
        <span className="type-caret" />
      </span>
      <span className="sr-only">AI engineer, full-stack developer and automation engineer.</span>
    </p>
  );
}
