import { Check, MapPin, Plus } from 'lucide-react';
import { useState } from 'react';
import { validateAddress } from '../utils/paymentValidation.js';

const EMPTY_FORM = {
  label: 'Home',
  fullName: '',
  phone: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  pincode: '',
};

export function AddressSection({
  addresses,
  selectedAddress,
  onSelectAddress,
  onAddAddress,
}) {
  const [mode, setMode] = useState(selectedAddress ? 'summary' : 'new');
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  }

  function handleSaveNew(e) {
    e.preventDefault();
    const validation = validateAddress(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    onAddAddress({
      ...form,
      phone: form.phone.replace(/\D/g, ''),
      pincode: form.pincode.replace(/\D/g, ''),
    });
    setForm(EMPTY_FORM);
    setErrors({});
    setMode('summary');
  }

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-semibold text-neutral-900">
          <MapPin className="h-4 w-4 text-orange-600" aria-hidden="true" />
          Delivery address
        </h2>

        {mode === 'summary' && selectedAddress && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('select')}
              className="inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-neutral-800 hover:border-neutral-900"
            >
              Change
            </button>
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setMode('new');
              }}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-3 text-xs font-semibold text-neutral-800 hover:border-neutral-900"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add new
            </button>
          </div>
        )}

        {mode !== 'summary' && selectedAddress && (
          <button
            type="button"
            onClick={() => {
              setErrors({});
              setMode('summary');
            }}
            className="inline-flex min-h-9 cursor-pointer items-center rounded-lg px-2.5 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
          >
            Cancel
          </button>
        )}
      </div>

      {mode === 'summary' && selectedAddress && (
        <div className="mt-4 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-neutral-900">{selectedAddress.fullName}</span>
            <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-[11px] font-semibold text-neutral-700">
              {selectedAddress.label}
            </span>
          </div>
          <p className="mt-1 text-neutral-700">
            {selectedAddress.line1}
            {selectedAddress.line2 ? `, ${selectedAddress.line2}` : ''}
          </p>
          <p className="text-neutral-700">
            {selectedAddress.city}, {selectedAddress.state} – {selectedAddress.pincode}
          </p>
          <p className="mt-1 text-xs font-medium text-neutral-600">
            Phone: +91 {selectedAddress.phone}
          </p>
        </div>
      )}

      {mode === 'select' && (
        <div className="mt-4 space-y-3" role="radiogroup" aria-label="Choose a delivery address">
          {addresses.map((addr) => {
            const isSelected = addr.id === selectedAddress?.id;
            return (
              <button
                key={addr.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => {
                  onSelectAddress(addr.id);
                  setMode('summary');
                }}
                className={`flex w-full cursor-pointer items-start justify-between gap-3 rounded-xl border p-4 text-left text-sm transition-colors ${
                  isSelected
                    ? 'border-neutral-900 bg-neutral-50'
                    : 'border-neutral-200 bg-white hover:border-neutral-400'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-neutral-900">{addr.fullName}</span>
                    <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-[11px] font-semibold text-neutral-700">
                      {addr.label}
                    </span>
                  </div>
                  <p className="mt-1 text-neutral-700">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ''}
                  </p>
                  <p className="text-neutral-700">
                    {addr.city}, {addr.state} – {addr.pincode}
                  </p>
                  <p className="mt-1 text-xs text-neutral-600">+91 {addr.phone}</p>
                </div>
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    isSelected
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-300 bg-white'
                  }`}
                  aria-hidden="true"
                >
                  {isSelected && <Check className="h-3 w-3" />}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setErrors({});
              setMode('new');
            }}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 bg-neutral-50 px-4 text-sm font-semibold text-neutral-800 hover:border-neutral-900 hover:bg-neutral-100"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add a new address
          </button>
        </div>
      )}

      {mode === 'new' && (
        <form onSubmit={handleSaveNew} noValidate className="mt-4 space-y-3.5">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Address label">
            {['Home', 'Work', 'Other'].map((label) => (
              <button
                key={label}
                type="button"
                aria-pressed={form.label === label}
                onClick={() => updateField('label', label)}
                className={`min-h-9 cursor-pointer rounded-full border px-3.5 text-xs font-semibold ${
                  form.label === label
                    ? 'border-neutral-900 bg-neutral-900 text-white'
                    : 'border-neutral-300 bg-white text-neutral-800 hover:border-neutral-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="addr-name" className="mb-1 block text-xs font-semibold text-neutral-700">
                Full name *
              </label>
              <input
                id="addr-name"
                type="text"
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                aria-invalid={Boolean(errors.fullName)}
                className={`min-h-11 w-full rounded-xl border px-3 text-sm ${
                  errors.fullName ? 'border-red-500' : 'border-neutral-300'
                }`}
                placeholder="e.g. Aarav Sharma"
              />
              {errors.fullName && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="addr-phone" className="mb-1 block text-xs font-semibold text-neutral-700">
                Mobile number *
              </label>
              <input
                id="addr-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={form.phone}
                onChange={(e) => updateField('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                aria-invalid={Boolean(errors.phone)}
                className={`min-h-11 w-full rounded-xl border px-3 text-sm ${
                  errors.phone ? 'border-red-500' : 'border-neutral-300'
                }`}
                placeholder="10-digit mobile number"
              />
              {errors.phone && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.phone}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="addr-line1" className="mb-1 block text-xs font-semibold text-neutral-700">
              House / Flat, Building &amp; Street *
            </label>
            <input
              id="addr-line1"
              type="text"
              value={form.line1}
              onChange={(e) => updateField('line1', e.target.value)}
              aria-invalid={Boolean(errors.line1)}
              className={`min-h-11 w-full rounded-xl border px-3 text-sm ${
                errors.line1 ? 'border-red-500' : 'border-neutral-300'
              }`}
              placeholder="Flat 12B, Horizon Apartments, MG Road"
            />
            {errors.line1 && (
              <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                {errors.line1}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="addr-line2" className="mb-1 block text-xs font-semibold text-neutral-700">
              Landmark (optional)
            </label>
            <input
              id="addr-line2"
              type="text"
              value={form.line2}
              onChange={(e) => updateField('line2', e.target.value)}
              className="min-h-11 w-full rounded-xl border border-neutral-300 px-3 text-sm"
              placeholder="Opposite City Park"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="addr-city" className="mb-1 block text-xs font-semibold text-neutral-700">
                City *
              </label>
              <input
                id="addr-city"
                type="text"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                aria-invalid={Boolean(errors.city)}
                className={`min-h-11 w-full rounded-xl border px-3 text-sm ${
                  errors.city ? 'border-red-500' : 'border-neutral-300'
                }`}
                placeholder="Pune"
              />
              {errors.city && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.city}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="addr-state" className="mb-1 block text-xs font-semibold text-neutral-700">
                State *
              </label>
              <input
                id="addr-state"
                type="text"
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
                aria-invalid={Boolean(errors.state)}
                className={`min-h-11 w-full rounded-xl border px-3 text-sm ${
                  errors.state ? 'border-red-500' : 'border-neutral-300'
                }`}
                placeholder="Maharashtra"
              />
              {errors.state && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.state}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="addr-pin" className="mb-1 block text-xs font-semibold text-neutral-700">
                Pincode *
              </label>
              <input
                id="addr-pin"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={form.pincode}
                onChange={(e) =>
                  updateField('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                aria-invalid={Boolean(errors.pincode)}
                className={`min-h-11 w-full rounded-xl border px-3 text-sm ${
                  errors.pincode ? 'border-red-500' : 'border-neutral-300'
                }`}
                placeholder="411001"
              />
              {errors.pincode && (
                <p role="alert" className="mt-1 text-xs font-medium text-red-700">
                  {errors.pincode}
                </p>
              )}
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-neutral-900 px-5 text-sm font-semibold text-white hover:bg-neutral-800 sm:w-auto"
          >
            Save &amp; deliver here
          </button>
        </form>
      )}
    </div>
  );
}
