import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useEffect, useState } from "react";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import { AuthProvider, useAuth } from "./context/AuthContext";
import api from "./api/client";
import About from "./pages/public/About";
import BookAppointment from "./pages/public/BookAppointment";
import Contact from "./pages/public/Contact";
import Home from "./pages/public/Home";
import PublicDoctors from "./pages/public/Doctors";
import PublicLayout from "./pages/public/PublicLayout";
import DoctorLogin from "./pages/DoctorLogin";
import AdminLogin from "./pages/AdminLogin";
import TrackBooking from "./pages/public/TrackBooking";
import ViewBill from "./pages/public/ViewBill";
import "./styles.css";

const DoctorRoute = ({ children }) => {
  const { user } = useAuth();
  return user?.role === "doctor" ? children : <Navigate to="/doctor/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { user } = useAuth();
  return user?.role === "admin" ? children : <Navigate to="/admin/login" replace />;
};

const PublicRoutes = () => {
  const [hospital, setHospital] = useState(null);
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    Promise.all([api.get("/hospital"), api.get("/doctors/public")])
      .then(([hospitalRes, doctorsRes]) => {
        setHospital(hospitalRes.data);
        setDoctors(doctorsRes.data);
      })
      .catch(() => {});
  }, []);

  return (
    <PublicLayout hospital={hospital}>
      <Routes>
        <Route path="/" element={<Home hospital={hospital} doctors={doctors} />} />
        <Route path="/doctors" element={<PublicDoctors doctors={doctors} />} />
        <Route path="/contact" element={<Contact hospital={hospital} />} />
        <Route path="/book-appointment" element={<BookAppointment />} />
        <Route path="/book-appointment/:doctorId" element={<BookAppointment />} />
        <Route path="/track-booking" element={<TrackBooking />} />
        <Route path="/view-bill/:id" element={<ViewBill />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PublicLayout>
  );
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ErrorBoundary>
          <Routes>
            <Route path="/doctor/login" element={<DoctorLogin />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/doctor/dashboard/*" element={<DoctorRoute><App basePath="/doctor/dashboard" /></DoctorRoute>} />
            <Route path="/admin/dashboard/*" element={<AdminRoute><App basePath="/admin/dashboard" /></AdminRoute>} />
            <Route path="/*" element={<PublicRoutes />} />
          </Routes>
        </ErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
