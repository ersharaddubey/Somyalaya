import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
const API_BASE = "http://localhost:5000/api/payment";
function PaymentStatus() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState("checking...");
  const [details, setDetails] = useState(null);
  useEffect(() => {
    const orderId = searchParams.get("order_id");
    if (!orderId) {
      setStatus("No order_id found in URL");
      return;
    }
    fetch(`${API_BASE}/verify/${orderId}`).then(res => res.json()).then(data => {
      setDetails(data);
      setStatus(data.order_status || "UNKNOWN");
    }).catch(err => {
      console.error(err);
      setStatus("Error verifying payment");
    });
  }, [searchParams]);
  return <div style={{
    maxWidth: 400,
    margin: "60px auto",
    textAlign: "center"
  }}>
      <h2>Payment Status</h2>
      <p>
        Status: <strong>{status}</strong>
      </p>

      {status === "PAID" && <p style={{
      color: "green"
    }}>Payment successful!</p>}
      {status === "EXPIRED" && <p style={{
      color: "red"
    }}>Payment session expired.</p>}
      {status === "ACTIVE" && <p>Payment is still pending / processing.</p>}

      {details && <pre style={{
      textAlign: "left",
      background: "#f4f4f4",
      padding: 10
    }}>
          {JSON.stringify(details, null, 2)}
        </pre>}
    </div>;
}
export default PaymentStatus;
