import { useRef } from 'react';
import { motionAllowed } from './motion';
import { variant } from './variant';

const MAX_ANGLE = variant === 'restrained' ? 2 : 20;
const PERSPECTIVE = variant === 'restrained' ? 700 : 1000;

// Mirrors react-parallax-tilt: wrapper carries perspective, child carries rotation.
export function TiltImage({ src, alt }: { src: string; alt: string }) {
  const child = useRef<HTMLImageElement>(null);

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || !motionAllowed() || !child.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const percentX = ((event.clientX - rect.left) / rect.width) * 100;
    const percentY = ((event.clientY - rect.top) / rect.height) * 100;
    const rotateY = -((percentX - 50) * 2 * MAX_ANGLE) / 100;
    const rotateX = ((50 - percentY) * 2 * MAX_ANGLE) / 100;
    child.current.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1, 1, 1)`;
  };

  const reset = () => {
    if (child.current) child.current.style.transform = 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
  };

  return (
    <div
      className="tilt"
      data-motion="tilt"
      data-max-angle={MAX_ANGLE}
      data-perspective={PERSPECTIVE}
      data-variant={variant}
      style={{ perspective: `${PERSPECTIVE}px` }}
      onPointerMove={move}
      onPointerLeave={reset}
    >
      <img
        ref={child}
        className="product product--inset tilt-child"
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}
