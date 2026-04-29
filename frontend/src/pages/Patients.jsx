import { Eye, Pencil, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../api/client";
import DataTable from "../components/DataTable";

export default function Patients() {
  const [patients, setPatients] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [viewError, setViewError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", gender: "prefer_not_to_say", bloodGroup: "", address: "" });

  const load = () => api.get("/patients", { params: { search } }).then(({ data }) => setPatients(data));
  useEffect(() => { load(); }, []);

  const create = async (event) => {
    event.preventDefault();
    if (editingId) await api.put(`/patients/${editingId}`, form);
    else await api.post("/patients", form);
    setForm({ name: "", email: "", phone: "", gender: "prefer_not_to_say", bloodGroup: "", address: "" });
    setEditingId(null);
    load();
  };

  const editPatient = (patient) => {
    setEditingId(patient._id);
    setForm({
      name: patient.name || "",
      email: patient.email || "",
      phone: patient.phone || "",
      gender: patient.gender || "prefer_not_to_say",
      bloodGroup: patient.bloodGroup || "",
      address: patient.address || ""
    });
  };

  const deletePatient = async (patient) => {
    if (!window.confirm(`Delete ${patient.name}?`)) return;
    await api.delete(`/patients/${patient._id}`);
    if (selectedPatient?._id === patient._id) {
      setSelectedPatient(null);
      setHistory([]);
    }
    load();
  };

  const viewHistory = async (patient) => {
    try {
      setViewError("");
      const [patientRes, historyRes] = await Promise.all([
        api.get(`/patients/${patient._id}`),
        api.get(`/patients/${patient._id}/history`)
      ]);
      setSelectedPatient(patientRes.data);
      setHistory(historyRes.data);
    } catch (err) {
      setViewError(err.response?.data?.message || err.message || "Patient details could not be loaded");
    }
  };

  return (
    <section className="page">
      <h1>Patients</h1>
      <div className="toolbar">
        <label><Search size={18} /><input placeholder="Search patients" value={search} onChange={(e) => setSearch(e.target.value)} /></label>
        <button onClick={load}>Search</button>
      </div>
      <form className="formGrid" onSubmit={create}>
        <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
        <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
          <option value="prefer_not_to_say">Gender</option>
          <option value="female">Female</option>
          <option value="male">Male</option>
          <option value="other">Other</option>
        </select>
        <input placeholder="Blood group" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} />
        <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <button>{editingId ? "Update patient" : "Add patient"}</button>
        {editingId && <button type="button" className="secondary" onClick={() => {
          setEditingId(null);
          setForm({ name: "", email: "", phone: "", gender: "prefer_not_to_say", bloodGroup: "", address: "" });
        }}>Cancel</button>}
      </form>
      <DataTable columns={[
        { key: "name", label: "Name" },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email" },
        { key: "bloodGroup", label: "Blood" },
        { key: "gender", label: "Gender" },
        { key: "history", label: "View", render: (row) => <button title="View patient" onClick={() => viewHistory(row)}><Eye size={16} /> View</button> },
        { key: "actions", label: "Actions", render: (row) => (
          <div className="rowActions">
            <button title="Edit patient" onClick={() => editPatient(row)}><Pencil size={16} /></button>
            <button title="Delete patient" className="danger" onClick={() => deletePatient(row)}><Trash2 size={16} /></button>
          </div>
        ) }
      ]} rows={patients} />
      {viewError && <p className="error">{viewError}</p>}
      {selectedPatient && (
        <div className="panel">
          <div className="pageHeader">
            <h2>{selectedPatient.name}</h2>
            <button className="secondary" onClick={() => {
              setSelectedPatient(null);
              setHistory([]);
              setViewError("");
            }}>Close</button>
          </div>
          <div className="detailGrid">
            <article><span>Phone</span><strong>{selectedPatient.phone || "N/A"}</strong></article>
            <article><span>Email</span><strong>{selectedPatient.email || "N/A"}</strong></article>
            <article><span>Gender</span><strong>{selectedPatient.gender || "N/A"}</strong></article>
            <article><span>Blood group</span><strong>{selectedPatient.bloodGroup || "N/A"}</strong></article>
            <article><span>Address</span><strong>{selectedPatient.address || "N/A"}</strong></article>
          </div>
          <h2>Medical history</h2>
          <div className="timeline">
            {history.length === 0 ? <p className="muted">No medical history yet.</p> : history.map((item) => (
              <article key={item._id}>
                <strong>{new Date(item.date).toLocaleDateString()} with Dr. {item.doctor?.user?.name}</strong>
                <span>{item.status}</span>
                <p>{item.diagnosis || item.reason || "Appointment recorded"}</p>
                {item.prescription && <p><strong>Prescription:</strong> {item.prescription}</p>}
                {item.notes && <p><strong>Notes:</strong> {item.notes}</p>}
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
