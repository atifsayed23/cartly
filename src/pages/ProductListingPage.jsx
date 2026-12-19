import { ArrowUpDown, Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MagneticMottoBanner } from '../components/MagneticMottoBanner.jsx';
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

const TICKER_ITEMS = [
  'FREE DELIVERY ABOVE ₹999',
  'DROP 01 · CURATED ESSENTIALS',
  'UP TO 50% OFF MRP',
  'COD UNDER ₹5,000',
  'USE CODE WELCOME200',
];

export function ProductListingPage() {
  const { addToBag } = useCart();
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const announceTimerRef = useRef(null);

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
      {/* Magnetic cursor-follow motto strip above the 50% off hero */}
      <MagneticMottoBanner />

      {/* Bold split-tone street-editorial hero */}
      <div className="overflow-hidden border-2 border-[#111317] bg-[#111317] text-white">
        <div className="grid grid-cols-1 md:grid-cols-[1.35fr_1fr]">
          <div className="relative p-6 sm:p-8 lg:p-10">
            <p className="inline-block bg-[#1ea7e1] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-[#111317]">
              Collection 01 &middot; Live Now
            </p>
            <h1
              id="catalog-heading"
              className="mt-4 text-5xl font-black uppercase leading-[0.88] tracking-tight sm:text-6xl lg:text-7xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <span className="block text-white">Everyday</span>
              <span className="text-outline-white block">Essentials</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-300">
              Curated apparel, footwear, everyday carry, and audio gear. Pick a variant and build
              your bag — free delivery unlocks above ₹999.
            </p>
          </div>

          <div className="relative flex flex-col justify-between overflow-hidden border-t-2 border-[#111317] bg-[#1ea7e1] p-6 text-[#111317] sm:p-8 md:border-t-0 md:border-l-2">
            <div
              className="stripe-cyan-subtle pointer-events-none absolute inset-0 opacity-40"
              aria-hidden="true"
            />
            <div className="relative flex items-start justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-widest">
                Drop // 2026
              </span>
              <span className="barcode-strip h-7 w-20" aria-hidden="true" />
            </div>

            <div className="relative mt-6">
              <p
                className="text-6xl font-black uppercase leading-[0.85] tracking-tight sm:text-7xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Up to
                <br />
                50% off
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#111317] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                  12 Curated Pieces
                </span>
                <span className="font-mono text-xs font-bold uppercase" aria-live="polite">
                  {isLoading
                    ? 'Loading…'
                    : `${filteredProducts.length} shown`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Scrolling editorial ticker tape */}
        <div
          className="overflow-hidden border-t-2 border-[#111317] bg-[#fbf7f0] py-2 text-[#111317]"
          aria-hidden="true"
        >
          <div className="ticker-track">
            {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
              <span
                key={idx}
                className="mx-6 inline-flex items-center gap-6 font-mono text-[11px] font-bold uppercase tracking-[0.2em]"
              >
                <span>{item}</span>
                <span className="h-2 w-2 bg-[#1ea7e1]" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Controls: Search, Category filter, Sort */}
      <div className="space-y-4 border-2 border-[#111317] bg-[#fbf7f0] p-4">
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
              className="min-h-11 w-full border border-neutral-300 bg-[#fbf7f0] pr-10 pl-10 text-sm text-[#111317] placeholder:text-neutral-500 hover:border-[#111317]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center text-neutral-500 hover:bg-[#e8e0d2] hover:text-[#111317]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 shrink-0 text-[#111317]" aria-hidden="true" />
            <label htmlFor="product-sort" className="sr-only">
              Sort products
            </label>
            <select
              id="product-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="min-h-11 w-full cursor-pointer border border-neutral-300 bg-[#fbf7f0] px-3 text-sm font-semibold text-[#111317] hover:border-[#111317] sm:w-52"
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
          <span className="mr-1 inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-600">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Filter
          </span>
          {['All', ...CATEGORIES].map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={isSelected}
                className={`min-h-10 cursor-pointer rounded-full border-2 px-4 text-xs font-bold uppercase tracking-wider transition-colors ${
                  isSelected
                    ? 'border-[#111317] bg-[#1ea7e1] text-[#111317]'
                    : 'border-neutral-300 bg-[#fbf7f0] text-[#111317] hover:border-[#111317]'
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
              className="ml-auto min-h-10 cursor-pointer px-3 font-mono text-xs font-bold uppercase tracking-wider text-[#0b6f9d] underline underline-offset-4 hover:text-[#111317]"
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
        <div className="flex flex-col items-center justify-center border-2 border-dashed border-[#111317] bg-[#fbf7f0] px-6 py-16 text-center">
          <Search className="h-10 w-10 text-[#1ea7e1]" aria-hidden="true" />
          <h2
            className="mt-4 text-3xl font-black uppercase tracking-tight text-[#111317]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            No matches found
          </h2>
          <p className="mt-1 max-w-sm text-sm text-neutral-600">
            We couldn&apos;t find anything matching your current search or category filter.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-full border-2 border-[#111317] bg-[#111317] px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#1ea7e1] hover:text-[#111317]"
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
