import PDFDocument from "pdfkit";

export const streamBillPdf = (bill, res) => {
  const doc = new PDFDocument({ margin: 50 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename=bill-${bill._id}.pdf`);
  doc.pipe(res);

  doc.fontSize(20).text("Hospital Management System", { align: "center" });
  doc.moveDown();
  doc.fontSize(14).text(`Bill ID: ${bill._id}`);
  doc.text(`Patient: ${bill.patient?.name || "N/A"}`);
  doc.text(`Status: ${bill.status}`);
  doc.text(`Date: ${new Date(bill.createdAt).toLocaleString()}`);
  doc.moveDown();

  doc.fontSize(16).text("Charges");
  bill.charges.forEach((charge) => {
    doc.fontSize(12).text(`${charge.description}: Rs. ${charge.amount.toFixed(2)}`);
  });
  doc.moveDown();
  doc.fontSize(16).text(`Total: Rs. ${bill.total.toFixed(2)}`);
  doc.end();
};
