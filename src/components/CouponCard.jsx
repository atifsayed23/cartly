import { Check, ChevronDown, ChevronUp, Copy, Lock, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatINR } from '../utils/pricing.js';

function formatExpiry(dateString) {
  if (!dateString) return '';
  const date = new Date(`${dateString}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function CouponCard({
  coupon,
  validation,
  isApplied = false,
  isBestOffer = false,
  onApply,
  onRemove,
}) {
  const [copied, setCopied] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const copyTimerRef = useRef(null);

  const isAvailable = Boolean(validation?.valid);
  const termsId = `coupon-terms-${coupon.id}`;

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be unavailable in restricted contexts; fail silently.
    }
  }

  return (
    <article
      className={`flex flex-col border-2 transition-all ${
        isApplied
          ? 'border-[#111317] bg-[#e2f1f6] shadow-[4px_4px_0px_#1ea7e1]'
          : isAvailable
            ? 'border-[#111317] bg-[#fbf7f0] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#111317]'
            : 'border-neutral-300 bg-neutral-100/90'
      }`}
    >
      {/* Top ticket stripe accent */}
      <div
        className={`h-1.5 w-full ${
          isApplied
            ? 'bg-[#1ea7e1]'
            : isAvailable
              ? 'stripe-cyan'
              : 'bg-neutral-300'
        }`}
        aria-hidden="true"
      />

      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center border-2 border-dashed px-3 py-1 font-mono text-sm font-bold tracking-wider ${
                isAvailable
                  ? 'border-[#111317] bg-[#f2ebe0] text-[#111317]'
                  : 'border-neutral-400 bg-white/60 text-neutral-500'
              }`}
            >
              {coupon.code}
            </span>

            <button
              type="button"
              onClick={handleCopy}
              aria-label={`Copy coupon code ${coupon.code}`}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-neutral-300 bg-[#fbf7f0] px-3 text-xs font-semibold text-[#111317] hover:border-[#111317]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy
                </>
              )}
            </button>

            {isApplied && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#111317] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
                <Check className="h-3 w-3 text-[#1ea7e1]" aria-hidden="true" />
                Applied
              </span>
            )}

            {!isApplied && isBestOffer && isAvailable && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1ea7e1] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111317]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Best offer
              </span>
            )}
          </div>

          <div className="shrink-0">
            {isApplied ? (
              <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove applied coupon ${coupon.code}`}
                className="inline-flex min-h-10 cursor-pointer items-center rounded-full border-2 border-[#111317] bg-[#fbf7f0] px-4 text-xs font-bold uppercase tracking-wider text-[#111317] hover:bg-[#111317] hover:text-white"
              >
                Remove
              </button>
            ) : isAvailable ? (
              <button
                type="button"
                onClick={() => onApply(coupon.code)}
                aria-label={`Apply coupon ${coupon.code}`}
                className="inline-flex min-h-10 cursor-pointer items-center rounded-full border-2 border-[#111317] bg-[#111317] px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#1ea7e1] hover:text-[#111317]"
              >
                Apply
              </button>
            ) : (
              <span className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-neutral-200 px-3.5 font-mono text-[11px] font-bold uppercase text-neutral-600">
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                Locked
              </span>
            )}
          </div>
        </div>

        <div className="mt-3">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h3
              className={`text-2xl font-black uppercase tracking-tight ${
                isAvailable ? 'text-[#111317]' : 'text-neutral-600'
              }`}
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {coupon.title}
            </h3>
            {isAvailable && validation.discount > 0 && (
              <span className="text-sm font-bold text-emerald-700">
                Save {formatINR(validation.discount)}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-neutral-600">{coupon.description}</p>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-neutral-600">
            <span>
              Min: <strong className="text-[#111317]">{formatINR(coupon.minOrder)}</strong>
            </span>
            {coupon.type === 'percent' && coupon.maxDiscount && (
              <span>
                Cap: <strong className="text-[#111317]">{formatINR(coupon.maxDiscount)}</strong>
              </span>
            )}
            <span>
              Exp: <strong className="text-[#111317]">{formatExpiry(coupon.expiry)}</strong>
            </span>
          </div>
          <span
            className={`h-5 w-20 shrink-0 ${
              isAvailable ? 'barcode-strip' : 'barcode-strip-muted'
            }`}
            aria-hidden="true"
          />
        </div>

        {!isAvailable && validation?.message && (
          <p className="mt-3 border-l-4 border-[#1ea7e1] bg-[#fbf7f0] px-3 py-2 text-xs font-bold text-[#111317]">
            {validation.message}
          </p>
        )}

        <div className="mt-3 border-t border-neutral-200 pt-2">
          <button
            type="button"
            onClick={() => setShowTerms((prev) => !prev)}
            aria-expanded={showTerms}
            aria-controls={termsId}
            className="inline-flex min-h-8 cursor-pointer items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600 hover:text-[#111317]"
          >
            <span>{showTerms ? 'Hide terms' : 'View terms'}</span>
            {showTerms ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          {showTerms && (
            <ul
              id={termsId}
              className="mt-2 list-disc space-y-1 pl-5 text-xs text-neutral-600"
            >
              <li>Valid on a minimum bag subtotal of {formatINR(coupon.minOrder)}.</li>
              <li>
                {coupon.type === 'flat'
                  ? `Flat ${formatINR(coupon.value)} discount applied to your subtotal.`
                  : `${coupon.value}% off your subtotal${
                      coupon.maxDiscount ? `, capped at ${formatINR(coupon.maxDiscount)}` : ''
                    }.`}
              </li>
              <li>Only one coupon can be applied per order.</li>
              <li>Valid until {formatExpiry(coupon.expiry)} (mocked demo offer).</li>
            </ul>
          )}
        </div>
      </div>
    </article>
  );
}
