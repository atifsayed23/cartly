import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Footer } from './Footer.jsx';
import { Header } from './Header.jsx';

export function Layout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f6f8] text-[#111317]">
      <Header />
      {/* Brief diagonal cyan/ink slash wipe across route changes */}
      <div
        key={`slash-${pathname}`}
        className="diagonal-slash-overlay"
        aria-hidden="true"
      />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div key={pathname} className="page-diagonal-reveal">
          <Outlet />
        </div>
      </main>
      <Footer />
    </div>
  );
}
