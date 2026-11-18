import { useRef } from 'react';
import { motionAllowed } from './motion';

export function TiltImage({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLImageElement>(null);

  const move = (event: React.PointerEvent<HTMLImageElement>) => {
    if (event.pointerType !== 'mouse' || !motionAllowed() || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    ref.current.style.transform = `perspective(1000px) rotateX(${(-y * 20).toFixed(2)}deg) rotateY(${(x * 20).toFixed(2)}deg) scale3d(1, 1, 1)`;
  };

  const reset = () => {
    if (ref.current) ref.current.style.transform = '';
  };

  return (
    <img
      ref={ref}
      className="product product--inset tilt"
      data-motion="tilt"
      data-max-angle="20"
      data-perspective="1000"
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onPointerMove={move}
      onPointerLeave={reset}
    />
  );
}
