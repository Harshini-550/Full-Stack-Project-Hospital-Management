export default function About({ hospital }) {
  const facilities = hospital?.facilities?.length ? hospital.facilities : ["24/7 Emergency", "ICU", "Diagnostic Lab", "Digital Pharmacy"];

  return (
    <section className="publicSection publicPage">
      <div className="sectionHeading">
        <h1>About {hospital?.name || "Advanced Care Hospital"}</h1>
        <p>{hospital?.description}</p>
      </div>
      <div className="aboutGrid">
        <article>
          <h2>Mission</h2>
          <p>{hospital?.mission || "Deliver safe, accessible, patient-first healthcare with clinical excellence."}</p>
        </article>
        <article>
          <h2>Vision</h2>
          <p>{hospital?.vision || "Become the region's most trusted digital-first multispecialty hospital."}</p>
        </article>
      </div>
      <div className="facilityBand">
        {facilities.map((facility) => <span key={facility}>{facility}</span>)}
      </div>
    </section>
  );
}
