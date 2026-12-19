import { useEffect } from 'react';

const SHARDS = [
  {
    id: 'shard-tl',
    clip: 'polygon(0% 0%, 42% 0%, 34% 38%, 0% 52%)',
    bg: '#fbf7f0',
    accent: '#1ea7e1',
    className: 'animate-shard-1',
    label: 'CARTLY',
  },
  {
    id: 'shard-tc',
    clip: 'polygon(42% 0%, 76% 0%, 68% 36%, 34% 38%)',
    bg: '#f2ebe0',
    accent: '#111317',
    className: 'animate-shard-2',
    label: 'ORDER',
  },
  {
    id: 'shard-tr',
    clip: 'polygon(76% 0%, 100% 0%, 100% 48%, 68% 36%)',
    bg: '#1ea7e1',
    accent: '#111317',
    className: 'animate-shard-3',
    label: 'LOCKED',
  },
  {
    id: 'shard-bl',
    clip: 'polygon(0% 52%, 34% 38%, 46% 100%, 0% 100%)',
    bg: '#111317',
    accent: '#1ea7e1',
    className: 'animate-shard-4',
    label: '',
  },
  {
    id: 'shard-bc',
    clip: 'polygon(34% 38%, 68% 36%, 72% 100%, 46% 100%)',
    bg: '#fbf7f0',
    accent: '#1ea7e1',
    className: 'animate-shard-5',
    label: 'PAID',
  },
  {
    id: 'shard-br',
    clip: 'polygon(68% 36%, 100% 48%, 100% 100%, 72% 100%)',
    bg: '#e8e0d2',
    accent: '#111317',
    className: 'animate-shard-6',
    label: '',
  },
];

/**
 * Full-viewport editorial shatter transition played immediately after
 * placing an order: Checkout cracks into 6 shards and tumbles downward
 * before the verified Success receipt rises up from below.
 */
export function OrderShatterOverlay({ active, onComplete }) {
  useEffect(() => {
    if (!active) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onComplete?.();
      return undefined;
    }

    const timer = window.setTimeout(() => {
      onComplete?.();
    }, 1050);

    return () => window.clearTimeout(timer);
  }, [active, onComplete]);

  if (!active) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {/* Initial subtle white/cyan crack flash */}
      <div className="animate-crack-flash absolute inset-0 bg-[#1ea7e1]/25" />

      {/* Brief dark ink fracture crack lines along the shard seams */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="animate-crack-flash pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d="M42 0 L34 38 L0 52 M42 0 L68 36 L100 48 M34 38 L46 100 M68 36 L72 100 M34 38 L68 36"
          stroke="#111317"
          strokeWidth="0.6"
          fill="none"
        />
      </svg>

      {/* 6 jagged falling shards */}
      {SHARDS.map((shard) => (
        <div
          key={shard.id}
          className={`absolute inset-0 will-change-transform ${shard.className}`}
          style={{
            clipPath: shard.clip,
            backgroundColor: shard.bg,
            backgroundImage: `linear-gradient(135deg, ${shard.accent}22 0%, transparent 55%)`,
          }}
        >
          <div className="h-full w-full border-2 border-[#111317]/80" />
        </div>
      ))}

      {/* Quick rising dark seam edge signaling the incoming verified receipt */}
      <div className="animate-seam-rise absolute inset-x-0 bottom-0 h-2 bg-[#1ea7e1] shadow-[0_-4px_24px_rgba(30,167,225,0.6)]" />
    </div>
  );
}
