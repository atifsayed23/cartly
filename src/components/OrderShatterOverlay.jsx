import { useEffect, useRef } from 'react';

// Watertight 8-shard radial spiderweb glass mosaic covering 100% of the viewport.
// Fewer compositor layers = zero frame drops, razor-smooth 60fps 3D shatter.
const SHARD_POLYGONS = [
  // Top-center-left wedge
  {
    clip: 'polygon(50% 48%, 18% 0%, 58% 0%)',
    tx: -6,
    ty: 112,
    rx: -24,
    ry: 16,
    rz: -18,
    delay: 40,
    dur: 1150,
    popX: -4,
    popY: -8,
  },
  // Top-right corner shard
  {
    clip: 'polygon(50% 48%, 58% 0%, 100% 0%, 100% 36%)',
    tx: 16,
    ty: 110,
    rx: 20,
    ry: 24,
    rz: 24,
    delay: 85,
    dur: 1220,
    popX: 7,
    popY: -6,
  },
  // Right-lower shard
  {
    clip: 'polygon(50% 48%, 100% 36%, 100% 82%)',
    tx: 22,
    ty: 116,
    rx: -18,
    ry: 28,
    rz: 28,
    delay: 55,
    dur: 1160,
    popX: 9,
    popY: 2,
  },
  // Bottom-right corner shard
  {
    clip: 'polygon(50% 48%, 100% 82%, 100% 100%, 62% 100%)',
    tx: 14,
    ty: 122,
    rx: 26,
    ry: -14,
    rz: 16,
    delay: 15,
    dur: 1080,
    popX: 6,
    popY: 6,
  },
  // Bottom-center shard (drops straightest first)
  {
    clip: 'polygon(50% 48%, 62% 100%, 24% 100%)',
    tx: -4,
    ty: 126,
    rx: 30,
    ry: 10,
    rz: -12,
    delay: 0,
    dur: 1040,
    popX: -2,
    popY: 8,
  },
  // Bottom-left corner shard
  {
    clip: 'polygon(50% 48%, 24% 100%, 0% 100%, 0% 72%)',
    tx: -16,
    ty: 120,
    rx: -22,
    ry: -20,
    rz: -22,
    delay: 30,
    dur: 1100,
    popX: -7,
    popY: 6,
  },
  // Left-middle shard
  {
    clip: 'polygon(50% 48%, 0% 72%, 0% 24%)',
    tx: -22,
    ty: 114,
    rx: 18,
    ry: -26,
    rz: -26,
    delay: 65,
    dur: 1190,
    popX: -9,
    popY: -2,
  },
  // Top-left corner shard
  {
    clip: 'polygon(50% 48%, 0% 24%, 0% 0%, 18% 0%)',
    tx: -12,
    ty: 108,
    rx: -20,
    ry: 18,
    rz: -20,
    delay: 95,
    dur: 1240,
    popX: -6,
    popY: -6,
  },
];

// Exact spiderweb crack seams matching every shard boundary + 1 inner fracture ring
const CRACK_PATH = [
  'M50 48 L18 0',
  'M50 48 L58 0',
  'M50 48 L100 36',
  'M50 48 L100 82',
  'M50 48 L62 100',
  'M50 48 L24 100',
  'M50 48 L0 72',
  'M50 48 L0 24',
  'M38 30 L53 28 L68 43 L66 60 L54 67 L40 66 L32 54 L31 39 Z',
].join(' ');

function buildSanitizedClone(sourceEl) {
  const clone = sourceEl.cloneNode(true);
  const origInputs = sourceEl.querySelectorAll('input, select, textarea');
  const cloneInputs = clone.querySelectorAll('input, select, textarea');

  origInputs.forEach((origEl, idx) => {
    const cloneEl = cloneInputs[idx];
    if (!cloneEl) return;
    if (origEl.tagName === 'SELECT' || origEl.type === 'password') {
      cloneEl.value = origEl.value;
    } else {
      cloneEl.setAttribute('value', origEl.value);
    }
  });

  clone.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  clone.querySelectorAll('[for]').forEach((el) => el.removeAttribute('for'));
  clone.setAttribute('aria-hidden', 'true');
  clone.classList.remove('invisible');
  clone.style.visibility = 'visible';
  clone.style.pointerEvents = 'none';
  clone.style.transition = 'none';
  clone.style.opacity = '1';
  clone.style.transform = 'none';
  return clone;
}

