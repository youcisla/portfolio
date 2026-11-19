import { useEffect, useRef, useState } from 'react';

const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ0123456789ABCDEF<>/{}[]';
const CELL = 22;
const FPS = 20;
const TRAIL = 'rgba(18, 23, 19, 0.3)';
const STORE_KEY = 'matrix-motion';

export function MatrixRain() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [forced, setForced] = useState(false);
  const [systemReduced, setSystemReduced] = useState(false);

  useEffect(() => {
    setForced(window.localStorage.getItem(STORE_KEY) === 'on');
    setSystemReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let columns = 0;
    let drops: number[] = [];
    let speeds: number[] = [];
    let timer: number | undefined;

    const glyph = () => GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
    const pause = () => reduced.matches && !forced;

    const step = () => {
      ctx.fillStyle = TRAIL;
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${CELL}px "PT Mono", ui-monospace, monospace`;
      ctx.fillStyle = 'rgba(201, 243, 106, 0.85)';
      for (let column = 0; column < columns; column += 1) {
        const drop = drops[column] ?? 0;
        const speed = speeds[column] ?? 1;
        const y = Math.floor(drop) * CELL;
        ctx.fillText(glyph(), column * CELL, y);
        drops[column] = y > height && Math.random() > 0.976 ? -(Math.random() * 40) : drop + speed;
      }
      canvas.dataset.frames = String((Number(canvas.dataset.frames) || 0) + 1);
    };

    const settle = () => {
      ctx.fillStyle = '#121713';
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${CELL}px "PT Mono", ui-monospace, monospace`;
      for (let column = 0; column < columns; column += 1) {
        const start = Math.floor(Math.random() * height);
        for (let line = 0; line < 6; line += 1) {
          ctx.globalAlpha = 0.5 - line * 0.075;
          ctx.fillStyle = '#c9f36a';
          ctx.fillText(glyph(), column * CELL, start + line * CELL);
        }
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
      drops = Array.from({ length: columns }, () => -Math.random() * 80);
      speeds = Array.from({ length: columns }, () => 0.6 + Math.random() * 1.6);
      canvas.dataset.columns = String(columns);
      canvas.dataset.frames = '0';
      if (pause()) settle();
    };

    let visible = false;

    const sync = () => {
      const running = visible && !document.hidden && !pause();
      canvas.dataset.running = String(running);
      if (timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
      if (running) timer = window.setInterval(step, 1000 / FPS);
      else if (visible && pause()) settle();
    };

    // Click a column and it falls from the top again.
    const onPointer = (event: PointerEvent) => {
      if (!running()) return;
      const rect = canvas.getBoundingClientRect();
      const column = Math.floor((event.clientX - rect.left) / CELL);
      if (column < 0 || column >= columns) return;
      drops[column] = -6;
    };
    const running = () => canvas.dataset.running === 'true';

    layout();
    sync();

    const observer = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? false;
      sync();
    });
    observer.observe(canvas);

    const onVisibility = () => sync();
    const onMotion = () => {
      setSystemReduced(reduced.matches);
      sync();
    };

    window.addEventListener('resize', layout);
    document.addEventListener('visibilitychange', onVisibility);
    reduced.addEventListener('change', onMotion);
    canvas.addEventListener('pointerdown', onPointer);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', layout);
      document.removeEventListener('visibilitychange', onVisibility);
      reduced.removeEventListener('change', onMotion);
      canvas.removeEventListener('pointerdown', onPointer);
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [forced]);

  const toggle = () => {
    const next = !forced;
    setForced(next);
    window.localStorage.setItem(STORE_KEY, next ? 'on' : 'off');
  };

  return (
    <>
      <canvas ref={ref} className="matrix" data-motion="matrix-rain" aria-hidden="true" data-running="false" />
      {systemReduced ? (
        <button type="button" className="motion-toggle" onClick={toggle} aria-pressed={forced}>
          {forced ? 'Background motion: on' : 'Background motion: off'}
        </button>
      ) : null}
    </>
  );
}
