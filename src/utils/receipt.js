import { dateText, money } from './format.js';

/** Builds a PDF receipt in the browser. jsPDF is loaded only when it is needed. */
export async function downloadReceipt(order) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF();
  const right = 190;
  let y = 24;

  const row = (left, value, size = 11, bold = false) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(size);
    const wrapped = doc.splitTextToSize(left, 125);
    if (y + wrapped.length * 6 > 280) {
      doc.addPage();
      y = 24;
    }
    doc.text(wrapped, 20, y);
    if (value) doc.text(value, right, y, { align: 'right' });
    y += wrapped.length * 6 + 2;
  };
  const rule = () => {
    doc.setDrawColor(190).line(20, y - 3, right, y - 3);
    y += 5;
  };

  row('Parlour', 'Receipt', 20, true);
  y += 4;
  row(`Order ${order.id}`, dateText(order.placedAt));
  row(order.email);
  y += 4;
  row('Deliver to', '', 11, true);
  const { name, line1, city, postcode } = order.address;
  [name, line1, `${city}, ${postcode}`].forEach((line) => row(line));
  y += 4;
  rule();
  order.lines.forEach((line) =>
    row(`${line.quantity} x ${line.name} (${money(line.price)} each)`, money(line.price * line.quantity)));
  rule();
  row('Subtotal', money(order.subtotal));
  row('Delivery', order.delivery ? money(order.delivery) : 'Free');
  row('Total', money(order.total), 14, true);
  y += 6;
  row('Parlour is a demonstration shop. No payment was taken and no goods will be sent.', '', 9);

  doc.save(`parlour-receipt-${order.id}.pdf`);
}
