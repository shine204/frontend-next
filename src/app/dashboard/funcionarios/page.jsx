"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import toast, { Toaster } from "react-hot-toast";
import api from "@/services/api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import QRCode from "qrcode";

// ⬇️ Componentes de modal
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

const API_URL = "http://localhost:5000/api";

export default function FuncionariosPage() {
  // ===== Estados =====
  const [funcionarios, setFuncionarios] = useState([]);
  const [form, setForm] = useState(initialForm());
  const [errors, setErrors] = useState({});
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showModalForm, setShowModalForm] = useState(false);
  const [editingFuncionario, setEditingFuncionario] = useState(null);
  const [showModalView, setShowModalView] = useState(false);
  const [viewFuncionario, setViewFuncionario] = useState(null);
  const [search, setSearch] = useState("");
  const [showMetaModal, setShowMetaModal] = useState(false);
  const [showHistoricoModal, setShowHistoricoModal] = useState(false);
  const [filtroPeriodo, setFiltroPeriodo] = useState("");
const [filtroDataInicio, setFiltroDataInicio] = useState("");
const [filtroDataFim, setFiltroDataFim] = useState("");
const [historicoMetas, setHistoricoMetas] = useState([]);
const [metasFuncionarios, setMetasFuncionarios] = useState({});
const [showPercentualModal, setShowPercentualModal] = useState(false);
const [funcionarioSelecionado, setFuncionarioSelecionado] = useState(null);
const [percentual, setPercentual] = useState(0);
const [servicosFuncionario, setServicosFuncionario] = useState({});




  const [metaData, setMetaData] = useState({
    funcionarioId: "",
    nomeFuncionario: "",
    periodo: "",
    meta: "",
  });
  const [metas, setMetas] = useState([]);
const urlFoto = (foto) => `http://localhost:5000/uploads/funcionarios/${encodeURIComponent(foto)}`;

  // ===== Efeito inicial =====
  useEffect(() => {
    if (typeof window !== "undefined") {
      const t = localStorage.getItem("token");
      setToken(t);
    }
    fetchFuncionarios();
    fetchMetas();
  }, []);

useEffect(() => {
  if (!showHistoricoModal) {
    // Resetar filtros e histórico ao fechar
    setFiltroPeriodo("");
    setFiltroDataInicio("");
    setFiltroDataFim("");
    setHistoricoMetas([]);
  }
}, [showHistoricoModal]);


  // ===== Fetch Funcionários =====
 async function fetchFuncionarios() {
  try {
    const { data } = await api.get("/funcionarios");
    setFuncionarios(Array.isArray(data) ? data : []);
  } catch (err) {
    console.error(err);
    toast.error("Erro ao carregar funcionários!");
  }
}

  const fetchServicosFuncionario = async (funcionarioId) => {
  try {
   const { data } = await api.get(`/funcionarios/${funcionarioId}/servicos`);
setServicosFuncionario(prev => ({ ...prev, [funcionarioId]: data }));
  } catch (err) {
    console.error(err);
    toast.error("Erro ao carregar serviços do funcionário");
  }
};


  // ===== Fetch Metas =====
  const fetchMetas = async () => {
    try {
      const { data } = await api.get("/meta-funcionarios");
setMetas(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      toast.error("Erro ao carregar metas!");
    }
   
  };

  

  // ===== Funções modais =====
const abrirModalMeta = (dados) => {
  // 🧠 Detecta se é uma meta existente (tem campo 'periodo')
  const isEdicao = !!dados.periodo;

  setMetaData({
    funcionarioId: isEdicao
      ? dados.funcionarioId || dados.funcionario?.id || ""
      : dados.id || dados.funcionarioId || "",
    nomeFuncionario: isEdicao
      ? dados.funcionario?.nome || dados.nomeFuncionario || "—"
      : dados.nome || dados.funcionario?.nome || "—",
    periodo: dados.periodo || "",
    meta: dados.meta || "",
    idMeta: isEdicao ? dados.id : null,
  });

  console.log("🧾 Dados carregados no modal:", {
    funcionarioId: isEdicao
      ? dados.funcionarioId || dados.funcionario?.id || ""
      : dados.id || dados.funcionarioId || "",
    nomeFuncionario: isEdicao
      ? dados.funcionario?.nome || dados.nomeFuncionario || "—"
      : dados.nome || dados.funcionario?.nome || "—",
    periodo: dados.periodo || "",
    meta: dados.meta || "",
    idMeta: isEdicao ? dados.id : null,
  });

  setShowMetaModal(true);
};

const handleAtribuirMeta = async (e) => {
  e.preventDefault();

  if (!metaData.funcionarioId || !metaData.periodo || !metaData.meta) {
    toast.error("Preencha todos os campos obrigatórios");
    return;
  }

  try {
    const { data } = await api.post("/meta-funcionarios", {
  funcionarioId: metaData.funcionarioId,
  periodo: metaData.periodo,
  meta: Number(metaData.meta),
});

    toast.success(data.message || "Meta salva com sucesso!");
    setShowMetaModal(false);
    fetchMetas(); // atualizar lista

  } catch (err) {
    console.error("❌ Erro ao salvar meta:", err.response?.data || err.message || err);
    toast.error(err.response?.data?.error || err.message || "Erro ao salvar meta");
  }
};


const fetchHistoricoMetas = async () => {
  try {
    const params = new URLSearchParams();
    if (filtroPeriodo) params.append("periodo", filtroPeriodo);
    if (filtroDataInicio) params.append("dataInicio", filtroDataInicio);
    if (filtroDataFim) params.append("dataFim", filtroDataFim);

    const { data } = await api.get(`/meta-funcionarios/anteriores`, { params: {
  periodo: filtroPeriodo,
  dataInicio: filtroDataInicio,
  dataFim: filtroDataFim
}});
setHistoricoMetas(Array.isArray(data) ? data : []);
    setHistoricoMetas(Array.isArray(data) ? data : []);
  } catch (err) {
    console.error(err);
    toast.error("Erro ao carregar metas anteriores!");
  }
};

const fetchMetasFuncionario = async (id) => {
  try {
    const { data } = await api.get(`/funcionarios/${id}/metas`);
    setMetasFuncionarios(prev => ({
      ...prev,
      [id]: data
    }));
  } catch (err) {
    console.error("Erro ao buscar metas do funcionário:", err);
  }
};

const handleAtribuirPercentual = async (e) => {
  e.preventDefault();
  if (!funcionarioSelecionado) return;

  try {
    const res = await fetch(`${API_URL}/funcionarios/${funcionarioSelecionado.id}/percentual`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ percentual: Number(percentual) }),
    });

    if (!res.ok) throw new Error("Erro ao atribuir percentual");
    toast.success("Percentual atribuído com sucesso!");
    setShowPercentualModal(false);
  } catch (err) {
    console.error(err);
    toast.error(err.message || "Erro ao salvar percentual");
  }
};