/**
 * Silky-smooth 60fps real-DOM glass shatter transition for order placement.
 * Uses a single parent perspective, pre-sanitized template cloning, and
 * compositor-only transform/opacity animations scheduled cleanly on rAF.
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
    const baseClone = buildSanitizedClone(sourceEl);
    Object.assign(baseClone.style, {
      position: 'fixed',
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      margin: '0',
      backgroundColor: '#f2ebe0',
    });

    const fragment = document.createDocumentFragment();
    const shardElements = [];

    for (const shard of SHARD_POLYGONS) {
      const shardEl = document.createElement('div');
      Object.assign(shardEl.style, {
        position: 'fixed',
        inset: '0',
        overflow: 'hidden',
        clipPath: shard.clip,
        transformOrigin: '50% 48%',
        backfaceVisibility: 'hidden',
        contain: 'layout style paint',
        willChange: 'transform, opacity',
        pointerEvents: 'none',
      });

      shardEl.appendChild(baseClone.cloneNode(true));

      // Static subtle glass glint overlay (zero extra animation loop overhead)
      const sheen = document.createElement('div');
      Object.assign(sheen.style, {
        position: 'absolute',
        inset: '0',
        background:
          'linear-gradient(125deg, rgba(255,255,255,0.22) 0%, rgba(30,167,225,0.06) 35%, transparent 65%, rgba(17,19,23,0.06) 100%)',
        pointerEvents: 'none',
      });
      shardEl.appendChild(sheen);

      fragment.appendChild(shardEl);
      shardElements.push({ el: shardEl, shard });
    }

    host.appendChild(fragment);

    const animations = [];
    let rafId = null;
    let doneTimer = null;

    // Wait one animation frame so browser finishes layer promotion before motion begins.
    rafId = window.requestAnimationFrame(() => {
      for (const { el, shard } of shardElements) {
        animations.push(
          el.animate(
            [
              {
                transform: 'translate3d(0px, 0px, 0px) rotateX(0deg) rotateY(0deg) rotateZ(0deg)',
                opacity: 1,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              },
              {
                transform: `translate3d(${shard.popX}px, ${shard.popY}px, 24px) rotateX(${shard.rx * 0.14}deg) rotateY(${shard.ry * 0.14}deg) rotateZ(${shard.rz * 0.1}deg)`,
                opacity: 1,
                offset: 0.18,
                easing: 'cubic-bezier(0.5, 0.04, 0.72, 0.25)',
              },
              {
                transform: `translate3d(${shard.tx}vw, ${shard.ty}vh, -40px) rotateX(${shard.rx}deg) rotateY(${shard.ry}deg) rotateZ(${shard.rz}deg)`,
                opacity: 0.12,
              },
            ],
            {
              duration: shard.dur,
              delay: shard.delay,
              fill: 'forwards',
            }
          )
        );
      }

      doneTimer = window.setTimeout(() => {
        onComplete?.();
      }, 1300);
    });

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (doneTimer !== null) window.clearTimeout(doneTimer);
      animations.forEach((a) => a.cancel());
      shardElements.forEach(({ el }) => el.remove());
    };
  }, [active, onComplete, targetRef]);

  if (!active) return null;

  return (
    <div
      ref={hostRef}
      style={{ perspective: '1100px' }}
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {/* Crisp spiderweb fracture seams flashing right on impact */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="animate-crack-flash pointer-events-none fixed inset-0 z-[52] h-full w-full"
      >
        <path
          d={CRACK_PATH}
          stroke="#111317"
          strokeWidth="0.5"
          strokeLinejoin="miter"
          fill="none"
        />
        <path
          d={CRACK_PATH}
          stroke="#ffffff"
          strokeWidth="0.24"
          strokeLinejoin="miter"
          fill="none"
        />
      </svg>

      {/* Rising cyan seam signaling the incoming verified receipt */}
      <div className="animate-seam-rise fixed inset-x-0 bottom-0 z-[53] h-2 bg-[#1ea7e1] shadow-[0_-6px_28px_rgba(30,167,225,0.6)]" />
    </div>
  );
}
