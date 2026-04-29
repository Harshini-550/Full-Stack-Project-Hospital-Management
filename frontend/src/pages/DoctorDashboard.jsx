import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function DoctorDashboard() {
  const { user } = useAuth();

  return (
    <section className="page">
      <div className="pageHeader">
        <h1>Doctor Dashboard</h1>
        <p>Welcome, Dr. {user?.name || "doctor"}. Manage appointments and patient care from your secure dashboard.</p>
      </div>
      <div className="panel gridTwo">
        <article>
          <h2>Doctor actions</h2>
          <ul>
            <li><Link to="/dashboard/appointments">View appointments</Link></li>
            <li><Link to="/dashboard/patients">View assigned patients</Link></li>
            <li><Link to="/dashboard">Review hospital analytics</Link></li>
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
