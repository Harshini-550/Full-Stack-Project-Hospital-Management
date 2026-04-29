import { Activity } from "lucide-react";
import { Link, NavLink } from "react-router-dom";

export default function Navbar({ hospitalName = "Advanced Care Hospital" }) {
  return (
    <header className="siteNav">
      <Link className="siteBrand" to="/">
        <Activity size={26} />
        <span>{hospitalName}</span>
      </Link>
      <nav>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/about">About</NavLink>
        <NavLink to="/doctors">Doctors</NavLink>
        <NavLink to="/contact">Contact</NavLink>
        <NavLink to="/book-appointment">Book Appointment</NavLink>
        <NavLink to="/track-booking">Track Booking</NavLink>
        <NavLink to="/doctor/login" className="navCta">Doctor Login</NavLink>
      </nav>
    </header>
  );
}
