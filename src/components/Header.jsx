import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/cartContext.js';

export function Header() {
  const { itemCount } = useCart();

  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-1 text-xl font-bold tracking-tight text-neutral-900"
        >
          <span>Cartly</span>
          <span className="h-2 w-2 rounded-full bg-orange-600" aria-hidden="true" />
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-4">
          <Link
            to="/"
            className="hidden min-h-11 items-center rounded-lg px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 sm:inline-flex"
          >
            Shop
          </Link>
          <Link
            to="/coupons"
            className="hidden min-h-11 items-center rounded-lg px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 sm:inline-flex"
          >
            Coupons
          </Link>
          <Link
            to="/bag"
            aria-label={`Shopping bag with ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
            className="relative inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 text-sm font-semibold text-neutral-900 transition-colors hover:border-neutral-900 hover:bg-neutral-50"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span
              className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold leading-none ${
                itemCount > 0 ? 'bg-neutral-900 text-white' : 'bg-neutral-200 text-neutral-700'
              }`}
              aria-hidden="true"
            >
              {itemCount}
            </span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
