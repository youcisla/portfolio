import { useEffect, useRef } from 'react';
import { motionAllowed } from './motion';
import { variant } from './variant';

const settings = variant === 'restrained'
  ? { count: 70, speed: 0.025, opacity: 0.22 }
  : { count: 120, speed: 0.05, opacity: 0.3 };

export function ParticleField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const preference = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let dispose = () => {};

    const setup = () => {
      dispose();
      if (!motionAllowed()) return;
      const context = canvas.getContext('2d');
      if (!context) return;
      const points = Array.from({ length: settings.count }, () => ({
        x: Math.random(),
        y: Math.random(),
        vy: (Math.random() - 0.5) * 0.05,
      }));
      let dpr = 1;
      let width = 1;
      let height = 1;
      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2_000_000 / (width * height)), 4096 / width, 4096 / height);
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
      };
      resize();
      window.addEventListener('resize', resize);

      let frame = 0;
      let running = false;
      let visible = false;
      let last = 0;
      const step = (now: number) => {
        if (!running) return;
        const delta = Math.min(50, now - last) / (1000 / 60);
        last = now;
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.beginPath();
        for (const point of points) {
          point.x += settings.speed / width * delta;
          point.y += point.vy / height * delta;
          if (point.x > 1.02) point.x = -0.02;
          if (point.y < -0.02) point.y = 1.02;
          if (point.y > 1.02) point.y = -0.02;
          const x = point.x * canvas.width;
          const y = point.y * canvas.height;
          context.moveTo(x + dpr, y);
          context.arc(x, y, dpr, 0, Math.PI * 2);
        }
        context.fillStyle = 'rgba(180, 215, 255, ' + settings.opacity + ')';
        context.fill();
        frame = requestAnimationFrame(step);
      };
      const update = () => {
        const shouldRun = visible && !document.hidden;
        if (shouldRun === running) return;
        running = shouldRun;
        canvas.dataset.running = String(running);
        if (running) {
          last = performance.now();
          frame = requestAnimationFrame(step);
        } else {
          cancelAnimationFrame(frame);
        }
      };
      const observer = new IntersectionObserver(entries => {
        visible = entries[0]?.isIntersecting ?? false;
        update();
      });
      observer.observe(host);
      document.addEventListener('visibilitychange', update);
      dispose = () => {
        running = false;
        canvas.dataset.running = 'false';
        cancelAnimationFrame(frame);
        observer.disconnect();
        document.removeEventListener('visibilitychange', update);
        window.removeEventListener('resize', resize);
        context.clearRect(0, 0, canvas.width, canvas.height);
      };
    };
    setup();
    preference.addEventListener('change', setup);
    return () => {
      preference.removeEventListener('change', setup);
      dispose();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="particles"
      data-motion="particle-field"
      data-count={settings.count}
      data-max={settings.count}
      data-variant={variant}
      data-speed={settings.speed}
      data-click-push="0"
      data-running="false"
      aria-hidden="true"
    />
  );
}
