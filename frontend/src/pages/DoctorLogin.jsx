import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function DoctorLogin() {
  const { login, loading } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = new URLSearchParams(location.search).get("redirect") || "/doctor/dashboard";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const user = await login(form.email, form.password, "doctor");
      if (user.role !== "doctor") {
        setError("This login page is for doctors only.");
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
            <h1>Doctor Login</h1>
            <p>Access the secure doctor portal for appointment management, patient follow-up, and availability tracking.</p>
          </div>
          <div className="authFeature">
            <strong>Doctor portal access only</strong>
            <p>Enter your email and password for your doctor account.</p>
            <ul>
              <li>Review today’s consultations</li>
              <li>Manage patient records</li>
              <li>Update your availability</li>
            </ul>
          </div>
          <div className="authFooter">
            <p>Doctor login only. Please use your doctor credentials.</p>
          </div>
        </aside>

        <form className="loginForm" onSubmit={handleSubmit}>
          <label>
            Email address
            <input
              type="email"
              placeholder="you@hospital.com"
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
          <button type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in as Doctor"}</button>
        </form>
      </section>
    </main>
  );
}
