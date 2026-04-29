import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PatientLogin() {
  const { login, loading } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = new URLSearchParams(location.search).get("redirect") || "/patient/dashboard";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const user = await login(form.email, form.password, "patient");
      if (user.role !== "patient") {
        setError("This login page is for patients only.");
        return;
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Login failed.");
    }
  };

  return (
    <main className="authPage">
      <section className="authPanel">
        <aside>
          <div>
            <h1>Patient Login</h1>
            <p>Sign in with your patient account to book visits, track appointments, and view your care history.</p>
          </div>
          <div className="authFeature">
            <strong>Use this page if you are a patient</strong>
            <p>Your email and password must match a registered patient account.</p>
            <ul>
              <li>Book appointments with doctors</li>
              <li>Check billing records</li>
              <li>Track your upcoming visits</li>
            </ul>
          </div>
          <div className="authFooter">
            <Link to="/login/doctor">Doctor login</Link>
            <Link to="/login/admin">Admin login</Link>
          </div>
        </aside>

        <form className="loginForm" onSubmit={handleSubmit}>
          <label>
            Email address
            <input
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              autoComplete="email"
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete="current-password"
              required
              minLength={6}
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in as Patient"}</button>
        </form>
      </section>
    </main>
  );
}
