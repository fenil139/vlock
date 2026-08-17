import PDFDocument from "pdfkit";
import { ADDRESS, SITE } from "@/lib/constants";
import { formatCurrency } from "@/lib/utils";

type PdfInvoice = {
  invoice: {
    number: string;
    issueDate: string | null;
    dueDate: string | null;
    status: string;
    tax: number | null;
    discount: number | null;
    notes: string | null;
    currency: string;
  };
  clientName: string | null;
  clientEmail?: string | null;
  clientCompany?: string | null;
  clientPhone?: string | null;
  projectTitle?: string | null;
  items: Array<{ description: string; quantity: number; unitAmount: number }>;
  payments: Array<{ amount: number; paidAt: Date | string | null; method?: string | null; reference?: string | null }>;
};

const W = 612; // US Letter width
const M = 56; // margin

export async function renderInvoicePdf(data: PdfInvoice): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "LETTER", margin: M, bufferPages: true });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const { invoice, items, payments } = data;
    const currency = invoice.currency || "INR";
    const subtotal = items.reduce((s, i) => s + i.quantity * i.unitAmount, 0);
    const taxAmt = (subtotal * (invoice.tax ?? 0)) / 100;
    const discountAmt = invoice.discount ?? 0;
    const total = subtotal + taxAmt - discountAmt;
    const paid = payments.reduce((s, p) => s + p.amount, 0);
    const due = Math.max(0, total - paid);

    /* Header */
    doc.font("Helvetica-Bold").fontSize(20).fillColor("#171717").text(SITE.name.toUpperCase(), M, M);
    doc.font("Helvetica").fontSize(8).fillColor("#5F5B54").text(`by RC — Architecture • Interiors • Construction`, M, M + 20);

    doc.font("Helvetica").fontSize(8).fillColor("#5F5B54");
    const addrLines = [
      ADDRESS.building,
      ADDRESS.line1,
      ADDRESS.line2,
      `${ADDRESS.city}, ${ADDRESS.region}, ${ADDRESS.country}`,
    ];
    addrLines.forEach((line, i) => doc.text(line, W - M - 220, M + i * 10, { width: 220, align: "right" }));

    /* Title */
    doc.moveDown(2.5);
    doc.font("Helvetica-Bold").fontSize(13).fillColor("#171717").text("INVOICE");
    doc.font("Helvetica").fontSize(9).fillColor("#5F5B54").text(`Invoice No.  ${invoice.number}`);
    doc.text(`Issue Date   ${invoice.issueDate ?? "—"}`);
    doc.text(`Due Date     ${invoice.dueDate ?? "—"}`);
    doc.text(`Status       ${invoice.status.replace(/_/g, " ")}`);

    /* Bill to */
    doc.moveDown(1.2);
    doc.font("Helvetica-Bold").fontSize(9).fillColor("#171717").text("BILL TO");
    doc.font("Helvetica").fontSize(9).fillColor("#5F5B54");
    doc.text(data.clientName ?? "Client");
    if (data.clientCompany) doc.text(data.clientCompany);
    if (data.clientEmail) doc.text(data.clientEmail);
    if (data.clientPhone) doc.text(data.clientPhone);
    if (data.projectTitle) doc.text(`Project: ${data.projectTitle}`);

    /* Items table */
    doc.moveDown(1.5);
    const tableTop = doc.y;
    const colDesc = M;
    const colQty = W - M - 240;
    const colRate = W - M - 150;
    const colAmt = W - M - 70;

    doc.font("Helvetica-Bold").fontSize(8).fillColor("#A88A5A");
    doc.text("DESCRIPTION", colDesc, tableTop);
    doc.text("QTY", colQty, tableTop, { width: 50, align: "right" });
    doc.text("RATE", colRate, tableTop, { width: 70, align: "right" });
    doc.text("AMOUNT", colAmt, tableTop, { width: 70, align: "right" });

    doc.moveTo(M, tableTop + 12).lineTo(W - M, tableTop + 12).strokeColor("#DDD9D0").lineWidth(0.7).stroke();

    let y = tableTop + 24;
    doc.font("Helvetica").fontSize(9).fillColor("#171717");
    for (const item of items) {
      if (y > 700) {
        doc.addPage();
        y = M + 40;
      }
      doc.text(item.description.slice(0, 60), colDesc, y, { width: colQty - colDesc - 20 });
      doc.text(String(item.quantity), colQty, y, { width: 50, align: "right" });
      doc.text(formatCurrency(item.unitAmount, currency), colRate, y, { width: 70, align: "right" });
      doc.text(formatCurrency(item.quantity * item.unitAmount, currency), colAmt, y, { width: 70, align: "right" });
      y += 18;
    }

    doc.moveTo(M, y).lineTo(W - M, y).strokeColor("#DDD9D0").lineWidth(0.7).stroke();
    y += 12;

    doc.font("Helvetica").fontSize(9).fillColor("#5F5B54");
    doc.text("Subtotal", colRate, y, { width: 70, align: "right" });
    doc.font("Helvetica-Bold").fillColor("#171717").text(formatCurrency(subtotal, currency), colAmt, y, { width: 70, align: "right" });
    y += 16;

    if (taxAmt > 0) {
      doc.font("Helvetica").fillColor("#5F5B54").text(`Tax (${invoice.tax}%)`, colRate, y, { width: 70, align: "right" });
      doc.font("Helvetica-Bold").fillColor("#171717").text(formatCurrency(taxAmt, currency), colAmt, y, { width: 70, align: "right" });
      y += 16;
    }
    if (discountAmt > 0) {
      doc.font("Helvetica").fillColor("#5F5B54").text("Discount", colRate, y, { width: 70, align: "right" });
      doc.font("Helvetica-Bold").fillColor("#171717").text(`- ${formatCurrency(discountAmt, currency)}`, colAmt, y, { width: 70, align: "right" });
      y += 16;
    }

    doc.font("Helvetica-Bold").fontSize(11).fillColor("#171717").text("TOTAL", colRate, y, { width: 70, align: "right" });
    doc.text(formatCurrency(total, currency), colAmt, y, { width: 70, align: "right" });
    y += 18;

    if (paid > 0) {
      doc.font("Helvetica").fontSize(9).fillColor("#4d7c5f").text("Paid", colRate, y, { width: 70, align: "right" });
      doc.text(formatCurrency(paid, currency), colAmt, y, { width: 70, align: "right" });
      y += 16;
      doc.font("Helvetica-Bold").fontSize(10).fillColor("#a14a3f").text("Amount Due", colRate, y, { width: 70, align: "right" });
      doc.text(formatCurrency(due, currency), colAmt, y, { width: 70, align: "right" });
    }

    /* Payments */
    if (payments.length > 0) {
      doc.moveDown(2);
      doc.font("Helvetica-Bold").fontSize(9).fillColor("#171717").text("PAYMENT RECEIPTS");
      doc.font("Helvetica").fontSize(8).fillColor("#5F5B54");
      for (const p of payments) {
        const when = p.paidAt ? new Date(p.paidAt).toLocaleDateString("en-IN") : "—";
        doc.text(`${when}  ${formatCurrency(p.amount, currency)}  ${p.method ?? ""}  ${p.reference ?? ""}`);
      }
    }

    /* Notes + footer */
    if (invoice.notes) {
      doc.moveDown(2);
      doc.font("Helvetica-Bold").fontSize(8).fillColor("#171717").text("NOTES");
      doc.font("Helvetica").fontSize(8).fillColor("#5F5B54").text(invoice.notes, { width: W - 2 * M });
    }

    const bottom = doc.bufferedPageRange().count > 0 ? 740 : 720;
    doc.font("Helvetica").fontSize(7).fillColor("#77736B").text(
      `${SITE.fullName} • ${ADDRESS.asString}`,
      M,
      bottom,
      { width: W - 2 * M, align: "center" }
    );
    doc.text("Thank you for working with VLOCK STUDIO.", M, bottom + 12, { width: W - 2 * M, align: "center" });

    doc.end();
  });
}

