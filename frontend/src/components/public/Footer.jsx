export default function Footer({ hospital }) {
  return (
    <footer className="siteFooter">
      <div>
        <strong>{hospital?.name || "Advanced Care Hospital"}</strong>
        <p>{hospital?.description || "Modern multispecialty hospital care with digital appointment support."}</p>
      </div>
      <div>
        <span>{hospital?.address || "Health Avenue, Hyderabad"}</span>
        <span>{hospital?.contact || "+91 90000 00000"}</span>
        <span>{hospital?.email || "care@advancedhospital.com"}</span>
      </div>
    </footer>
  );
}
