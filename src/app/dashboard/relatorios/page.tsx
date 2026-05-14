"use client";

import { useEffect, useState } from "react";
import api from "@/services/api";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
} from "recharts";

interface Relatorio {
 faturas: {
  totalArrecadado: number;
  totalAReceber: number;
  totalFaturas?: number;
  totalPagas?: number;
  totalPendentes?: number;
  totalGeral?: number;

  totalDescontos?: number;
  totalImpostos?: number;

  formasPagamento: { modo: string; total: number }[];
  servicosMaisVendidos: { nome: string; total: number }[];
  atendimentosPorFuncionario: { nome: string; total: number }[];
  evolucaoFinanceira?: { data: string; arrecadado: number; aReceber: number }[];
  evolucaoAgendamentos?: {
    data: string;
    concluido: number;
    pendente: number;
    cancelado: number;
  }[];
};
  estoque: {
    produtosVencidos: any[];
    produtosBaixoEstoque: any[];
    produtosRecentes: any[];
  };
  servicosRecentes: any[];
  clientesRecentes: any[];
  agendamentos: {
    total: number;
    statusAgendamentos: { status: string; total: number }[];
  };
  metas?: {
    funcionario: string;
    descricao: string;
    valorMeta: number;
    valorAlcancado: number;
    percentual: number;
  }[];
}

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#A28DFF", "#FF6584"];

