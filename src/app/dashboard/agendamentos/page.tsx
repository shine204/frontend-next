

"use client";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { motion, AnimatePresence } from "framer-motion";

export default function AgendamentosPage() {
const [agendamentos, setAgendamentos] = useState<any[]>([]);
const [clientes, setClientes] = useState<any[]>([]);
  const [funcionarios, setFuncionarios] = useState<any[]>([]);
  const [servicos, setServicos] = useState<any[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [visualizar, setVisualizar] = useState(false);
  const [editando, setEditando] = useState(false);
  const [agendamentoAtual, setAgendamentoAtual] = useState<any>({
  clienteId: "",
  funcionarioId: "",
  servicoId: "",
  data: "",
  hora: "",
  duracao: "",
  status: "pendente",
  observacoes: "",
});
  const [mensagem, setMensagem] = useState({ texto: "", tipo: "" });
  const [busca, setBusca] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("todos");

  const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const apiFetch = (url: string, options: RequestInit = {}) => {
const token = localStorage.getItem("token");

  return fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
};

  useEffect(() => {
    carregarTudo();
  }, []);

  const carregarTudo = async () => {
    await Promise.all([
      carregarAgendamentos(),
      carregarClientes(),
      carregarFuncionarios(),
      carregarServicos(),
    ]);
  };

 const carregarAgendamentos = async () => {
  try {
    const res = await apiFetch("/api/agendamentos");
    const data = await res.json();
    setAgendamentos(Array.isArray(data) ? data : data.agendamentos || []);
  } catch {
    setAgendamentos([]);
  }
};
const carregarClientes = async () => {
  const token = localStorage.getItem("token");

  const res = await fetch(`${API_URL}/api/clientes`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();
  setClientes(Array.isArray(data) ? data : data.clientes || []);
};

  const carregarFuncionarios = async () => {
    try {
      const res = await fetch(`${API_URL}/api/funcionarios`);
      const data = await res.json();
      setFuncionarios(Array.isArray(data) ? data : data.funcionarios || []);
    } catch {
      setFuncionarios([]);
    }
  };

  const carregarServicos = async () => {
  try {
    const token = localStorage.getItem("token");

    const res = await fetch(`${API_URL}/api/servicos`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    setServicos(Array.isArray(data) ? data : data.servicos || []);
  } catch {
    setServicos([]);
  }
};

  const mostrarMensagem = (texto, tipo) => {
    setMensagem({ texto, tipo });
    setTimeout(() => setMensagem({ texto: "", tipo: "" }), 3000);
  };

  const abrirModal = (agendamento = null, apenasVisualizar = false) => {
    setEditando(!apenasVisualizar && !!agendamento);
    setVisualizar(apenasVisualizar);
    setAgendamentoAtual(
      agendamento || {
        clienteId: "",
        funcionarioId: "",
        servicoId: "",
        data: "",
        hora: "",
        duracao: "",
        status: "pendente",
        observacoes: "",
      }
    );
    setModalAberto(true);
  };

  const fecharModal = () => {
    setModalAberto(false);
    setAgendamentoAtual(null);
    setVisualizar(false);
  };

  const salvarAgendamento = async () => {
    const { clienteId, funcionarioId, servicoId, data, hora } = agendamentoAtual;

    if (!clienteId || !funcionarioId || !servicoId || !data || !hora) {
      mostrarMensagem("⚠️ Preencha todos os campos obrigatórios.", "warning");
      return;
    }

    try {
      const metodo = editando ? "PUT" : "POST";
      const url = editando
        ? `${API_URL}/api/agendamentos/${agendamentoAtual.id}`
        : `${API_URL}/api/agendamentos/criar`;

      const res = await apiFetch(
  editando
    ? `/api/agendamentos/${agendamentoAtual.id}`
    : `/api/agendamentos/criar`,
{
  method: metodo,
  body: JSON.stringify({
    clienteId: Number(agendamentoAtual.clienteId),
    funcionarioId: Number(agendamentoAtual.funcionarioId),
    servicoId: Number(agendamentoAtual.servicoId),
    data: agendamentoAtual.data,
    hora: agendamentoAtual.hora,
    duracao: agendamentoAtual.duracao,
    status: agendamentoAtual.status,
    observacoes: agendamentoAtual.observacoes,
  }),
});

      if (!res.ok) throw new Error("Erro ao salvar");

      mostrarMensagem(
        editando
          ? "✅ Agendamento atualizado com sucesso!"
          : "✅ Agendamento criado com sucesso!",
        "success"
      );
      fecharModal();
      carregarAgendamentos();
    } catch {
      mostrarMensagem("❌ Erro ao salvar agendamento.", "error");
    }
  };

  const excluirAgendamento = async (id) => {
    if (!confirm("Tem certeza que deseja excluir este agendamento?")) return;
    try {
      await fetch(`${API_URL}/api/agendamentos/${id}`, { method: "DELETE" });
      mostrarMensagem("🗑️ Agendamento excluído com sucesso!", "success");
      carregarAgendamentos();
    } catch {
      mostrarMensagem("❌ Erro ao excluir agendamento.", "error");
    }
  };

  const exportarPDF = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/agendamentos/pdf/${id}`);
      if (!res.ok) throw new Error("Erro ao gerar PDF");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `agendamento_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch {
      mostrarMensagem("❌ Erro ao gerar PDF.", "error");
    }
  };

  const agendamentosFiltrados = Array.isArray(agendamentos)
    ? agendamentos.filter((a) => {
        const buscaLower = busca.toLowerCase();
        const matchBusca =
          a.cliente?.nome?.toLowerCase().includes(buscaLower) ||
          a.cliente?.telefone?.toLowerCase().includes(buscaLower) ||
          a.funcionario?.nome?.toLowerCase().includes(buscaLower);

        const matchStatus = filtroStatus === "todos" || a.status === filtroStatus;
        return matchBusca && matchStatus;
      })
    : [];

  const corStatus = {
    pendente: "bg-yellow-100 text-yellow-800",
    concluido: "bg-green-100 text-green-800",
    cancelado: "bg-red-100 text-red-800",
  };

  return (
    <div className="p-6">
      {/* Mensagem */}
      <AnimatePresence>
        {mensagem.texto && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`fixed top-4 right-4 px-4 py-3 rounded-lg shadow-lg text-white font-medium z-50 ${
              mensagem.tipo === "success"
                ? "bg-green-600"
                : mensagem.tipo === "warning"
                ? "bg-yellow-500"
                : "bg-red-600"
            }`}
          >
            {mensagem.texto}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Card de Agendamentos */}
      <Card className="shadow-md">
        <CardHeader className="flex flex-col md:flex-row justify-between items-center gap-3">
          <CardTitle className="text-xl font-semibold">📅 Agendamentos</CardTitle>
          <div className="flex flex-wrap gap-2">
            <Input
              placeholder="Buscar por cliente, telefone ou funcionário..."
              className="w-64"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
            <select
              className="border p-2 rounded-md text-sm bg-white dark:bg-zinc-800 dark:text-white"
              value={filtroStatus}
              onChange={(e) => setFiltroStatus(e.target.value)}
            >
              <option value="todos">Todos</option>
              <option value="pendente">Pendente</option>
              <option value="concluido">Concluído</option>
              <option value="cancelado">Cancelado</option>
            </select>
            <Button onClick={() => abrirModal()}>+ Novo</Button>
          </div>
        </CardHeader>

        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {agendamentosFiltrados.length > 0 ? (
            agendamentosFiltrados.map((a) => (
              <motion.div
                key={a.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white dark:bg-zinc-800 shadow rounded-lg p-4 flex flex-col justify-between"
              >
                <div className="mb-2">
                  <h3 className="text-lg font-bold">{a.cliente?.nome}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-300">
                    Telefone: {a.cliente?.telefone || "-"}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-300">
                    Serviço: {a.servico?.nome}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-300">
                    Funcionário: {a.funcionario?.nome}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-300">
                    Data: {a.data} | Hora: {a.hora} | Duração: {a.duracao || "-"}
                  </p>
                  {a.observacoes && (
                    <p className="text-sm text-gray-500 dark:text-gray-300 mt-1">
                      Observações: {a.observacoes}
                    </p>
                  )}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${corStatus[a.status]}`}
                  >
                    {a.status}
                  </span>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => abrirModal(a, true)}>
                      Ver
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => exportarPDF(a.id)}>
                      PDF
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => abrirModal(a)}>
                      Editar
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => excluirAgendamento(a.id)}
                    >
                      Excluir
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))
          ) : (
            <p className="text-center text-gray-500 col-span-full mt-4">
              Nenhum agendamento encontrado.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Modal de edição/visualização */}
      <AnimatePresence>
        {modalAberto && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white dark:bg-zinc-900 rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
            >
              <h2 className="text-xl font-semibold mb-4">
                {visualizar
                  ? "Visualizar Agendamento"
                  : editando
                  ? "Editar Agendamento"
                  : "Novo Agendamento"}
              </h2>

              <div className="space-y-3">
                {/* Cliente */}
                <div>
                  <label className="block mb-1">Cliente</label>
                  <select
                    className="w-full border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-800"
                    value={agendamentoAtual?.clienteId || ""}
                    onChange={(e) =>
                      setAgendamentoAtual({
                        ...agendamentoAtual,
                        clienteId: Number(e.target.value),
                      })
                    }
                    disabled={visualizar}
                  >
                    <option value="">Selecione o Cliente</option>
                    {clientes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Serviço */}
                <div>
                  <label className="block mb-1">Serviço</label>
                  <select
                    className="w-full border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-800"
                    value={agendamentoAtual?.servicoId || ""}
                    onChange={(e) => {
                      const servicoSel = servicos.find(
                        (s) => s.id === Number(e.target.value)
                      );
                      setAgendamentoAtual({
                        ...agendamentoAtual,
                        servicoId: Number(e.target.value),
                        duracao: servicoSel?.duracao || "",
                      });
                    }}
                    disabled={visualizar}
                  >
                    <option value="">Selecione o Serviço</option>
                    {servicos.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nome}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Funcionário */}
                <div>
                  <label className="block mb-1">Funcionário</label>
                  <select
                    className="w-full border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-800"
                    value={agendamentoAtual?.funcionarioId || ""}
                    onChange={(e) =>
                      setAgendamentoAtual({
                        ...agendamentoAtual,
                        funcionarioId: Number(e.target.value),
                      })
                    }
                    disabled={visualizar}
                  >
                    <option value="">Selecione o Funcionário</option>
                    {funcionarios.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.nome}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Data / Hora / Duração */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block mb-1">Data</label>
                    <Input
                      type="date"
                      value={agendamentoAtual?.data || ""}
                      onChange={(e) =>
                        setAgendamentoAtual({ ...agendamentoAtual, data: e.target.value })
                      }
                      disabled={visualizar}
                    />
                  </div>
                  <div>
                    <label className="block mb-1">Hora</label>
                    <Input
                      type="time"
                      value={agendamentoAtual?.hora || ""}
                      onChange={(e) =>
                        setAgendamentoAtual({ ...agendamentoAtual, hora: e.target.value })
                      }
                      disabled={visualizar}
                    />
                  </div>
                  <div>
                    <label className="block mb-1">Duração</label>
                    <Input
                      placeholder="Duração"
                      value={agendamentoAtual?.duracao || ""}
                      onChange={(e) =>
                        setAgendamentoAtual({ ...agendamentoAtual, duracao: e.target.value })
                      }
                      disabled={visualizar}
                    />
                  </div>
                </div>

                {/* Status */}
                {editando && !visualizar && (
                  <div>
                    <label className="block mb-1">Status</label>
                    <select
                      className="w-full border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-800"
                      value={agendamentoAtual?.status || "pendente"}
                      onChange={(e) =>
                        setAgendamentoAtual({ ...agendamentoAtual, status: e.target.value })
                      }
                    >
                      <option value="pendente">Pendente</option>
                      <option value="concluido">Concluído</option>
                      <option value="cancelado">Cancelado</option>
                    </select>
                  </div>
                )}

                {/* Observações */}
                <div>
                  <label className="block mb-1">Observações</label>
                  <Textarea
                    placeholder="Observações"
                    value={agendamentoAtual?.observacoes || ""}
                    onChange={(e) =>
                      setAgendamentoAtual({ ...agendamentoAtual, observacoes: e.target.value })
                    }
                    disabled={visualizar}
                  />
                </div>

                {/* Botões */}
                <div className="flex justify-end gap-2 mt-2">
                  <Button variant="outline" onClick={fecharModal}>
                    {visualizar ? "Fechar" : "Cancelar"}
                  </Button>
                  {!visualizar && (
                    <Button onClick={salvarAgendamento}>
                      {editando ? "Atualizar" : "Salvar"}
                    </Button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
