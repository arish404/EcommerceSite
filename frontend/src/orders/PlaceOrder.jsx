import React, { useState } from "react";
import { authFetch } from "../auth/authFetch";

function PlaceOrder() {
  const [items, setItems] = useState([{ variant_id: "", quantity: 1 }]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const token = localStorage.getItem("access");

  const handleChange = (idx, e) => {
    const { name, value } = e.target;
    const newItems = [...items];
    newItems[idx][name] = value;
    setItems(newItems);
  };

  const addItem = () => {
    setItems([...items, { variant_id: "", quantity: 1 }]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const res = await authFetch("http://localhost:8000/orders/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Order placed! Order ID: " + data.order_id);
        setItems([{ variant_id: "", quantity: 1 }]);
      } else {
        setMessage(data.error || "Failed to place order");
      }
    } catch (error) {
      setMessage("Error placing order");
    }
    setLoading(false);
  };

  return (
    <div>
      <h2>Place Order</h2>
      <form onSubmit={handleSubmit}>
        {items.map((item, idx) => (
          <div key={idx}>
            <input
              name="variant_id"
              placeholder="Variant ID"
              value={item.variant_id}
              onChange={(e) => handleChange(idx, e)}
              required
            />
            <input
              name="quantity"
              type="number"
              min="1"
              value={item.quantity}
              onChange={(e) => handleChange(idx, e)}
              required
            />
          </div>
        ))}
        <button type="button" onClick={addItem}>Add Item</button>
        <br />
        <button type="submit" disabled={loading}>
          {loading ? "Placing..." : "Place Order"}
        </button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
}

export default PlaceOrder; 