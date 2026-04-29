import { Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../api/client";
import DataTable from "../components/DataTable";

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", specialization: "", licenseNumber: "", consultationFee: 500, experienceYears: 0, room: "" });
  const [slotForm, setSlotForm] = useState({ doctorId: "", date: "", startTime: "10:00", endTime: "10:30", maxPatients: 1 });

  const load = () => api.get("/doctors", { params: { search, specialization } }).then(({ data }) => setDoctors(data));
  useEffect(() => { load(); }, []);

  const create = async (event) => {
    event.preventDefault();
    await api.post("/doctors", { ...form, password: "doctor123", availabilitySlots: [] });
    setForm({ name: "", email: "", phone: "", specialization: "", licenseNumber: "", consultationFee: 500, experienceYears: 0, room: "" });
    load();
  };

  const addSlot = async (event) => {
    event.preventDefault();
    const doctor = doctors.find((item) => item._id === slotForm.doctorId);
    if (!doctor) return;
    const availabilitySlots = [
      ...(doctor.availabilitySlots || []),
      { date: slotForm.date, startTime: slotForm.startTime, endTime: slotForm.endTime, maxPatients: Number(slotForm.maxPatients) }
    ];
    await api.put(`/doctors/${doctor._id}/availability`, { availabilitySlots });
    setSlotForm({ doctorId: "", date: "", startTime: "10:00", endTime: "10:30", maxPatients: 1 });
    load();
  };

  const deleteDoctor = async (doctor) => {
    if (!window.confirm(`Delete Dr. ${doctor.user?.name}?`)) return;
    await api.delete(`/doctors/${doctor._id}`);
    load();
  };

  return (
    <section className="page">
      <h1>Doctors</h1>
      <div className="toolbar">
        <label><Search size={18} /><input placeholder="Search doctors" value={search} onChange={(e) => setSearch(e.target.value)} /></label>
        <input placeholder="Filter specialization" value={specialization} onChange={(e) => setSpecialization(e.target.value)} />
        <button onClick={load}>Search</button>
      </div>
      <form className="formGrid" onSubmit={create}>
        {["name", "email", "phone", "specialization", "licenseNumber", "room"].map((field) => (
          <input key={field} placeholder={field} value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} required={field !== "room"} />
        ))}
        <input type="number" placeholder="Fee" value={form.consultationFee} onChange={(e) => setForm({ ...form, consultationFee: e.target.value })} />
        <input type="number" placeholder="Experience" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} />
        <button><Plus size={18} /> Add doctor</button>
      </form>
      <form className="formGrid" onSubmit={addSlot}>
        <select value={slotForm.doctorId} onChange={(e) => setSlotForm({ ...slotForm, doctorId: e.target.value })} required>
          <option value="">Doctor for availability</option>
          {doctors.map((doctor) => <option key={doctor._id} value={doctor._id}>{doctor.user?.name}</option>)}
        </select>
        <input type="date" value={slotForm.date} onChange={(e) => setSlotForm({ ...slotForm, date: e.target.value })} required />
        <input type="time" value={slotForm.startTime} onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })} required />
        <input type="time" value={slotForm.endTime} onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })} required />
        <input type="number" min="1" value={slotForm.maxPatients} onChange={(e) => setSlotForm({ ...slotForm, maxPatients: e.target.value })} />
        <button>Add slot</button>
      </form>
      <DataTable columns={[
        { key: "name", label: "Name", render: (row) => row.user?.name },
        { key: "specialization", label: "Specialization" },
        { key: "fee", label: "Fee", render: (row) => `Rs. ${row.consultationFee}` },
        { key: "slots", label: "Slots", render: (row) => row.availabilitySlots?.length || 0 },
        { key: "room", label: "Room" },
        { key: "actions", label: "Actions", render: (row) => <button title="Delete doctor" className="danger" onClick={() => deleteDoctor(row)}><Trash2 size={16} /></button> }
      ]} rows={doctors} />
    </section>
  );
}
