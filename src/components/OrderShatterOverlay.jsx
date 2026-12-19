import { useEffect, useRef } from 'react';

// Watertight 12-piece radial spiderweb fracture mosaic covering 100% of the viewport.
// Center impact C = (50, 48), inner ring I0–I5, outer perimeter O0–O3 + corners.
const SHARD_POLYGONS = [
  // 6 inner core glass shards (break free first, popping slightly forward)
  {
    clip: 'polygon(50% 48%, 48% 22%, 74% 34%)',
    tx: 8,
    ty: 112,
    rx: 38,
    ry: -28,
    rz: 34,
    delay: 60,
    dur: 980,
    popX: 6,
    popY: -8,
  },
  {
    clip: 'polygon(50% 48%, 74% 34%, 72% 66%)',
    tx: 24,
    ty: 118,
    rx: -26,
    ry: 42,
    rz: 46,
    delay: 30,
    dur: 940,
    popX: 12,
    popY: 2,
  },
  {
    clip: 'polygon(50% 48%, 72% 66%, 44% 72%)',
    tx: 10,
    ty: 126,
    rx: 44,
    ry: 18,
    rz: -28,
    delay: 20,
    dur: 900,
    popX: 4,
    popY: 10,
  },
  {
    clip: 'polygon(50% 48%, 44% 72%, 24% 56%)',
    tx: -16,
    ty: 122,
    rx: -34,
    ry: -30,
    rz: -42,
    delay: 45,
    dur: 930,
    popX: -8,
    popY: 8,
  },
  {
    clip: 'polygon(50% 48%, 24% 56%, 28% 30%)',
    tx: -24,
    ty: 116,
    rx: 32,
    ry: -40,
    rz: -36,
    delay: 55,
    dur: 960,
    popX: -12,
    popY: -4,
  },
  {
    clip: 'polygon(50% 48%, 28% 30%, 48% 22%)',
    tx: -8,
    ty: 114,
    rx: -42,
    ry: 24,
    rz: 22,
    delay: 70,
    dur: 1000,
    popX: -4,
    popY: -10,
  },
  // 6 outer perimeter glass shards (peel outward and tumble slightly after)
  {
    clip: 'polygon(46% 0%, 100% 0%, 100% 32%, 74% 34%, 48% 22%)',
    tx: 20,
    ty: 108,
    rx: 28,
    ry: 26,
    rz: 32,
    delay: 140,
    dur: 1020,
    popX: 6,
    popY: -6,
  },
  {
    clip: 'polygon(74% 34%, 100% 32%, 100% 100%, 72% 66%)',
    tx: 28,
    ty: 112,
    rx: -30,
    ry: 32,
    rz: 38,
    delay: 110,
    dur: 960,
    popX: 8,
    popY: 4,
  },
  {
    clip: 'polygon(72% 66%, 100% 100%, 54% 100%, 44% 72%)',
    tx: 14,
    ty: 118,
    rx: 36,
    ry: -20,
    rz: 20,
    delay: 95,
    dur: 900,
    popX: 4,
    popY: 6,
  },
  {
    clip: 'polygon(44% 72%, 54% 100%, 0% 100%, 0% 62%, 24% 56%)',
    tx: -18,
    ty: 116,
    rx: -32,
    ry: -26,
    rz: -26,
    delay: 100,
    dur: 910,
    popX: -6,
    popY: 6,
  },
  {
    clip: 'polygon(24% 56%, 0% 62%, 0% 0%, 28% 30%)',
    tx: -28,
    ty: 110,
    rx: 24,
    ry: -34,
    rz: -34,
    delay: 130,
    dur: 990,
    popX: -8,
    popY: -2,
  },
  {
    clip: 'polygon(28% 30%, 0% 0%, 46% 0%, 48% 22%)',
    tx: -14,
    ty: 108,
    rx: -26,
    ry: 22,
    rz: -22,
    delay: 155,
    dur: 1040,
    popX: -4,
    popY: -6,
  },
];

// Exact fracture lines matching shard seams + concentric stress cracks
const CRACK_PATH = [
  'M50 48 L48 22 L46 0',
  'M50 48 L74 34 L100 32',
  'M50 48 L72 66 L100 100',
  'M50 48 L44 72 L54 100',
  'M50 48 L24 56 L0 62',
  'M50 48 L28 30 L0 0',
  'M48 22 L74 34 L72 66 L44 72 L24 56 L28 30 Z',
  'M50 48 L62 12',
  'M50 48 L88 54',
  'M50 48 L22 82',
  'M38 40 L52 34 L63 42 L61 58 L46 61 L36 52 Z',
].join(' ');

function sanitizeCloneIds(root, original) {
  const origInputs = original.querySelectorAll('input, select, textarea');
  const cloneInputs = root.querySelectorAll('input, select, textarea');
  origInputs.forEach((origEl, idx) => {
    const cloneEl = cloneInputs[idx];
    if (!cloneEl) return;
    if (origEl.tagName === 'SELECT') {
      cloneEl.value = origEl.value;
    } else if (origEl.type === 'password') {
      cloneEl.value = origEl.value;
    } else {
      cloneEl.setAttribute('value', origEl.value);
    }
  });
  root.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  root.querySelectorAll('[for]').forEach((el) => el.removeAttribute('for'));
  root.setAttribute('aria-hidden', 'true');
  root.classList.remove('invisible');
  root.style.visibility = 'visible';
  root.style.pointerEvents = 'none';
  root.style.transition = 'none';
  root.style.opacity = '1';
  root.style.transform = 'none';
}

