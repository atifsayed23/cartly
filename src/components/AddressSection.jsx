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
    <div className="border-2 border-[#111317] bg-[#fbf7f0] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-base font-bold uppercase tracking-wide text-[#111317]">
          <MapPin className="h-4 w-4 text-[#0b6f9d]" aria-hidden="true" />
          Delivery address
        </h2>

        {mode === 'summary' && selectedAddress && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode('select')}
              className="inline-flex min-h-9 cursor-pointer items-center rounded-full border border-[#111317] bg-[#fbf7f0] px-3.5 text-xs font-bold uppercase tracking-wider text-[#111317] hover:bg-[#e2f1f6]"
            >
              Change
            </button>
            <button
              type="button"
              onClick={() => {
                setErrors({});
                setMode('new');
              }}
              className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-[#111317] bg-[#fbf7f0] px-3.5 text-xs font-bold uppercase tracking-wider text-[#111317] hover:bg-[#e2f1f6]"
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
            className="inline-flex min-h-9 cursor-pointer items-center rounded-full px-3 text-xs font-bold uppercase tracking-wider text-neutral-600 hover:bg-[#e8e0d2] hover:text-[#111317]"
          >
            Cancel
          </button>
        )}
      </div>

      {mode === 'summary' && selectedAddress && (
        <div className="mt-4 border-l-4 border-[#1ea7e1] bg-[#f2ebe0] p-4 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-[#111317]">{selectedAddress.fullName}</span>
            <span className="bg-[#111317] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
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
          <p className="mt-1 font-mono text-xs font-medium text-neutral-600">
            +91 {selectedAddress.phone}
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
                className={`flex w-full cursor-pointer items-start justify-between gap-3 border-2 p-4 text-left text-sm transition-colors ${
                  isSelected
                    ? 'border-[#111317] bg-[#e2f1f6]'
                    : 'border-neutral-200 bg-[#fbf7f0] hover:border-[#111317]'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-[#111317]">{addr.fullName}</span>
                    <span className="bg-[#111317] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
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
                  <p className="mt-1 font-mono text-xs text-neutral-600">+91 {addr.phone}</p>
                </div>
                <span
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                    isSelected
                      ? 'border-[#111317] bg-[#1ea7e1] text-[#111317]'
                      : 'border-neutral-300 bg-[#fbf7f0]'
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
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 border-2 border-dashed border-[#111317] bg-[#f2ebe0] px-4 text-xs font-bold uppercase tracking-wider text-[#111317] hover:bg-[#e2f1f6]"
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
                className={`min-h-9 cursor-pointer rounded-full border-2 px-4 text-xs font-bold uppercase tracking-wider ${
                  form.label === label
                    ? 'border-[#111317] bg-[#1ea7e1] text-[#111317]'
                    : 'border-neutral-300 bg-[#fbf7f0] text-[#111317] hover:border-[#111317]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="addr-name" className="mb-1 block text-xs font-semibold text-[#111317]">
                Full name *
              </label>
              <input
                id="addr-name"
                type="text"
                value={form.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                aria-invalid={Boolean(errors.fullName)}
                className={`min-h-11 w-full border px-3 text-sm ${
                  errors.fullName ? 'border-red-600' : 'border-neutral-300 focus:border-[#111317]'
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
              <label htmlFor="addr-phone" className="mb-1 block text-xs font-semibold text-[#111317]">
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
                className={`min-h-11 w-full border px-3 text-sm ${
                  errors.phone ? 'border-red-600' : 'border-neutral-300 focus:border-[#111317]'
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
            <label htmlFor="addr-line1" className="mb-1 block text-xs font-semibold text-[#111317]">
              House / Flat, Building &amp; Street *
            </label>
            <input
              id="addr-line1"
              type="text"
              value={form.line1}
              onChange={(e) => updateField('line1', e.target.value)}
              aria-invalid={Boolean(errors.line1)}
              className={`min-h-11 w-full border px-3 text-sm ${
                errors.line1 ? 'border-red-600' : 'border-neutral-300 focus:border-[#111317]'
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
            <label htmlFor="addr-line2" className="mb-1 block text-xs font-semibold text-[#111317]">
              Landmark (optional)
            </label>
            <input
              id="addr-line2"
              type="text"
              value={form.line2}
              onChange={(e) => updateField('line2', e.target.value)}
              className="min-h-11 w-full border border-neutral-300 px-3 text-sm focus:border-[#111317]"
              placeholder="Opposite City Park"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="addr-city" className="mb-1 block text-xs font-semibold text-[#111317]">
                City *
              </label>
              <input
                id="addr-city"
                type="text"
                value={form.city}
                onChange={(e) => updateField('city', e.target.value)}
                aria-invalid={Boolean(errors.city)}
                className={`min-h-11 w-full border px-3 text-sm ${
                  errors.city ? 'border-red-600' : 'border-neutral-300 focus:border-[#111317]'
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
              <label htmlFor="addr-state" className="mb-1 block text-xs font-semibold text-[#111317]">
                State *
              </label>
              <input
                id="addr-state"
                type="text"
                value={form.state}
                onChange={(e) => updateField('state', e.target.value)}
                aria-invalid={Boolean(errors.state)}
                className={`min-h-11 w-full border px-3 text-sm ${
                  errors.state ? 'border-red-600' : 'border-neutral-300 focus:border-[#111317]'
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
              <label htmlFor="addr-pin" className="mb-1 block text-xs font-semibold text-[#111317]">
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
                className={`min-h-11 w-full border px-3 text-sm ${
                  errors.pincode ? 'border-red-600' : 'border-neutral-300 focus:border-[#111317]'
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
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full border-2 border-[#111317] bg-[#111317] px-6 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#1ea7e1] hover:text-[#111317] sm:w-auto"
          >
            Save &amp; deliver here
          </button>
        </form>
      )}
    </div>
  );
}
