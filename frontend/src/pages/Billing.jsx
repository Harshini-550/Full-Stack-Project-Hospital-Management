import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../api/client";
import DataTable from "../components/DataTable";

export default function Billing() {
  const [bills, setBills] = useState([]);
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({ patient: "", description: "Consultation", amount: 500 });
  const [chargeForm, setChargeForm] = useState({ bill: "", description: "", amount: 0 });

  const load = async () => {
    const [billRes, patientRes] = await Promise.all([api.get("/bills"), api.get("/patients")]);
    setBills(billRes.data);
    setPatients(patientRes.data);
  };
  useEffect(() => { load(); }, []);

  const create = async (event) => {
    event.preventDefault();
    await api.post("/bills", { patient: form.patient, charges: [{ description: form.description, amount: Number(form.amount) }] });
    setForm({ patient: "", description: "Consultation", amount: 500 });
    load();
  };

  const markPaid = async (id) => {
    await api.patch(`/bills/${id}/status`, { status: "paid" });
    load();
  };

  const addCharge = async (event) => {
    event.preventDefault();
    await api.post(`/bills/${chargeForm.bill}/charges`, {
      description: chargeForm.description,
      amount: Number(chargeForm.amount)
    });
    setChargeForm({ bill: "", description: "", amount: 0 });
    load();
  };

  const downloadPdf = (bill) => {
    const jsPDF = window.jspdf?.jsPDF;
    if (!jsPDF) {
      alert("PDF library is still loading. Please try again in a moment.");
      return;
    }
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Hospital Management System", 20, 20);
    doc.setFontSize(12);
    doc.text(`Bill ID: ${bill._id}`, 20, 35);
    doc.text(`Patient: ${bill.patient?.name || "N/A"}`, 20, 45);
    doc.text(`Status: ${bill.status}`, 20, 55);
    doc.text(`Date: ${new Date(bill.createdAt).toLocaleDateString()}`, 20, 65);
    doc.text("Charges", 20, 82);
    let y = 94;
    bill.charges.forEach((charge) => {
      doc.text(`${charge.description}: Rs. ${Number(charge.amount).toFixed(2)}`, 24, y);
      y += 10;
    });
    doc.setFontSize(14);
    doc.text(`Total: Rs. ${Number(bill.total).toFixed(2)}`, 20, y + 8);
    doc.save(`bill-${bill._id}.pdf`);
  };

  return (
    <section className="page">
      <h1>Billing</h1>
      <form className="formGrid" onSubmit={create}>
        <select value={form.patient} onChange={(e) => setForm({ ...form, patient: e.target.value })} required>
          <option value="">Patient</option>
          {patients.map((patient) => <option key={patient._id} value={patient._id}>{patient.name}</option>)}
        </select>
        <input placeholder="Charge" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input type="number" placeholder="Amount" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        <button>Generate bill</button>
      </form>
      <form className="formGrid" onSubmit={addCharge}>
        <select value={chargeForm.bill} onChange={(e) => setChargeForm({ ...chargeForm, bill: e.target.value })} required>
          <option value="">Bill to update</option>
          {bills.map((bill) => <option key={bill._id} value={bill._id}>{bill.patient?.name} - Rs. {bill.total}</option>)}
        </select>
        <input placeholder="Additional charge" value={chargeForm.description} onChange={(e) => setChargeForm({ ...chargeForm, description: e.target.value })} required />
        <input type="number" min="0" placeholder="Amount" value={chargeForm.amount} onChange={(e) => setChargeForm({ ...chargeForm, amount: e.target.value })} />
        <button>Add charge</button>
      </form>
      <DataTable columns={[
        { key: "patient", label: "Patient", render: (row) => row.patient?.name },
        { key: "appointment", label: "Appointment", render: (row) => row.appointment?.doctor?.user?.name ? `Dr. ${row.appointment.doctor.user.name}` : "Manual" },
        { key: "charges", label: "Charges", render: (row) => row.charges.length },
        { key: "total", label: "Total", render: (row) => `Rs. ${row.total}` },
        { key: "status", label: "Status" },
        { key: "createdAt", label: "Date", render: (row) => new Date(row.createdAt).toLocaleDateString() },
        { key: "actions", label: "Actions", render: (row) => (
          <div className="rowActions">
            <button onClick={() => markPaid(row._id)}>Paid</button>
            <button title="Export PDF" onClick={() => downloadPdf(row)}><Download size={16} /></button>
          </div>
        ) }
      ]} rows={bills} />
    </section>
  );
}
