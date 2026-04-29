import { Activity, CalendarDays, CreditCard, LayoutDashboard, LogOut, Stethoscope, Users } from "lucide-react";
import { Navigate, NavLink, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { useRealtime } from "./hooks/useRealtime";
import Appointments from "./pages/Appointments";
import Billing from "./pages/Billing";
import Doctors from "./pages/Doctors";
import Patients from "./pages/Patients";
import DoctorDashboard from "./pages/DoctorDashboard";
import AdminDashboard from "./pages/AdminDashboard";

const navItems = [
  { to: "", label: "Dashboard", icon: LayoutDashboard, hideFor: [] },
  { to: "doctors", label: "Doctors", icon: Stethoscope, hideFor: ["doctor"] },
  { to: "patients", label: "Patients", icon: Users, hideFor: ["doctor"] },
  { to: "appointments", label: "Appointments", icon: CalendarDays, hideFor: [] },
  { to: "billing", label: "Billing", icon: CreditCard, hideFor: [] }
];

export default function App({ basePath = "/dashboard" }) {
  const { user, logout } = useAuth();
  const { notifications, queue } = useRealtime(user);
  const role = user?.role;

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><Activity size={28} /> Advanced HMS</div>
        <nav>
          {navItems
            .filter((item) => !item.hideFor.includes(role))
            .map((item) => {
              const Icon = item.icon;
              const to = item.to ? `${basePath}/${item.to}` : basePath;
              return (
                <NavLink key={to} to={to} end={item.to === ""}>
                  <Icon size={18} /> {item.label}
                </NavLink>
              );
            })}
        </nav>
        <button className="ghost" onClick={logout}><LogOut size={18} /> Logout</button>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <strong>{user?.name}</strong>
            <span>{user?.role}</span>
          </div>
          <div className="live">
            <span>{queue.length} in live queue</span>
            <span>{notifications.length} new alerts</span>
          </div>
        </header>
        <Routes>
          <Route index element={role === "doctor" ? <DoctorDashboard /> : <AdminDashboard />} />
          {role === "admin" && <Route path="doctors" element={<Doctors />} />}
          {role === "admin" && <Route path="patients" element={<Patients />} />}
          <Route path="appointments" element={<Appointments />} />
          <Route path="billing" element={<Billing />} />
          <Route path="*" element={<Navigate to={basePath} replace />} />
        </Routes>
      </main>
    </div>
  );
}
