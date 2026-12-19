import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  RotateCcw,
  ShoppingBag,
  Tag,
  Truck,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BagItemCard } from '../components/BagItemCard.jsx';
import { PriceBreakdown } from '../components/PriceBreakdown.jsx';
import { useCart } from '../context/cartContext.js';
import { PRODUCTS } from '../data/products.js';
import { COD_MAX_LIMIT, formatINR, FREE_DELIVERY_THRESHOLD } from '../utils/pricing.js';

const productVariantMap = new Map(PRODUCTS.map((p) => [p.id, p.variants]));

export function BagPage() {
  const {
    bag,
    totals,
    appliedCoupon,
    couponNotice,
    updateQuantity,
    updateItemVariant,
    removeFromBag,
    removeCoupon,
    clearCouponNotice,
    lastRemovedItem,
    undoRemove,
    dismissUndoRemove,
  } = useCart();

  const freeDeliveryTarget = FREE_DELIVERY_THRESHOLD + 1;
  const deliveryProgress = Math.min(100, Math.round((totals.subtotal / freeDeliveryTarget) * 100));

  return (
    <section aria-labelledby="bag-heading" className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
            Step 02 &middot; Bag
          </p>
          <h1 id="bag-heading" className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Shopping Bag
          </h1>
        </div>
        <Link
          to="/"
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-neutral-700 hover:text-neutral-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Continue shopping
        </Link>
      </div>

      {/* Auto-cleared coupon warning */}
      {couponNotice && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <p className="flex-1">{couponNotice}</p>
          <button
            type="button"
            onClick={clearCouponNotice}
            aria-label="Dismiss coupon notice"
            className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-amber-800 hover:bg-amber-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Undo after remove banner */}
      {lastRemovedItem && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-neutral-900 px-4 py-3 text-sm text-white"
        >
          <p>
            Removed <span className="font-semibold">{lastRemovedItem.name}</span> (
            {lastRemovedItem.variant}) from your bag.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={undoRemove}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-semibold text-neutral-900 hover:bg-neutral-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Undo
            </button>
            <button
              type="button"
              onClick={dismissUndoRemove}
              aria-label="Dismiss undo message"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-neutral-300 hover:bg-neutral-800 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {bag.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
            <ShoppingBag className="h-8 w-8" aria-hidden="true" />
          </div>
          <h2 className="mt-5 text-xl font-semibold text-neutral-900">Your bag is empty</h2>
          <p className="mt-2 max-w-sm text-sm text-neutral-600">
            Looks like you haven&apos;t added anything yet. Browse our curated essentials and pick
            your favourites.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-neutral-900 px-6 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
          >
            Start shopping
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
          {/* Left column: Free delivery progress + items */}
          <div className="space-y-4">
            <div
              className={`rounded-2xl border p-4 ${
                totals.isFreeDelivery
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : 'border-neutral-200 bg-white text-neutral-900'
              }`}
              role="status"
              aria-live="polite"
            >
              <div className="flex items-center gap-2.5 text-sm font-medium">
                <Truck
                  className={`h-5 w-5 shrink-0 ${
                    totals.isFreeDelivery ? 'text-emerald-700' : 'text-orange-600'
                  }`}
                  aria-hidden="true"
                />
                {totals.isFreeDelivery ? (
                  <span>
                    You&apos;ve unlocked <strong>FREE delivery</strong> on this order!
                  </span>
                ) : (
                  <span>
                    Add <strong>{formatINR(totals.freeDeliveryRemaining)}</strong> more for free
                    delivery
                  </span>
                )}
              </div>
              <div
                className="mt-3 h-2 w-full overflow-hidden rounded-full bg-neutral-200/80"
                role="progressbar"
                aria-valuenow={deliveryProgress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Free delivery progress"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    totals.isFreeDelivery ? 'bg-emerald-600' : 'bg-orange-600'
                  }`}
                  style={{ width: `${deliveryProgress}%` }}
                />
              </div>
            </div>

            <div className="space-y-3">
              {bag.map((item) => (
                <BagItemCard
                  key={item.key}
                  item={item}
                  variants={productVariantMap.get(item.productId) ?? []}
                  onQuantityChange={updateQuantity}
                  onVariantChange={updateItemVariant}
                  onRemove={removeFromBag}
                />
              ))}
            </div>
          </div>

          {/* Right column: Coupon card + Price details + Checkout CTA */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-neutral-200 bg-white p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-semibold text-neutral-900">
                  <Tag className="h-4 w-4 text-orange-600" aria-hidden="true" />
                  Coupons
                </h2>
                <Link
                  to="/coupons"
                  className="inline-flex min-h-9 items-center gap-0.5 text-sm font-semibold text-orange-700 hover:underline"
                >
                  {appliedCoupon ? 'Change' : 'View all'}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              {appliedCoupon && totals.couponDiscount > 0 ? (
                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-emerald-900">{appliedCoupon.code}</p>
                    <p className="text-xs font-medium text-emerald-800">
                      Saving {formatINR(totals.couponDiscount)} on this order
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    aria-label={`Remove coupon ${appliedCoupon.code}`}
                    className="inline-flex min-h-9 shrink-0 cursor-pointer items-center rounded-lg border border-emerald-300 bg-white px-3 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <Link
                  to="/coupons"
                  className="mt-3 flex min-h-12 w-full items-center justify-between rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 text-sm font-medium text-neutral-800 transition-colors hover:border-neutral-900 hover:bg-neutral-100"
                >
                  <span>Apply a coupon code</span>
                  <ChevronRight className="h-4 w-4 text-neutral-500" aria-hidden="true" />
                </Link>
              )}
            </div>

            <PriceBreakdown totals={totals} appliedCoupon={appliedCoupon} />

            {!totals.codAvailable && (
              <p className="rounded-xl border border-neutral-200 bg-neutral-100 px-3.5 py-2.5 text-xs text-neutral-700">
                Cash on Delivery is available only for orders under {formatINR(COD_MAX_LIMIT)}.
                Prepaid methods (UPI, Card, Net Banking) are available at checkout.
              </p>
            )}

            <Link
              to="/checkout"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
            >
              Proceed to checkout &middot; {formatINR(totals.total)}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      )}
    </section>
  );
}
