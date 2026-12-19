import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Loader2,
  Lock,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AddressSection } from '../components/AddressSection.jsx';
import { PaymentSection } from '../components/PaymentSection.jsx';
import { PriceBreakdown } from '../components/PriceBreakdown.jsx';
import { useCart } from '../context/cartContext.js';
import {
  maskCardDisplay,
  UPI_APPS,
  validateCard,
  validateNetBanking,
  validateUpi,
} from '../utils/paymentValidation.js';
import { formatINR } from '../utils/pricing.js';

export function CheckoutPage() {
  const navigate = useNavigate();
  const {
    bag,
    totals,
    appliedCoupon,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    placeOrder,
    lastPaymentMethod,
    setLastPaymentMethod,
  } = useCart();

  // Derive active method safely so COD is never selected if total >= ₹5,000.
  const [chosenMethod, setChosenMethod] = useState(lastPaymentMethod || 'upi');
  const activeMethod = chosenMethod === 'cod' && !totals.codAvailable ? 'upi' : chosenMethod;

  const [upiApp, setUpiApp] = useState('gpay');
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [selectedBank, setSelectedBank] = useState('');
  const [touched, setTouched] = useState({});
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const submittingRef = useRef(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const upiValidation = useMemo(() => validateUpi(upiId, upiApp), [upiApp, upiId]);
  const cardValidation = useMemo(() => validateCard(card), [card]);
  const netBankingValidation = useMemo(() => validateNetBanking(selectedBank), [selectedBank]);

  const isPaymentValid = useMemo(() => {
    if (activeMethod === 'upi') return upiValidation.valid;
    if (activeMethod === 'card') return cardValidation.valid;
    if (activeMethod === 'netbanking') return netBankingValidation.valid;
    if (activeMethod === 'cod') return totals.codAvailable;
    return false;
  }, [
    activeMethod,
    cardValidation.valid,
    netBankingValidation.valid,
    totals.codAvailable,
    upiValidation.valid,
  ]);

  const canSubmit = Boolean(selectedAddress) && isPaymentValid && !isProcessing && bag.length > 0;

  function handleTouch(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function handleMethodChange(methodId) {
    setChosenMethod(methodId);
    setLastPaymentMethod(methodId);
    setPaymentError('');
  }

  function handleCardChange(field, value) {
    setCard((prev) => ({ ...prev, [field]: value }));
    if (paymentError) setPaymentError('');
  }

  function buildPaymentMeta() {
    if (activeMethod === 'upi') {
      const appName = UPI_APPS.find((a) => a.id === upiApp)?.name ?? 'UPI';
      return { paymentMethod: 'upi', paymentDetail: `${appName} (${upiId.trim()})` };
    }
    if (activeMethod === 'card') {
      return {
        paymentMethod: 'card',
        paymentDetail: maskCardDisplay(card.number, cardValidation.network),
      };
    }
    if (activeMethod === 'netbanking') {
      return {
        paymentMethod: 'netbanking',
        paymentDetail: `Net Banking · ${netBankingValidation.bank?.name ?? selectedBank}`,
      };
    }
    return { paymentMethod: 'cod', paymentDetail: 'Cash on Delivery' };
  }

  function handlePay() {
    if (!canSubmit || submittingRef.current) return;

    submittingRef.current = true;
    setIsProcessing(true);
    setPaymentError('');

    timerRef.current = setTimeout(() => {
      // Simulated failure path from Quickeee brief: fail@upi triggers retryable error.
      if (activeMethod === 'upi' && upiId.trim().toLowerCase() === 'fail@upi') {
        submittingRef.current = false;
        setIsProcessing(false);
        setPaymentError(
          'Payment failed for fail@upi (simulated bank decline). No money was deducted. Try another UPI ID or retry.'
        );
        return;
      }

      const { paymentMethod, paymentDetail } = buildPaymentMeta();
      placeOrder({
        paymentMethod,
        paymentDetail,
        address: selectedAddress,
      });

      submittingRef.current = false;
      setIsProcessing(false);
      navigate('/success', { replace: true });
    }, 1200);
  }

  const payButtonLabel =
    activeMethod === 'cod'
      ? `Place order · ${formatINR(totals.total)}`
      : `Pay ${formatINR(totals.total)}`;

  if (bag.length === 0) {
    return (
      <section className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
          <ShoppingBag className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-xl font-semibold text-neutral-900">Nothing to check out</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Add items to your bag before heading to checkout.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-neutral-900 px-6 text-sm font-semibold text-white hover:bg-neutral-800"
        >
          Browse products
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    );
  }

  return (
    <section aria-labelledby="checkout-heading" className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-orange-600">
            Step 04 &middot; Checkout &amp; Payment
          </p>
          <h1 id="checkout-heading" className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Checkout
          </h1>
        </div>
        <Link
          to="/bag"
          className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-neutral-700 hover:text-neutral-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to bag
        </Link>
      </div>

      {/* Collapsible mobile order summary */}
      <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((prev) => !prev)}
          aria-expanded={mobileSummaryOpen}
          className="flex min-h-14 w-full cursor-pointer items-center justify-between px-4 text-left text-sm font-semibold text-neutral-900"
        >
          <span className="inline-flex items-center gap-2">
            Order summary ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})
            {mobileSummaryOpen ? (
              <ChevronUp className="h-4 w-4 text-neutral-500" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-neutral-500" aria-hidden="true" />
            )}
          </span>
          <span className="text-base font-bold">{formatINR(totals.total)}</span>
        </button>

        {mobileSummaryOpen && (
          <div className="space-y-4 border-t border-neutral-200 p-4">
            <ul className="space-y-2.5">
              {bag.map((item) => (
                <li key={item.key} className="flex items-center gap-3 text-xs">
                  <img
                    src={item.image}
                    alt={`${item.brand} ${item.name}`}
                    className="h-12 w-10 shrink-0 rounded-lg bg-neutral-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-neutral-900">{item.name}</p>
                    <p className="text-neutral-500">
                      {item.variant} &times; {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold text-neutral-900">
                    {formatINR(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
            <PriceBreakdown totals={totals} appliedCoupon={appliedCoupon} title="Payment summary" />
          </div>
        )}
      </div>

      {/* Simulated payment error banner */}
      {paymentError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
            <p>{paymentError}</p>
          </div>
          <button
            type="button"
            onClick={handlePay}
            disabled={!canSubmit}
            className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-red-700 px-4 text-xs font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-5">
          <AddressSection
            addresses={addresses}
            selectedAddress={selectedAddress}
            onSelectAddress={selectAddress}
            onAddAddress={addAddress}
          />

          <PaymentSection
            activeMethod={activeMethod}
            onMethodChange={handleMethodChange}
            codAvailable={totals.codAvailable}
            upiApp={upiApp}
            onUpiAppChange={(appId) => {
              setUpiApp(appId);
              if (paymentError) setPaymentError('');
            }}
            upiId={upiId}
            onUpiIdChange={(value) => {
              setUpiId(value);
              if (paymentError) setPaymentError('');
            }}
            upiValidation={upiValidation}
            card={card}
            onCardChange={handleCardChange}
            cardValidation={cardValidation}
            selectedBank={selectedBank}
            onBankChange={(code) => {
              setSelectedBank(code);
              setTouched((prev) => ({ ...prev, bank: true }));
              if (paymentError) setPaymentError('');
            }}
            netBankingValidation={netBankingValidation}
            touched={touched}
            onTouch={handleTouch}
          />
        </div>

        {/* Desktop sticky side panel */}
        <aside className="hidden space-y-4 lg:sticky lg:top-24 lg:block">
          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-neutral-900">Order items</h2>
              <Link to="/bag" className="text-xs font-semibold text-orange-700 hover:underline">
                Edit bag
              </Link>
            </div>
            <ul className="mt-3 max-h-60 space-y-3 overflow-y-auto pr-1">
              {bag.map((item) => (
                <li key={item.key} className="flex items-center gap-3 text-sm">
                  <img
                    src={item.image}
                    alt={`${item.brand} ${item.name}`}
                    className="h-14 w-12 shrink-0 rounded-lg bg-neutral-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-neutral-900">{item.name}</p>
                    <p className="text-xs text-neutral-500">
                      {item.variant} &times; {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 font-semibold text-neutral-900">
                    {formatINR(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <PriceBreakdown totals={totals} appliedCoupon={appliedCoupon} title="Order summary" />

          <button
            type="button"
            onClick={handlePay}
            disabled={!canSubmit}
            aria-busy={isProcessing}
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-600"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Processing payment…
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                {payButtonLabel}
              </>
            )}
          </button>

          {!selectedAddress && (
            <p className="text-center text-xs font-medium text-red-700">
              Add or select a delivery address to continue.
            </p>
          )}
        </aside>
      </div>

      {/* Mobile sticky bottom Pay bar (stops cleanly above Footer) */}
      <div className="sticky right-0 bottom-0 left-0 z-20 -mx-4 mt-6 border-t border-neutral-200 bg-white/95 p-3 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] backdrop-blur sm:-mx-6 lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-neutral-500">
              Total payable
            </p>
            <p className="text-lg font-bold text-neutral-900">{formatINR(totals.total)}</p>
          </div>
          <button
            type="button"
            onClick={handlePay}
            disabled={!canSubmit}
            aria-busy={isProcessing}
            className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-neutral-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-600"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Processing…
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                {payButtonLabel}
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
