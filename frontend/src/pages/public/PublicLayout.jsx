import Footer from "../../components/public/Footer";
import Navbar from "../../components/public/Navbar";

export default function PublicLayout({ hospital, children }) {
  return (
    <div className="publicSite">
      <Navbar hospitalName={hospital?.name} />
      {children}
      <Footer hospital={hospital} />
    </div>
  );
}
