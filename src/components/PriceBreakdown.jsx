import { Tag } from 'lucide-react';
import { DELIVERY_FEE, formatINR } from '../utils/pricing.js';

export function PriceBreakdown({ totals, appliedCoupon = null, title = 'Price details' }) {
  const {
    itemCount,
    mrpTotal,
    productDiscount,
    couponDiscount,
    deliveryFee,
    isFreeDelivery,
    total,
    totalSavings,
  } = totals;

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5">
      <h2 className="text-base font-semibold text-neutral-900">
        {title}{' '}
        <span className="font-normal text-neutral-500">
          ({itemCount} {itemCount === 1 ? 'item' : 'items'})
        </span>
      </h2>

      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-neutral-600">Total MRP</dt>
          <dd className="font-medium text-neutral-900">{formatINR(mrpTotal)}</dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-neutral-600">Discount on MRP</dt>
          <dd className="font-medium text-emerald-700">
            {productDiscount > 0 ? `−${formatINR(productDiscount)}` : formatINR(0)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="flex items-center gap-1.5 text-neutral-600">
            <span>Coupon discount</span>
            {appliedCoupon && couponDiscount > 0 && (
              <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                {appliedCoupon.code}
              </span>
            )}
          </dt>
          <dd className={couponDiscount > 0 ? 'font-medium text-emerald-700' : 'text-neutral-500'}>
            {couponDiscount > 0 ? `−${formatINR(couponDiscount)}` : formatINR(0)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-neutral-600">Delivery fee</dt>
          <dd className="flex items-center gap-1.5 font-medium">
            {isFreeDelivery ? (
              <>
                <span className="text-xs text-neutral-400 line-through">
                  {formatINR(DELIVERY_FEE)}
                </span>
                <span className="text-emerald-700">FREE</span>
              </>
            ) : (
              <span className="text-neutral-900">{formatINR(deliveryFee)}</span>
            )}
          </dd>
        </div>

        <div className="border-t border-neutral-200 pt-3">
          <div className="flex items-center justify-between gap-4 text-base font-bold text-neutral-900">
            <dt>Amount payable</dt>
            <dd>{formatINR(total)}</dd>
          </div>
        </div>
      </dl>

      {totalSavings > 0 && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
          <Tag className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>You&apos;re saving {formatINR(totalSavings)} on this order</span>
        </div>
      )}
    </div>
  );
}
