import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/client";

export default function TrackBooking() {
  const [bookingId, setBookingId] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setResult(null);

    try {
      const { data } = await api.get(`/public/appointments/${bookingId}`);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to find booking");
    }
  };

  return (
    <section className="publicSection publicPage">
      <div className="sectionHeading">
        <h1>Track Booking</h1>
        <p>Enter your booking ID to view appointment status and billing information.</p>
      </div>
      <form onSubmit={handleSubmit} className="appointmentForm">
        <div className="formGroup">
          <label>Booking ID</label>
          <input value={bookingId} onChange={(e) => setBookingId(e.target.value)} required />
        </div>
        <button type="submit">Track Booking</button>
        {error && <p className="error">{error}</p>}
      </form>
      {result && (
        <div className="panel">
          <h2>Appointment Details</h2>
          <p><strong>Patient:</strong> {result.appointment.patient?.name}</p>
          <p><strong>Doctor:</strong> Dr. {result.appointment.doctor?.user?.name}</p>
          <p><strong>Date:</strong> {new Date(result.appointment.date).toLocaleDateString()}</p>
          <p><strong>Time:</strong> {result.appointment.startTime} - {result.appointment.endTime}</p>
          <p><strong>Queue:</strong> {result.appointment.queueNumber}</p>
          <p><strong>Status:</strong> {result.appointment.status}</p>
          {result.bill ? (
            <p>
              <strong>Bill:</strong> <Link to={`/view-bill/${result.appointment._id}`}>View bill</Link>
            </p>
          ) : (
            <p>No bill has been generated yet.</p>
          )}
        </div>
      )}
    </section>
  );
}
