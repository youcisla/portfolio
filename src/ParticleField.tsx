import { useEffect, useRef } from 'react';
import { motionAllowed } from './motion';
import { variant } from './variant';

const REFERENCE = { count: 160, max: Number.POSITIVE_INFINITY, size: 1, speed: 0.05, opacityMax: 1 };
const RESTRAINED = { count: 70, max: 200, size: 1.1, speed: 0.025, opacityMax: 0.35 };
const settings = variant === 'restrained' ? RESTRAINED : REFERENCE;
const COUNT = settings.count;
const MAX = settings.max;
const SIZE = settings.size;
const SPEED = settings.speed;

export function ParticleField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.parentElement;
    if (!canvas || !host || !motionAllowed()) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const points = Array.from({ length: COUNT }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: SPEED,
      vy: (Math.random() - 0.5) * 0.12,
      phase: Math.random() * Math.PI * 2,
      min: 0.05,
      max: 0.05 + Math.random() * (settings.opacityMax - 0.05),
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * devicePixelRatio));
      canvas.height = Math.max(1, Math.floor(rect.height * devicePixelRatio));
    };
    resize();
    window.addEventListener('resize', resize);

    const push = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      points.push({
        x: (event.clientX - rect.left) / rect.width,
        y: (event.clientY - rect.top) / rect.height,
        vx: SPEED,
        vy: (Math.random() - 0.5) * 0.12,
        phase: Math.random() * Math.PI * 2,
        min: 0.05,
        max: settings.opacityMax,
      });
      if (points.length > MAX) points.shift();
    };
    host.addEventListener('pointerdown', push);

    let frame = 0;
    let running = true;
    let last = performance.now();
    let elapsed = 0;
    const step = (now: number) => {
      if (!running) return;
      const delta = Math.min(50, now - last) / (1000 / 60);
      last = now;
      elapsed += delta;
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (const point of points) {
        point.x += (point.vx / (canvas.width / devicePixelRatio)) * delta;
        point.y += (point.vy / (canvas.height / devicePixelRatio)) * delta;
        if (point.x > 1.02) point.x = -0.02;
        if (point.y < -0.02) point.y = 1.02;
        if (point.y > 1.02) point.y = -0.02;
        const pulse = 0.5 + 0.5 * Math.sin(elapsed / 60 + point.phase);
        const opacity = point.min + (point.max - point.min) * pulse;
        context.beginPath();
        context.arc(point.x * canvas.width, point.y * canvas.height, SIZE * devicePixelRatio, 0, Math.PI * 2);
        context.fillStyle = `rgba(29, 29, 31, ${opacity.toFixed(3)})`;
        context.fill();
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    let visible = true;
    const visibility = () => {
      running = !document.hidden && visible;
      if (running) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      } else {
        cancelAnimationFrame(frame);
      }
    };
    document.addEventListener('visibilitychange', visibility);
    const observer = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? true;
      if (visible && !running && !document.hidden) visibility();
      if (!visible) {
        running = false;
        cancelAnimationFrame(frame);
      }
    });
    observer.observe(host);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('resize', resize);
      host.removeEventListener('pointerdown', push);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="particles"
      data-motion="particle-field"
      data-count={COUNT}
      data-variant={variant}
      data-speed={SPEED}
      data-size={SIZE}
      data-click-push="1"
      aria-hidden="true"
    />
  );
}
