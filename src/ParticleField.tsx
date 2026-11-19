import { useEffect, useRef } from 'react';
import { motionAllowed } from './motion';
import { variant } from './variant';

const settings = variant === 'restrained'
  ? { count: 70, opacity: 0.42 }
  : { count: 120, opacity: 0.48 };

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
      const points = Array.from({ length: settings.count }, () => ({ x: Math.random(), y: Math.random() }));
      const draw = () => {
        const rect = canvas.getBoundingClientRect();
        const width = Math.max(1, rect.width);
        const height = Math.max(1, rect.height);
        const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2_000_000 / (width * height)), 4096 / width, 4096 / height);
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.beginPath();
        for (const point of points) {
          const x = point.x * canvas.width;
          const y = point.y * canvas.height;
          context.moveTo(x + dpr, y);
          context.arc(x, y, dpr, 0, Math.PI * 2);
        }
        context.fillStyle = 'rgba(201, 243, 106, ' + settings.opacity + ')';
        context.fill();
      };
      draw();
      window.addEventListener('resize', draw);
      let visible = false;
      const update = () => { canvas.dataset.running = String(visible && !document.hidden); };
      const observer = new IntersectionObserver(entries => {
        visible = entries[0]?.isIntersecting ?? false;
        update();
      });
      observer.observe(host);
      document.addEventListener('visibilitychange', update);
      dispose = () => {
        canvas.dataset.running = 'false';
        observer.disconnect();
        document.removeEventListener('visibilitychange', update);
        window.removeEventListener('resize', draw);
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
      data-click-push="0"
      data-running="false"
      aria-hidden="true"
    />
  );
}
