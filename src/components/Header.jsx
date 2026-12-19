import { ShoppingBag } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/cartContext.js';
import { HEADER_BAG_TARGET_ID } from '../utils/flyToBag.js';
import { BrandMark } from './BrandMark.jsx';

export function Header() {
  const { itemCount, latestOrder } = useCart();

  const navItems = [
    { to: '/', label: 'Home', end: true },
    { to: '/coupons', label: 'Coupons' },
    { to: '/checkout', label: 'Checkout' },
    ...(latestOrder ? [{ to: '/success', label: 'Last Order' }] : []),
  ];

  return (
    <header className="sticky top-0 z-30 border-b-2 border-[#111317] bg-[#fbf7f0]">
      <div className="h-1 w-full bg-[#1ea7e1]" aria-hidden="true" />
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex min-h-11 shrink-0 items-center gap-2.5 pr-1 text-[#111317]"
        >
          <BrandMark className="h-8 w-8 shrink-0" />
          <span
            className="text-2xl font-black uppercase tracking-tight"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Cartly
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-1.5 sm:flex md:gap-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `inline-flex min-h-10 items-center rounded-full px-4 text-xs font-bold uppercase tracking-wider transition-colors ${
                  isActive
                    ? 'bg-[#1ea7e1] text-[#111317] ring-2 ring-[#111317]'
                    : 'text-[#111317] hover:bg-[#e2f1f6]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <Link
          id={HEADER_BAG_TARGET_ID}
          key={`bag-btn-${itemCount}`}
          to="/bag"
          aria-label={`Shopping bag with ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
          className={`relative inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border-2 border-[#111317] bg-[#111317] px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#1ea7e1] hover:text-[#111317] ${
            itemCount > 0 ? 'animate-bag-bump' : ''
          }`}
        >
          {itemCount > 0 && (
            <span
              className="animate-bag-ring-burst pointer-events-none absolute inset-0 rounded-full border-2 border-[#1ea7e1]"
              aria-hidden="true"
            />
          )}
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span>Bag</span>
          <span
            className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
              itemCount > 0
                ? 'animate-bag-badge-pop bg-[#1ea7e1] text-[#111317]'
                : 'bg-white/20 text-white'
            }`}
            aria-hidden="true"
          >
            {itemCount}
          </span>
        </Link>
      </div>

      {/* Compact mobile navigation row (fits cleanly at 360px) */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-around gap-1 border-t border-neutral-200 bg-[#f2ebe0] px-2 py-1.5 sm:hidden"
      >
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `inline-flex min-h-8 items-center rounded-full px-3 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
                isActive
                  ? 'bg-[#111317] text-[#1ea7e1]'
                  : 'text-[#111317] hover:bg-[#fbf7f0]'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
