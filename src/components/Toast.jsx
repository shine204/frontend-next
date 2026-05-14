// src/components/Toast.jsx
import React, { useEffect, useState } from "react";

export default function Toast({ message, type = "success", duration = 3000 }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  if (!visible) return null;

  const colors = {
    success: "bg-green-500 text-white",
    error: "bg-red-500 text-white",
    info: "bg-blue-500 text-white",
  };

  return (
    <div className={`fixed top-5 right-5 px-4 py-2 rounded-lg shadow-lg ${colors[type]}`}>
      {message}
    </div>
  );
}
