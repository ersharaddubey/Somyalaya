import { useState, useEffect } from "react";
const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(null);
  useEffect(() => {
    fetchPayments();
    loadRazorpayScript();
  }, []);
  const loadRazorpayScript = () => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    document.body.appendChild(script);
  };
  const fetchPayments = async () => {
    try {
      const token = localStorage.getItem("token");
      const [paidRes, pendingRes] = await Promise.all([fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/payments`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }), fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/payments/pending`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })]);
      setPayments(await paidRes.json());
      setPendingPayments(await pendingRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  const handlePay = async payment => {
    setPaying(payment._id);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/payments/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: payment.amount,
          paymentId: payment._id
        })
      });
      const order = await res.json();
      if (!res.ok) return alert(order.message || "Payment shuru nahi ho payi");
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: "INR",
        name: "Design Platform",
        description: payment.description || "Payment",
        order_id: order.id,
        handler: async response => {
          await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5001'}/api/customer/payments/verify`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              ...response,
              paymentId: payment._id
            })
          });
          fetchPayments();
        },
        prefill: {
          name: localStorage.getItem("userName") || "",
          email: localStorage.getItem("userEmail") || ""
        },
        theme: {
          color: getComputedStyle(document.documentElement).getPropertyValue("--sy-brand").trim()
        }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error("Payment error:", err);
    } finally {
      setPaying(null);
    }
  };
  if (loading) return <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2"></div>
    </div>;
  return <div className="min-h-screen p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Payments</h1>
        <p className="mt-1">Pending aur completed payments</p>
      </div>

      
      {pendingPayments.length > 0 && <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            ⏳ Pending Payments
          </h2>
          <div className="space-y-4">
            {pendingPayments.map((p, i) => <div key={i} className="border shadow-sm rounded-2xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <p className="font-semibold">{p.description || "Payment"}</p>
                  <p className="text-sm">Project: {p.projectName || "N/A"}</p>
                  <p className="text-xs mt-0.5">{new Date(p.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  <p className="text-xl font-bold">₹{p.amount?.toLocaleString("en-IN")}</p>
                  <button onClick={() => handlePay(p)} disabled={paying === p._id} className="px-5 py-2.5 rounded-xl text-sm font-medium transition disabled:opacity-50 shadow-sm">
                    {paying === p._id ? "Processing..." : "Pay Now"}
                  </button>
                </div>
              </div>)}
          </div>
        </div>}

      
      <div>
        <h2 className="text-xl font-semibold mb-4">Payment History</h2>
        {payments.length === 0 ? <div className="text-center py-16 border rounded-2xl shadow-sm">
            <p className="text-5xl mb-3 opacity-60">💳</p>
            <p className="font-medium">There is no payment history.</p>
          </div> : <div className="rounded-2xl border overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="font-medium border-b">
                    <th className="text-left py-3.5 px-4">Description</th>
                    <th className="text-left py-3.5 px-4">Amount</th>
                    <th className="text-left py-3.5 px-4">Date</th>
                    <th className="text-left py-3.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {payments.map((p, i) => <tr key={i} className="transition">
                      <td className="py-3.5 px-4 font-medium">{p.description || "Payment"}</td>
                      <td className="py-3.5 px-4 font-semibold">₹{p.amount?.toLocaleString("en-IN")}</td>
                      <td className="py-3.5 px-4">{new Date(p.createdAt).toLocaleDateString("en-IN")}</td>
                      <td className="py-3.5 px-4">
                        <span className="border px-2.5 py-1 rounded-full text-xs font-semibold">
                          Paid
                        </span>
                      </td>
                    </tr>)}
                </tbody>
              </table>
            </div>
          </div>}
      </div>
    </div>;
};
export default Payments;
