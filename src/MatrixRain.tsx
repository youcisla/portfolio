import { useEffect, useRef, useState } from 'react';

const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ0123456789ABCDEF<>/{}[]';
const STORE_KEY = 'matrix-motion';

type Variant = 'hero' | 'panel';

// The trail is what makes it read as falling water: a low fade keeps long tails.
const SETTINGS: Record<Variant, { cell: number; fps: number; trail: string }> = {
  hero: { cell: 16, fps: 24, trail: 'rgba(18, 23, 19, 0.08)' },
  panel: { cell: 18, fps: 16, trail: 'rgba(18, 23, 19, 0.14)' },
};

export function MatrixRain({ variant = 'hero' }: { variant?: Variant }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(true);

  useEffect(() => {
    setOn(window.localStorage.getItem(STORE_KEY) !== 'off');
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const { cell: CELL, fps: FPS, trail: TRAIL } = SETTINGS[variant];
    let width = 0;
    let height = 0;
    let columns = 0;
    let drops: number[] = [];
    let speeds: number[] = [];
    let timer: number | undefined;

    const glyph = () => GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));

    const step = () => {
      ctx.fillStyle = TRAIL;
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${CELL}px "PT Mono", ui-monospace, monospace`;
      ctx.fillStyle = 'rgba(201, 243, 106, 0.95)';
      for (let column = 0; column < columns; column += 1) {
        const drop = drops[column] ?? 0;
        const speed = speeds[column] ?? 1;
        const y = Math.floor(drop) * CELL;
        ctx.fillText(glyph(), column * CELL, y);
        drops[column] = y > height && Math.random() > 0.976 ? -(Math.random() * 40) : drop + speed;
      }
      canvas.dataset.frames = String((Number(canvas.dataset.frames) || 0) + 1);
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
      // Seed the columns across the whole height so the first frame already reads as rain.
      const rows = Math.ceil(height / CELL) + 20;
      drops = Array.from({ length: columns }, () => Math.random() * rows - 20);
      speeds = Array.from({ length: columns }, () => 0.6 + Math.random() * 1.6);
      canvas.dataset.columns = String(columns);
      canvas.dataset.frames = '0';
      if (!on) {
        ctx.fillStyle = '#121713';
        ctx.fillRect(0, 0, width, height);
      }
    };

    let visible = false;

    const sync = () => {
      const running = visible && !document.hidden && on;
      canvas.dataset.running = String(running);
      if (timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
      if (running) timer = window.setInterval(step, 1000 / FPS);
      else if (visible) {
        ctx.fillStyle = '#121713';
        ctx.fillRect(0, 0, width, height);
      }
    };

    const onPointer = (event: PointerEvent) => {
      if (canvas.dataset.running !== 'true') return;
      const rect = canvas.getBoundingClientRect();
      const column = Math.floor((event.clientX - rect.left) / CELL);
      if (column < 0 || column >= columns) return;
      drops[column] = -6;
    };

    layout();
    sync();

    const observer = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? false;
      sync();
    });
    observer.observe(canvas);

    const onVisibility = () => sync();
    window.addEventListener('resize', layout);
    document.addEventListener('visibilitychange', onVisibility);
    canvas.addEventListener('pointerdown', onPointer);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', layout);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onPointer);
      if (timer !== undefined) window.clearInterval(timer);
    };
  }, [on, variant]);

  const toggle = () => {
    const next = !on;
    setOn(next);
    window.localStorage.setItem(STORE_KEY, next ? 'on' : 'off');
  };

  return (
    <>
      <canvas
        ref={ref}
        className={variant === 'hero' ? 'matrix' : 'matrix matrix--panel'}
        data-motion={variant === 'hero' ? 'matrix-rain' : 'matrix-rain-panel'}
        aria-hidden="true"
        data-running="false"
      />
      {variant === 'hero' ? (
        <button type="button" className="motion-toggle" onClick={toggle} aria-pressed={on}>
          {on ? 'Background motion: on' : 'Background motion: off'}
        </button>
      ) : null}
    </>
  );
}
