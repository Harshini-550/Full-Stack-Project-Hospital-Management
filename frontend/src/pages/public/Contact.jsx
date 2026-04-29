import { Mail, MapPin, Phone } from "lucide-react";

export default function Contact({ hospital }) {
  return (
    <section className="publicSection publicPage">
      <div className="sectionHeading">
        <h1>Contact</h1>
        <p>Reach the hospital desk for appointments, billing, and care coordination.</p>
      </div>
      <div className="contactGrid">
        <article><MapPin size={22} /><strong>Address</strong><span>{hospital?.address || "Health Avenue, Hyderabad"}</span></article>
        <article><Phone size={22} /><strong>Phone</strong><span>{hospital?.contact || "+91 90000 00000"}</span></article>
        <article><Mail size={22} /><strong>Email</strong><span>{hospital?.email || "care@advancedhospital.com"}</span></article>
      </div>
      <form className="contactForm">
        <input placeholder="Your name" />
        <input placeholder="Your email" type="email" />
        <textarea placeholder="Message" />
        <button type="button">Send Message</button>
      </form>
    </section>
  );
}
