import { Flame } from 'lucide-react';
import { useEffect, useRef } from 'react';

const MAX_OFFSET_X = 48;
const MAX_OFFSET_Y = 26;
const LERP_FACTOR = 0.14;

export function MagneticMottoBanner() {
  const containerRef = useRef(null);
  const textRef = useRef(null);
  const glowRef = useRef(null);
  const targetRef = useRef({ x: 0, y: 0, rot: 0, gx: 50, gy: 50, active: 0 });
  const currentRef = useRef({ x: 0, y: 0, rot: 0, gx: 50, gy: 50, active: 0 });
  const rafRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    function animate() {
      const target = targetRef.current;
      const cur = currentRef.current;

      cur.x += (target.x - cur.x) * LERP_FACTOR;
      cur.y += (target.y - cur.y) * LERP_FACTOR;
      cur.rot += (target.rot - cur.rot) * LERP_FACTOR;
      cur.gx += (target.gx - cur.gx) * LERP_FACTOR;
      cur.gy += (target.gy - cur.gy) * LERP_FACTOR;
      cur.active += (target.active - cur.active) * LERP_FACTOR;

      if (textRef.current) {
        textRef.current.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(
          2
        )}px, 0) rotate(${cur.rot.toFixed(2)}deg)`;
      }

      if (glowRef.current) {
        glowRef.current.style.left = `${cur.gx.toFixed(2)}%`;
        glowRef.current.style.top = `${cur.gy.toFixed(2)}%`;
        glowRef.current.style.opacity = cur.active.toFixed(3);
      }

      const settled =
        Math.abs(target.x - cur.x) < 0.05 &&
        Math.abs(target.y - cur.y) < 0.05 &&
        Math.abs(target.rot - cur.rot) < 0.02 &&
        Math.abs(target.active - cur.active) < 0.01;

      if (!settled) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        rafRef.current = null;
      }
    }

    function startLoop() {
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(animate);
      }
    }

    const container = containerRef.current;
    if (!container) return undefined;

    function handlePointerMove(e) {
      if (e.pointerType === 'touch') return;
      const rect = container.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;
      const normX = Math.max(-1, Math.min(1, relX * 2 - 1));
      const normY = Math.max(-1, Math.min(1, relY * 2 - 1));

      targetRef.current = {
        x: normX * MAX_OFFSET_X,
        y: normY * MAX_OFFSET_Y,
        rot: normX * 1.8,
        gx: relX * 100,
        gy: relY * 100,
        active: 1,
      };
      startLoop();
    }

    function handlePointerLeave() {
      targetRef.current = { x: 0, y: 0, rot: 0, gx: 50, gy: 50, active: 0 };
      startLoop();
    }

    container.addEventListener('pointermove', handlePointerMove);
    container.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      container.removeEventListener('pointermove', handlePointerMove);
      container.removeEventListener('pointerleave', handlePointerLeave);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative flex min-h-40 cursor-crosshair items-center justify-center overflow-hidden border-2 border-[#111317] bg-[#fbf7f0] px-6 py-10 select-none sm:min-h-56 sm:px-10 sm:py-14 lg:min-h-64"
      aria-label="You are about to look hot"
    >
      <div
        className="stripe-cyan-subtle pointer-events-none absolute inset-0 opacity-45"
        aria-hidden="true"
      />
      {/* Magnetic cyan aura tracking cursor */}
      <span
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1ea7e1]/30 opacity-0 blur-3xl"
        style={{ left: '50%', top: '50%' }}
      />

      <p
        ref={textRef}
        className="relative flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-center text-4xl font-black uppercase leading-none tracking-tight text-[#111317] will-change-transform sm:text-6xl lg:text-7xl"
        style={{ fontFamily: 'var(--font-display)' }}
      >
        <span className="font-mono text-xs font-bold tracking-[0.25em] text-[#0b6f9d] sm:text-sm">
          //
        </span>
        <span>You are about to look</span>
        <span className="inline-flex items-center gap-2 border-2 border-[#111317] bg-[#1ea7e1] px-4 py-1 text-[#111317] shadow-[5px_5px_0px_#111317]">
          Hot
          <Flame className="h-8 w-8 fill-[#111317] text-[#111317] sm:h-11 sm:w-11" aria-hidden="true" />
        </span>
      </p>
    </div>
  );
}
