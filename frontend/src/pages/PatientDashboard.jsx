import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PatientDashboard() {
  const { user } = useAuth();

  return (
    <section className="page">
      <div className="pageHeader">
        <h1>Patient Dashboard</h1>
        <p>Welcome back, {user?.name || "patient"}. Book appointments, view your medical records, and manage your care.</p>
      </div>
      <div className="panel gridTwo">
        <article>
          <h2>Quick actions</h2>
          <ul>
            <li><Link to="/dashboard/appointments">Book an appointment</Link></li>
            <li><Link to="/dashboard/billing">View bills</Link></li>
            <li><Link to="/dashboard">View general hospital dashboard</Link></li>
          </ul>
        </article>
        <article>
          <h2>Your profile</h2>
          <p><strong>Email:</strong> {user?.email}</p>
          <p><strong>Role:</strong> {user?.role}</p>
        </article>
      </div>
    </section>
  );
}
