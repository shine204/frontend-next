"use client";

import { useEffect, useState } from "react";
import { Toaster, toast } from "sonner";
import api from "@/utils/api";

export default function DashboardServicos() {
  const [servicosAtivos, setServicosAtivos] = useState([]);
  const [servicosInativos, setServicosInativos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingServico, setEditingServico] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    nome: "",
    descricao: "",
    duracao: 0,
    preco: 0,
    categoria: "",
    observacoes: "",
    status: "ativo",
  });
  const [filtros, setFiltros] = useState({ nome: "", categoria: "" });

  // Buscar serviços com filtros
  const fetchServicos = async () => {
  try {
    const params = {};
    if (filtros.nome) params.nome = filtros.nome;
    if (filtros.categoria) params.categoria = filtros.categoria;

    const res = await api.get("/servicos", { params });

    const lista = Array.isArray(res.data)
      ? res.data
      : res.data.servicos || res.data.data || [];


  } catch (err) {
    console.error("Erro ao buscar serviços:", err);
    toast.error("Erro ao carregar os serviços.");
    setServicos([]); // 🔒 segurança
  }
};

  useEffect(() => {
  carregarServicos();
}, []);

const carregarServicos = async () => {
  try {
    const [ativosRes, inativosRes] = await Promise.all([
      api.get("/servicos", { params: { status: "ativo", limit: 1000 } }),
      api.get("/servicos", { params: { status: "inativo", limit: 1000 } }),
    ]);

    const ativos = ativosRes.data.servicos || [];
    const inativos = inativosRes.data.servicos || [];

    setServicosAtivos(ativos);
    setServicosInativos(inativos);

  } catch (err) {
    console.error(err);
    setServicosAtivos([]);
    setServicosInativos([]);
  }
};
// 🟢 Reativar serviço
const reativarServico = async (id) => {
  try {
    await api.put(`/servicos/${id}/reativar`);
    toast.success("Serviço reativado com sucesso!");
    carregarServicos();
  } catch (err) {
    toast.error("Erro ao reativar serviço!");
  }
};

  // Abrir modal novo
  const abrirModalNovo = () => {
    setEditingServico(null);
    setError("");
    setForm({
      nome: "",
      descricao: "",
      duracao: 0,
      preco: 0,
      categoria: "",
      observacoes: "",
      status: "ativo",
    });
    setShowModal(true);
  };

  // Abrir modal editar
  const abrirModalEditar = (servico) => {
    setEditingServico(servico);
    setError("");
    setForm({
      nome: servico.nome || "",
      descricao: servico.descricao || "",
      duracao: servico.duracao || 0,
      preco: servico.preco || 0,
      categoria: servico.categoria || "",
      observacoes: servico.observacoes || "",
      status: servico.status || "ativo",
    });
    setShowModal(true);
  };

  // Validação dos campos obrigatórios
  const validarCampos = () => {
    if (!form.nome.trim()) return "O campo Nome é obrigatório.";
    if (!form.categoria.trim()) return "O campo Categoria é obrigatório.";
    if (!form.preco || form.preco <= 0) return "Informe um preço válido.";
    if (!form.duracao || form.duracao <= 0) return "Informe uma duração válida.";
    return null;
  };

  // Criar ou atualizar serviço
  const handleSubmit = async () => {
    const erro = validarCampos();
    if (erro) {
      setError(erro);
      toast.warning(erro);
      return;
    }

    try {
      if (editingServico) {
        await api.put(`/servicos/${editingServico.id}`, form);
        toast.success("Serviço atualizado com sucesso!");
      } else {
        await api.post("/servicos", form);
        toast.success("Serviço criado com sucesso!");
      }

      setShowModal(false);
      fetchServicos();
    } catch (err) {
      console.error(err);
      toast.error("Erro ao salvar serviço. Verifique os dados e tente novamente.");
    }
  };

  // Deletar serviço
  const handleDelete = async (id) => {
    if (!confirm("Deseja realmente deletar este serviço?")) return;
    try {
      await api.delete(`/servicos/${id}`);
      fetchServicos();
      toast.success("Serviço deletado com sucesso!");
    } catch (err) {
  console.error(err);
  const msg = err.response?.data?.error || "Erro ao deletar serviço.";
  toast.error(msg);
}
 };

  // Campos numéricos: remover zero ao focar
  const handleFocus = (campo) => {
    if (form[campo] === 0) setForm((prev) => ({ ...prev, [campo]: "" }));
  };

  const handleBlur = (campo) => {
    if (form[campo] === "" || form[campo] === null)
      setForm((prev) => ({ ...prev, [campo]: 0 }));
  };

  return (
    <div className="p-4 space-y-6 relative">
      <Toaster richColors position="top-right" />

      {/* Filtros */}
      <div className="flex flex-wrap gap-2 items-center">
        <input
          className="border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-800"
          placeholder="Pesquisar por nome"
          value={filtros.nome}
          onChange={(e) =>
            setFiltros((prev) => ({ ...prev, nome: e.target.value }))
          }
        />
        <input
          className="border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-800"
          placeholder="Categoria"
          value={filtros.categoria}
          onChange={(e) =>
            setFiltros((prev) => ({ ...prev, categoria: e.target.value }))
          }
        />
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl"
          onClick={abrirModalNovo}
        >
          Novo Serviço
        </button>

  {/* 📄 Botão para exportar PDF */}
  <button
    onClick={async () => {
      try {
        const response = await api.get("/servicos/exportar/pdf", {
          responseType: "blob",
        });

        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "servicos.pdf");
        document.body.appendChild(link);
        link.click();
        toast.success("PDF exportado com sucesso!");
      } catch (err) {
        console.error(err);
        toast.error("Erro ao gerar PDF dos serviços");
      }
    }}
    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl"
  >
    Exportar PDF
  </button>
      </div>

      {/* Lista de serviços */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border text-sm">
          <thead>
            <tr className="border bg-gray-100 dark:bg-zinc-700">
              <th className="border px-2 py-1">Nome</th>
              <th className="border px-2 py-1">Categoria</th>
              <th className="border px-2 py-1">Preço (Kz)</th>
              <th className="border px-2 py-1">Duração (min)</th>
              <th className="border px-2 py-1">Status</th>
              <th className="border px-2 py-1">Ações</th>
            </tr>
          </thead>
          <tbody>
            {servicosAtivos.map((s) => (
              <tr key={s.id} className="border hover:bg-gray-50 dark:hover:bg-zinc-700/30">
                <td className="border px-2 py-1">{s.nome}</td>
                <td className="border px-2 py-1">{s.categoria}</td>
                <td className="border px-2 py-1">{s.preco ? s.preco.toFixed(2) : "0.00"}</td>
                <td className="border px-2 py-1">{s.duracao}</td>
                <td className="border px-2 py-1">{s.status}</td>
                <td className="border px-2 py-1 flex gap-2">
                  <button
                    className="bg-yellow-500 hover:bg-yellow-600 text-white px-2 py-1 rounded"
                    onClick={() => abrirModalEditar(s)}
                  >
                    Editar
                  </button>
                  <button
                    className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded"
                    onClick={() => handleDelete(s.id)}
                  >
                    Deletar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

{/* ===================== */}
{/* 🔴 SERVIÇOS INATIVOS */}
{/* ===================== */}
<div className="mt-10">
  <h2 className="text-lg font-semibold text-red-500 mb-2">Serviços Inativos</h2>
  <table className="min-w-full bg-zinc-900 border border-zinc-700 rounded-lg overflow-hidden">
    <thead className="bg-zinc-800 text-white">
      <tr>
        <th className="px-4 py-2 text-left">Nome</th>
        <th className="px-4 py-2">Categoria</th>
        <th className="px-4 py-2">Preço</th>
        <th className="px-4 py-2">Ações</th>
      </tr>
    </thead>
    <tbody>
     {servicosInativos.map((s) => (
    <tr key={s.id} className="border-t border-zinc-700 text-zinc-300">
      <td className="px-4 py-2">{s.nome}</td>
      <td className="px-4 py-2 text-center">{s.categoria}</td>
      <td className="px-4 py-2 text-center">{s.preco ? s.preco.toFixed(2) : "0.00"}</td>
      <td className="px-4 py-2 text-center">
        <button
          onClick={() => reativarServico(s.id)}
          className="bg-green-600 hover:bg-green-700 text-white text-sm px-3 py-1 rounded-md"
        >
          Reativar
        </button>
      </td>
    </tr>
))}
    </tbody>
  </table>
</div>


      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setShowModal(false)}
          ></div>

          <div className="relative bg-white dark:bg-zinc-900 rounded-2xl shadow-lg z-50 max-w-md w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">
              {editingServico ? "Editar Serviço" : "Novo Serviço"}
            </h2>

            <div className="space-y-3 text-black dark:text-white">
              {/* Campos com rótulos */}
              {[
                { label: "Nome", name: "nome", type: "text", required: true },
                { label: "Categoria", name: "categoria", type: "text", required: true },
              ].map((field) => (
                <div key={field.name}>
                  <label className="block mb-1 font-semibold">
                    {field.label} {field.required && <span className="text-red-500">*</span>}
                  </label>
                  <input
                    type={field.type}
                    value={form[field.name]}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, [field.name]: e.target.value }))
                    }
                    className={`w-full border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-800 ${
                      !form[field.name].trim() && error ? "border-red-500" : ""
                    }`}
                  />
                </div>
              ))}

              <div>
                <label className="block mb-1 font-semibold">
                  Preço (Kz) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={form.preco}
                  onFocus={() => handleFocus("preco")}
                  onBlur={() => handleBlur("preco")}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, preco: Number(e.target.value) }))
                  }
                  className={`w-full border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-800 ${
                    (!form.preco || form.preco <= 0) && error ? "border-red-500" : ""
                  }`}
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold">
                  Duração (minutos) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={form.duracao}
                  onFocus={() => handleFocus("duracao")}
                  onBlur={() => handleBlur("duracao")}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, duracao: Number(e.target.value) }))
                  }
                  className={`w-full border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-800 ${
                    (!form.duracao || form.duracao <= 0) && error ? "border-red-500" : ""
                  }`}
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold">Descrição</label>
                <textarea
                  className="w-full border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-800"
                  value={form.descricao}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, descricao: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold">Observações</label>
                <textarea
                  className="w-full border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-800"
                  value={form.observacoes}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, observacoes: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold">Status</label>
                <select
                  className="w-full border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-800"
                  value={form.status}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, status: e.target.value }))
                  }
                >
                  <option value="ativo">Ativo</option>
                  <option value="inativo">Inativo</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded"
                onClick={() => setShowModal(false)}
              >
                Cancelar
              </button>
              <button
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                onClick={handleSubmit}
              >
                {editingServico ? "Salvar Alterações" : "Criar Serviço"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
