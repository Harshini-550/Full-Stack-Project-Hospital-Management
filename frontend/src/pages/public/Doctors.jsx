import DoctorCard from "../../components/public/DoctorCard";

export default function PublicDoctors({ doctors }) {
  return (
    <section className="publicSection publicPage">
      <div className="sectionHeading">
        <h1>Our Doctors</h1>
        <p>Choose a specialist, then book an appointment through the secure hospital portal.</p>
      </div>
      <div className="doctorGrid">
        {doctors.map((doctor) => <DoctorCard key={doctor._id} doctor={doctor} />)}
      </div>
    </section>
  );
}
