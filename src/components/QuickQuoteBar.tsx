import React, { useMemo, useState } from 'react';
import { Check, Mail, MessageSquare, Zap } from 'lucide-react';
import { QUICK_QUOTE_OPTIONS, type ProductLine } from '../data/catalog';
import { buildMailtoHref, buildWhatsAppHref } from '../utils/rfqDispatch';

interface QuickQuoteBarProps {
  products: ProductLine[];
  onSendToFormalRfq: (summary: string) => void;
}

export const QuickQuoteBar: React.FC<QuickQuoteBarProps> = ({ products, onSendToFormalRfq }) => {
  const materialOptions = useMemo(() => {
    const customNames = products
      .filter((p) => p.isCustom)
      .map((p) => `${p.name} (${p.standard})`);
    return [...QUICK_QUOTE_OPTIONS, ...customNames];
  }, [products]);

  const [material, setMaterial] = useState<string>(QUICK_QUOTE_OPTIONS[0]);
  const [dimensions, setDimensions] = useState('');
  const [quantity, setQuantity] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loggedRef, setLoggedRef] = useState<string | null>(null);

  const summaryLine = useMemo(() => {
    return [
      `Material: ${material}`,
      dimensions.trim() ? `Dimensions/Schedule: ${dimensions.trim()}` : null,
      quantity.trim() ? `Quantity: ${quantity.trim()}` : null,
      contact.trim() ? `Buyer Contact: ${contact.trim()}` : null,
    ]
      .filter(Boolean)
      .join(' | ');
  }, [material, dimensions, quantity, contact]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!contact.trim()) {
      setError('Enter a phone number or email address so our trade desk can respond.');
      return;
    }

    const cleanContact = contact.trim();
    const looksLikeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanContact);
    const digitsOnly = cleanContact.replace(/\D/g, '');
    const looksLikePhone = digitsOnly.length >= 7;

    if (!looksLikeEmail && !looksLikePhone) {
      setError('Please provide a valid phone number or work email address.');
      return;
    }

    const refCode = `KB-QQ-${String(Math.floor(1000 + Math.random() * 9000))}`;
    setLoggedRef(refCode);
  };

  const handleReset = () => {
    setLoggedRef(null);
    setDimensions('');
    setQuantity('');
    setContact('');
    setError(null);
  };

  const mailtoHref = buildMailtoHref({
    referenceCode: loggedRef || undefined,
    boq: summaryLine,
  });

  const whatsappHref = buildWhatsAppHref({
    referenceCode: loggedRef || undefined,
    boq: summaryLine,
  });

  return (
    <section id="quick-quote" className="max-w-7xl mx-auto px-6 lg:px-12 mt-6 lg:-mt-8 relative z-20">
      <div className="bg-surface-container-lowest border border-outline-variant">
        <div className="lg:hidden bg-surface-container-low border-b border-outline-variant px-4 py-2 text-xs font-semibold tracking-wider text-on-surface-variant flex items-center justify-between">
          <span>FAST-TRACK RFQ</span>
          <span>MILL DISPATCH</span>
        </div>

        {loggedRef ? (
          <div className="p-4 lg:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-surface-container-low">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-9 h-9 bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                <Check className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-sm font-bold text-primary">
                  Quick Quote Prepared <span className="tabular-nums text-secondary">({loggedRef})</span>
                </div>
                <div className="text-xs text-on-surface-variant mt-0.5">
                  {material}
                  {dimensions.trim() ? ` · ${dimensions.trim()}` : ''}
                  {quantity.trim() ? ` · ${quantity.trim()}` : ''} — Send directly via Email or WhatsApp:
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <a
                href={mailtoHref}
                className="px-3.5 py-2 min-h-[40px] bg-primary-container text-on-primary text-xs font-semibold hover:bg-secondary transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Send Email</span>
              </a>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 min-h-[40px] bg-secondary text-on-secondary text-xs font-semibold hover:bg-primary-container transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Send WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => onSendToFormalRfq(summaryLine)}
                className="px-3.5 py-2 min-h-[40px] border border-secondary text-secondary bg-surface-container-lowest text-xs font-semibold hover:bg-surface-container transition-colors whitespace-nowrap cursor-pointer"
              >
                Full BOQ
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-3.5 py-2 min-h-[40px] border border-outline-variant text-on-surface-variant bg-surface-container-lowest text-xs font-semibold hover:text-primary transition-colors whitespace-nowrap cursor-pointer"
              >
                Reset
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-4 lg:p-5" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-3">
                <label
                  htmlFor="qq-material"
                  className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1"
                >
                  MATERIAL &amp; GRADE
                </label>
                <select
                  id="qq-material"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary"
                >
                  {materialOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label
                  htmlFor="qq-dimensions"
                  className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1"
                >
                  DIMENSIONS / SCHEDULE
                </label>
                <input
                  id="qq-dimensions"
                  type="text"
                  value={dimensions}
                  onChange={(e) => setDimensions(e.target.value)}
                  placeholder="e.g. 2 inch NB, Sch 40S"
                  className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary placeholder:text-outline"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="qq-qty"
                  className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1"
                >
                  QUANTITY
                </label>
                <input
                  id="qq-qty"
                  type="text"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="e.g. 500 kg / 40 pcs"
                  className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary placeholder:text-outline"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="qq-contact"
                  className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1"
                >
                  PHONE / EMAIL
                </label>
                <input
                  id="qq-contact"
                  type="text"
                  value={contact}
                  onChange={(e) => {
                    setContact(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="procurement@co.com"
                  aria-invalid={Boolean(error)}
                  className={`w-full h-11 bg-surface-container-lowest border text-sm text-primary px-3 focus:outline-none focus:border-secondary placeholder:text-outline ${
                    error ? 'border-error' : 'border-outline-variant'
                  }`}
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full h-11 bg-secondary text-on-secondary text-sm font-semibold hover:bg-primary-container transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <span>Quick Quote</span>
                  <Zap className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-2.5 text-xs font-semibold text-error">
                {error}
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
};
