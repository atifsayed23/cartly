import { ShoppingBag } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/cartContext.js';
import { BrandMark } from './BrandMark.jsx';

export function Header() {
  const { itemCount } = useCart();

  return (
    <header className="sticky top-0 z-30 border-b-2 border-[#111317] bg-white">
      <div className="h-1 w-full bg-[#1ea7e1]" aria-hidden="true" />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2.5 pr-2 text-[#111317]"
        >
          <BrandMark className="h-8 w-8 shrink-0" />
          <span
            className="text-2xl font-black uppercase tracking-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Cartly
          </span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-1.5 sm:gap-3">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `hidden min-h-10 items-center rounded-full px-4 text-xs font-bold uppercase tracking-wider transition-colors sm:inline-flex ${
                isActive
                  ? 'bg-[#111317] text-white'
                  : 'text-[#111317] hover:bg-[#e8f6fc]'
              }`
            }
          >
            Shop
          </NavLink>
          <NavLink
            to="/coupons"
            className={({ isActive }) =>
              `hidden min-h-10 items-center rounded-full px-4 text-xs font-bold uppercase tracking-wider transition-colors sm:inline-flex ${
                isActive
                  ? 'bg-[#111317] text-white'
                  : 'text-[#111317] hover:bg-[#e8f6fc]'
              }`
            }
          >
            Coupons
          </NavLink>
          <Link
            to="/bag"
            aria-label={`Shopping bag with ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border-2 border-[#111317] bg-[#111317] px-4 text-xs font-bold uppercase tracking-wider text-white transition-all hover:bg-[#1ea7e1] hover:text-[#111317]"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Bag</span>
            <span
              className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                itemCount > 0 ? 'bg-[#1ea7e1] text-[#111317]' : 'bg-white/20 text-white'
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
