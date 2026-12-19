import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout.jsx';
import { BagPage } from './pages/BagPage.jsx';
import { CheckoutPage } from './pages/CheckoutPage.jsx';
import { CouponsPage } from './pages/CouponsPage.jsx';
import { ProductDetailPage } from './pages/ProductDetailPage.jsx';
import { ProductListingPage } from './pages/ProductListingPage.jsx';
import { SuccessPage } from './pages/SuccessPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<ProductListingPage />} />
          <Route path="/product/:productId" element={<ProductDetailPage />} />
          <Route path="/bag" element={<BagPage />} />
          <Route path="/coupons" element={<CouponsPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/success" element={<SuccessPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
