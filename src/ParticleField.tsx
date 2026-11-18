import { useEffect, useRef } from 'react';
import { motionAllowed } from './motion';

const COUNT = 70;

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
      vx: 0.0002 + Math.random() * 0.00025,
      vy: (Math.random() - 0.5) * 0.00012,
      opacity: 0.12 + Math.random() * 0.3,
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
        vx: 0.0006,
        vy: (Math.random() - 0.5) * 0.0004,
        opacity: 0.45,
      });
      if (points.length > COUNT + 40) points.shift();
    };
    host.addEventListener('pointerdown', push);

    let frame = 0;
    const draw = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (const point of points) {
        point.x += point.vx;
        point.y += point.vy;
        if (point.x > 1.02) point.x = -0.02;
        if (point.y < -0.02) point.y = 1.02;
        if (point.y > 1.02) point.y = -0.02;
        context.beginPath();
        context.arc(point.x * canvas.width, point.y * canvas.height, 1.1 * devicePixelRatio, 0, Math.PI * 2);
        context.fillStyle = `rgba(29, 29, 31, ${point.opacity})`;
        context.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      host.removeEventListener('pointerdown', push);
    };
  }, []);

  return <canvas ref={ref} className="particles" data-motion="particle-field" aria-hidden="true" />;
}
