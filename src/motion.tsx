import { useEffect, useRef } from 'react';

export const motionAllowed = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

export function useReveal() {
  useEffect(() => {
    if (!motionAllowed()) return;
    const observer = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-reveal', 'shown');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -10% 0px' },
    );
    document.querySelectorAll('[data-reveal]').forEach(node => {
      if (node.getAttribute('data-reveal') !== 'shown') observer.observe(node);
    });
    return () => observer.disconnect();
  }, []);
}

// Keep the labels visible at all times; only their decorative emphasis is animated.
export function useProcessReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || !motionAllowed()) return;
    let visible = false;
    const sync = () => {
      node.setAttribute('data-process-active', String(visible && document.visibilityState === 'visible'));
    };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        visible = entry.isIntersecting;
        if (visible) node.setAttribute('data-process-state', 'shown');
        sync();
      }
    }, { threshold: 0.5 });
    observer.observe(node);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  return ref;
}

type Format = 'percent' | 'integer' | 'decimal';

const render = (value: number, format: Format) => {
  if (format === 'percent') return `${(value * 100).toFixed(1)}%`;
  if (format === 'decimal') return value.toFixed(1);
  return Math.round(value).toLocaleString('en-US');
};

export function CountUp({ value, format }: { value: number; format: Format }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || !motionAllowed()) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      entries => {
        if (!entries[0]?.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const progress = Math.min(1, (now - start) / 700);
          const eased = 1 - (1 - progress) ** 3;
          node.textContent = progress === 1 ? render(value, format) : render(value * eased, format);
          if (progress < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.5 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, format]);

  return (
    <span>
      <span className="sr-only">{render(value, format)}</span>
      <span ref={ref} data-motion="count-up" aria-hidden="true">{render(value, format)}</span>
    </span>
  );
}