export async function renderReceiptPdf(data: {
  invoiceNumber: string;
  clientName: string | null;
  projectTitle?: string | null;
  amount: number;
  method?: string | null;
  reference?: string | null;
  paidAt: Date | string;
  currency: string;
}): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "LETTER", margin: M });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.font("Helvetica-Bold").fontSize(20).fillColor("#171717").text(SITE.name.toUpperCase(), M, M);
    doc.font("Helvetica").fontSize(8).fillColor("#5F5B54").text("by RC — Architecture • Interiors • Construction", M, M + 20);

    doc.moveDown(2.5);
    doc.font("Helvetica-Bold").fontSize(13).fillColor("#171717").text("PAYMENT RECEIPT");
    doc.font("Helvetica").fontSize(9).fillColor("#5F5B54");
    doc.text(`Invoice No.  ${data.invoiceNumber}`);
    doc.text(`Received from  ${data.clientName ?? "Client"}`);
    if (data.projectTitle) doc.text(`Project  ${data.projectTitle}`);
    doc.text(`Date  ${new Date(data.paidAt).toLocaleDateString("en-IN")}`);
    doc.text(`Method  ${data.method ?? "—"}   Reference  ${data.reference ?? "—"}`);

    doc.moveDown(1.5);
    doc.font("Helvetica-Bold").fontSize(16).fillColor("#4d7c5f").text(formatCurrency(data.amount, data.currency));

    doc.moveDown(4);
    doc.font("Helvetica").fontSize(7).fillColor("#77736B").text(`${SITE.fullName} • ${ADDRESS.asString}`, M, 720, { width: W - 2 * M, align: "center" });

    doc.end();
  });
}
