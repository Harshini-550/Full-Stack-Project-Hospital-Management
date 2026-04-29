import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminLogin() {
  const { login, loading } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = new URLSearchParams(location.search).get("redirect") || "/admin/dashboard";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const user = await login(form.email, form.password, "admin");
      if (user.role !== "admin") {
        setError("This login page is for admins only.");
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
            <h1>Admin Login</h1>
            <p>Sign in to the administration console for hospital oversight, user management, and analytics.</p>
          </div>
          <div className="authFeature">
            <strong>Administrator access only</strong>
            <p>Only admin role accounts may use this page.</p>
            <ul>
              <li>Manage doctors and patients</li>
              <li>Oversee billing and reports</li>
              <li>Access hospital analytics</li>
            </ul>
          </div>
          <div className="authFooter">
            <Link to="/login/patient">Patient login</Link>
            <Link to="/login/doctor">Doctor login</Link>
          </div>
        </aside>

        <form className="loginForm" onSubmit={handleSubmit}>
          <label>
            Email address
            <input
              type="email"
              placeholder="admin@hospital.com"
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
          <button type="submit" disabled={loading}>{loading ? "Signing in..." : "Sign in as Admin"}</button>
        </form>
      </section>
    </main>
  );
}
