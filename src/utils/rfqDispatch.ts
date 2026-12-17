export const SALES_EMAIL = 'sales@khandwalabrothers.com';
export const WHATSAPP_NUMBER_INTL = '923008214567';

export interface RfqPayload {
  referenceCode?: string;
  name?: string;
  company?: string;
  email?: string;
  phone?: string;
  boq: string;
}

export function formatRfqMessage(payload: RfqPayload): string {
  const lines: string[] = [
    'KHANDWALA BROTHERS — FORMAL RFQ REQUEST',
    payload.referenceCode ? `Reference: ${payload.referenceCode}` : '',
    payload.name ? `Buyer Name: ${payload.name}` : '',
    payload.company ? `Company / Plant: ${payload.company}` : '',
    payload.email ? `Email: ${payload.email}` : '',
    payload.phone ? `Phone / WhatsApp: ${payload.phone}` : '',
    '',
    'Bill of Quantities / Specifications:',
    payload.boq,
    '',
    'Please share unit pricing, stock availability, and EN 10204 3.1 MTC confirmation.',
  ].filter((line, idx) => idx === 6 || idx === 8 || line !== '');

  return lines.join('\n');
}

export function buildMailtoHref(payload: RfqPayload): string {
  const refPart = payload.referenceCode ? ` [${payload.referenceCode}]` : '';
  const companyPart = payload.company ? ` - ${payload.company}` : '';
  const subject = `Formal RFQ${refPart}${companyPart} | Khandwala Brothers`;
  const body = formatRfqMessage(payload);
  return `mailto:${SALES_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildWhatsAppHref(payload: RfqPayload): string {
  const message = formatRfqMessage(payload);
  return `https://wa.me/${WHATSAPP_NUMBER_INTL}?text=${encodeURIComponent(message)}`;
}

export function triggerMailtoDispatch(payload: RfqPayload): void {
  const href = buildMailtoHref(payload);
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}
