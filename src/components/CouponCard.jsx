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
      className={`flex flex-col rounded-2xl border p-4 transition-colors sm:p-5 ${
        isApplied
          ? 'border-emerald-400 bg-emerald-50/60'
          : isAvailable
            ? 'border-neutral-200 bg-white'
            : 'border-neutral-200 bg-neutral-100/80'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-lg border border-dashed px-3 py-1 font-mono text-sm font-bold tracking-wide ${
              isAvailable
                ? 'border-neutral-900 bg-neutral-50 text-neutral-900'
                : 'border-neutral-400 bg-white/70 text-neutral-600'
            }`}
          >
            {coupon.code}
          </span>

          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy coupon code ${coupon.code}`}
            className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-medium text-neutral-700 hover:border-neutral-900 hover:text-neutral-900"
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
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2.5 py-0.5 text-xs font-semibold text-white">
              <Check className="h-3 w-3" aria-hidden="true" />
              Applied
            </span>
          )}

          {!isApplied && isBestOffer && isAvailable && (
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-600 px-2.5 py-0.5 text-xs font-semibold text-white">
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
              className="inline-flex min-h-10 cursor-pointer items-center rounded-xl border border-emerald-400 bg-white px-4 text-sm font-semibold text-emerald-900 hover:bg-emerald-100"
            >
              Remove
            </button>
          ) : isAvailable ? (
            <button
              type="button"
              onClick={() => onApply(coupon.code)}
              aria-label={`Apply coupon ${coupon.code}`}
              className="inline-flex min-h-10 cursor-pointer items-center rounded-xl bg-neutral-900 px-5 text-sm font-semibold text-white hover:bg-neutral-800"
            >
              Apply
            </button>
          ) : (
            <span className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-neutral-200 px-3.5 text-xs font-semibold text-neutral-600">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Locked
            </span>
          )}
        </div>
      </div>

      <div className="mt-3">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <h3
            className={`text-base font-bold ${
              isAvailable ? 'text-neutral-900' : 'text-neutral-700'
            }`}
          >
            {coupon.title}
          </h3>
          {isAvailable && validation.discount > 0 && (
            <span className="text-sm font-semibold text-emerald-700">
              Save {formatINR(validation.discount)}
            </span>
          )}
        </div>
        <p className="mt-1 text-sm text-neutral-600">{coupon.description}</p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-600">
        <span>
          Min order: <strong className="text-neutral-800">{formatINR(coupon.minOrder)}</strong>
        </span>
        {coupon.type === 'percent' && coupon.maxDiscount && (
          <span>
            Max discount:{' '}
            <strong className="text-neutral-800">{formatINR(coupon.maxDiscount)}</strong>
          </span>
        )}
        <span>
          Expires: <strong className="text-neutral-800">{formatExpiry(coupon.expiry)}</strong>
        </span>
      </div>

      {!isAvailable && validation?.message && (
        <p className="mt-3 rounded-lg bg-white/80 px-3 py-2 text-xs font-semibold text-orange-800">
          {validation.message}
        </p>
      )}

      <div className="mt-3 border-t border-neutral-200/80 pt-2">
        <button
          type="button"
          onClick={() => setShowTerms((prev) => !prev)}
          aria-expanded={showTerms}
          aria-controls={termsId}
          className="inline-flex min-h-8 cursor-pointer items-center gap-1 text-xs font-medium text-neutral-600 hover:text-neutral-900"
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
    </article>
  );
}
