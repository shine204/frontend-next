"use client";

import { useEffect, useState } from "react";
import api from "@/utils/api";

export default function UsuariosDashboard() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
  nomeCompleto: "",
  nomeUsuario: "",
  email: "",
  telefone: "",
  senha: "",
  funcao: "Funcionário",
  status: "Ativo",
  empresaId: 1, // ou selecionar da lista de empresas
  acessoRelatorios: false,
  acessoEstoque: false,
  criarUsuarios: false,
  emitirFaturas: false,
  criarAgendamentos: false,
  verFinanceiro: false,
});
  const [editingId, setEditingId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 5;

  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");

  const [currentUser, setCurrentUser] = useState(null);

  // 🔹 Carregar usuários e dados do usuário logado
  const fetchUsuarios = async () => {
    setLoading(true);
    try {
      const res = await api.get("/users");
      setUsuarios(res.data);

      // Pegar dados do usuário logado do token
      const tokenUser = JSON.parse(localStorage.getItem("user")) || {};
      setCurrentUser(tokenUser);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        alert("Não autorizado. Faça login novamente.");
      } else if (err.response?.status === 403) {
        alert("Acesso negado.");
      } else {
        alert("Erro ao carregar usuários.");
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsuarios();
  }, []);

  // 🔹 Criar ou atualizar usuário
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/users/${editingId}`, form);
        alert("Usuário atualizado com sucesso!");
      } else {
        await api.post("/users", form);
        alert("Usuário criado com sucesso!");
      }
      setModalOpen(false);
      setForm({
        nomeCompleto: "",
        nomeUsuario: "",
        email: "",
        telefone: "",
        senha: "",
        funcao: "Funcionário",
        status: "Ativo",
        acessoRelatorios: false,
        acessoEstoque: false,
        criarUsuarios: false,
        emitirFaturas: false,
        criarAgendamentos: false,
        verFinanceiro: false,
      });
      setEditingId(null);
      fetchUsuarios();
    } catch (err) {
      console.error(err);
      if (err.response?.status === 403) {
        alert("Acesso negado: você não tem permissão para esta ação.");
      } else {
        alert("Erro ao salvar usuário.");
      }
    }
  };

  // 🔹 Editar usuário
  const handleEdit = (usuario) => {
    setForm({ ...usuario, senha: "" });
    setEditingId(usuario.id);
    setModalOpen(true);
  };

  // 🔹 Deletar usuário
  const handleDelete = async (id) => {
    if (!confirm("Deseja realmente deletar este usuário?")) return;
    try {
      await api.delete(`/users/${id}`);
      fetchUsuarios();
    } catch (err) {
      console.error(err);
      if (err.response?.status === 403) {
        alert("Acesso negado: você não pode deletar este usuário.");
      } else {
        alert("Erro ao deletar usuário.");
      }
    }
  };

  // 🔹 Alternar status
  const handleToggleStatus = async (id, currentStatus) => {
    if (!confirm("Deseja realmente alterar o status?")) return;
    const novoStatus = currentStatus === "Ativo" ? "Bloqueado" : "Ativo";
    try {
      await api.patch(`/users/${id}/status`, { status: novoStatus });
      fetchUsuarios();
    } catch (err) {
      console.error(err);
      if (err.response?.status === 403) {
        alert("Acesso negado: você não pode alterar o status deste usuário.");
      } else {
        alert("Erro ao atualizar status.");
      }
    }
  };

  // 🔹 Resetar senha
  const handleResetSenha = async (id) => {
    if (!confirm("Deseja realmente redefinir a senha deste usuário?")) return;
    try {
      const res = await api.post(`/users/${id}/reset-senha`);
      alert(`Nova senha: ${res.data.novaSenha}`);
    } catch (err) {
      console.error(err);
      if (err.response?.status === 403) {
        alert("Acesso negado: você não pode resetar a senha deste usuário.");
      } else {
        alert("Erro ao redefinir senha.");
      }
    }
  };

  // 🔹 Ordenação
  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  // 🔹 Filtrar e ordenar usuários
  const filteredUsuarios = usuarios
    .filter(
      (u) =>
        u.nomeCompleto.toLowerCase().includes(search.toLowerCase()) ||
        u.nomeUsuario.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (!sortField) return 0;
      const valA = a[sortField] ?? "";
      const valB = b[sortField] ?? "";
      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

  const totalPages = Math.ceil(filteredUsuarios.length / perPage);
  const displayedUsuarios = filteredUsuarios.slice(
    (currentPage - 1) * perPage,
    currentPage * perPage
  );

  const isAdmin = currentUser?.funcao === "Administrador";

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Gestão de Usuários</h1>

      <div className="flex flex-wrap justify-between items-center mb-4 gap-2">
        <input
          type="text"
          placeholder="Buscar por nome, usuário ou email"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className="border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-700 flex-1"
        />
        <button
          onClick={() => setModalOpen(true)}
          className={`px-4 py-2 rounded text-white ${
            isAdmin
              ? "bg-blue-600 hover:bg-blue-700"
              : "bg-gray-400 cursor-not-allowed"
          }`}
          disabled={!isAdmin}
        >
          Criar Novo Usuário
        </button>
      </div>

      {/* Lista de usuários */}
      {loading ? (
        <p>Carregando...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white dark:bg-zinc-800 border rounded">
            <thead>
              <tr>
                {[
                  { label: "ID", field: "id" },
                  { label: "Nome", field: "nomeCompleto" },
                  { label: "Usuário", field: "nomeUsuario" },
                  { label: "Email", field: "email" },
                  { label: "Função", field: "funcao" },
                  { label: "Status", field: "status" },
                ].map((col) => (
                  <th
                    key={col.field}
                    className="border p-2 cursor-pointer"
                    onClick={() => handleSort(col.field)}
                  >
                    {col.label}{" "}
                    {sortField === col.field ? (sortOrder === "asc" ? "↑" : "↓") : ""}
                  </th>
                ))}
                <th className="border p-2">Ações</th>
              </tr>
            </thead>
            <tbody>
              {displayedUsuarios.map((u) => (
                <tr key={u.id} className="text-black dark:text-white">
                  <td className="border p-2">{u.id}</td>
                  <td className="border p-2">{u.nomeCompleto}</td>
                  <td className="border p-2">{u.nomeUsuario}</td>
                  <td className="border p-2">{u.email}</td>
                  <td className="border p-2">{u.funcao}</td>
                  <td className="border p-2">{u.status}</td>
                  <td className="border p-2 flex flex-wrap gap-2">
                    <button
                      onClick={() => handleEdit(u)}
                      className="bg-yellow-500 px-2 py-1 rounded text-white"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleToggleStatus(u.id, u.status)}
                      className="bg-indigo-600 px-2 py-1 rounded text-white"
                    >
                      {u.status === "Ativo" ? "Bloquear" : "Ativar"}
                    </button>
                    <button
                      onClick={() => handleResetSenha(u.id)}
                      className="bg-green-600 px-2 py-1 rounded text-white"
                    >
                      Resetar Senha
                    </button>
                    <button
                      onClick={() => handleDelete(u.id)}
                      className="bg-red-600 px-2 py-1 rounded text-white"
                    >
                      Deletar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Paginação */}
          <div className="flex justify-center mt-4 gap-2">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                className={`px-3 py-1 rounded ${
                  currentPage === i + 1
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 dark:bg-zinc-700"
                }`}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white dark:bg-zinc-800 p-6 rounded shadow-lg w-full max-w-lg relative">
            <h2 className="text-xl font-bold mb-4">
              {editingId ? "Editar Usuário" : "Criar Usuário"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                className="border p-2 rounded w-full text-black dark:text-white bg-white dark:bg-zinc-700"
                placeholder="Nome completo"
                value={form.nomeCompleto}
                onChange={(e) =>
                  setForm({ ...form, nomeCompleto: e.target.value })
                }
                required
              />
              <input
                className="border p-2 rounded w-full text-black dark:text-white bg-white dark:bg-zinc-700"
                placeholder="Nome de usuário"
                value={form.nomeUsuario}
                onChange={(e) =>
                  setForm({ ...form, nomeUsuario: e.target.value })
                }
                required
              />
              <input
                type="email"
                className="border p-2 rounded w-full text-black dark:text-white bg-white dark:bg-zinc-700"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
              <input
                className="border p-2 rounded w-full text-black dark:text-white bg-white dark:bg-zinc-700"
                placeholder="Telefone"
                value={form.telefone}
                onChange={(e) => setForm({ ...form, telefone: e.target.value })}
              />
              {!editingId && (
                <input
                  type="password"
                  className="border p-2 rounded w-full text-black dark:text-white bg-white dark:bg-zinc-700"
                  placeholder="Senha"
                  value={form.senha}
                  onChange={(e) => setForm({ ...form, senha: e.target.value })}
                  required
                />
              )}
              <select
                className="border p-2 rounded w-full text-black dark:text-white bg-white dark:bg-zinc-700"
                value={form.funcao}
                onChange={(e) => setForm({ ...form, funcao: e.target.value })}
              >
                <option value="Administrador">Administrador</option>
                <option value="Funcionário">Funcionário</option>
              </select>
              <select
                className="border p-2 rounded w-full text-black dark:text-white bg-white dark:bg-zinc-700"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="Ativo">Ativo</option>
                <option value="Bloqueado">Bloqueado</option>
                <option value="Inativo">Inativo</option>
              </select>

              {/* Permissões */}
              <div className="flex flex-wrap gap-2">
                {[
                  { key: "acessoRelatorios", label: "Acesso Relatórios" },
                  { key: "acessoEstoque", label: "Acesso Estoque" },
                  { key: "criarUsuarios", label: "Criar Usuários" },
                  { key: "emitirFaturas", label: "Emitir Faturas" },
                  { key: "criarAgendamentos", label: "Criar Agendamentos" },
                  { key: "verFinanceiro", label: "Ver Financeiro" },
                ].map((perm) => (
                  <label key={perm.key}>
                    <input
                      type="checkbox"
                      checked={form[perm.key]}
                      onChange={(e) =>
                        setForm({ ...form, [perm.key]: e.target.checked })
                      }
                    />{" "}
                    {perm.label}
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setEditingId(null);
                  }}
                  className="px-4 py-2 rounded bg-gray-300 dark:bg-zinc-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 rounded text-white ${
                    isAdmin ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-400 cursor-not-allowed"
                  }`}
                  disabled={!isAdmin}
                >
                  {editingId ? "Atualizar" : "Criar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
