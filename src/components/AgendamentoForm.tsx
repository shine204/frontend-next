"use client";
import { useEffect, useState } from "react";

/*
 Expects backend endpoints:
  GET /api/clients
  GET /api/funcionarios
  GET /api/servicos
  POST /api/agendamentos  (create with conflict check)
*/
type FormAgendamento = {
  clientId: string;
  funcionarioId: string;
  servicoId: string;
  dataInicio: string;
  observacoes: string;
};

export default function AgendamentoForm({
  initialData = null as FormAgendamento | null, onSaved = ()=>{}, onCancel = ()=>{} }) {
const [clients, setClients] = useState<Client[]>([]);
type Client = {
  id: number;
  nome: string;
};

type Funcionario = {
  id: number;
  nome: string;
};

const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);

  type Servico = {
  id: number;
  nome: string;
  preco?: number;
};

const [servicos, setServicos] = useState<Servico[]>([]);

  const [form, setForm] = useState<FormAgendamento>({
    clientId: "",
    funcionarioId: "",
    servicoId: "",
    dataInicio: "", // e.g. 2025-10-03T14:30
    observacoes: ""
  });
  
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/clients").then(r=>r.json()).then(setClients).catch(()=>{});
    fetch("/api/funcionarios").then(r=>r.json()).then(setFuncionarios).catch(()=>{});
    fetch("/api/servicos").then(r=>r.json()).then(setServicos).catch(()=>{});
  }, []);

useEffect(() => {
  if (initialData) {
    setForm({
      clientId: initialData.clientId,
      funcionarioId: initialData.funcionarioId,
      servicoId: initialData.servicoId,
      dataInicio: initialData.dataInicio
        ? initialData.dataInicio.slice(0, 16)
        : "",
      observacoes: initialData.observacoes || ""
    });
  }
}, [initialData]);

  const change = (e) => setForm({...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true); setMsg("");
    try {
      // dataInicio precisa ser ISO string
      const payload = {
        ...form,
        dataInicio: new Date(form.dataInicio).toISOString()
      };
      const res = await fetch("http://localhost:5000/api/agendamentos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || "Erro ao criar agendamento");
      onSaved();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Erro desconhecido");
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <select name="clientId" value={form.clientId} onChange={change} required className="p-2 border rounded">
          <option value="">Selecionar cliente</option>
          {clients.map(c=> <option key={c.id} value={c.id}>{c.nome}</option>)}
        </select>

        <select name="servicoId" value={form.servicoId} onChange={change} required className="p-2 border rounded">
          <option value="">Selecionar serviço</option>
          {servicos.map(s=> <option key={s.id} value={s.id}>{s.nome} — {s.preco}€</option>)}
        </select>

        <select name="funcionarioId" value={form.funcionarioId} onChange={change} required className="p-2 border rounded">
          <option value="">Selecionar profissional</option>
          {funcionarios.map(f=> <option key={f.id} value={f.id}>{f.nome}</option>)}
        </select>
      </div>

      <div>
        <label className="block mb-1">Data e hora</label>
        <input name="dataInicio" type="datetime-local" value={form.dataInicio} onChange={change} className="p-2 border rounded w-full" required />
      </div>

      <textarea name="observacoes" value={form.observacoes} onChange={change} placeholder="Observações" className="w-full p-2 border rounded" />

      <div className="flex gap-2">
        <button type="submit" disabled={loading} className="bg-blue-600 text-white px-4 py-2 rounded">{loading ? "Aguarde..." : "Agendar"}</button>
        <button type="button" onClick={onCancel} className="px-4 py-2 border rounded">Cancelar</button>
      </div>

      {msg && <p className="text-sm text-red-500">{msg}</p>}
    </form>
  );
}
