import { Check, Plus, Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { formatINR, getDiscountPercent } from '../utils/pricing.js';

export function ProductCard({ product, onAddToBag }) {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef(null);

  const discountPercent = getDiscountPercent(product.mrp, product.price);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function handleAdd() {
    onAddToBag(product, selectedVariant);
    setJustAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setJustAdded(false), 1400);
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-100">
        <img
          src={product.image}
          alt={`${product.brand} ${product.name}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {product.badge && (
          <span className="absolute top-3 left-3 rounded-full bg-neutral-900/90 px-2.5 py-1 text-xs font-semibold text-white">
            {product.badge}
          </span>
        )}
        {discountPercent > 0 && (
          <span className="absolute top-3 right-3 rounded-full bg-orange-600 px-2.5 py-1 text-xs font-bold text-white">
            {discountPercent}% OFF
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            {product.brand}
          </p>
          <p
            className="inline-flex items-center gap-1 text-xs font-medium text-neutral-700"
            aria-label={`Rated ${product.rating} out of 5 from ${product.reviewCount} reviews`}
          >
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
            <span>{product.rating.toFixed(1)}</span>
          </p>
        </div>

        <h2 className="mt-1 line-clamp-2 text-base font-semibold leading-snug text-neutral-900">
          {product.name}
        </h2>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-lg font-bold text-neutral-900">{formatINR(product.price)}</span>
          {product.mrp > product.price && (
            <>
              <span className="text-sm text-neutral-500 line-through">
                <span className="sr-only">MRP </span>
                {formatINR(product.mrp)}
              </span>
              <span className="text-xs font-semibold text-emerald-700">
                {discountPercent}% off
              </span>
            </>
          )}
        </div>

        <div className="mt-3">
          <p
            id={`variant-label-${product.id}`}
            className="mb-1.5 text-xs font-medium text-neutral-600"
          >
            {product.variantLabel}: <span className="text-neutral-900">{selectedVariant}</span>
          </p>
          <div
            role="group"
            aria-labelledby={`variant-label-${product.id}`}
            className="flex flex-wrap gap-1.5"
          >
            {product.variants.map((variant) => {
              const isSelected = variant === selectedVariant;
              return (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  aria-pressed={isSelected}
                  className={`min-h-9 cursor-pointer rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-300 bg-white text-neutral-800 hover:border-neutral-900'
                  }`}
                >
                  {variant}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={!product.inStock}
          className={`mt-4 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500 ${
            justAdded
              ? 'bg-emerald-700 text-white hover:bg-emerald-800'
              : 'bg-neutral-900 text-white hover:bg-neutral-800'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              Added to bag
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add to bag
            </>
          )}
        </button>
      </div>
    </article>
  );
}
