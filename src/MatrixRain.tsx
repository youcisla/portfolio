import { useEffect, useRef } from 'react';

const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ0123456789ABCDEF<>/{}[]';
const CELL = 22;
const FPS = 20;
const TRAIL = 'rgba(18, 23, 19, 0.3)';

export function MatrixRain() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let columns = 0;
    let drops: number[] = [];
    let timer: number | undefined;

    const glyph = () => GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));

    const step = () => {
      ctx.fillStyle = TRAIL;
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${CELL}px "PT Mono", ui-monospace, monospace`;
      for (let column = 0; column < columns; column += 1) {
        const drop = drops[column] ?? 0;
        const y = drop * CELL;
        ctx.fillStyle = 'rgba(201, 243, 106, 0.85)';
        ctx.fillText(glyph(), column * CELL, y);
        drops[column] = y > height && Math.random() > 0.976 ? 0 : drop + 1;
      }
      canvas.dataset.frames = String((Number(canvas.dataset.frames) || 0) + 1);
    };

    const settle = () => {
      ctx.fillStyle = '#121713';
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${CELL}px "PT Mono", ui-monospace, monospace`;
      for (let n = 0; n < 140; n += 1) {
        ctx.globalAlpha = 0.12 + Math.random() * 0.3;
        ctx.fillStyle = '#c9f36a';
        ctx.fillText(glyph(), Math.random() * width, Math.random() * height);
      }
      ctx.globalAlpha = 1;
    };

    const layout = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      columns = Math.max(1, Math.floor(width / CELL));
      drops = Array.from({ length: columns }, () => Math.floor(Math.random() * -60));
      canvas.dataset.columns = String(columns);
      canvas.dataset.frames = '0';
      if (reduced.matches) settle();
    };

    let visible = false;

    const sync = () => {
      const running = visible && !document.hidden && !reduced.matches;
      canvas.dataset.running = String(running);
      if (timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
      if (running) timer = window.setInterval(step, 1000 / FPS);
    };

    layout();
    sync();

    const observer = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? false;
      sync();
    });
    observer.observe(canvas);

    const onVisibility = () => sync();
    const onMotion = () => {
      if (reduced.matches) settle();
      sync();
    };

    window.addEventListener('resize', layout);
    document.addEventListener('visibilitychange', onVisibility);
    reduced.addEventListener('change', onMotion);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', layout);
      document.removeEventListener('visibilitychange', onVisibility);
      reduced.removeEventListener('change', onMotion);
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, []);

  return <canvas ref={ref} className="matrix" data-motion="matrix-rain" aria-hidden="true" data-running="false" />;
}
