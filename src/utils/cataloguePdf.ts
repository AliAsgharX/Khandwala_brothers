import { PRODUCT_LINES } from '../data/catalog';

function escapePdfText(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, '-');
}

function buildCataloguePdfContent(): string {
  const lines: string[] = [];

  lines.push('BT');
  lines.push('/F2 16 Tf');
  lines.push('48 750 Td');
  lines.push(`(${escapePdfText('KHANDWALA BROTHERS - INDUSTRIAL METALS DATABOOK')}) Tj`);
  lines.push('/F1 9 Tf');
  lines.push('0 -16 Td');
  lines.push(`(${escapePdfText('Est. 1972 | Plot 14-B, Industrial Metal Market, SITE Area, Karachi | +92 (21) 3241-7890')}) Tj`);
  lines.push('0 -12 Td');
  lines.push(`(${escapePdfText('Email: sales@khandwalabrothers.com | All Stock Dispatched with EN 10204 3.1 MTC')}) Tj`);
  lines.push('0 -22 Td');
  lines.push('/F2 11 Tf');
  lines.push(`(${escapePdfText('10 CORE PRODUCT LINES & SPECIFICATIONS')}) Tj`);
  lines.push('0 -16 Td');

  for (const item of PRODUCT_LINES) {
    lines.push('/F2 9 Tf');
    lines.push(`(${escapePdfText(`${item.code} | ${item.name} (${item.standard})`)}) Tj`);
    lines.push('/F1 8 Tf');
    lines.push('0 -11 Td');
    lines.push(`(${escapePdfText(`   Grades: ${item.grades.join(', ')}`)}) Tj`);
    lines.push('0 -11 Td');
    lines.push(`(${escapePdfText(`   Range:  ${item.sizeRange}`)}) Tj`);
    lines.push('0 -11 Td');
    lines.push(`(${escapePdfText(`   MTC:    ${item.mtcStandard}`)}) Tj`);
    lines.push('0 -15 Td');
  }

  lines.push('/F2 10 Tf');
  lines.push('0 -6 Td');
  lines.push(`(${escapePdfText('STANDARD PIPE SCHEDULE REFERENCE (ASTM A312 / ANSI B36.19M)')}) Tj`);
  lines.push('/F1 8 Tf');
  lines.push('0 -13 Td');
  lines.push(`(${escapePdfText('NB Size    OD (mm)     Sch 10S (mm / kg/m)     Sch 40S (mm / kg/m)     Sch 80S (mm / kg/m)')}) Tj`);
  lines.push('0 -11 Td');
  lines.push(`(${escapePdfText('1/2"       21.3        2.11 mm / 1.01          2.77 mm / 1.27          3.73 mm / 1.62')}) Tj`);
  lines.push('0 -11 Td');
  lines.push(`(${escapePdfText('1"         33.4        2.77 mm / 2.11          3.38 mm / 2.52          4.55 mm / 3.24')}) Tj`);
  lines.push('0 -11 Td');
  lines.push(`(${escapePdfText('2"         60.3        2.77 mm / 3.93          3.91 mm / 5.44          5.54 mm / 7.48')}) Tj`);
  lines.push('0 -11 Td');
  lines.push(`(${escapePdfText('4"        114.3        3.05 mm / 8.37          6.02 mm / 16.07         8.56 mm / 22.32')}) Tj`);
  lines.push('0 -11 Td');
  lines.push(`(${escapePdfText('6"        168.3        3.40 mm / 13.84         7.11 mm / 28.26        10.97 mm / 42.56')}) Tj`);
  lines.push('ET');

  const streamContent = lines.join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return pdf;
}

export function downloadCataloguePdf(): void {
  const pdfContent = buildCataloguePdfContent();
  const blob = new Blob([pdfContent], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Khandwala-Brothers-Product-Catalogue.pdf';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
