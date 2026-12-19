import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout.jsx';
import { BagPage } from './pages/BagPage.jsx';
import { CheckoutPage } from './pages/CheckoutPage.jsx';
import { CouponsPage } from './pages/CouponsPage.jsx';
import { ProductListingPage } from './pages/ProductListingPage.jsx';

function StepPlaceholder({ step, title }) {
  return (
    <section className="rounded-2xl border border-dashed border-neutral-300 bg-white p-8 text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">Step {step}</p>
      <h1 className="mt-2 text-2xl font-bold text-neutral-900">{title}</h1>
      <p className="mt-2 text-sm text-neutral-600">
        This screen will be implemented in an upcoming step.
      </p>
      <Link
        to="/"
        className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-neutral-900 px-5 text-sm font-semibold text-white hover:bg-neutral-800"
      >
        Back to shopping
      </Link>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<ProductListingPage />} />
          <Route path="/bag" element={<BagPage />} />
          <Route path="/coupons" element={<CouponsPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/success" element={<StepPlaceholder step="05" title="Order Confirmed" />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
