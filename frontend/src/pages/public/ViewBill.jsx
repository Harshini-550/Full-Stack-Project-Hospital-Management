import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../api/client";

export default function ViewBill() {
  const { id } = useParams();
  const [bill, setBill] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadBill = async () => {
      try {
        const { data } = await api.get(`/public/bills/${id}`);
        setBill(data);
      } catch (err) {
        setError(err.response?.data?.message || "Bill not found");
      }
    };

    loadBill();
  }, [id]);

  const downloadPdf = () => {
    const apiRoot = import.meta.env.VITE_API_URL || "/api";
    window.open(`${apiRoot}/public/bills/${id}/pdf`, "_blank");
  };

  if (error) return <section className="publicSection publicPage"><div className="sectionHeading"><h1>View Bill</h1><p>{error}</p></div></section>;
  if (!bill) return <div>Loading bill...</div>;

  return (
    <section className="publicSection publicPage">
      <div className="sectionHeading">
        <h1>Bill Details</h1>
        <p>Booking ID: {id}</p>
      </div>
      <div className="panel">
        <p><strong>Patient:</strong> {bill.patient?.name}</p>
        <p><strong>Phone:</strong> {bill.patient?.phone}</p>
        <p><strong>Total:</strong> Rs. {bill.total}</p>
        <p><strong>Status:</strong> {bill.status}</p>
        <h2>Charges</h2>
        <ul>
          {bill.charges.map((charge, index) => (
            <li key={index}>{charge.description}: Rs. {charge.amount}</li>
          ))}
        </ul>
        <button onClick={downloadPdf}>Download PDF</button>
      </div>
    </section>
  );
}
