import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "admin@hms.com", password: "password123", phone: "", role: "admin" });
  const [error, setError] = useState("");
  const { login, register, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    try {
      if (mode === "login") await login(form.email, form.password);
      else await register(form);
      navigate(searchParams.get("redirect") || "/dashboard");
    } catch (err) {
      if (err.code === "ERR_NETWORK" || err.code === "ECONNABORTED") {
        setError(err.message);
        return;
      }
      setError(err.response?.data?.message || err.message || "Unable to continue");
    }
  };

  const switchMode = () => {
    const nextMode = mode === "login" ? "register" : "login";
    setMode(nextMode);
    setError("");
    setForm(
      nextMode === "login"
        ? { name: "", email: "admin@hms.com", password: "password123", phone: "", role: "admin" }
        : { name: "", email: "", password: "", phone: "", role: "admin" }
    );
  };

  return (
    <div className="authPage">
      <form className="authCard" onSubmit={submit}>
        <h1>{mode === "login" ? "Sign in" : "Create account"}</h1>
        {mode === "register" && <input placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />}
        <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input placeholder="Password" type="password" minLength="6" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        {mode === "register" && (
          <>
            <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="patient">Patient</option>
              <option value="admin">Admin</option>
            </select>
          </>
        )}
        {error && <p className="error">{error}</p>}
        <button disabled={loading}>{loading ? "Please wait" : mode === "login" ? "Login" : "Register"}</button>
        <button type="button" className="linkButton" onClick={switchMode}>
          {mode === "login" ? "Need an account?" : "Already registered?"}
        </button>
      </form>
    </div>
  );
}