/**
 * Captures the live Checkout section DOM, fractures it along a radial
 * spiderweb glass pattern into 12 real-content 3D shards, flashes glossy
 * glass crack highlights, and drops the shards downward before calling
 * `onComplete` so the verified Order Confirmation page can rise from below.
 */
export function OrderShatterOverlay({ active, targetRef, onComplete }) {
  const hostRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const host = hostRef.current;
    const sourceEl = targetRef?.current;

    if (prefersReduced || !host || !sourceEl || typeof Element.prototype.animate !== 'function') {
      onComplete?.();
      return undefined;
    }

    const rect = sourceEl.getBoundingClientRect();
    const animations = [];
    const createdNodes = [];

    // Build 12 clipped real-DOM glass shards framed identically to the viewport.
    for (const shard of SHARD_POLYGONS) {
      const shardEl = document.createElement('div');
      Object.assign(shardEl.style, {
        position: 'fixed',
        inset: '0',
        overflow: 'hidden',
        clipPath: shard.clip,
        backgroundColor: 'transparent',
        transformOrigin: '50% 48%',
        willChange: 'transform, opacity',
        pointerEvents: 'none',
      });

      // Exact positioned clone of the actual Checkout DOM
      const clone = sourceEl.cloneNode(true);
      sanitizeCloneIds(clone, sourceEl);
      Object.assign(clone.style, {
        position: 'fixed',
        left: `${rect.left}px`,
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        margin: '0',
        backgroundColor: '#f2ebe0',
      });
      shardEl.appendChild(clone);

      // Glossy glass specular sheen over each shard so it catches light as it tilts
      const sheen = document.createElement('div');
      Object.assign(sheen.style, {
        position: 'absolute',
        inset: '0',
        background:
          'linear-gradient(125deg, rgba(255,255,255,0.45) 0%, rgba(30,167,225,0.12) 38%, rgba(255,255,255,0.0) 60%, rgba(17,19,23,0.08) 100%)',
        opacity: '0',
        pointerEvents: 'none',
      });
      shardEl.appendChild(sheen);

      host.appendChild(shardEl);
      createdNodes.push(shardEl);

      // Brief specular glint when glass fractures
      animations.push(
        sheen.animate(
          [
            { opacity: 0 },
            { opacity: 0.9, offset: 0.16 },
            { opacity: 0.35, offset: 0.65 },
            { opacity: 0.1 },
          ],
          {
            duration: shard.dur,
            delay: shard.delay,
            easing: 'ease-out',
            fill: 'forwards',
          }
        )
      );

      // True 3D glass crack jolt -> gravity tumble off the bottom of the screen
      animations.push(
        shardEl.animate(
          [
            {
              transform: 'perspective(1200px) translate3d(0px, 0px, 0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)',
              opacity: 1,
            },
            {
              transform: `perspective(1200px) translate3d(${shard.popX}px, ${shard.popY}px, 28px) rotateX(${shard.rx * 0.12}deg) rotateY(${shard.ry * 0.12}deg) rotateZ(${shard.rz * 0.08}deg)`,
              opacity: 1,
              offset: 0.16,
            },
            {
              transform: `perspective(1200px) translate3d(${shard.tx}vw, ${shard.ty}vh, -60px) rotateX(${shard.rx}deg) rotateY(${shard.ry}deg) rotateZ(${shard.rz}deg)`,
              opacity: 0.15,
            },
          ],
          {
            duration: shard.dur,
            delay: shard.delay,
            easing: 'cubic-bezier(0.55, 0.05, 0.68, 0.19)',
            fill: 'forwards',
          }
        )
      );
    }

    const doneTimer = window.setTimeout(() => {
      onComplete?.();
    }, 1220);

    return () => {
      window.clearTimeout(doneTimer);
      animations.forEach((a) => a.cancel());
      createdNodes.forEach((n) => n.remove());
    };
  }, [active, onComplete, targetRef]);

  if (!active) return null;

  return (
    <div
      ref={hostRef}
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {/* Razor-sharp spiderweb glass fracture lines flashing on impact */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="animate-crack-flash pointer-events-none fixed inset-0 z-[52] h-full w-full"
      >
        <path
          d={CRACK_PATH}
          stroke="#111317"
          strokeWidth="0.55"
          strokeLinejoin="miter"
          fill="none"
        />
        <path
          d={CRACK_PATH}
          stroke="#ffffff"
          strokeWidth="0.28"
          strokeLinejoin="miter"
          fill="none"
        />
      </svg>

      {/* Rising cyan light seam signaling the verified order card coming up */}
      <div className="animate-seam-rise fixed inset-x-0 bottom-0 z-[53] h-2 bg-[#1ea7e1] shadow-[0_-6px_28px_rgba(30,167,225,0.65)]" />
    </div>
  );
}
