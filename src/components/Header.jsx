import { CreditCard, Home, PackageCheck, ShoppingBag, TicketPercent } from 'lucide-react';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCart } from '../context/cartContext.js';
import { HEADER_BAG_TARGET_ID } from '../utils/flyToBag.js';
import { BrandMark } from './BrandMark.jsx';

function getActiveNavKey(pathname) {
  if (pathname === '/' || pathname.startsWith('/product/')) return '/';
  if (pathname.startsWith('/coupons')) return '/coupons';
  if (pathname.startsWith('/checkout')) return '/checkout';
  if (pathname.startsWith('/success')) return '/success';
  return null;
}

function NotchDockNav({ items, compact = false, ariaLabel }) {
  const { pathname } = useLocation();
  const activeKey = getActiveNavKey(pathname);
  const containerRef = useRef(null);
  const itemRefs = useRef(new Map());
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false, ready: false });

  const measure = useCallback(() => {
    const activeEl = activeKey ? itemRefs.current.get(activeKey) : null;
    if (!activeEl || !containerRef.current) {
      setIndicator((prev) => ({ ...prev, visible: false, ready: true }));
      return;
    }
    setIndicator({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      visible: true,
      ready: true,
    });
  }, [activeKey]);

  useLayoutEffect(() => {
    measure();
  }, [measure, items.length]);

  useEffect(() => {
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  const setItemRef = useCallback((to) => (el) => {
    if (el) itemRefs.current.set(to, el);
    else itemRefs.current.delete(to);
  }, []);

  return (
    <nav
      aria-label={ariaLabel}
      className={compact ? 'flex justify-center px-2 sm:hidden' : 'hidden self-start sm:flex'}
    >
      <div
        ref={containerRef}
        className={`relative flex items-center bg-[#111317] border-x-2 border-b-2 border-[#111317] ${
          compact
            ? 'max-w-full gap-0.5 rounded-b-[20px] px-2 pt-1 pb-1.5 shadow-[0_4px_0_0_#1ea7e1]'
            : 'gap-1 rounded-b-[24px] px-2.5 pt-2 pb-2.5 shadow-[0_6px_0_0_#1ea7e1]'
        }`}
      >
        {/* Concave notch ears */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 bg-[#111317] ${
            compact ? '-left-2.5 h-2.5 w-2.5' : '-left-3 h-3 w-3'
          }`}
          style={{
            WebkitMaskImage: compact
              ? 'radial-gradient(circle at 0% 100%, transparent 10px, #000 10.5px)'
              : 'radial-gradient(circle at 0% 100%, transparent 12px, #000 12.5px)',
            maskImage: compact
              ? 'radial-gradient(circle at 0% 100%, transparent 10px, #000 10.5px)'
              : 'radial-gradient(circle at 0% 100%, transparent 12px, #000 12.5px)',
          }}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 bg-[#111317] ${
            compact ? '-right-2.5 h-2.5 w-2.5' : '-right-3 h-3 w-3'
          }`}
          style={{
            WebkitMaskImage: compact
              ? 'radial-gradient(circle at 100% 100%, transparent 10px, #000 10.5px)'
              : 'radial-gradient(circle at 100% 100%, transparent 12px, #000 12.5px)',
            maskImage: compact
              ? 'radial-gradient(circle at 100% 100%, transparent 10px, #000 10.5px)'
              : 'radial-gradient(circle at 100% 100%, transparent 12px, #000 12.5px)',
          }}
        />

        {/* Smooth jumping active cyan pill */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute left-0 rounded-full bg-[#1ea7e1] shadow-sm will-change-transform motion-reduce:transition-none ${
            compact ? 'top-1 bottom-1.5' : 'top-2 bottom-2.5'
          } ${
            indicator.ready
              ? 'transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.34,1.35,0.64,1)]'
              : ''
          }`}
          style={{
            transform: `translate3d(${indicator.left}px, 0, 0)`,
            width: `${indicator.width}px`,
            opacity: indicator.visible ? 1 : 0,
          }}
        />

        {items.map((item) => {
          const Icon = item.icon;
          const isCurrent = activeKey === item.to;
          return (
            <NavLink
              key={item.to}
              ref={setItemRef(item.to)}
              to={item.to}
              end={item.end}
              className={`group relative z-10 inline-flex items-center rounded-full font-bold uppercase tracking-wider transition-colors duration-300 focus-visible:outline-[#1ea7e1] ${
                compact
                  ? 'min-h-8 gap-1 px-2.5 font-mono text-[10px]'
                  : 'min-h-9 gap-1.5 px-3.5 text-xs'
              } ${
                isCurrent
                  ? 'text-[#111317]'
                  : 'text-[#fbf7f0]/85 hover:text-white'
              }`}
            >
              <Icon
                className={`shrink-0 transition-transform duration-300 ${
                  compact ? 'h-3 w-3' : 'h-3.5 w-3.5'
                } ${
                  isCurrent
                    ? 'scale-110'
                    : 'group-hover:-translate-y-0.5'
                }`}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

export function Header() {
  const { itemCount, latestOrder } = useCart();

  const navItems = useMemo(
    () => [
      { to: '/', label: 'Home', icon: Home, end: true },
      { to: '/coupons', label: 'Coupons', icon: TicketPercent },
      { to: '/checkout', label: 'Checkout', icon: CreditCard },
      ...(latestOrder ? [{ to: '/success', label: 'Order', icon: PackageCheck }] : []),
    ],
    [latestOrder]
  );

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
          <NotchDockNav items={navItems} ariaLabel="Primary" />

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
      <NotchDockNav items={navItems} compact ariaLabel="Mobile navigation" />
    </header>
  );
}
