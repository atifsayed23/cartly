import { CreditCard, Home, PackageCheck, ShoppingBag, TicketPercent } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/cartContext.js';
import { HEADER_BAG_TARGET_ID } from '../utils/flyToBag.js';
import { BrandMark } from './BrandMark.jsx';

export function Header() {
  const { itemCount, latestOrder } = useCart();

  const navItems = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/coupons', label: 'Coupons', icon: TicketPercent },
    { to: '/checkout', label: 'Checkout', icon: CreditCard },
    ...(latestOrder ? [{ to: '/success', label: 'Order', icon: PackageCheck }] : []),
  ];

  return (
    <header className="sticky top-0 z-30">
      {/* Top electric-cyan accent hairline */}
      <div className="h-1 w-full bg-[#1ea7e1]" aria-hidden="true" />

      <div className="border-b-2 border-[#111317] bg-[#fbf7f0]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-start justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Left: Brand mark */}
          <Link
            to="/"
            className="inline-flex h-16 shrink-0 items-center gap-2.5 pr-1 text-[#111317]"
          >
            <BrandMark className="h-8 w-8 shrink-0" />
            <span
              className="text-2xl font-black uppercase tracking-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Cartly
            </span>
          </Link>

          {/* Center: Top-hanging Notch Dock (Desktop & Tablet) */}
          <nav
            aria-label="Primary"
            className="hidden self-start sm:flex"
          >
            <div className="relative flex items-center gap-1 rounded-b-[24px] border-x-2 border-b-2 border-[#111317] bg-[#111317] px-2.5 pt-2 pb-2.5 shadow-[0_6px_0_0_#1ea7e1]">
              {/* Left & right subtle concave notch ears */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 -left-3 h-3 w-3 bg-[#111317]"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(circle at 0% 100%, transparent 12px, #000 12.5px)',
                  maskImage:
                    'radial-gradient(circle at 0% 100%, transparent 12px, #000 12.5px)',
                }}
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 -right-3 h-3 w-3 bg-[#111317]"
                style={{
                  WebkitMaskImage:
                    'radial-gradient(circle at 100% 100%, transparent 12px, #000 12.5px)',
                  maskImage:
                    'radial-gradient(circle at 100% 100%, transparent 12px, #000 12.5px)',
                }}
              />

              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `group inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold uppercase tracking-wider transition-all duration-200 focus-visible:outline-[#1ea7e1] ${
                        isActive
                          ? 'bg-[#1ea7e1] text-[#111317] shadow-sm'
                          : 'text-[#fbf7f0]/85 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    <Icon
                      className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>
          </nav>

          {/* Right: Live Bag Pill (target for fly-to-bag animation) */}
          <div className="flex h-16 shrink-0 items-center">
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
        </div>
      </div>

      {/* Mobile centered notch dock hanging cleanly beneath the bar (360px-safe) */}
      <nav
        aria-label="Mobile navigation"
        className="flex justify-center px-2 sm:hidden"
      >
        <div className="relative flex max-w-full items-center gap-0.5 rounded-b-[20px] border-x-2 border-b-2 border-[#111317] bg-[#111317] px-2 pt-1 pb-1.5 shadow-[0_4px_0_0_#1ea7e1]">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 -left-2.5 h-2.5 w-2.5 bg-[#111317]"
            style={{
              WebkitMaskImage:
                'radial-gradient(circle at 0% 100%, transparent 10px, #000 10.5px)',
              maskImage:
                'radial-gradient(circle at 0% 100%, transparent 10px, #000 10.5px)',
            }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-0 -right-2.5 h-2.5 w-2.5 bg-[#111317]"
            style={{
              WebkitMaskImage:
                'radial-gradient(circle at 100% 100%, transparent 10px, #000 10.5px)',
              maskImage:
                'radial-gradient(circle at 100% 100%, transparent 10px, #000 10.5px)',
            }}
          />
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors focus-visible:outline-[#1ea7e1] ${
                    isActive
                      ? 'bg-[#1ea7e1] text-[#111317]'
                      : 'text-[#fbf7f0]/85 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
