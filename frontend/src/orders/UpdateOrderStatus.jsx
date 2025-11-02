import React, { useState } from "react";
import { authFetch } from "../auth/authFetch";

function UpdateOrderStatus({ orderId }) {
  const [status, setStatus] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("access");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const res = await authFetch(`http://localhost:8000/orders/${orderId}/status/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Order status updated!");
      } else {
        setMessage(data.error || "Failed to update status");
      }
    } catch (error) {
      setMessage("Error updating status");
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <select value={status} onChange={(e) => setStatus(e.target.value)} required>
        <option value="">Select Status</option>
        <option value="pending">Pending</option>
        <option value="processing">Processing</option>
        <option value="shipped">Shipped</option>
        <option value="delivered">Delivered</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <button type="submit" disabled={loading}>
        {loading ? "Updating..." : "Update Status"}
      </button>
      {message && <span style={{ marginLeft: 8 }}>{message}</span>}
    </form>
  );
}

export default UpdateOrderStatus; 