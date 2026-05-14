"use client";
import { useState, useEffect } from "react";

type Cliente = {
  id: number;
  nome: string;
  genero?: string;
  documento?: string;
  telefone?: string;
  email?: string;
  ocupacao?: string;
  residencia?: string;
  observacoes?: string;
};

type Props = {
  initialData?: Cliente | null;
  onSaved?: (cliente: Cliente) => void;
  onCancel?: () => void;
};

export default function ClienteForm({
  initialData = null,
  onSaved = () => {},
  onCancel = () => {},
}: Props) {
  const [form, setForm] = useState({
    nome: "",
    genero: "",
    documento: "",
    telefone: "",
    ocupacao: "",
    residencia: "",
    observacoes: ""
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

 useEffect(() => {
  if (initialData) {
    setForm({
      nome: initialData.nome || "",
      genero: initialData.genero || "",
      documento: initialData.documento || "",
      telefone: initialData.telefone || "",
      ocupacao: initialData.ocupacao || "",
      residencia: initialData.residencia || "",
      observacoes: initialData.observacoes || "",
    });
  }
}, [initialData]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      const url = initialData ? `/api/clients/${initialData.id}` : `/api/clients`;
      const method = initialData ? "PUT" : "POST";
      const res = await fetch(`http://localhost:5000${url}`, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || "Erro");
      setMsg("Salvo com sucesso.");
      onSaved(data.client || data);
    } catch (err: any) {
  setMsg(err.message || "Erro ao salvar");
}
 finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <input name="nome" value={form.nome} onChange={change} placeholder="Nome" className="p-2 border rounded" required />
        <select name="genero" value={form.genero} onChange={change} className="p-2 border rounded">
          <option value="">Gênero</option>
          <option>Masculino</option>
          <option>Feminino</option>
          <option>Outro</option>
        </select>
        <input name="documento" value={form.documento} onChange={change} placeholder="Nº documento" className="p-2 border rounded" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <input name="telefone" value={form.telefone} onChange={change} placeholder="Telefone" className="p-2 border rounded" />
        <input name="ocupacao" value={form.ocupacao} onChange={change} placeholder="Ocupação" className="p-2 border rounded" />
        <input name="residencia" value={form.residencia} onChange={change} placeholder="Local de residência / trabalho / estudo" className="p-2 border rounded" />
      </div>

      <textarea name="observacoes" value={form.observacoes} onChange={change} placeholder="Observações" className="w-full p-2 border rounded" />

      <div className="flex gap-2">
        <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded">
          {loading ? "Salvando..." : "Salvar"}
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-2 border rounded">Cancelar</button>
      </div>

      {msg && <p className="text-sm text-gray-700">{msg}</p>}
    </form>
  );
}
 