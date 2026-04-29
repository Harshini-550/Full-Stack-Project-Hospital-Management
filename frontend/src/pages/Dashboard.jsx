import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../api/client";
import DataTable from "../components/DataTable";

export default function Dashboard({ liveQueue, notifications }) {
  const [analytics, setAnalytics] = useState({
    stats: { totalPatients: 0, totalDoctors: 0, totalAppointments: 0 },
    revenue: [],
    appointmentsPerDay: [],
    doctorWorkload: [],
    appointmentStatus: [],
    recentAppointments: [],
    recentBills: []
  });
  const [error, setError] = useState("");

  const loadAnalytics = async () => {
    try {
      setError("");
      const { data } = await api.get("/analytics");
      setAnalytics({
        stats: { totalPatients: 0, totalDoctors: 0, totalAppointments: 0, ...(data.stats || {}) },
        revenue: data.revenue || [],
        appointmentsPerDay: data.appointmentsPerDay || [],
        doctorWorkload: data.doctorWorkload || [],
        appointmentStatus: data.appointmentStatus || [],
        recentAppointments: data.recentAppointments || [],
        recentBills: data.recentBills || []
      });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Dashboard could not be loaded");
    }
  };

  useEffect(() => {
    loadAnalytics();
    const timer = window.setInterval(loadAnalytics, 15000);
    const onFocus = () => loadAnalytics();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, []);

  const revenue = analytics.revenue.map((item) => ({ date: item._id, revenue: item.revenue }));
  const appointments = analytics.appointmentsPerDay.map((item) => ({ date: item._id, count: item.count }));

  return (
    <section className="page">
      <div className="pageHeader">
        <h1>Dashboard</h1>
        <button onClick={loadAnalytics}>Refresh</button>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="cards">
        <Link to="/dashboard/patients"><article><span>Total patients</span><strong>{analytics.stats.totalPatients}</strong></article></Link>
        <Link to="/dashboard/doctors"><article><span>Total doctors</span><strong>{analytics.stats.totalDoctors}</strong></article></Link>
        <Link to="/dashboard/appointments"><article><span>Total appointments</span><strong>{analytics.stats.totalAppointments}</strong></article></Link>
        <Link to="/dashboard/billing"><article><span>Revenue</span><strong>Rs. {revenue.reduce((s, r) => s + r.revenue, 0).toLocaleString()}</strong></article></Link>
        <Link to="/dashboard/appointments"><article><span>Live Queue</span><strong>{liveQueue.length}</strong></article></Link>
        <article><span>Unread Alerts</span><strong>{notifications.length}</strong></article>
      </div>
      <div className="charts">
        <div className="panel">
          <h2>Revenue</h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={revenue}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis /><Tooltip /><Line dataKey="revenue" stroke="#147d64" strokeWidth={3} /></LineChart>
          </ResponsiveContainer>
        </div>
        <div className="panel">
          <h2>Appointments per day</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={appointments}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis /><Tooltip /><Bar dataKey="count" fill="#3b6ea8" /></BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="gridTwo">
        <div className="panel">
          <h2>Doctor workload</h2>
          <DataTable columns={[{ key: "name", label: "Doctor" }, { key: "appointments", label: "Appointments" }]} rows={analytics.doctorWorkload} />
        </div>
        <div className="panel">
          <h2>Notifications</h2>
          <DataTable columns={[{ key: "title", label: "Title" }, { key: "message", label: "Message" }]} rows={notifications} empty="No live alerts yet" />
        </div>
      </div>
      <div className="gridTwo">
        <div className="panel">
          <h2>Recent appointments</h2>
          <DataTable columns={[
            { key: "patient", label: "Patient", render: (row) => row.patient?.name || "N/A" },
            { key: "doctor", label: "Doctor", render: (row) => row.doctor?.user?.name || "N/A" },
            { key: "date", label: "Date", render: (row) => new Date(row.date).toLocaleDateString() },
            { key: "status", label: "Status" }
          ]} rows={analytics.recentAppointments} />
        </div>
        <div className="panel">
          <h2>Recent bills</h2>
          <DataTable columns={[
            { key: "patient", label: "Patient", render: (row) => row.patient?.name || "N/A" },
            { key: "total", label: "Total", render: (row) => `Rs. ${row.total}` },
            { key: "status", label: "Status" }
          ]} rows={analytics.recentBills} />
        </div>
      </div>
    </section>
  );
}
