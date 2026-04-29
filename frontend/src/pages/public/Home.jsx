import { ArrowRight, CalendarCheck, HeartPulse, ShieldCheck, Stethoscope } from "lucide-react";
import { Link } from "react-router-dom";
import DoctorCard from "../../components/public/DoctorCard";
import ServiceCard from "../../components/public/ServiceCard";

const services = [
  { title: "Cardiology", description: "Heart care, ECG, preventive screening, and specialist consultations." },
  { title: "Neurology", description: "Brain, nerve, headache, seizure, and stroke consultation support." },
  { title: "Orthopedics", description: "Bone, joint, sports injury, and rehabilitation services." },
  { title: "Diagnostics", description: "Fast lab tests, imaging coordination, and digital reports." }
];

export default function Home({ hospital, doctors }) {
  return (
    <>
      <section className="hero">
        <div>
          <span className="eyebrow"><HeartPulse size={16} /> Digital-first hospital care</span>
          <h1>{hospital?.name || "Advanced Care Hospital"}</h1>
          <p>{hospital?.description || "Compassionate multispecialty healthcare with smart appointments, live queues, and connected patient history."}</p>
          <div className="heroActions">
            <Link to="/book-appointment">Book Appointment <ArrowRight size={18} /></Link>
            <Link to="/doctors" className="outlineLink">View Doctors</Link>
          </div>
        </div>
        <div className="heroPanel">
          <article><CalendarCheck size={24} /><strong>Live queue</strong><span>Track appointments in real time</span></article>
          <article><Stethoscope size={24} /><strong>Expert doctors</strong><span>Care across major departments</span></article>
          <article><ShieldCheck size={24} /><strong>Secure records</strong><span>History, bills, and prescriptions</span></article>
        </div>
      </section>

      <section className="publicSection">
        <div className="sectionHeading">
          <h2>Services</h2>
          <p>Specialist care designed around fast booking and clear follow-up.</p>
        </div>
        <div className="serviceGrid">{services.map((service) => <ServiceCard key={service.title} {...service} />)}</div>
      </section>

      <section className="publicSection">
        <div className="sectionHeading">
          <h2>Featured doctors</h2>
          <p>Meet a few of our available specialists.</p>
        </div>
        <div className="doctorGrid">{doctors.slice(0, 3).map((doctor) => <DoctorCard key={doctor._id} doctor={doctor} />)}</div>
      </section>
    </>
  );
}
