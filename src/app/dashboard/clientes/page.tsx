"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";

const apiFetch = (url: string, options: any = {}) => {
  const token = localStorage.getItem("token");

  return fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
};

function Toast({
  message,
  type,
  onClose,
}: {
  message: string;
  type: "success" | "error";
  onClose: () => void;
}) {
  return (
    <div
      className={`fixed top-4 right-4 px-4 py-2 rounded-lg shadow-lg text-white z-50 ${
        type === "success" ? "bg-green-600" : "bg-red-600"
      }`}
    >
      <div className="flex items-center gap-2">
        <span>{message}</span>
        <button onClick={onClose} className="ml-2 font-bold">
          ×
        </button>
      </div>
    </div>
  );
}

export default function ClientesPage() {
  const [clientes, setClientes] = useState<any[]>([]);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(
    null
  );
  const [form, setForm] = useState({
    id: null,
    nome: "",
    genero: "",
    documento: "",
    telefone: "",
    email: "",
    ocupacao: "",
    residencia: "",
    observacao: "",
  });
  const [editando, setEditando] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [busca, setBusca] = useState("");

  const limite = 10;
  const apiUrl = "http://localhost:5000/api/clientes";

  const carregarClientes = async (pagina = 1) => {
    try {
      const res = await apiFetch(`${apiUrl}?page=${pagina}&limit=${limite}`);
      if (!res.ok) throw new Error("Erro ao buscar clientes");
      const data = await res.json();
      setClientes(data.clientes || []);
      setPaginaAtual(data.paginaAtual);
      setTotalPaginas(data.totalPaginas);
    } catch (err) {
      console.error(err);
      setToast({ message: "❌ Erro ao carregar clientes", type: "error" });
    }
  };

  useEffect(() => {
    carregarClientes(paginaAtual);
  }, [paginaAtual]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCarregando(true);
    try {
      const method = editando ? "PUT" : "POST";
      const url = editando ? `${apiUrl}/${form.id}` : apiUrl;

      const res = await apiFetch(url, {
        method,
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        setToast({
          message: editando ? "✅ Cliente atualizado!" : "✅ Cliente cadastrado!",
          type: "success",
        });
        setForm({
          id: null,
          nome: "",
          genero: "",
          documento: "",
          telefone: "",
          email: "",
          ocupacao: "",
          residencia: "",
          observacao: "",
        });
        setEditando(false);
        setShowModal(false);
        carregarClientes(paginaAtual);
      } else {
        setToast({ message: "❌ " + (data.error || data.msg), type: "error" });
      }
    } catch {
      setToast({ message: "❌ Falha ao conectar com o servidor", type: "error" });
    }

    setTimeout(() => setToast(null), 3000);
    setCarregando(false);
  };

  const handleEdit = (cliente: any) => {
    setForm(cliente);
    setEditando(true);
    setShowModal(true);
  };

  const handleDuplicar = (cliente: any) => {
    setForm({
      id: null,
      nome: cliente.nome,
      genero: cliente.genero,
      documento: cliente.documento,
      telefone: cliente.telefone,
      email: cliente.email,
      ocupacao: cliente.ocupacao,
      residencia: cliente.residencia,
      observacao: cliente.observacao,
    });
    setEditando(false);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Deseja realmente excluir este cliente?")) return;

    try {
      const res = await apiFetch(`${apiUrl}/${id}`, { method: "DELETE" });
      if (res.ok) setToast({ message: "🗑️ Cliente excluído!", type: "success" });
      else setToast({ message: "❌ Erro ao excluir cliente", type: "error" });
      carregarClientes(paginaAtual);
    } catch {
      setToast({ message: "❌ Falha ao excluir cliente", type: "error" });
    }
    setTimeout(() => setToast(null), 3000);
  };

  const clientesFiltrados = clientes.filter((c) => {
    const termo = busca.toLowerCase();
    return (
      c.nome?.toLowerCase().includes(termo) ||
      c.telefone?.toLowerCase().includes(termo) ||
      c.documento?.toLowerCase().includes(termo) ||
      c.email?.toLowerCase().includes(termo)
    );
  });

  return (
    <div className="p-6 min-h-screen bg-gray-50 dark:bg-zinc-900 text-black dark:text-white transition">
      <h1 className="text-2xl font-bold mb-6 text-center">📋 Gestão de Clientes</h1>

      {/* Barra de busca + botões */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <input
          placeholder="🔍 Pesquisar por nome, telefone, documento ou e-mail..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="border p-2 rounded w-full md:w-1/3 text-black dark:text-white bg-white dark:bg-zinc-700"
        />

        <div className="flex gap-2">
          <Button
            onClick={async () => {
              try {
                const res = await fetch(`${apiUrl}/exportar-pdf`);
                if (!res.ok) throw new Error("Erro ao gerar PDF");

                const blob = await res.blob();
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                link.download = "relatorio_clientes.pdf";
                document.body.appendChild(link);
                link.click();
                link.remove();
              } catch (err) {
                setToast({ message: "❌ Erro ao exportar PDF", type: "error" });
              }
            }}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            📄 Exportar PDF
          </Button>

          <Dialog open={showModal} onOpenChange={setShowModal}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setEditando(false);
                  setForm({
                    id: null,
                    nome: "",
                    genero: "",
                    documento: "",
                    telefone: "",
                    email: "",
                    ocupacao: "",
                    residencia: "",
                    observacao: "",
                  });
                }}
              >
                ➕ Cadastrar Cliente
              </Button>
            </DialogTrigger>

            <DialogContent
              className="sm:max-w-lg w-full p-6 bg-white dark:bg-zinc-800 text-black dark:text-white rounded-lg shadow-lg"
              aria-describedby="descricao-dialogo"
            >
              <DialogHeader>
                <DialogTitle>{editando ? "Editar Cliente" : "Novo Cliente"}</DialogTitle>
                <p id="descricao-dialogo" className="sr-only">
                  Preencha os dados do cliente para cadastro ou edição.
                </p>
              </DialogHeader>

              <form id="cliente-form" onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
                <input
                  placeholder="Nome"
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  className="border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-700"
                  required
                />
                <select
                  value={form.genero}
                  onChange={(e) => setForm({ ...form, genero: e.target.value })}
                  className="border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-700"
                  required
                >
                  <option value="">Selecione o gênero</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Feminino">Feminino</option>
                  <option value="Outro">Outro</option>
                </select>
                <input
                  placeholder="Documento"
                  value={form.documento}
                  onChange={(e) => setForm({ ...form, documento: e.target.value })}
                  className="border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-700"
                />
                <input
                  placeholder="Telefone"
                  value={form.telefone}
                  onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                  className="border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-700"
                  required
                />
                <input
                  placeholder="E-mail"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-700"
                />
                <input
                  placeholder="Ocupação"
                  value={form.ocupacao}
                  onChange={(e) => setForm({ ...form, ocupacao: e.target.value })}
                  className="border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-700"
                />
                <input
                  placeholder="Residência"
                  value={form.residencia}
                  onChange={(e) => setForm({ ...form, residencia: e.target.value })}
                  className="border p-2 rounded col-span-2 text-black dark:text-white bg-white dark:bg-zinc-700"
                />
                <textarea
                  placeholder="Observação"
                  value={form.observacao || ""}
                  onChange={(e) => setForm({ ...form, observacao: e.target.value })}
                  className="border p-2 rounded col-span-2 text-black dark:text-white bg-white dark:bg-zinc-700"
                  rows={3}
                />
              </form>

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowModal(false)}>
                  Cancelar
                </Button>
                <Button type="submit" form="cliente-form">
                  {editando ? "Salvar Alterações" : "Salvar"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Lista de clientes */}
      <div className="overflow-x-auto bg-white dark:bg-zinc-800 rounded-xl shadow-lg mt-6">
        <table className="min-w-full border-collapse">
          <thead className="bg-blue-600 text-white">
            <tr>
              <th className="p-3 text-left">Nome</th>
              <th className="p-3 text-left">Telefone</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Documento</th>
              <th className="p-3 text-left">Gênero</th>
              <th className="p-3 text-left">Observação</th>
              <th className="p-3 text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            {clientesFiltrados.length > 0 ? (
              clientesFiltrados.map((c) => (
                <tr
                  key={c.id}
                  className="border-b border-gray-200 dark:border-zinc-700 hover:bg-gray-100 dark:hover:bg-zinc-700 transition"
                >
                  <td className="p-3">{c.nome}</td>
                  <td className="p-3">{c.telefone}</td>
                  <td className="p-3">{c.email || "-"}</td>
                  <td className="p-3">{c.documento}</td>
                  <td className="p-3">{c.genero}</td>
                  <td className="p-3">{c.observacao || "-"}</td>
                  <td className="p-3 text-center">
                    <button
                      onClick={() => handleEdit(c)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded mr-2"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDuplicar(c)}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded mr-2"
                    >
                      Duplicar
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="text-center p-4 text-gray-500">
                  Nenhum cliente encontrado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Paginação */}
      <div className="flex justify-center items-center gap-4 mt-6">
        <button
          onClick={() => setPaginaAtual((p) => Math.max(1, p - 1))}
          disabled={paginaAtual === 1}
          className={`px-4 py-2 rounded ${
            paginaAtual === 1
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 text-white"
          }`}
        >
          ⬅️ Anterior
        </button>

        <span className="text-lg font-medium">
          Página {paginaAtual} de {totalPaginas}
        </span>

        <button
          onClick={() => setPaginaAtual((p) => Math.min(totalPaginas, p + 1))}
          disabled={paginaAtual === totalPaginas}
          className={`px-4 py-2 rounded ${
            paginaAtual === totalPaginas
              ? "bg-gray-300 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 text-white"
          }`}
        >
          Próxima ➡️
        </button>
      </div>

      {/* Toast */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}