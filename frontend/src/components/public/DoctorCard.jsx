import { CalendarDays } from "lucide-react";
import { Link } from "react-router-dom";

const fallbackImage = "https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=600&q=80";

export default function DoctorCard({ doctor }) {
  const slots = doctor.availabilitySlots || [];
  const nextSlot = slots[0];

  return (
    <article className="doctorCard">
      <img src={doctor.profileImage || fallbackImage} alt={doctor.user?.name || "Doctor"} />
      <div>
        <strong>Dr. {doctor.user?.name || "Hospital Doctor"}</strong>
        <span>{doctor.specialization}</span>
        <p>{doctor.experienceYears || 0}+ years experience</p>
        <p className="doctorAvailability">
          <CalendarDays size={16} />
          {nextSlot ? `${new Date(nextSlot.date).toLocaleDateString()} ${nextSlot.startTime}-${nextSlot.endTime}` : "Availability updating soon"}
        </p>
        <Link to={`/book-appointment/${doctor._id}`}>Book Appointment</Link>
      </div>
    </article>
  );
}
