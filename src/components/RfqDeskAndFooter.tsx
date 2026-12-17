import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { recordRfqInFirestore } from '../services/catalogService';
import {
  buildMailtoHref,
  buildWhatsAppHref,
  formatRfqMessage,
  triggerMailtoDispatch,
} from '../utils/rfqDispatch';

interface RfqDeskAndFooterProps {
  prefillBoq: string;
  onClearPrefill: () => void;
  onNavigate: (sectionId: string) => void;
}

export const RfqDeskAndFooter: React.FC<RfqDeskAndFooterProps> = ({
  prefillBoq,
  onClearPrefill,
  onNavigate,
}) => {
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [boq, setBoq] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);

  useEffect(() => {
    if (prefillBoq) {
      setBoq((prev) => {
        if (!prev.trim()) return prefillBoq;
        if (prev.includes(prefillBoq)) return prev;
        return `${prev.trim()}\n${prefillBoq}`;
      });
      setSubmittedRef(null);
      onClearPrefill();
    }
  }, [prefillBoq, onClearPrefill]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && policyOpen) {
        setPolicyOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [policyOpen]);

  const validateAndPrepare = (): string | null => {
    setFormError(null);
    if (!name.trim()) {
      setFormError('Please enter your full name.');
      return null;
    }

    const emailTrimmed = email.trim();
    const phoneTrimmed = phone.trim();
    if (!emailTrimmed && !phoneTrimmed) {
      setFormError('Provide either an email address or a phone / WhatsApp number.');
      return null;
    }

    if (emailTrimmed && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setFormError('Please enter a valid work email address.');
      return null;
    }

    if (!boq.trim()) {
      setFormError('Please describe the alloy grades, sizes, or quantities required.');
      return null;
    }

    return `KB-RFQ-${String(Math.floor(10000 + Math.random() * 90000))}`;
  };

  const handleDispatch = (channel: 'email' | 'whatsapp' | 'both') => {
    const refId = validateAndPrepare();
    if (!refId) return;

    const payload = {
      referenceCode: refId,
      name: name.trim(),
      company: company.trim(),
      email: email.trim(),
      phone: phone.trim(),
      boq: boq.trim(),
    };

    void recordRfqInFirestore({
      referenceCode: refId,
      name: payload.name,
      company: payload.company,
      email: payload.email,
      phone: payload.phone,
      boq: payload.boq,
      channel,
    }).catch(() => {
      // Non-blocking archival if signed out or offline
    });

    setSubmittedRef(refId);

    if (channel === 'email' || channel === 'both') {
      triggerMailtoDispatch(payload);
    }

    if (channel === 'whatsapp') {
      const link = document.createElement('a');
      link.href = buildWhatsAppHref(payload);
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleDispatch('both');
  };

  const handleCopySummary = async () => {
    const summary = formatRfqMessage({
      referenceCode: submittedRef || undefined,
      name: name.trim(),
      company: company.trim(),
      email: email.trim(),
      phone: phone.trim(),
      boq: boq.trim(),
    });
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard blocked in restricted frames
    }
  };

  const handleReset = () => {
    setSubmittedRef(null);
    setName('');
    setCompany('');
    setEmail('');
    setPhone('');
    setBoq('');
    setFormError(null);
  };

  const currentPayload = {
    referenceCode: submittedRef || undefined,
    name: name.trim(),
    company: company.trim(),
    email: email.trim(),
    phone: phone.trim(),
    boq: boq.trim(),
  };

  return (
    <>
      {/* 12. CONTACT / RFQ DESK */}
      <section
        id="rfq-desk"
        className="bg-surface-container-low border-t border-outline-variant py-14 lg:py-16"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Form Card */}
            <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant p-6 lg:p-8">
              <div className="text-xs font-bold tracking-[0.15em] text-secondary mb-1">
                DIRECT PROCUREMENT DESK
              </div>
              <h2 className="font-display text-2xl font-bold text-primary mb-5">
                Request a Formal Quotation
              </h2>

              {submittedRef ? (
                <div className="border border-secondary bg-surface-container-low p-6 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 bg-secondary text-on-secondary flex items-center justify-center shrink-0">
                      <Check className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="font-display text-lg font-bold text-primary">
                        Formal RFQ Ready ·{' '}
                        <span className="tabular-nums text-secondary">{submittedRef}</span>
                      </div>
                      <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                        Prepared for {name.trim()}
                        {company.trim() ? ` (${company.trim()})` : ''}. Dispatch directly to our
                        Sales Email and WhatsApp Trade Desk below:
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-outline-variant pt-3 text-xs text-on-surface-variant whitespace-pre-line">
                    {boq.trim()}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <a
                      href={buildMailtoHref(currentPayload)}
                      className="px-4 py-2.5 min-h-[44px] bg-primary-container text-on-primary text-xs font-semibold hover:bg-secondary transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <Mail className="w-4 h-4" aria-hidden="true" />
                      <span>Send via Email</span>
                    </a>
                    <a
                      href={buildWhatsAppHref(currentPayload)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 min-h-[44px] bg-secondary text-on-secondary text-xs font-semibold hover:bg-primary-container transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                    >
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                      <span>Send via WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopySummary()}
                      className="px-3.5 py-2.5 min-h-[44px] border border-outline-variant bg-surface-container-lowest text-xs font-semibold text-primary hover:border-secondary inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{copied ? 'Copied' : 'Copy Summary'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-3.5 py-2.5 min-h-[44px] border border-outline-variant bg-surface-container-lowest text-xs font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
                    >
                      New RFQ
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="rfq-name"
                        className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1"
                      >
                        YOUR NAME
                      </label>
                      <input
                        id="rfq-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Tariq Mahmood"
                        className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary placeholder:text-outline"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="rfq-company"
                        className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1"
                      >
                        COMPANY / PLANT
                      </label>
                      <input
                        id="rfq-company"
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="e.g. Crescent Mills Ltd."
                        className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary placeholder:text-outline"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="rfq-email"
                        className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1"
                      >
                        EMAIL ADDRESS
                      </label>
                      <input
                        id="rfq-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="procurement@company.com"
                        className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary placeholder:text-outline"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="rfq-phone"
                        className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1"
                      >
                        PHONE / WHATSAPP
                      </label>
                      <input
                        id="rfq-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+92 300 0000000"
                        className="w-full h-11 bg-surface-container-lowest border border-outline-variant text-sm text-primary px-3 focus:outline-none focus:border-secondary placeholder:text-outline"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="rfq-boq"
                      className="block text-xs font-semibold tracking-wider text-on-surface-variant mb-1"
                    >
                      BILL OF QUANTITIES / SPECIFICATIONS
                    </label>
                    <textarea
                      id="rfq-boq"
                      rows={3}
                      value={boq}
                      onChange={(e) => setBoq(e.target.value)}
                      placeholder="List grades (304/316L/6061), dimensions, schedules, and quantities..."
                      className="w-full bg-surface-container-lowest border border-outline-variant text-sm text-primary p-3 focus:outline-none focus:border-secondary placeholder:text-outline"
                    />
                  </div>

                  {formError && (
                    <p role="alert" className="text-xs font-semibold text-error">
                      {formError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      className="bg-primary-container text-on-primary text-sm font-semibold px-6 py-3 min-h-[44px] hover:bg-secondary transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <span>Submit RFQ to Email</span>
                      <Send className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDispatch('whatsapp')}
                      className="bg-secondary text-on-secondary text-sm font-semibold px-6 py-3 min-h-[44px] hover:bg-primary-container transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                    >
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                      <span>Send to WhatsApp</span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Solid Headquarters Card */}
            <div className="lg:col-span-5 bg-primary-container text-on-primary border border-primary p-6 lg:p-8 flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold tracking-[0.15em] text-secondary-fixed-dim mb-1">
                  HEADQUARTERS &amp; YARD
                </div>
                <h3 className="font-display text-2xl font-bold text-on-primary mb-6">
                  Khandwala Brothers
                </h3>

                <div className="space-y-4 text-sm text-primary-fixed-dim">
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="w-5 h-5 text-secondary-fixed-dim shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-on-primary font-bold">Main Trade Office &amp; Stockyard</div>
                      <div>Plot 14-B, Industrial Metal Market, SITE Area, Karachi</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Phone
                      className="w-5 h-5 text-secondary-fixed-dim shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-on-primary font-bold">Direct Sales Line</div>
                      <div className="tabular-nums">+92 (21) 3241-7890 / +92 300 821-4567</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock
                      className="w-5 h-5 text-secondary-fixed-dim shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="text-on-primary font-bold">Yard &amp; Dispatch Hours</div>
                      <div>Mon – Sat: 09:00 AM – 06:00 PM</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-outline">
                <div className="text-xs font-semibold tracking-wider text-secondary-fixed-dim mb-1">
                  URGENT PLANT SHUTDOWN?
                </div>
                <div className="text-xs text-primary-fixed-dim leading-relaxed">
                  Call our 24/7 emergency dispatch desk for immediate stock release.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 13. FOOTER */}
      <footer className="bg-primary-container text-on-primary border-t border-outline-variant">
        <div className="w-full px-6 lg:px-10 py-10 max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="font-display text-xl font-bold text-on-primary">
              KHANDWALA BROTHERS
            </div>
            <p className="text-xs text-primary-fixed-dim mt-1">
              © 2026 Khandwala Brothers. Est. 1972. All rights reserved.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-xs font-semibold tracking-wider">
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="text-primary-fixed-dim hover:text-on-primary transition-colors cursor-pointer"
            >
              Products
            </button>
            <button
              type="button"
              onClick={() => onNavigate('capabilities')}
              className="text-primary-fixed-dim hover:text-on-primary transition-colors cursor-pointer"
            >
              Capabilities
            </button>
            <button
              type="button"
              onClick={() => onNavigate('about')}
              className="text-primary-fixed-dim hover:text-on-primary transition-colors cursor-pointer"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => onNavigate('rfq-desk')}
              className="text-primary-fixed-dim hover:text-on-primary transition-colors cursor-pointer"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={() => setPolicyOpen(true)}
              className="text-primary-fixed-dim hover:text-on-primary transition-colors cursor-pointer"
            >
              Quality Policy
            </button>
          </div>
        </div>
      </footer>

      {/* Quality Policy Modal */}
      {policyOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-primary-container/70"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quality-policy-title"
          onClick={() => setPolicyOpen(false)}
        >
          <div
            className="bg-surface-container-lowest border border-outline-variant w-full max-w-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-surface-container-low border-b border-outline-variant px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-secondary">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>QUALITY ASSURANCE &amp; MTC PROTOCOL</span>
              </div>
              <button
                type="button"
                aria-label="Close quality policy modal"
                onClick={() => setPolicyOpen(false)}
                className="p-1.5 text-on-surface-variant hover:text-primary cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs text-on-surface-variant leading-relaxed">
              <h3 id="quality-policy-title" className="font-display text-xl font-bold text-primary">
                Zero-Substitution Metallurgical Policy
              </h3>
              <p>
                Every lot stocked at Khandwala Brothers is procured directly from vetted mills and
                verified against ASTM, ASME, ANSI, and EN specifications prior to yard release.
              </p>
              <ul className="list-disc pl-4 space-y-1.5">
                <li>
                  <strong className="text-primary">EN 10204 3.1 Traceability:</strong> Heat numbers
                  on pipes, plates, fittings, and bars are matched to original Mill Test
                  Certificates.
                </li>
                <li>
                  <strong className="text-primary">Dimensional &amp; Gauge Audit:</strong> Wall
                  thickness schedules and plate gauges are micrometer-checked prior to dispatch.
                </li>
                <li>
                  <strong className="text-primary">Positive Material Identification:</strong> Alloy
                  chemistry verification available on request for critical pressure and sanitary
                  lines.
                </li>
              </ul>
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setPolicyOpen(false)}
                  className="px-5 py-2.5 bg-primary-container text-on-primary text-xs font-semibold hover:bg-secondary transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
