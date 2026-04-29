import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../api/client";

export default function BookAppointment() {
  const { doctorId } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState({
    patientName: "",
    patientPhone: "",
    patientEmail: "",
    slotId: "",
    reason: ""
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (doctorId) {
      loadDoctor();
    } else {
      loadDoctors();
    }
  }, [doctorId]);

  const loadDoctor = async () => {
    try {
      const { data } = await api.get(`/doctors/${doctorId}/public`);
      setDoctor(data);
      setSlots(data.availabilitySlots || []);
    } catch (error) {
      setMessage("Doctor not found");
    }
  };

  const loadDoctors = async () => {
    try {
      const { data } = await api.get("/doctors/public");
      setDoctors(data);
    } catch (error) {
      setMessage("Unable to load doctors");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const { data } = await api.post("/public/appointments", {
        doctorId,
        ...form
      });
      setMessage(`Appointment booked successfully! Queue number: ${data.queueNumber}`);
      setForm({
        patientName: "",
        patientPhone: "",
        patientEmail: "",
        slotId: "",
        reason: ""
      });
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to book appointment");
    } finally {
      setLoading(false);
    }
  };

  if (!doctorId) {
    return (
      <section className="publicSection publicPage">
        <div className="sectionHeading">
          <h1>Book an Appointment</h1>
          <p>Select a doctor and reserve a slot without signing in.</p>
        </div>
        <div className="doctorGrid">
          {doctors.map((doctorItem) => (
            <article key={doctorItem._id} className="doctorCard">
              <div>
                <strong>Dr. {doctorItem.user?.name}</strong>
                <span>{doctorItem.specialization}</span>
                <p>{doctorItem.experienceYears || 0}+ years experience</p>
                <Link to={`/book-appointment/${doctorItem._id}`}>Book Appointment</Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  if (!doctor) return <div>Loading...</div>;

  return (
    <section className="publicSection publicPage">
      <div className="sectionHeading">
        <h1>Book Appointment with Dr. {doctor.user?.name}</h1>
        <p>{doctor.specialization} - {doctor.experienceYears}+ years experience</p>
      </div>

      <form onSubmit={handleSubmit} className="appointmentForm">
        <div className="formGroup">
          <label>Full Name *</label>
          <input
            type="text"
            value={form.patientName}
            onChange={(e) => setForm({ ...form, patientName: e.target.value })}
            required
          />
        </div>

        <div className="formGroup">
          <label>Phone Number *</label>
          <input
            type="tel"
            value={form.patientPhone}
            onChange={(e) => setForm({ ...form, patientPhone: e.target.value })}
            required
          />
        </div>

        <div className="formGroup">
          <label>Email (Optional)</label>
          <input
            type="email"
            value={form.patientEmail}
            onChange={(e) => setForm({ ...form, patientEmail: e.target.value })}
          />
        </div>

        <div className="formGroup">
          <label>Select Time Slot *</label>
          <select
            value={form.slotId}
            onChange={(e) => setForm({ ...form, slotId: e.target.value })}
            required
          >
            <option value="">Choose a slot</option>
            {slots.map((slot) => (
              <option key={slot._id} value={slot._id}>
                {new Date(slot.date).toLocaleDateString()} {slot.startTime} - {slot.endTime}
              </option>
            ))}
          </select>
        </div>

        <div className="formGroup">
          <label>Reason for Visit</label>
          <textarea
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
            rows={3}
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Booking..." : "Book Appointment"}
        </button>

        {message && <p className="message">{message}</p>}
      </form>
    </section>
  );
}