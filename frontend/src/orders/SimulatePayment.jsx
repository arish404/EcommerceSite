import React, { useState } from "react";
import { authFetch } from "../auth/authFetch";

function SimulatePayment({ orderId }) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("access");

  const handleSimulate = async () => {
    setLoading(true);
    setMessage("");
    try {
      const res = await authFetch(`http://localhost:8000/orders/${orderId}/pay/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Payment simulated!");
      } else {
        setMessage(data.error || "Failed to simulate payment");
      }
    } catch (error) {
      setMessage("Error simulating payment");
    }
    setLoading(false);
  };

  return (
    <div>
      <button onClick={handleSimulate} disabled={loading}>
        {loading ? "Simulating..." : "Simulate Payment"}
      </button>
      {message && <span style={{ marginLeft: 8 }}>{message}</span>}
    </div>
  );
}

export default SimulatePayment; 