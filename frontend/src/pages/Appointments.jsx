import { useEffect, useMemo, useState } from "react";
import api from "../api/client";
import DataTable from "../components/DataTable";

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [form, setForm] = useState({ department: "", doctorId: "", patientId: "", slotId: "", reason: "" });
  const [filters, setFilters] = useState({ status: "", date: "" });
  const [consultForm, setConsultForm] = useState({ appointmentId: "", status: "completed", diagnosis: "", prescription: "", notes: "" });
  const [billForm, setBillForm] = useState({ appointmentId: "", description: "Consultation", amount: 500 });
  const [message, setMessage] = useState("");

  const departments = useMemo(
    () => [...new Set(doctors.map((doctor) => doctor.specialization).filter(Boolean))].sort(),
    [doctors]
  );

  const availableSlots = useMemo(
    () => recommendations.filter((item) => item.doctor?._id === form.doctorId),
    [recommendations, form.doctorId]
  );

  const departmentDoctors = useMemo(
    () => doctors.filter((doctor) => !form.department || doctor.specialization === form.department),
    [doctors, form.department]
  );

  const load = async () => {
    const [apptRes, docRes, patRes] = await Promise.all([api.get("/appointments", { params: filters }), api.get("/doctors"), api.get("/patients")]);
    setAppointments(apptRes.data);
    setDoctors(docRes.data);
    setPatients(patRes.data);
  };

  const loadRecommendations = () => api.get("/appointments/recommendations").then(({ data }) => setRecommendations(data));

  useEffect(() => { load(); loadRecommendations(); }, []);

  const book = async (event) => {
    event.preventDefault();
    setMessage("");
    const { data } = await api.post("/appointments", form);
    setMessage(`Appointment created. Queue number ${data.queueNumber}.`);
    setForm({ department: "", doctorId: "", patientId: "", slotId: "", reason: "" });
    load();
    loadRecommendations();
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/appointments/${id}/status`, { status });
    load();
  };

  const startConsult = (appointment) => {
    setConsultForm({
      appointmentId: appointment._id,
      status: appointment.status === "cancelled" ? "completed" : appointment.status,
      diagnosis: appointment.diagnosis || "",
      prescription: appointment.prescription || "",
      notes: appointment.notes || ""
    });
    setBillForm({
      appointmentId: appointment._id,
      description: "Consultation",
      amount: appointment.doctor?.consultationFee || 500
    });
  };

  const saveConsult = async (event) => {
    event.preventDefault();
    setMessage("");
    await api.patch(`/appointments/${consultForm.appointmentId}/status`, consultForm);
    setMessage("Consultation saved. Prescription is now in patient history.");
    load();
  };

  const generateBill = async (event) => {
    event.preventDefault();
    setMessage("");
    const appointment = appointments.find((item) => item._id === billForm.appointmentId);
    if (!appointment) return;
    await api.post("/bills", {
      patient: appointment.patient?._id,
      appointment: appointment._id,
      charges: [{ description: billForm.description, amount: Number(billForm.amount) }]
    });
    setMessage("Bill generated and linked to the appointment.");
    load();
  };

  return (
    <section className="page">
      <h1>Appointments</h1>
      <div className="workflow">
        {["Patient registers", "Select department", "Select doctor", "Choose slot", "Queue assigned", "Doctor consults", "Prescription added", "Bill generated", "Saved in history"].map((step) => (
          <span key={step}>{step}</span>
        ))}
      </div>
      {message && <p className="success">{message}</p>}
      <div className="toolbar">
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
          <option value="">All statuses</option>
          {["pending", "checked_in", "in_progress", "completed", "cancelled"].map((status) => <option key={status}>{status}</option>)}
        </select>
        <input type="date" value={filters.date} onChange={(e) => setFilters({ ...filters, date: e.target.value })} />
        <button onClick={load}>Filter</button>
      </div>
      <form className="formGrid" onSubmit={book}>
        <select value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value, doctorId: "", slotId: "" })} required>
          <option value="">Department</option>
          {departments.map((department) => <option key={department} value={department}>{department}</option>)}
        </select>
        <select value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value, slotId: "" })} required>
          <option value="">Doctor</option>
          {departmentDoctors.map((doctor) => <option key={doctor._id} value={doctor._id}>{doctor.user?.name} - {doctor.specialization}</option>)}
        </select>
        <select value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} required>
          <option value="">Patient</option>
          {patients.map((patient) => <option key={patient._id} value={patient._id}>{patient.name}</option>)}
        </select>
        <select value={form.slotId} onChange={(e) => setForm({ ...form, slotId: e.target.value })} required>
          <option value="">Available slot</option>
          {availableSlots.map(({ slot, remaining }) => (
            <option key={slot._id} value={slot._id}>{new Date(slot.date).toLocaleDateString()} {slot.startTime}-{slot.endTime} ({remaining} open)</option>
          ))}
        </select>
        <input placeholder="Reason" value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
        <button>Book appointment</button>
      </form>
      {consultForm.appointmentId && (
        <div className="gridTwo">
          <form className="panel stacked" onSubmit={saveConsult}>
            <h2>Doctor consults</h2>
            <select value={consultForm.status} onChange={(e) => setConsultForm({ ...consultForm, status: e.target.value })}>
              {["checked_in", "in_progress", "completed", "cancelled"].map((status) => <option key={status}>{status}</option>)}
            </select>
            <textarea placeholder="Diagnosis" value={consultForm.diagnosis} onChange={(e) => setConsultForm({ ...consultForm, diagnosis: e.target.value })} />
            <textarea placeholder="Prescription" value={consultForm.prescription} onChange={(e) => setConsultForm({ ...consultForm, prescription: e.target.value })} />
            <textarea placeholder="Notes" value={consultForm.notes} onChange={(e) => setConsultForm({ ...consultForm, notes: e.target.value })} />
            <button>Save prescription</button>
          </form>
          <form className="panel stacked" onSubmit={generateBill}>
            <h2>Bill generated</h2>
            <input placeholder="Charge" value={billForm.description} onChange={(e) => setBillForm({ ...billForm, description: e.target.value })} />
            <input type="number" min="0" value={billForm.amount} onChange={(e) => setBillForm({ ...billForm, amount: e.target.value })} />
            <button>Generate bill</button>
          </form>
        </div>
      )}
      <div className="panel">
        <h2>Smart recommendations</h2>
        <DataTable columns={[
          { key: "doctor", label: "Doctor", render: (row) => row.doctor?.user?.name },
          { key: "specialization", label: "Specialization", render: (row) => row.doctor?.specialization },
          { key: "time", label: "Best time", render: (row) => `${new Date(row.slot.date).toLocaleDateString()} ${row.slot.startTime}` },
          { key: "remaining", label: "Open" }
        ]} rows={recommendations} />
      </div>
      <DataTable columns={[
        { key: "patient", label: "Patient", render: (row) => row.patient?.name },
        { key: "doctor", label: "Doctor", render: (row) => row.doctor?.user?.name },
        { key: "date", label: "Date", render: (row) => new Date(row.date).toLocaleDateString() },
        { key: "time", label: "Time", render: (row) => `${row.startTime}-${row.endTime}` },
        { key: "queueNumber", label: "Queue" },
        { key: "status", label: "Status" },
        { key: "actions", label: "Actions", render: (row) => (
          <div className="rowActions">
            <select value={row.status} onChange={(e) => updateStatus(row._id, e.target.value)}>
              {["pending", "checked_in", "in_progress", "completed", "cancelled"].map((status) => <option key={status}>{status}</option>)}
            </select>
            <button onClick={() => startConsult(row)}>Consult</button>
          </div>
        ) }
      ]} rows={appointments} />
    </section>
  );
}
