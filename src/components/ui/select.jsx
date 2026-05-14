// src/components/ui/select.jsx
import { useState } from "react";

export function Select({ options = [], className = "", ...props }) {
  const [value, setValue] = useState("");
  return (
    <select
      className={`border rounded px-3 py-2 w-full text-black dark:text-white bg-white dark:bg-zinc-700 ${className}`}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      {...props}
    >
      <option value="">Selecione</option>
      {options.map((opt) => (
        <option key={opt.value || opt} value={opt.value || opt}>
          {opt.label || opt}
        </option>
      ))}
    </select>
  );
}
