import { Minus, Plus, Trash2 } from 'lucide-react';
import { MAX_ITEM_QUANTITY } from '../utils/bagHelpers.js';
import { formatINR, getDiscountPercent } from '../utils/pricing.js';

export function BagItemCard({
  item,
  variants = [],
  onQuantityChange,
  onVariantChange,
  onRemove,
}) {
  const linePrice = item.price * item.quantity;
  const lineMrp = (item.mrp ?? item.price) * item.quantity;
  const discountPercent = getDiscountPercent(item.mrp, item.price);
  const availableVariants = variants.length > 0 ? variants : [item.variant];
  const variantSelectId = `bag-variant-${item.key}`;

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex-row">
      <img
        src={item.image}
        alt={`${item.brand} ${item.name}`}
        className="h-32 w-full shrink-0 rounded-xl bg-neutral-100 object-cover sm:h-32 sm:w-28"
      />

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
              {item.brand}
            </p>
            <h2 className="mt-0.5 text-base font-semibold leading-snug text-neutral-900">
              {item.name}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-base font-bold text-neutral-900">{formatINR(linePrice)}</span>
              {lineMrp > linePrice && (
                <>
                  <span className="text-sm text-neutral-500 line-through">
                    <span className="sr-only">MRP </span>
                    {formatINR(lineMrp)}
                  </span>
                  <span className="text-xs font-semibold text-emerald-700">
                    {discountPercent}% off
                  </span>
                </>
              )}
              {item.quantity > 1 && (
                <span className="text-xs text-neutral-500">
                  ({formatINR(item.price)} each)
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.key)}
            aria-label={`Remove ${item.name} (${item.variant}) from bag`}
            className="inline-flex min-h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent text-neutral-500 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <label
              htmlFor={variantSelectId}
              className="text-xs font-medium text-neutral-600"
            >
              {item.variantLabel || 'Variant'}:
            </label>
            <select
              id={variantSelectId}
              value={item.variant}
              onChange={(e) => onVariantChange(item.key, e.target.value)}
              className="min-h-10 cursor-pointer rounded-lg border border-neutral-300 bg-white px-2.5 text-xs font-semibold text-neutral-900 hover:border-neutral-900"
            >
              {availableVariants.map((variant) => (
                <option key={variant} value={variant}>
                  {variant}
                </option>
              ))}
            </select>
          </div>

          <div
            className="inline-flex items-center rounded-lg border border-neutral-300 bg-white"
            role="group"
            aria-label={`Quantity controls for ${item.name} (${item.variant})`}
          >
            <button
              type="button"
              onClick={() => onQuantityChange(item.key, item.quantity - 1)}
              disabled={item.quantity <= 1}
              aria-label={`Decrease quantity of ${item.name} (${item.variant})`}
              className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-l-lg text-neutral-800 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-transparent"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span
              className="min-w-8 px-1 text-center text-sm font-semibold text-neutral-900"
              aria-live="polite"
            >
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onQuantityChange(item.key, item.quantity + 1)}
              disabled={item.quantity >= MAX_ITEM_QUANTITY}
              aria-label={`Increase quantity of ${item.name} (${item.variant})`}
              className="inline-flex min-h-10 min-w-10 cursor-pointer items-center justify-center rounded-r-lg text-neutral-800 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-transparent"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
