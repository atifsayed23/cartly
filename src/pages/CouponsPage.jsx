import { AlertCircle, ArrowLeft, ShoppingBag, Tag } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CouponCard } from '../components/CouponCard.jsx';
import { useCart } from '../context/cartContext.js';
import { COUPONS } from '../data/coupons.js';
import { formatINR, validateCoupon } from '../utils/pricing.js';

export function CouponsPage() {
  const navigate = useNavigate();
  const { bag, totals, appliedCoupon, applyCoupon, removeCoupon } = useCart();

  const [codeInput, setCodeInput] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const { availableCoupons, unavailableCoupons, bestOfferCode } = useMemo(() => {
    const available = [];
    const unavailable = [];

    for (const coupon of COUPONS) {
      const validation = validateCoupon(coupon, totals.subtotal, COUPONS);
      if (validation.valid) {
        available.push({ coupon, validation });
      } else {
        unavailable.push({ coupon, validation });
      }
    }

    available.sort((a, b) => b.validation.discount - a.validation.discount);
    unavailable.sort((a, b) => (a.validation.amountNeeded || 0) - (b.validation.amountNeeded || 0));

    return {
      availableCoupons: available,
      unavailableCoupons: unavailable,
      bestOfferCode: available[0]?.coupon.code ?? null,
    };
  }, [totals.subtotal]);

  function handleApplyCoupon(code) {
    setErrorMessage('');
    const result = applyCoupon(code);
    if (result.valid) {
      navigate('/bag');
      return;
    }
    setErrorMessage(result.message);
  }

  function handleManualSubmit(e) {
    e.preventDefault();
    const trimmed = codeInput.trim();
    if (!trimmed) {
      setErrorMessage('Please enter a coupon code.');
      return;
    }
    handleApplyCoupon(trimmed);
  }

  return (
    <section aria-labelledby="coupons-heading" className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-col gap-2 border-b-2 border-[#111317] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-block bg-[#1ea7e1] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#111317]">
            Step 03 &middot; Coupons
          </p>
          <h1
            id="coupons-heading"
            className="mt-2 text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Drop Tickets &amp; Offers
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            One coupon per order. Applying immediately updates your bag total.
          </p>
        </div>

        <Link
          to="/bag"
          className="inline-flex min-h-10 items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#111317] hover:text-[#0b6f9d]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to bag
        </Link>
      </div>

      {/* Bag subtotal context */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-[#111317] bg-[#111317] px-5 py-4 text-sm text-white">
        <div className="flex items-center gap-2.5">
          <ShoppingBag className="h-5 w-5 text-[#1ea7e1]" aria-hidden="true" />
          {bag.length > 0 ? (
            <span>
              Bag subtotal:{' '}
              <strong className="text-base text-[#1ea7e1]">{formatINR(totals.subtotal)}</strong>
              <span className="ml-2 text-neutral-300">
                ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})
              </span>
            </span>
          ) : (
            <span className="text-neutral-200">
              Your bag is empty. Add items to unlock coupons.
            </span>
          )}
        </div>

        {bag.length === 0 ? (
          <Link
            to="/"
            className="inline-flex min-h-9 items-center rounded-full bg-[#1ea7e1] px-4 text-xs font-bold uppercase tracking-wider text-[#111317] hover:bg-[#fbf7f0]"
          >
            Browse drop
          </Link>
        ) : appliedCoupon ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1ea7e1] px-3 py-1 font-mono text-[11px] font-bold text-[#111317]">
            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
            {appliedCoupon.code} (−{formatINR(totals.couponDiscount)})
          </span>
        ) : null}
      </div>

      {/* Manual code entry */}
      <form
        onSubmit={handleManualSubmit}
        noValidate
        className="border-2 border-[#111317] bg-[#fbf7f0] p-5"
      >
        <label
          htmlFor="manual-coupon-input"
          className="block font-mono text-xs font-bold uppercase tracking-wider text-[#111317]"
        >
          Have a coupon code?
        </label>
        <div className="mt-2.5 flex flex-col gap-2.5 sm:flex-row">
          <input
            id="manual-coupon-input"
            type="text"
            value={codeInput}
            onChange={(e) => {
              setCodeInput(e.target.value.toUpperCase());
              if (errorMessage) setErrorMessage('');
            }}
            placeholder="Enter code (e.g. WELCOME200)"
            autoComplete="off"
            aria-invalid={Boolean(errorMessage)}
            aria-describedby={errorMessage ? 'manual-coupon-error' : undefined}
            className={`min-h-11 flex-1 border-2 bg-[#fbf7f0] px-4 font-mono text-sm uppercase tracking-wider text-[#111317] placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-neutral-500 ${
              errorMessage ? 'border-red-600' : 'border-neutral-300 focus:border-[#111317]'
            }`}
          />
          <button
            type="submit"
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border-2 border-[#111317] bg-[#111317] px-6 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#1ea7e1] hover:text-[#111317]"
          >
            Apply code
          </button>
        </div>

        {errorMessage && (
          <p
            id="manual-coupon-error"
            role="alert"
            className="mt-2.5 flex items-start gap-1.5 text-sm font-semibold text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </p>
        )}
      </form>

      {/* Available coupons */}
      <div className="space-y-3">
        <h2
          className="text-2xl font-black uppercase tracking-tight text-[#111317]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Available for your bag{' '}
          <span className="font-mono text-base font-bold text-[#0b6f9d]">
            ({availableCoupons.length})
          </span>
        </h2>

        {availableCoupons.length === 0 ? (
          <div className="border-2 border-dashed border-neutral-300 bg-[#fbf7f0] p-6 text-center text-sm text-neutral-600">
            No coupons unlocked yet. Check the locked tickets below to see how much more to add.
          </div>
        ) : (
          <div className="space-y-3">
            {availableCoupons.map(({ coupon, validation }) => (
              <CouponCard
                key={coupon.id}
                coupon={coupon}
                validation={validation}
                isApplied={appliedCoupon?.code === coupon.code}
                isBestOffer={coupon.code === bestOfferCode}
                onApply={handleApplyCoupon}
                onRemove={removeCoupon}
              />
            ))}
          </div>
        )}
      </div>

      {/* Unavailable coupons */}
      {unavailableCoupons.length > 0 && (
        <div className="space-y-3">
          <h2
            className="text-2xl font-black uppercase tracking-tight text-neutral-700"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            More offers{' '}
            <span className="font-mono text-base font-bold text-neutral-500">
              ({unavailableCoupons.length})
            </span>
          </h2>
          <div className="space-y-3">
            {unavailableCoupons.map(({ coupon, validation }) => (
              <CouponCard
                key={coupon.id}
                coupon={coupon}
                validation={validation}
                isApplied={false}
                isBestOffer={false}
                onApply={handleApplyCoupon}
                onRemove={removeCoupon}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
