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

// Ambient accents run only while their own section is onscreen and the tab is visible.
export function useAmbientMotion() {
  useEffect(() => {
    const ambientNodes = Array.from(document.querySelectorAll<HTMLElement>('[data-ambient]'));
    const scrollNodes = Array.from(document.querySelectorAll<HTMLElement>(
      '.grid--stats, .project-card, .card, #experience article, .timeline-item, #skills, .footer',
    ));
    const scrollSet = new Set(scrollNodes);
    const nodes = Array.from(new Set([...ambientNodes, ...scrollNodes]));
    const preference = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const visible = new WeakMap<Element, boolean>();
    const update = (node: HTMLElement) => {
      const active = Boolean(visible.get(node)) && !document.hidden && preference.matches;
      if (node.hasAttribute('data-ambient')) node.dataset.ambient = active ? 'active' : 'paused';
      if (scrollSet.has(node)) node.dataset.motionGroup = active ? 'active' : 'paused';
    };
    const sync = () => nodes.forEach(update);
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        visible.set(entry.target, entry.isIntersecting);
        update(entry.target as HTMLElement);
      });
    }, { rootMargin: '80px 0px' });
    nodes.forEach(node => observer.observe(node));
    document.addEventListener('visibilitychange', sync);
    preference.addEventListener('change', sync);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      preference.removeEventListener('change', sync);
    };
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

const render = (value: number, format: Format, locale: 'en' | 'fr' = 'en') => {
  const tag = locale === 'fr' ? 'fr-FR' : 'en-US';
  if (format === 'percent') {
    return `${(value * 100).toLocaleString(tag, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}${locale === 'fr' ? ' %' : '%'}`;
  }
  if (format === 'decimal') {
    return value.toLocaleString(tag, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  }
  return Math.round(value).toLocaleString(tag);
};

export function CountUp({ value, format, locale = 'en' }: { value: number; format: Format; locale?: 'en' | 'fr' }) {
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
          node.textContent = progress === 1 ? render(value, format, locale) : render(value * eased, format, locale);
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
      <span className="sr-only">{render(value, format, locale)}</span>
      <span ref={ref} data-motion="count-up" aria-hidden="true">{render(value, format, locale)}</span>
    </span>
  );
}
