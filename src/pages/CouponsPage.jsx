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

    // Show biggest savings first for available offers.
    available.sort((a, b) => b.validation.discount - a.validation.discount);
    // Show closest-to-unlock first for unavailable offers.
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
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
            Step 03 &middot; Coupons
          </p>
          <h1 id="coupons-heading" className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Coupons &amp; Offers
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Apply one coupon per order. Savings update your bag total immediately.
          </p>
        </div>

        <Link
          to="/bag"
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-neutral-700 hover:text-neutral-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to bag
        </Link>
      </div>

      {/* Bag subtotal context */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white px-5 py-4 text-sm">
        <div className="flex items-center gap-2.5">
          <ShoppingBag className="h-5 w-5 text-neutral-600" aria-hidden="true" />
          {bag.length > 0 ? (
            <span>
              Bag subtotal:{' '}
              <strong className="text-base text-neutral-900">{formatINR(totals.subtotal)}</strong>
              <span className="ml-2 text-neutral-500">
                ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})
              </span>
            </span>
          ) : (
            <span className="text-neutral-700">
              Your bag is empty. Add items to unlock and apply coupons.
            </span>
          )}
        </div>

        {bag.length === 0 ? (
          <Link
            to="/"
            className="inline-flex min-h-9 items-center rounded-lg bg-neutral-900 px-3.5 text-xs font-semibold text-white hover:bg-neutral-800"
          >
            Browse products
          </Link>
        ) : appliedCoupon ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
            Active: {appliedCoupon.code} (−{formatINR(totals.couponDiscount)})
          </span>
        ) : null}
      </div>

      {/* Manual code entry */}
      <form
        onSubmit={handleManualSubmit}
        noValidate
        className="rounded-2xl border border-neutral-200 bg-white p-5"
      >
        <label htmlFor="manual-coupon-input" className="block text-sm font-semibold text-neutral-900">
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
            className={`min-h-11 flex-1 rounded-xl border bg-white px-4 font-mono text-sm uppercase tracking-wide text-neutral-900 placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-neutral-500 ${
              errorMessage
                ? 'border-red-500 focus-visible:outline-red-600'
                : 'border-neutral-300 hover:border-neutral-400'
            }`}
          />
          <button
            type="submit"
            className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-neutral-900 px-6 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
          >
            Apply code
          </button>
        </div>

        {errorMessage && (
          <p
            id="manual-coupon-error"
            role="alert"
            className="mt-2.5 flex items-start gap-1.5 text-sm font-medium text-red-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </p>
        )}
      </form>

      {/* Available coupons */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-neutral-900">
          Available for your bag{' '}
          <span className="font-normal text-neutral-500">({availableCoupons.length})</span>
        </h2>

        {availableCoupons.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white p-6 text-center text-sm text-neutral-600">
            No coupons unlocked yet. Check the offers below to see how much more to add.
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
          <h2 className="text-lg font-bold text-neutral-900">
            More offers{' '}
            <span className="font-normal text-neutral-500">({unavailableCoupons.length})</span>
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
