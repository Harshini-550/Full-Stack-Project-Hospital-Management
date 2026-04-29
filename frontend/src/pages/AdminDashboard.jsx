import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminDashboard() {
  const { user } = useAuth();

  return (
    <section className="page">
      <div className="pageHeader">
        <h1>Admin Dashboard</h1>
        <p>Welcome, {user?.name || "admin"}. Use this portal to manage doctors, patients, appointments, and billing.</p>
      </div>
      <div className="panel gridTwo">
        <article>
          <h2>Administrator actions</h2>
          <ul>
            <li><Link to="/dashboard/doctors">Manage doctors</Link></li>
            <li><Link to="/dashboard/patients">Manage patients</Link></li>
            <li><Link to="/dashboard/billing">Review bills</Link></li>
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