useEffect(() => {
  funcionarios.forEach(f => fetchServicosFuncionario(f.id));
}, [funcionarios]);


// Buscar metas ao carregar os funcionários
useEffect(() => {
  funcionarios.forEach(f => fetchMetasFuncionario(f.id));
}, [funcionarios]);

  // ===== Manipulação de formulário =====
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleFileChange = (e, field) => setForm({ ...form, [field]: e.target.files[0] });

  const validateForm = () => {
    const newErrors = {};
    const requiredFields = [
      "nome","genero","estadoCivil","dataNascimento","dataAdmissao",
      "telefone","email","nif","cargo"
    ];
    requiredFields.forEach((field) => {
      if (!form[field]) newErrors[field] = "Campo obrigatório";
    });

    const duplicate = funcionarios.find(
      (f) =>
        f.nome?.toLowerCase() === form.nome?.toLowerCase() ||
        f.email === form.email ||
        f.nif === form.nif
    );
    if (duplicate && (!editingFuncionario || duplicate.id !== editingFuncionario.id)) {
      toast.error("Funcionário com mesmo nome, email ou NIF já existe!");
      newErrors.duplicado = true;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const handleSaveFuncionario = async () => {
  if (!validateForm()) return;

  setLoading(true);
  try {
    // 1️⃣ Upload da foto (se houver)
    let fotoFilename = editingFuncionario?.foto || null;
    if (form.foto) {
      const formDataFoto = new FormData();
      formDataFoto.append("foto", form.foto);

console.log("Enviando meta:", {
  funcionarioId: metaData.funcionarioId,
  periodo: metaData.periodo,
  meta: metaData.meta,
});


      const resUpload = await fetch(`${API_URL}/funcionarios/upload`, {
        method: "POST",
        body: formDataFoto,
      });

      if (!resUpload.ok) throw new Error("Erro ao enviar foto");
      const dataUpload = await resUpload.json();
      fotoFilename = dataUpload.filename; // Recebe o nome do arquivo salvo
    }

    // 2️⃣ Preparar payload para salvar funcionário
    const payload = {
      ...form,
      foto: fotoFilename,
    };

    // Se for novo funcionário, gerar ID interno
    if (!editingFuncionario) {
      payload.idInterno = generateFuncionarioID();
    }

    // 3️⃣ Enviar dados para backend
    const url = editingFuncionario
      ? `${API_URL}/funcionarios/${editingFuncionario.id}`
      : `${API_URL}/funcionarios`;
    const method = editingFuncionario ? "PUT" : "POST";

console.log("📤 Enviando metaData:", metaData);


    let data;
if (editingFuncionario) {
  ({ data } = await api.put(`/funcionarios/${editingFuncionario.id}`, payload));
} else {
  ({ data } = await api.post("/funcionarios", payload));
}
toast.success(`Funcionário ${editingFuncionario ? "atualizado" : "cadastrado"} com sucesso!`);
    if (res.ok) {
      toast.success(
        `Funcionário ${editingFuncionario ? "atualizado" : "cadastrado"} com sucesso!`
      );
      setShowModalForm(false);
      setEditingFuncionario();
      setForm(initialForm());
      fetchFuncionarios();
    } else {
      toast.error(data.error || "Erro ao salvar funcionário!");
    }
    console.log("📥 Resposta do servidor:", res.status, await res.text());

  } catch (err) {
    console.error(err);
    toast.error(err.message || "Erro ao conectar com o servidor!");
  } finally {
    setLoading(false);
  }
};


  const handleDelete = async (id) => {
    if (!confirm("Tem certeza que deseja eliminar este funcionário?")) return;
    try {
await api.delete(`/funcionarios/${id}`);
toast.success("Funcionário eliminado!");      setFuncionarios((prev) => prev.filter((f) => f.id !== id));
      toast.success("Funcionário eliminado!");
    } catch {
      toast.error("Erro ao eliminar funcionário!");
    }
  };

  const handleView = (f) => {
    setViewFuncionario(f);
    setShowModalView(true);
  };

  const handleEdit = (f) => {
    setEditingFuncionario(f);
    setForm({
      ...initialForm(),
      ...f,
      foto: null,
    });
    setShowModalForm(true);
  };

  // ===== Filtragem =====
  const filteredFuncionarios = funcionarios.filter((f) => {
    const s = search.toLowerCase();
    return (
      (f.idInterno || "").toLowerCase().includes(s) ||
      f.nome?.toLowerCase().includes(s) ||
      f.cargo?.toLowerCase().includes(s) ||
      (f.documento || "").toLowerCase().includes(s) ||
      (f.nif || "").toLowerCase().includes(s)
    );
  });

  // ===== Exportar PDF =====
  const exportFuncionarioPDF = async (f) => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Ficha do Funcionário", 14, 20);
    doc.setFontSize(12);

    const info = [
      ["ID Interno", f.idInterno || f.id],
      ["Nome", f.nome],
      ["Gênero", f.genero],
      ["Data Nascimento", f.dataNascimento],
      ["Nacionalidade", f.nacionalidade],
      ["Estado Civil", f.estadoCivil],
      ["Documento", f.documento || "-"],
      ["NIF", f.nif],
      ["Endereço", f.endereco],
      ["Telefone", f.telefone],
      ["Email", f.email],
      ["Cargo", f.cargo],
      ["Departamento", f.departamento],
      ["Data Admissão", f.dataAdmissao],
      ["Tipo Contrato", f.tipoContrato],
      ["Salário Base", f.salarioBase],
      ["Supervisor", f.supervisor],
      ["Regime Trabalho", f.regimeTrabalho],
      ["Contato Emergência", f.contatoEmergencia],
      ["Situação", f.situacao || "Ativo"],
    ];

    autoTable(doc, { startY: 30, head: [["Campo", "Valor"]], body: info });

    if (f.foto) {
      try {
        const imgUrl = f.foto.startsWith("http") ? f.foto : `http://localhost:5000/uploads/funcionarios${f.foto}`;
        const img = await loadImage(imgUrl);
        doc.addImage(img, "PNG", 150, 20, 50, 50);
      } catch (err) {
        console.error("Erro ao carregar foto para PDF", err);
      }
    }

    const qrText = `ID: ${f.idInterno || f.id}\nNome: ${f.nome}\nCargo: ${f.cargo}\nDepartamento: ${f.departamento}`;
    const qrDataUrl = await QRCode.toDataURL(qrText);
    doc.addImage(qrDataUrl, "PNG", 150, 80, 50, 50);

    doc.save(`Ficha_${f.nome}.pdf`);
  };

  const generateFuncionarioID = () => {
    const last = funcionarios
      .map((f) => parseInt(f.idInterno?.replace("FUNC", "") || "0"))
      .sort((a, b) => b - a)[0] || 0;
    return `FUNC${String(last + 1).padStart(3, "0")}`;
  };

  // ===== Exportar todas as metas em PDF =====
// ===== Exportar todas as metas em PDF =====
const exportMetasPDF = async () => {
  if (!Array.isArray(metas) || metas.length === 0) {
    toast.warning("Nenhuma meta encontrada para exportar.");
    return;
  }

  const doc = new jsPDF("p", "mm", "a4");
  const agora = new Date().toLocaleString("pt-PT");

  // ===== CABEÇALHO =====
  doc.setFillColor(45, 45, 45);
  doc.rect(0, 0, 210, 30, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("times", "bold");
  doc.setFontSize(16);
  doc.text("Relatório de Metas dos Funcionários", 14, 18);

  doc.setFontSize(10);
  doc.text(`Gerado em: ${agora}`, 14, 26);

  // ===== TABELA =====
  const body = metas.map((m, i) => [
    i + 1,
    m.funcionario?.nome || "-",
    m.periodo?.charAt(0).toUpperCase() + m.periodo?.slice(1),
    m.meta,
    m.realizados,
    m.atingida ? "Sim" : "Não",
    new Date(m.dataInicio).toLocaleDateString("pt-PT"),
    new Date(m.dataFim).toLocaleDateString("pt-PT"),
  ]);

  autoTable(doc, {
    startY: 38,
    head: [["#", "Funcionário", "Período", "Meta", "Realizados", "Atingida", "Início", "Fim"]],
    body,
    styles: {
      font: "times",
      fontSize: 10,
      textColor: [33, 33, 33],
      halign: "center",
      valign: "middle",
    },
    headStyles: {
      fillColor: [76, 175, 80],
      textColor: 255,
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: [245, 245, 245] },
    margin: { left: 14, right: 14 },
    didDrawPage: (data) => {
      const pageCount = doc.internal.getNumberOfPages();
      doc.setFontSize(9);
      doc.setTextColor(120);
      doc.text(`Página ${data.pageNumber} de ${pageCount}`, 105, 290, { align: "center" });
    },
  });

  // ===== RESUMO =====
  const total = metas.length;
  const atingidas = metas.filter((m) => m.atingida).length;
  const percentual = total ? ((atingidas / total) * 100).toFixed(1) : 0;
  const posY = doc.lastAutoTable.finalY + 10;

  doc.setFont("times", "bold");
  doc.setFontSize(12);
  doc.setTextColor(0);
  doc.text("Resumo", 14, posY);

  doc.setFont("times", "normal");
  doc.setFontSize(10);
  doc.text(`Total de Metas: ${total}`, 14, posY + 8);
  doc.text(`Metas Atingidas: ${atingidas}`, 14, posY + 14);
  doc.text(`Desempenho Geral: ${percentual}%`, 14, posY + 20);

  // ===== QR CODE =====
  const qrText = `Relatório de Metas\nGerado em: ${agora}\nTotal: ${total}\nAtingidas: ${atingidas} (${percentual}%)`;
  const qrDataUrl = await QRCode.toDataURL(qrText);
  doc.addImage(qrDataUrl, "PNG", 160, posY - 2, 35, 35);

  // ===== RODAPÉ =====
  doc.setFont("times", "normal");
  doc.setFontSize(9);
  doc.setTextColor(80);
  doc.text("_________________________________", 14, 275);
  doc.text("O Responsável", 14, 280);

  // ===== SALVAR =====
  doc.save("Relatorio_Metas_Funcionarios.pdf");
};


// ===== Exportar Histórico das Metas =====
const exportHistoricoPDF = async () => {
  if (!Array.isArray(historicoMetas) || historicoMetas.length === 0) {
    toast.warning("Nenhum histórico de metas encontrado para exportar.");
    return;
  }

  const doc = new jsPDF("p", "mm", "a4");
  const agora = new Date().toLocaleString("pt-PT");

  // ===== CABEÇALHO =====
  doc.setFillColor(45, 45, 45);
  doc.rect(0, 0, 210, 30, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("times", "bold");
  doc.setFontSize(16);
  doc.text("Metas Anteriores dos Funcionários", 14, 18);

  doc.setFontSize(10);
  doc.text(`Gerado em: ${agora}`, 14, 26);

  // ===== TABELA =====
  const body = historicoMetas.map((m, i) => [
    i + 1,
    m.funcionario?.nome || "-",
    m.periodo?.charAt(0).toUpperCase() + m.periodo?.slice(1),
    m.meta,
    m.realizados,
    m.atingida ? "Sim" : "Não",
    new Date(m.dataInicio).toLocaleDateString("pt-PT"),
    new Date(m.dataFim).toLocaleDateString("pt-PT"),
  ]);

  autoTable(doc, {
    startY: 38,
    head: [["#", "Funcionário", "Período", "Meta", "Realizados", "Atingida", "Início", "Fim"]],
    body,
    styles: {
      font: "times",
      fontSize: 10,
      textColor: [33, 33, 33],
      halign: "center",
      valign: "middle",
    },
    headStyles: {
      fillColor: [63, 81, 181],
      textColor: 255,
      fontStyle: "bold",
    },
    alternateRowStyles: { fillColor: [245, 245, 245] },
    margin: { left: 14, right: 14 },
  });

  // ===== RODAPÉ =====
  doc.setFont("times", "normal");
  doc.setFontSize(9);
  doc.setTextColor(80);
  doc.text("_________________________________", 14, 275);
  doc.text("O Responsável", 14, 280);

  doc.save("Relatorio_Metas_Anteriores.pdf");
};



  return (
    <div className="p-6 bg-gray-50 dark:bg-zinc-900 min-h-screen text-gray-900 dark:text-white">
      <Toaster position="top-right" />

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-semibold">Funcionários</h1>
        <Button onClick={() => setShowModalForm(true)}>+ Cadastrar novo</Button>
      </div>

      <Input
        placeholder="Buscar por ID, Nome, Cargo, Documento ou NIF"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-4 text-black dark:text-white bg-white dark:bg-zinc-700"
      />

      {filteredFuncionarios.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredFuncionarios.map((f) => (
  <div key={f.id} className="p-4 bg-white dark:bg-zinc-800 rounded-xl shadow flex flex-col justify-between">
    <div className="flex items-center gap-4">
      {f.foto && (
        <img
          src={urlFoto(f.foto)}
          alt="Foto do funcionário"
          className="w-12 h-12 rounded-full object-cover"
        />
      )}

{servicosFuncionario[f.id] && servicosFuncionario[f.id].length > 0 && (
  <div className="mt-2 p-2 bg-gray-100 dark:bg-zinc-800 rounded-md text-sm overflow-auto max-h-48">
    <p className="font-semibold mb-1">Serviços Prestados:</p>
    <table className="min-w-full text-xs">
      <thead>
        <tr>
          <th>Serviço</th>
          <th>Quantidade</th>
          <th>Valor Unitário</th>
          <th>Valor Total</th>
          <th>Data</th>
          <th>Percentual (%)</th>
          <th>Valor do Funcionário</th>
        </tr>
      </thead>
      <tbody>
        {servicosFuncionario[f.id].map((s) => (
          <tr key={s.faturaId}>
            <td>{s.nomeServico}</td>
            <td>{s.quantidade}</td>
            <td>{s.valorServico}</td>
            <td>{s.quantidade * s.valorServico}</td>
            <td>{new Date(s.data).toLocaleDateString()}</td>
<td>{s.percentualAplicado}%</td>
<td>{s.valorFuncionario.toFixed(2)} Kz</td>
            <td>{((s.quantidade * s.valorServico) * (metasFuncionarios[f.id]?.percentagemServico || 0) / 100).toFixed(2)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)}


      <div>
        <h2 className="font-semibold text-lg">{f.nome}</h2>
        <p>{f.cargo}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{f.email}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{f.telefone}</p>

        {/* 👈 Aqui você adiciona o bloco das metas */}
       {metasFuncionarios[f.id] && (
  <div className="mt-2 text-sm bg-gray-100 dark:bg-zinc-800 p-2 rounded-md">
    <p><strong>Faturamento Diário:</strong> {metasFuncionarios[f.id].faturamentoDiario} Kz</p>
    <p><strong>Faturamento Semanal:</strong> {metasFuncionarios[f.id].faturamentoSemanal} Kz</p>
    <p><strong>Faturamento Mensal:</strong> {metasFuncionarios[f.id].faturamentoMensal} Kz</p>
    <p><strong>Percentual por Serviço:</strong> {metasFuncionarios[f.id].percentagemServico || 0}%</p>
<p>
  <strong>Valor do Funcionário (Diário):</strong>{" "}
  {calcularValorFuncionario(f, metasFuncionarios[f.id], "diario")} Kz
</p>
<p>
  <strong>Valor do Funcionário (Semanal):</strong>{" "}
  {calcularValorFuncionario(f, metasFuncionarios[f.id], "semanal")} Kz
</p>
<p>
  <strong>Valor do Funcionário (Mensal):</strong>{" "}
  {calcularValorFuncionario(f, metasFuncionarios[f.id], "mensal")} Kz
</p>
  </div>
)}

      </div>
    </div>

    <div className="flex justify-between mt-3 gap-2 flex-wrap">
      <Button onClick={() => handleView(f)}>Ver</Button>
      <Button onClick={() => handleEdit(f)}>Editar</Button>
      <Button onClick={() => handleDelete(f.id)} className="bg-red-600 hover:bg-red-700 text-white">Eliminar</Button>
      <Button onClick={() => exportFuncionarioPDF(f)} className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 text-sm">PDF</Button>
      <Button onClick={() => abrirModalMeta(f)} className="bg-teal-600 hover:bg-teal-700 text-white px-2 py-1 text-sm">Atribuir Meta</Button>
    </div>
    <Button
  onClick={() => {
    setFuncionarioSelecionado(f);
    setPercentual(f.percentagemServico || 0);
    setShowPercentualModal(true);
  }}
  className="bg-purple-600 hover:bg-purple-700 text-white px-2 py-1 text-sm"
>
  Atribuir Percentagem
</Button>

  </div>
))}

        </div>
      ) : (
        <p>Nenhum funcionário cadastrado.</p>
      )}



      {/* === MODAL ATRIBUIR META === */}
{/* === MODAL ATRIBUIR / EDITAR META === */}
<Dialog open={showMetaModal} onOpenChange={setShowMetaModal}>
  <DialogContent className="bg-white dark:bg-zinc-900 text-black dark:text-white rounded-2xl shadow-lg max-w-md max-h-[90vh] overflow-y-auto p-6">
    <DialogHeader>
      <DialogTitle className="text-xl font-semibold">
        {metaData.idMeta ? "Editar Meta" : "Atribuir Meta"}
      </DialogTitle>
      <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
        Defina uma meta de serviços para o funcionário selecionado.
      </p>
    </DialogHeader>


    <form onSubmit={handleAtribuirMeta} className="flex flex-col gap-4 mt-3">
      {/* Nome do Funcionário */}
      <label className="flex flex-col">
        Funcionário
        <input
          type="text"
          value={metaData.nomeFuncionario || ""}
          disabled
          className="mt-1 p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-black dark:text-white cursor-not-allowed"
        />
      </label>

      {/* Período */}
      <label className="flex flex-col">
        Período
        <select
          value={metaData.periodo}
          onChange={(e) => setMetaData({ ...metaData, periodo: e.target.value })}
          className="mt-1 p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-black dark:text-white"
          required
        >
          <option value="">Selecione...</option>
          <option value="diario">Diário</option>
          <option value="semanal">Semanal</option>
          <option value="mensal">Mensal</option>
        </select>
      </label>

      {/* Meta (número de serviços) */}
      <label className="flex flex-col">
        Meta de Serviços
        <input
          type="number"
          value={metaData.meta}
          onChange={(e) => setMetaData({ ...metaData, meta: e.target.value })}
          placeholder="Quantidade de serviços"
          className="mt-1 p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-black dark:text-white"
          required
          min={1}
        />
      </label>

      <DialogFooter className="mt-2 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => setShowMetaModal(false)}>
          Cancelar
        </Button>
        <Button type="submit">{metaData.idMeta ? "Atualizar" : "Salvar"}</Button>
      </DialogFooter>
    </form>
  </DialogContent>
</Dialog>

<Dialog open={showPercentualModal} onOpenChange={setShowPercentualModal}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Percentagem</DialogTitle>
    </DialogHeader>
    <form onSubmit={handleAtribuirPercentual}>
      <label>
        Funcionário
        <input type="text" value={funcionarioSelecionado?.nome || ""} disabled />
      </label>
      <label>
        Percentual (%)
        <input
          type="number"
          step="0.01"
          min="0"
          max="100"
          value={percentual}
          onChange={(e) => setPercentual(e.target.value)}
        />
      </label>
      <button type="submit">Salvar</button>
    </form>
  </DialogContent>
</Dialog>



{/* =================== MODAL HISTÓRICO DE METAS ===================*/}
{showHistoricoModal && (
  <Dialog open={showHistoricoModal} onOpenChange={setShowHistoricoModal}>
    <DialogContent className="bg-white dark:bg-zinc-900 text-black dark:text-white rounded-2xl shadow-lg w-[98%] max-w-7xl min-w-[900px] h-auto max-h-[90vh] overflow-auto p-6">
      <DialogHeader>
        <DialogTitle>Metas Anteriores</DialogTitle>
        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
          Consulte metas registradas em períodos passados.
        </p>
      </DialogHeader>

      {/* Filtros */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <select
          value={filtroPeriodo}
          onChange={(e) => setFiltroPeriodo(e.target.value)}
          className="p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-black dark:text-white"
        >
          <option value="">Todos períodos</option>
          <option value="diario">Diário</option>
          <option value="semanal">Semanal</option>
          <option value="mensal">Mensal</option>
        </select>

        <input
          type="date"
          value={filtroDataInicio}
          onChange={(e) => setFiltroDataInicio(e.target.value)}
          className="p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-black dark:text-white"
        />
        <input
          type="date"
          value={filtroDataFim}
          onChange={(e) => setFiltroDataFim(e.target.value)}
          className="p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-black dark:text-white"
        />

        <Button onClick={fetchHistoricoMetas}>Buscar</Button>
      </div>

      {/* Tabela */}
      <div className="overflow-auto">
        <table className="min-w-full border border-zinc-300 dark:border-zinc-700 text-sm">
          <thead className="bg-zinc-200 dark:bg-zinc-800">
            <tr>
              <th className="p-2 text-left">Funcionário</th>
              <th className="p-2 text-left">Período</th>
              <th className="p-2 text-left">Meta</th>
              <th className="p-2 text-left">Realizados</th>
              <th className="p-2 text-left">Atingida</th>
              <th className="p-2 text-left">Início</th>
              <th className="p-2 text-left">Fim</th>
            </tr>
          </thead>
          <tbody>
            {historicoMetas.map((m) => (
              <tr
                key={m.id}
                className="border-t border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
              >
                <td className="p-2 whitespace-nowrap">{m.funcionario?.nome || "-"}</td>
                <td className="p-2 capitalize">{m.periodo}</td>
                <td className="p-2">{m.meta}</td>
                <td className="p-2">{m.realizados}</td>
                <td className="p-2">{m.atingida ? "Sim" : "Não"}</td>
                <td className="p-2">{new Date(m.dataInicio).toLocaleDateString()}</td>
                <td className="p-2">{new Date(m.dataFim).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <DialogFooter className="mt-4 flex justify-end gap-2">
        <Button variant="outline" onClick={() => setShowHistoricoModal(false)}>
          Fechar
        </Button>
        <Button onClick={exportHistoricoPDF}>Exportar PDF</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)}



      {/* === MODAIS PADRÕES === */}
     {showModalForm && (
  <ModalForm
    open={showModalForm}
    form={form}
    setForm={setForm}
    errors={errors}
    onChange={handleChange}
    onFileChange={handleFileChange}
    onClose={() => { setShowModalForm(false); setEditingFuncionario(null); }}
    onSave={handleSaveFuncionario}
    loading={loading}
    editing={editingFuncionario}
  />
)}
      {showModalView && viewFuncionario && (
        <ModalView
          funcionario={viewFuncionario}
          onClose={() => setShowModalView(false)}
          onExport={() => exportFuncionarioPDF(viewFuncionario)}
        />
      )}

      {/* === QUADRO DE METAS === */}
      <div className="mt-10">
        <h2 className="text-xl font-semibold mb-4">Metas dos Funcionários</h2>
        <Button
          onClick={exportMetasPDF}
          className="bg-green-600 hover:bg-green-700 text-white text-sm px-3 py-1 rounded-md"
        >
          Exportar PDF
        </Button>
        <Button onClick={fetchMetas} className="mb-4 bg-blue-600 hover:bg-blue-700 text-white">
          Atualizar Lista
        </Button>

        {metas.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full border border-zinc-300 dark:border-zinc-700 text-sm">
              <thead className="bg-zinc-200 dark:bg-zinc-800">
                <tr>
                  <th className="p-2 text-left">Funcionário</th>
                  <th className="p-2 text-left">Período</th>
                  <th className="p-2 text-left">Meta</th>
                  <th className="p-2 text-left">Realizados</th>
                  <th className="p-2 text-left">Atingida</th>
                  <th className="p-2 text-left">Data Início</th>
                  <th className="p-2 text-left">Data Fim</th>
                </tr>
              </thead>
              <tbody>
  {metas.map((m) => (
    <tr key={m.id} className="border-t border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition">
      <td className="p-2">{m.funcionario?.nome || "-"}</td>
      <td className="p-2 capitalize">{m.periodo}</td>
      <td className="p-2">{m.meta}</td>
      <td className="p-2">
  <div className="w-full bg-zinc-200 dark:bg-zinc-700 rounded-full h-3 overflow-hidden">
    <div
      className={`h-3 rounded-full ${
        m.atingida ? "bg-green-600" : "bg-blue-600"
      }`}
      style={{ width: `${Math.min((m.realizados / m.meta) * 100, 100)}%` }}
    ></div>
  </div>
  
  <span className="text-xs text-zinc-500 dark:text-zinc-400">
    {m.realizados}/{m.meta}
  </span>
</td>

      <td className="p-2">
        {m.atingida ? <span className="text-green-600 font-semibold">Sim</span>
                    : <span className="text-red-600 font-semibold">Não</span>}
      </td>
      <td className="p-2">{new Date(m.dataInicio).toLocaleDateString()}</td>
      <td className="p-2">{new Date(m.dataFim).toLocaleDateString()}</td>
      <td className="p-2 flex gap-2">
        <Button
          size="sm"
          onClick={() => abrirModalMeta({
            funcionarioId: m.funcionarioId,
            nomeFuncionario: m.funcionario?.nome || "Funcionário não identificado",
            periodo: m.periodo,
            meta: m.meta,
            id: m.id
          })}
        >Editar</Button>
        <Button
          size="sm"
          className="bg-red-600 hover:bg-red-700 text-white"
          onClick={async () => {
            if (!confirm("Deseja realmente excluir esta meta?")) return;
            await fetch(`${API_URL}/meta-funcionarios/${m.id}`, { method: "DELETE" });
            fetchMetas();
          }}
        >Excluir</Button>
      </td>
    </tr>
  ))}
</tbody>

            </table>
          </div>
        ) : (
          <p>Nenhuma meta registrada ainda.</p>
        )}

        <div className="mt-4">
  <Button
    onClick={() => setShowHistoricoModal(true)}
    className="bg-teal-600 hover:bg-teal-700 text-white text-sm px-3 py-1 rounded-md"
  >
    Ver Histórico de Metas
  </Button>
</div>
      </div>
    </div>
  );
}



// =================== Auxiliares ===================
function initialForm() {
  return {
    nome: "", genero: "", dataNascimento: "", nacionalidade: "", estadoCivil: "",
    nif: "", documento: "", endereco: "", telefone: "", email: "", cargo: "",
    departamento: "", dataAdmissao: "", tipoContrato: "", salarioBase: "",
    supervisor: "", regimeTrabalho: "", contatoEmergencia: "", situacao: "Ativo",
    foto: null, percentagemServico: "",

  };
}

const loadImage = (url) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });

  function calcularValorFuncionario(funcionario, meta, periodo = "diario") {
  const percentual = meta.percentagemServico || 0;

  // Escolher faturamento conforme o período
  let base = 0;
  switch (periodo) {
    case "diario":
      base = meta.faturamentoDiario || 0;
      break;
    case "semanal":
      base = meta.faturamentoSemanal || 0;
      break;
    case "mensal":
      base = meta.faturamentoMensal || 0;
      break;
    default:
      base = meta.faturamentoDiario || 0;
  }

  return ((base * percentual) / 100).toFixed(2);
}


  
// =================== Modal de Cadastro/Editar Funcionário ===================
// =================== MODAL DE CADASTRO/EDITAR FUNCIONÁRIO ===================
export function ModalForm({
  form,
  setForm,
  errors,
  onChange,
  onFileChange,
  onClose,
  onSave,
  loading,
  editing,
  open,
}) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg max-w-4xl max-h-[90vh] overflow-y-auto p-6">
        <DialogHeader>
          <DialogTitle>
            {editing ? "Editar Funcionário" : "Cadastrar Funcionário"}
          </DialogTitle>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-2">
            Preencha os dados do funcionário.
          </p>
        </DialogHeader>

        <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input name="nome" placeholder="Nome" value={form.nome || ""} onChange={onChange} />
          <Input name="email" placeholder="Email" value={form.email || ""} onChange={onChange} />
          <Input name="telefone" placeholder="Telefone" value={form.telefone || ""} onChange={onChange} />
          <Input name="nacionalidade" placeholder="Nacionalidade" value={form.nacionalidade || ""} onChange={onChange} />
          <Input name="dataNascimento" type="date" placeholder="Data de Nascimento" value={form.dataNascimento || ""} onChange={onChange} />
<Input
name="percentagemServico"
  type="number"
  placeholder="Percentagem por serviço (%)"
  value={form.percentagemServico || ""}
  onChange={onChange}
/>

          <label className="flex flex-col">
            Gênero
            <select
              name="genero"
              value={form.genero || ""}
              onChange={onChange}
              className="mt-1 p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-black dark:text-white"
            >
              <option value="">Selecione...</option>
              <option value="Masculino">Masculino</option>
              <option value="Feminino">Feminino</option>
              <option value="Outro">Outro</option>
            </select>
          </label>

          <label className="flex flex-col">
            Estado Civil
            <select
              name="estadoCivil"
              value={form.estadoCivil || ""}
              onChange={onChange}
              className="mt-1 p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-black dark:text-white"
            >
              <option value="">Selecione...</option>
              <option value="Solteiro">Solteiro</option>
              <option value="Casado">Casado</option>
              <option value="Divorciado">Divorciado</option>
              <option value="Viúvo">Viúvo</option>
            </select>
          </label>

          <Input name="documento" placeholder="Documento de Identificação" value={form.documento || ""} onChange={onChange} />
          <Input name="nif" placeholder="NIF" value={form.nif || ""} onChange={onChange} />
          <Input name="endereco" placeholder="Endereço" value={form.endereco || ""} onChange={onChange} />

          <Input name="cargo" placeholder="Cargo" value={form.cargo || ""} onChange={onChange} />
          <Input name="departamento" placeholder="Departamento" value={form.departamento || ""} onChange={onChange} />
          <Input name="dataAdmissao" type="date" placeholder="Data de Admissão" value={form.dataAdmissao || ""} onChange={onChange} />
          <Input name="tipoContrato" placeholder="Tipo de Contrato" value={form.tipoContrato || ""} onChange={onChange} />
          <Input name="salarioBase" type="number" placeholder="Salário Base" value={form.salarioBase || ""} onChange={onChange} />
          <Input name="supervisor" placeholder="Supervisor" value={form.supervisor || ""} onChange={onChange} />
          <Input name="regimeTrabalho" placeholder="Regime de Trabalho" value={form.regimeTrabalho || ""} onChange={onChange} />
          <Input name="contatoEmergencia" placeholder="Contato de Emergência" value={form.contatoEmergencia || ""} onChange={onChange} />

          <label className="flex flex-col col-span-full">
            Situação
            <select
              name="situacao"
              value={form.situacao || "Ativo"}
              onChange={onChange}
              className="mt-1 p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-black dark:text-white"
            >
              <option value="Ativo">Ativo</option>
              <option value="Inativo">Inativo</option>
              <option value="Suspenso">Suspenso</option>
            </select>
          </label>

          <label className="flex flex-col col-span-full">
            Foto do Funcionário
            <input type="file" onChange={(e) => onFileChange(e, "foto")} className="mt-1" />
          </label>
        </form>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="button" onClick={onSave} disabled={loading}>
            {loading ? "Salvando..." : "Salvar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// =================== MODAL DE VISUALIZAÇÃO ===================
export function ModalView({ funcionario, onClose, onExport }) {
  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg max-w-3xl max-h-[90vh] overflow-y-auto p-6">
        <DialogHeader>
          <DialogTitle>Ficha do Funcionário</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <p><strong>ID Interno:</strong> {funcionario.idInterno || funcionario.id}</p>
          <p><strong>Nome:</strong> {funcionario.nome || "-"}</p>
          <p><strong>Gênero:</strong> {funcionario.genero || "-"}</p>
          <p><strong>Estado Civil:</strong> {funcionario.estadoCivil || "-"}</p>
          <p><strong>Data Nascimento:</strong> {funcionario.dataNascimento || "-"}</p>
          <p><strong>Nacionalidade:</strong> {funcionario.nacionalidade || "-"}</p>
          <p><strong>Documento:</strong> {funcionario.documento || "-"}</p>
          <p><strong>NIF:</strong> {funcionario.nif || "-"}</p>
          <p><strong>Endereço:</strong> {funcionario.endereco || "-"}</p>
          <p><strong>Telefone:</strong> {funcionario.telefone || "-"}</p>
          <p><strong>Email:</strong> {funcionario.email || "-"}</p>
          <p><strong>Cargo:</strong> {funcionario.cargo || "-"}</p>
          <p><strong>Departamento:</strong> {funcionario.departamento || "-"}</p>
          <p><strong>Data Admissao:</strong> {funcionario.dataAdmissao || "-"}</p>
          <p><strong>Tipo Contrato:</strong> {funcionario.tipoContrato || "-"}</p>
          <p><strong>Salário Base:</strong> {funcionario.salarioBase || "-"}</p>
          <p><strong>Supervisor:</strong> {funcionario.supervisor || "-"}</p>
          <p><strong>Regime Trabalho:</strong> {funcionario.regimeTrabalho || "-"}</p>
          <p><strong>Contato Emergência:</strong> {funcionario.contatoEmergencia || "-"}</p>
          <p><strong>Situação:</strong> {funcionario.situacao || "Ativo"}</p>

          {funcionario.foto && (
            <img
              src={funcionario.foto.startsWith("http") ? funcionario.foto : `http://localhost:5000/uploads/${funcionario.foto}`}
              alt={funcionario.nome || "Foto do Funcionário"}
              className="w-32 h-32 object-cover rounded-xl col-span-full"
            />
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Fechar</Button>
          <Button onClick={onExport} className="bg-green-600 hover:bg-green-700 text-white">
            Exportar PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

