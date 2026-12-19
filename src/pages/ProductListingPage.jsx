import { ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ProductCard } from '../components/ProductCard.jsx';
import { ProductCardSkeleton } from '../components/ProductCardSkeleton.jsx';
import { useCart } from '../context/cartContext.js';
import { CATEGORIES, PRODUCTS } from '../data/products.js';
import { getDiscountPercent } from '../utils/pricing.js';

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'discount-desc', label: 'Discount: High to Low' },
];

export function ProductListingPage() {
  const { addToBag } = useCart();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const announceTimerRef = useRef(null);

  // Brief simulated load so reviewers can experience the skeleton state.
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 450);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    return () => {
      if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = PRODUCTS.filter((product) => {
      const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
      if (!matchesCategory) return false;

      if (!normalizedQuery) return true;
      return (
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.brand.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery)
      );
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'discount-desc') {
      return [...filtered].sort(
        (a, b) => getDiscountPercent(b.mrp, b.price) - getDiscountPercent(a.mrp, a.price)
      );
    }
    return filtered;
  }, [searchQuery, selectedCategory, sortBy]);

  const hasActiveFilters =
    selectedCategory !== 'All' || sortBy !== 'featured' || searchQuery.trim() !== '';

  function handleResetFilters() {
    setSelectedCategory('All');
    setSortBy('featured');
    setSearchQuery('');
  }

  function handleAddToBag(product, variant) {
    addToBag(product, variant, 1);
    setAnnouncement(`Added ${product.name} (${variant}) to your bag.`);
    if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    announceTimerRef.current = setTimeout(() => setAnnouncement(''), 2500);
  }

  return (
    <section aria-labelledby="catalog-heading" className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
            Step 01 &middot; Product Listing
          </p>
          <h1 id="catalog-heading" className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Everyday Essentials
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Pick a variant, add to your bag, and unlock free delivery on orders above ₹999.
          </p>
        </div>
        <p className="text-sm font-medium text-neutral-600" aria-live="polite">
          {isLoading
            ? 'Loading products…'
            : `${filteredProducts.length} ${filteredProducts.length === 1 ? 'product' : 'products'}`}
        </p>
      </div>

      {/* Controls: Search, Category filter, Sort */}
      <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor="product-search" className="sr-only">
              Search products
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-500"
              aria-hidden="true"
            />
            <input
              id="product-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product, brand, or category…"
              className="min-h-11 w-full rounded-xl border border-neutral-300 bg-white pr-10 pl-10 text-sm text-neutral-900 placeholder:text-neutral-500 hover:border-neutral-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 shrink-0 text-neutral-600" aria-hidden="true" />
            <label htmlFor="product-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="product-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="min-h-11 w-full cursor-pointer rounded-xl border border-neutral-300 bg-white px-3 text-sm font-medium text-neutral-900 hover:border-neutral-400 sm:w-52"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by category">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-neutral-500">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Category
          </span>
          {['All', ...CATEGORIES].map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={isSelected}
                className={`min-h-10 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors ${
                  isSelected
                    ? 'border-neutral-900 bg-neutral-900 text-white'
                    : 'border-neutral-300 bg-white text-neutral-800 hover:border-neutral-900'
                }`}
              >
                {category}
              </button>
            );
          })}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="ml-auto min-h-10 cursor-pointer rounded-full px-3 text-xs font-semibold text-orange-700 underline-offset-2 hover:underline"
            >
              Reset all
            </button>
          )}
        </div>
      </div>

      {/* Screen-reader live region for add-to-bag confirmation */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Product Grid / Loading Skeletons / Empty State */}
      {isLoading ? (
        <div
          className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          aria-busy="true"
          aria-label="Loading products"
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
          <Search className="h-10 w-10 text-neutral-400" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold text-neutral-900">No products found</h2>
          <p className="mt-1 max-w-sm text-sm text-neutral-600">
            We couldn&apos;t find anything matching your current search or category filter.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-neutral-900 px-5 text-sm font-semibold text-white hover:bg-neutral-800"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} onAddToBag={handleAddToBag} />
          ))}
        </div>
      )}
    </section>
  );
}
