import React, { useState } from "react";

function AddToCartButton({ variantId }) {
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const token = localStorage.getItem("access");

  const handleAdd = async () => {
    setMessage("");
    try {
      const res = await fetch("http://localhost:8000/cart/add/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ variant_id: variantId, quantity }),
      });
      const data = await res.json();
      if (res.ok) {
        setMessage("Added to cart!");
      } else {
        setMessage(data.error || "Failed to add to cart");
      }
    } catch (error) {
      setMessage("Error adding to cart");
    }
  };

  return (
    <div>
      <input
        type="number"
        min="1"
        value={quantity}
        onChange={(e) => setQuantity(Number(e.target.value))}
        style={{ width: "60px" }}
      />
      <button onClick={handleAdd}>Add to Cart</button>
      {message && <span style={{ marginLeft: 8 }}>{message}</span>}
    </div>
  );
}

export default AddToCartButton; 