"use client";

import { useEffect, useState } from "react";
import api from "@/services/api"; // usa o api.js com token JWT
import { Toaster, toast } from "sonner";
import { Plus, Download, Search, Pencil, Trash2, FileText, ChevronLeft, ChevronRight } from "lucide-react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function EstoquePage() {
  const [produtos, setProdutos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showMovimentacao, setShowMovimentacao] = useState(false);
  const [editingProduto, setEditingProduto] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    nome: "",
    categoria: "",
    quantidade: 0,
    precoCusto: 0,
    precoVenda: "",
    dataValidade: "",
    dataEntrada: "",
    fornecedor: "",
    codigoBarras: "",
    status: "Ativo",
  });

  const [movimentacaoForm, setMovimentacaoForm] = useState({
    produtoId: "",
    tipo: "entrada",
    quantidade: 0,
  });

  const [busca, setBusca] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 10;

  // ================= BUSCAR PRODUTOS =================
  const fetchProdutos = async () => {
    try {
      const res = await api.get("/estoque");
      setProdutos(res.data);
    } catch {
      toast.error("Erro ao carregar produtos");
    }
  };

  useEffect(() => {
    fetchProdutos();
  }, []);

  // ================= FILTRAR PRODUTOS =================
  const produtosFiltrados = produtos.filter((p) => {
    if (!busca.trim()) return true;
    const termo = busca.toLowerCase();
    return (
      p.id.toString().includes(termo) ||
      p.nome.toLowerCase().includes(termo) ||
      p.categoria.toLowerCase().includes(termo)
    );
  });

  // ================= PAGINAÇÃO =================
  const totalPaginas = Math.ceil(produtosFiltrados.length / itensPorPagina);
  const produtosPaginados = produtosFiltrados.slice(
    (paginaAtual - 1) * itensPorPagina,
    paginaAtual * itensPorPagina
  );

  const mudarPagina = (novaPagina) => {
    if (novaPagina < 1 || novaPagina > totalPaginas) return;
    setPaginaAtual(novaPagina);
  };

  // ================= VALIDAÇÃO =================
  const validarCampos = () => {
    if (!form.nome.trim()) return "O campo Nome é obrigatório.";
    if (!form.categoria.trim()) return "O campo Categoria é obrigatório.";
    if (!form.quantidade || form.quantidade <= 0) return "Informe uma quantidade válida.";
    if (!form.precoCusto || form.precoCusto <= 0) return "Informe um preço de custo válido.";
    if (!form.dataValidade) return "Informe a data de validade.";
    if (!form.dataEntrada) return "Informe a data de entrada.";
    return null;
  };

  // ================= SALVAR PRODUTO =================
  const handleSubmit = async () => {
    const erro = validarCampos();
    if (erro) {
      setError(erro);
      toast.warning(erro);
      return;
    }

    try {
      if (editingProduto) {
        await api.put(`/estoque/${editingProduto.id}`, form);
        toast.success("Produto atualizado com sucesso!");
      } else {
        await api.post("/estoque", form);
        toast.success("Produto cadastrado com sucesso!");
      }
      setShowModal(false);
      fetchProdutos();
    } catch {
      toast.error("Erro ao salvar produto.");
    }
  };

  // ================= ABRIR MODAIS =================
  const abrirModalNovo = () => {
    setEditingProduto(null);
    setError("");
    setForm({
      nome: "",
      categoria: "",
      quantidade: 0,
      precoCusto: 0,
      precoVenda: "",
      dataValidade: "",
      dataEntrada: "",
      fornecedor: "",
      codigoBarras: "",
      status: "Ativo",
    });
    setShowModal(true);
  };

  const abrirModalEditar = (produto) => {
    setEditingProduto(produto);
    setError("");
    setForm(produto);
    setShowModal(true);
  };

  // ================= DELETAR =================
  const handleDelete = async (id) => {
    if (!confirm("Deseja realmente deletar este produto?")) return;
    try {
      await api.delete(`/estoque/${id}`);
      toast.success("Produto deletado com sucesso!");
      fetchProdutos();
    } catch {
      toast.error("Erro ao deletar produto.");
    }
  };

  // ================= STATUS =================
  const calcularStatus = (produto) => {
    const dias = (new Date(produto.dataValidade) - new Date()) / (1000 * 60 * 60 * 24);
    if (dias < 0) return "Expirado";
    if (dias <= 30) return "Próximo da validade";
    if (produto.quantidade < 10) return "Baixo estoque";
    return produto.status || "Ativo";
  };

  // ================= EXPORTAÇÃO EXCEL =================
  const exportarExcel = () => {
    const ws = XLSX.utils.json_to_sheet(produtos);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Estoque");
    XLSX.writeFile(wb, "estoque.xlsx");
  };

  // ================= EXPORTAÇÃO PDF =================
  const exportarPDF = async () => {
    if (!produtos.length) {
      toast.warning("Não há produtos para exportar.");
      return;
    }

    try {
      const doc = new jsPDF("p", "mm", "a4");
      const dataAtual = new Date().toLocaleString("pt-PT");

      doc.setFillColor(45, 45, 45);
      doc.rect(0, 0, 210, 25, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.text("Relatório de Estoque", 35, 16);

      doc.setTextColor(0, 0, 0);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(11);
      doc.text("Lista de Produtos Cadastrados", 14, 35);

      const produtosOrdenados = [...produtos].sort((a, b) => a.id - b.id);

      autoTable(doc, {
        head: [["ID", "Nome", "Categoria", "Qtd", "Preço Custo", "Preço Venda", "Validade", "Status"]],
        body: produtosOrdenados.map((p) => [
          p.id,
          p.nome,
          p.categoria,
          p.quantidade,
          `${Number(p.precoCusto).toLocaleString()} Kz`,
          p.precoVenda ? `${Number(p.precoVenda).toLocaleString()} Kz` : "-",
          p.dataValidade ? new Date(p.dataValidade).toLocaleDateString() : "-",
          calcularStatus(p),
        ]),
        startY: 40,
        styles: { fontSize: 9, cellPadding: 2.5 },
        headStyles: { fillColor: [70, 70, 70], textColor: [255, 255, 255], halign: "center" },
        alternateRowStyles: { fillColor: [245, 245, 245] },
        didDrawPage: (data) => {
          const pageCount = doc.internal.getNumberOfPages();
          doc.setFontSize(9);
          doc.setTextColor(130);
          doc.text(`Página ${data.pageNumber} de ${pageCount}`, 105, 290, { align: "center" });
          doc.text(`Gerado em: ${dataAtual}`, 200, 290, { align: "right" });
        },
      });

      const totaisPorCategoria = {};
      let totalGeral = 0;
      produtosOrdenados.forEach((p) => {
        totaisPorCategoria[p.categoria] = (totaisPorCategoria[p.categoria] || 0) + p.quantidade;
        totalGeral += p.quantidade * (Number(p.precoCusto) || 0);
      });

      const totalItens = produtosOrdenados.reduce((acc, p) => acc + p.quantidade, 0);
      const resumo = [
        ["Total de Categorias", Object.keys(totaisPorCategoria).length],
        ["Total de Itens", totalItens],
        ["Valor Total em Estoque", `${totalGeral.toLocaleString()} Kz`],
      ];

      autoTable(doc, {
        head: [["Resumo do Estoque", ""]],
        body: resumo,
        startY: doc.lastAutoTable.finalY + 10,
        styles: { fontSize: 10 },
        headStyles: { fillColor: [45, 45, 45], textColor: [255, 255, 255] },
        theme: "striped",
      });

      autoTable(doc, {
        head: [["Categoria", "Quantidade"]],
        body: Object.entries(totaisPorCategoria),
        startY: doc.lastAutoTable.finalY + 10,
        styles: { fontSize: 9 },
        headStyles: { fillColor: [70, 70, 70], textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [240, 240, 240] },
        theme: "grid",
      });

      doc.save("Relatorio_Estoque.pdf");
      toast.success("PDF gerado com sucesso!");
    } catch (error) {
      console.error("Erro ao gerar PDF:", error);
      toast.error("Erro ao exportar PDF.");
    }
  };

  // ================= MOVIMENTAÇÃO DE ESTOQUE =================
  const handleMovimentacao = async () => {
    try {
      if (!movimentacaoForm.produtoId || movimentacaoForm.quantidade <= 0) {
        toast.warning("Selecione um produto e informe quantidade válida.");
        return;
      }
      const res = await api.post("/movimentacao", movimentacaoForm);
      toast.success(res.data.message);
      setShowMovimentacao(false);
      fetchProdutos();
      setMovimentacaoForm({ produtoId: "", tipo: "entrada", quantidade: 0 });
    } catch (err) {
      toast.error(err.response?.data?.message || "Erro na movimentação.");
    }
  };

  // ================= RENDER =================
  return (
    <div className="p-4 space-y-6 relative">
      <Toaster richColors position="top-right" />

      <div>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Gestão de Estoque</h1>
        <p className="text-gray-600 dark:text-gray-300">Controle e monitoramento de produtos</p>
      </div>

      {/* PESQUISA E BOTÕES */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-grow max-w-md">
          <Search className="absolute left-2 top-2.5 text-gray-500" size={18} />
          <input
            placeholder="Pesquisar por ID, nome ou categoria..."
            className="pl-8 border p-2 rounded w-full text-black dark:text-white bg-white dark:bg-zinc-800"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value);
              setPaginaAtual(1);
            }}
          />
        </div>

        <button onClick={abrirModalNovo} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded flex items-center gap-2">
          <Plus size={16} /> Novo Produto
        </button>

        <button onClick={() => setShowMovimentacao(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded flex items-center gap-2">
          Movimentação de Estoque
        </button>

        <button onClick={exportarExcel} className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded flex items-center gap-2">
          <Download size={16} /> Excel
        </button>
        <button onClick={exportarPDF} className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded flex items-center gap-2">
          <FileText size={16} /> PDF
        </button>
      </div>

      {/* TABELA */}
      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-gray-100 dark:bg-zinc-700">
            <tr>
              <th className="border px-2 py-1">ID</th>
              <th className="border px-2 py-1">Nome</th>
              <th className="border px-2 py-1">Categoria</th>
              <th className="border px-2 py-1">Qtd</th>
              <th className="border px-2 py-1">Preço Custo (Kz)</th>
              <th className="border px-2 py-1">Validade</th>
              <th className="border px-2 py-1">Status</th>
              <th className="border px-2 py-1">Ações</th>
            </tr>
          </thead>
          <tbody>
            {produtosPaginados.map((p) => (
              <tr
                key={p.id}
                className={`border ${
                  calcularStatus(p) === "Expirado"
                    ? "bg-red-100 dark:bg-red-900/30"
                    : calcularStatus(p) === "Próximo da validade"
                    ? "bg-yellow-100 dark:bg-yellow-900/30"
                    : calcularStatus(p) === "Baixo estoque"
                    ? "bg-orange-100 dark:bg-orange-900/30"
                    : ""
                }`}
              >
                <td className="border px-2 py-1">{p.id}</td>
                <td className="border px-2 py-1">{p.nome}</td>
                <td className="border px-2 py-1">{p.categoria}</td>
                <td className="border px-2 py-1">{p.quantidade}</td>
                <td className="border px-2 py-1">{p.precoCusto}</td>
                <td className="border px-2 py-1">{new Date(p.dataValidade).toLocaleDateString()}</td>
                <td className="border px-2 py-1">{calcularStatus(p)}</td>
                <td className="border px-2 py-1 flex gap-2 justify-center">
                  <button className="bg-yellow-500 hover:bg-yellow-600 text-white px-2 py-1 rounded" onClick={() => abrirModalEditar(p)}>
                    <Pencil size={14} />
                  </button>
                  <button className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded" onClick={() => handleDelete(p.id)}>
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PAGINAÇÃO */}
      <div className="flex justify-center items-center gap-4 mt-4">
        <button className="flex items-center gap-1 bg-gray-200 dark:bg-zinc-700 px-3 py-1 rounded disabled:opacity-40" onClick={() => mudarPagina(paginaAtual - 1)} disabled={paginaAtual === 1}>
          <ChevronLeft size={16} /> Anterior
        </button>
        <span className="text-gray-800 dark:text-gray-200">Página {paginaAtual} de {totalPaginas}</span>
        <button className="flex items-center gap-1 bg-gray-200 dark:bg-zinc-700 px-3 py-1 rounded disabled:opacity-40" onClick={() => mudarPagina(paginaAtual + 1)} disabled={paginaAtual === totalPaginas}>
          Próximo <ChevronRight size={16} />
        </button>
      </div>

      {/* MODAL DE CRIAÇÃO/EDIÇÃO */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setShowModal(false)}></div>
          <div className="relative bg-white dark:bg-zinc-900 rounded-2xl shadow-lg z-50 max-w-md w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">{editingProduto ? "Editar Produto" : "Novo Produto"}</h2>

            <div className="space-y-3 text-black dark:text-white">
              {[
                ["Nome do Produto", "nome", "text", true],
                ["Categoria", "categoria", "text", true],
                ["Quantidade", "quantidade", "number", true],
                ["Preço de Custo", "precoCusto", "number", true],
                ["Preço de Venda", "precoVenda", "number", false],
                ["Data de Validade", "dataValidade", "date", true],
                ["Data de Entrada", "dataEntrada", "date", true],
                ["Fornecedor", "fornecedor", "text", false],
                ["Código de Barras", "codigoBarras", "text", false],
              ].map(([label, name, type, required]) => (
                <div key={name}>
                  <label className="block mb-1 font-semibold">{label} {required && <span className="text-red-500">*</span>}</label>
                  <input
                    type={type}
                    value={form[name]}
                    onChange={(e) => setForm((prev) => ({ ...prev, [name]: e.target.value }))}
                    className={`w-full border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-800`}
                  />
                </div>
              ))}

              <div className="flex gap-2 mt-4 justify-end">
                <button className="px-4 py-2 rounded bg-gray-300 dark:bg-zinc-700 hover:bg-gray-400 dark:hover:bg-zinc-600" onClick={() => setShowModal(false)}>Cancelar</button>
                <button className="px-4 py-2 rounded bg-green-600 hover:bg-green-700 text-white" onClick={handleSubmit}>{editingProduto ? "Salvar" : "Cadastrar"}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE MOVIMENTAÇÃO */}
      {showMovimentacao && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setShowMovimentacao(false)}></div>
          <div className="relative bg-white dark:bg-zinc-900 rounded-2xl shadow-lg z-50 max-w-md w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-gray-100">Movimentação de Estoque</h2>

            <div className="space-y-3 text-black dark:text-white">
              <div>
                <label>Produto</label>
                <select
                  className="w-full border p-2 rounded bg-white dark:bg-zinc-800 text-black dark:text-white"
                  value={movimentacaoForm.produtoId}
                  onChange={(e) => setMovimentacaoForm((prev) => ({ ...prev, produtoId: e.target.value }))}
                >
                  <option value="">Selecione</option>
                  {produtos.map((p) => (
                    <option key={p.id} value={p.id}>{p.nome}</option>
                  ))}
                </select>
              </div>

              <div>
                <label>Tipo</label>
                <select
                  className="w-full border p-2 rounded bg-white dark:bg-zinc-800 text-black dark:text-white"
                  value={movimentacaoForm.tipo}
                  onChange={(e) => setMovimentacaoForm((prev) => ({ ...prev, tipo: e.target.value }))}
                >
                  <option value="entrada">Entrada</option>
                  <option value="saida">Saída</option>
                </select>
              </div>

              <div>
                <label>Quantidade</label>
                <input
                  type="number"
                  className="w-full border p-2 rounded text-black dark:text-white bg-white dark:bg-zinc-800"
                  value={movimentacaoForm.quantidade}
                  onChange={(e) => setMovimentacaoForm((prev) => ({ ...prev, quantidade: Number(e.target.value) }))}
                />
              </div>

              <div className="flex gap-2 mt-4 justify-end">
                <button className="px-4 py-2 rounded bg-gray-300 dark:bg-zinc-700 hover:bg-gray-400 dark:hover:bg-zinc-600" onClick={() => setShowMovimentacao(false)}>Cancelar</button>
                <button className="px-4 py-2 rounded bg-indigo-600 hover:bg-indigo-700 text-white" onClick={handleMovimentacao}>Salvar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}