export default function RelatoriosPage() {
  const [relatorio, setRelatorio] = useState<Relatorio | null>(null);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState<"dia" | "mes" | "ano" | "personalizado">("dia");
  const [dataDe, setDataDe] = useState<string>("");
  const [dataAte, setDataAte] = useState<string>("");

const carregarRelatorios = async (params?: any) => {
  try {
    setLoading(true);
    const res = await api.get("/relatorios/dados", { params });
    setRelatorio(res.data);
  } catch (error) {
    console.error("Erro ao carregar relatórios:", error);
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  const hoje = new Date().toISOString().slice(0, 10);
  carregarRelatorios({ dia: hoje });
}, []);



  const aplicarFiltro = () => {
    let params: any = {};
    if (filtro === "personalizado") {
      params.de = dataDe;
      params.ate = dataAte;
    } else if (filtro === "dia") {
      params.dia = new Date().toISOString().slice(0, 10);
    } else if (filtro === "mes") {
      const hoje = new Date();
      params.mes = hoje.getMonth() + 1;
      params.ano = hoje.getFullYear();
    } else if (filtro === "ano") {
      params.ano = new Date().getFullYear();
    }
    carregarRelatorios(params);
  };

  const gerarPDF = async () => {
  try {
    let params: any = {};
    if (filtro === "personalizado") {
      params.de = dataDe;
      params.ate = dataAte;
    } else if (filtro === "dia") {
      params.dia = new Date().toISOString().slice(0, 10);
    } else if (filtro === "mes") {
      const hoje = new Date();
      params.mes = hoje.getMonth() + 1;
      params.ano = hoje.getFullYear();
    } else if (filtro === "ano") {
      params.ano = new Date().getFullYear();
    }

    const res = await api.get("/relatorios/pdf", {
      params,
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `relatorio.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (error) {
    console.error("Erro ao gerar PDF:", error);
  }
};

  if (loading) return <p className="p-4">Carregando relatórios...</p>;
  if (!relatorio) return <p className="p-4">Nenhum dado disponível.</p>;

  const formatarValor = (valor?: number) =>
  (valor ?? 0).toLocaleString("pt-PT", { minimumFractionDigits: 2 });

  return (
    <div className="p-4 space-y-6">
      <h1 className="text-2xl font-bold dark:text-white">
        RELATÓRIOS E ESTATÍSTICAS DAS OPERAÇÕES NO SISTEMA
      </h1>

      {/* Filtros */}
      <div className="flex flex-col sm:flex-row gap-2 items-center">
        <select
          value={filtro}
          onChange={(e) => setFiltro(e.target.value as any)}
          className="border rounded px-2 py-1"
        >
          <option value="dia">Hoje</option>
          <option value="mes">Mês Atual</option>
          <option value="ano">Ano Atual</option>
          <option value="personalizado">Período Personalizado</option>
        </select>

        {filtro === "personalizado" && (
          <>
            <input
              type="date"
              className="border rounded px-2 py-1"
              value={dataDe}
              onChange={(e) => setDataDe(e.target.value)}
            />
            <input
              type="date"
              className="border rounded px-2 py-1"
              value={dataAte}
              onChange={(e) => setDataAte(e.target.value)}
            />
          </>
        )}

        <button
          onClick={aplicarFiltro}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          Aplicar Filtro
        </button>

        <button
          onClick={gerarPDF}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Gerar PDF
        </button>
      </div>

      {/* Grid de Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Resumo Financeiro */}
        <div className="col-span-1 md:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-green-100 dark:bg-green-800 p-4 rounded shadow text-center">
            <p className="text-sm font-medium">Total Faturas</p>
            <p className="text-xl font-bold">{relatorio.faturas.totalFaturas}</p>
          </div>
          <div className="bg-blue-100 dark:bg-blue-800 p-4 rounded shadow text-center">
            <p className="text-sm font-medium">Pagas</p>
            <p className="text-xl font-bold">{relatorio.faturas.totalPagas}</p>
          </div>
          <div className="bg-yellow-100 dark:bg-yellow-800 p-4 rounded shadow text-center">
            <p className="text-sm font-medium">Pendentes</p>
            <p className="text-xl font-bold">{relatorio.faturas.totalPendentes}</p>
          </div>
          <div className="bg-purple-100 dark:bg-purple-800 p-4 rounded shadow text-center">
            <p className="text-sm font-medium">Total Arrecadado</p>
            <p className="text-xl font-bold">{formatarValor(relatorio.faturas.totalArrecadado)} Kz</p>
          </div>
          <div className="bg-red-100 dark:bg-red-800 p-4 rounded shadow text-center">
            <p className="text-sm font-medium">Total a Receber</p>
            <p className="text-xl font-bold">{formatarValor(relatorio.faturas.totalAReceber)} Kz</p>
          </div>
        </div>


<div className="bg-pink-100 dark:bg-pink-800 p-4 rounded shadow text-center">
  <p className="text-sm font-medium">Total Descontos</p>
<p className="text-xl font-bold">
  {formatarValor(relatorio.faturas.totalDescontos ?? 0)} Kz
</p></div>

{/* Total Impostos */}
<div className="bg-orange-100 dark:bg-orange-800 p-4 rounded shadow text-center">
  <p className="text-sm font-medium">Total Impostos</p>
  <p className="text-xl font-bold">
    {formatarValor(relatorio.faturas.totalImpostos)} Kz
  </p>
</div>


{/* === BLOCO: Metas dos Funcionários === */}
{/* === Metas dos Funcionários === */}
{/* === 🔹 Metas dos Funcionários === */}
{/* === BLOCO: Metas dos Funcionários === */}
{relatorio.metas && relatorio.metas.length > 0 && (
  <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow col-span-1 md:col-span-2 lg:col-span-3">
    <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
      Metas dos Funcionários
    </h2>

    {/* 🔸 Resumo Geral */}
    {(() => {
      const totalMetas = relatorio.metas.length;
      const metasAtingidas = relatorio.metas.filter((m: any) => m.atingida === "Sim").length;
      const metasNaoAtingidas = totalMetas - metasAtingidas;
      const percentualSucesso = totalMetas > 0 ? ((metasAtingidas / totalMetas) * 100).toFixed(1) : "0";

      return (
        <div className="mb-6 text-gray-800 dark:text-gray-200">
          <h3 className="font-semibold text-lg mb-2">🔹 Resumo Geral das Metas</h3>
          <ul className="list-disc ml-6 space-y-1 text-sm">
            <li>Total de Metas Estipuladas: {totalMetas}</li>
            <li>Total de Metas Atingidas: {metasAtingidas}</li>
            <li>Total de Metas Não Atingidas: {metasNaoAtingidas}</li>
            <li>Percentual Geral de Sucesso: {percentualSucesso}%</li>
          </ul>
        </div>
      );
    })()}

    {/* 🔸 Lista Individual */}
    <div className="overflow-x-auto">
      <h3 className="font-semibold text-lg mb-2 text-gray-800 dark:text-gray-200">
        🔹 Lista Individual de Metas
      </h3>
      <table className="w-full text-sm border border-gray-300 dark:border-gray-700">
        <thead>
          <tr className="bg-gray-100 dark:bg-gray-700 text-left">
            <th className="p-2">Funcionário</th>
            <th className="p-2">Período</th>
            <th className="p-2">Realizados/Meta</th>
            <th className="p-2">Situação</th>
          </tr>
        </thead>
        <tbody>
          {relatorio.metas.map((m: any, i: number) => (
            <tr
              key={i}
              className="border-t border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              <td className="p-2">{m.funcionario}</td>
              <td className="p-2 capitalize">{m.periodo}</td>
              <td className="p-2">
  {String(m.realizados).includes("/") ? m.realizados : `${m.realizados}/${m.meta}`}
</td>

              <td className="p-2">
                {m.atingida === "Sim" ? (
                  <span className="text-green-600 font-semibold">✅ Atingida</span>
                ) : (
                  <span className="text-red-600 font-semibold">❌ Não atingida</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
)}







        {/* Evolução Financeira */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded shadow col-span-1 md:col-span-2">
          <h2 className="font-bold text-lg mb-2">Evolução Financeira</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={relatorio.faturas.evolucaoFinanceira || []}
              margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="data" />
              <YAxis />
              <Tooltip formatter={(v: number) => formatarValor(v) + " Kz"} />
              <Legend />
              <Bar dataKey="aReceber" name="A Receber" fill="#FFBB28" barSize={20} />
              <Line dataKey="arrecadado" name="Arrecadado" stroke="#0088FE" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>




        {/* Tendência de Agendamentos */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded shadow col-span-1 md:col-span-2">
          <h2 className="font-bold text-lg mb-2">Tendência de Agendamentos</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={relatorio.faturas.evolucaoAgendamentos || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="data" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="concluido" name="Concluído" fill="#00C49F" />
              <Bar dataKey="pendente" name="Pendente" fill="#FFBB28" />
              <Bar dataKey="cancelado" name="Cancelado" fill="#FF6584" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Vendas por Forma de Pagamento */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded shadow">
          <h2 className="font-bold text-lg mb-2">Vendas por Forma de Pagamento</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={relatorio.faturas.formasPagamento}>
              <XAxis dataKey="modo" />
              <YAxis />
              <Tooltip formatter={(v: number) => formatarValor(v) + " Kz"} />
              <Bar dataKey="total" fill="#0088FE" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status dos Agendamentos */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded shadow">
          <h2 className="font-bold text-lg mb-2">Status dos Agendamentos</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={relatorio.agendamentos.statusAgendamentos}
                dataKey="total"
                nameKey="status"
                cx="50%"
                cy="50%"
                outerRadius={80}
                label={({ status, total }) => `${status}: ${total}`}
              >
                {relatorio.agendamentos.statusAgendamentos.map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Serviços Mais Vendidos */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded shadow">
          <h2 className="font-bold text-lg mb-2">Serviços Mais Vendidos</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={relatorio.faturas.servicosMaisVendidos}>
              <XAxis dataKey="nome" />
              <YAxis />
              <Tooltip formatter={(v: number) => formatarValor(v)} />
              <Bar dataKey="total" fill="#FFBB28" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Atendimentos por Funcionário */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded shadow">
          <h2 className="font-bold text-lg mb-2">Atendimentos por Funcionário</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={relatorio.faturas.atendimentosPorFuncionario}>
              <XAxis dataKey="nome" />
              <YAxis />
              <Tooltip formatter={(v: number) => v} />
              <Bar dataKey="total" fill="#FF8042" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Estoque */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded shadow">
          <h2 className="font-bold text-lg mb-2">Situação do Estoque</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="bg-red-100 dark:bg-red-800 p-2 rounded text-center">Vencidos: {relatorio.estoque.produtosVencidos.length}</div>
            <div className="bg-yellow-100 dark:bg-yellow-800 p-2 rounded text-center">Baixo Estoque: {relatorio.estoque.produtosBaixoEstoque.length}</div>
            <div className="bg-green-100 dark:bg-green-800 p-2 rounded text-center">Recentes: {relatorio.estoque.produtosRecentes.length}</div>
          </div>
        </div>

        {/* Novos Clientes */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded shadow max-h-72 overflow-y-auto">
          <h2 className="font-bold text-lg mb-2">Novos Clientes</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {relatorio.clientesRecentes.map((c, i) => (
              <div key={i} className="p-2 bg-gray-100 dark:bg-gray-700 rounded flex justify-between">
                <span>{c.nome}</span>
                <span className="text-gray-500 text-sm">{c.telefone || "-"}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Novos Serviços */}
        <div className="bg-white dark:bg-gray-800 p-4 rounded shadow max-h-72 overflow-y-auto">
          <h2 className="font-bold text-lg mb-2">Novos Serviços</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {relatorio.servicosRecentes.map((s, i) => (
              <div key={i} className="p-2 bg-gray-100 dark:bg-gray-700 rounded">{s.nome}</div>
            ))}
          </div>
          
        </div>
      </div>
    </div>
    
  );
}


