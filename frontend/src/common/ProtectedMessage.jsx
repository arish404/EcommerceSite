import React, { useEffect, useState } from "react";

function ProtectedMessage() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const token = localStorage.getItem("access");

  useEffect(() => {
    fetch("http://localhost:8000/protected/", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setMessage(data.message);
        setLoading(false);
      })
      .catch(() => {
        setError("Failed to fetch protected message");
        setLoading(false);
      });
  }, [token]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;

  return <div>{message}</div>;
}

export default ProtectedMessage; 