"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function ComissoesPage() {
  const [funcionarios, setFuncionarios] = useState([]);
  const [funcionarioId, setFuncionarioId] = useState("");
  const [periodo, setPeriodo] = useState("diario");
  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");

  const [dados, setDados] = useState([]);
  const [totalPeriodo, setTotalPeriodo] = useState(0);

  useEffect(() => {
  fetch(`${API_URL}/api/funcionarios`)  // ✅ CORRIGIDO: adicionou /api
    .then(res => res.json())
    .then(data => setFuncionarios(data))
    .catch(err => console.error("Erro ao carregar funcionários:", err));
}, []);

  const buscarComissoes = async () => {
    if (!funcionarioId) return alert("Selecione um funcionário");

    const params = new URLSearchParams();

params.append("funcionarioId", funcionarioId);
params.append("periodo", periodo);

if (dataInicio) params.append("dataInicio", dataInicio);
if (dataFim) params.append("dataFim", dataFim);


const res = await fetch(`${API_URL}/api/comissoes?${params}`); // ✅ adicionado /api
  if (!res.ok) {
    alert("Erro ao buscar comissões");
    return;
  }

const data = await res.json();


    setDados(data.relatorio || []);
    setTotalPeriodo(
  (data.relatorio || []).reduce(
    (acc, f) => acc + Number(f.totalComissao || 0),
    0
  )
);

  };

  const exportarPDF = () => {
    if (!funcionarioId) return alert("Selecione um funcionário");

    const params = new URLSearchParams();

params.append("funcionarioId", funcionarioId);
params.append("periodo", periodo);

if (dataInicio) params.append("dataInicio", dataInicio);
if (dataFim) params.append("dataFim", dataFim);


window.open(`${API_URL}/api/comissoes/pdf?${params}`, "_blank");  };

  return (
    <div className="p-6 bg-gray-50 dark:bg-zinc-900 min-h-screen">
      <h1 className="text-xl font-semibold mb-4">
        Relatório de Percentagens
      </h1>

      {/* FILTROS */}
      <div className="flex flex-wrap gap-2 mb-6">
        <select
          value={funcionarioId}
          onChange={e => setFuncionarioId(e.target.value)}
          className="p-2 border rounded"
        >
          <option value="">Selecione o funcionário</option>
          {funcionarios.map(f => (
            <option key={f.id} value={f.id}>{f.nome}</option>
          ))}
        </select>

        <select
          value={periodo}
          onChange={e => setPeriodo(e.target.value)}
          className="p-2 border rounded"
        >
          <option value="diario">Diário</option>
          <option value="semanal">Semanal</option>
          <option value="mensal">Mensal</option>
        </select>

        <input type="date" value={dataInicio} onChange={e => setDataInicio(e.target.value)} />
        <input type="date" value={dataFim} onChange={e => setDataFim(e.target.value)} />

        {/* Botão para buscar comissões */}
        <Button onClick={buscarComissoes} className="mt-4 bg-blue-600 text-white">
          Buscar Comissões
        </Button>

        {/* Botão para exportar PDF do backend */}
        <Button onClick={exportarPDF} className="mt-4 bg-green-600 text-white">
          Exportar PDF Oficial
        </Button>
      </div>

  {/* TABELA DE COMISSÕES */}
<table className="min-w-full border text-sm text-left">
  <thead className="bg-gray-200 dark:bg-zinc-800">
    <tr>
      <th className="px-4 py-2">Serviço</th>
      <th className="px-4 py-2">Qtde</th>
      <th className="px-4 py-2">Valor</th>
      <th className="px-4 py-2">%</th>
      <th className="px-4 py-2">Funcionário</th>
    </tr>
  </thead>
  <tbody>
    {dados.map((f, i) =>
  (f.servicos || []).map((s, j) => (
        <tr key={`${i}-${j}`} className="border-t">
          <td className="px-4 py-2">{s.nome}</td>
          <td className="px-4 py-2">{s.quantidade}</td>
          <td className="px-4 py-2">{Number(s.valor).toLocaleString()} Kz</td>
          <td className="px-4 py-2">{s.percentual}%</td>
          <td className="px-4 py-2">{f.funcionario}</td>
        </tr>
      ))
    )}
  </tbody>
</table>





      <div className="mt-4 text-lg font-semibold">
        Total ganho no período: {totalPeriodo.toLocaleString()} Kz
      </div>
    </div>
  );
}
