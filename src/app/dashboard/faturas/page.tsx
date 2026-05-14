"use client";

import { useState, useEffect } from "react";
import api from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, Edit, Eye } from "lucide-react";


type Servico = {
  id: number;
  nome: string;
  preco?: number;
  precoUnitario?: number;
};

type Funcionario = {
  id: number;
  nome: string;
};

type ServicoSelecionado = {
  id: number;
  funcionarioId: number | null;
  quantidade: number;
  precoUnitario: number;
  percentualAplicado: number;
  valorFuncionario: number;
};

type FormFatura = {
  clienteNome: string;
  clienteNif: string;
  clienteTelefone: string;
  servicosSelecionados: ServicoSelecionado[];
  funcionarioIds: string[];
  modoPagamento: string;
  valorPago: number;
  impostos: number;
  desconto: number;
  total: number;
  estado: string;
  observacoes: string;
  valorDinheiro?: number;
  valorTpaOuTransferencia?: number;
};
export default function FaturasPage() {
  const [config, setConfig] = useState(null);
  const [faturas, setFaturas] = useState<any[]>([]);
const [servicos, setServicos] = useState<any[]>([]);
  const [funcionarios, setFuncionarios] = useState<any[]>([]);
  const [modalAberto, setModalAberto] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editarId, setEditarId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [filtroEstado, setFiltroEstado] = useState("");
  const [filtroDataInicio, setFiltroDataInicio] = useState("");
  const [filtroDataFim, setFiltroDataFim] = useState("");
  const [filtroDesconto, setFiltroDesconto] = useState("");
  const [totalPages, setTotalPages] = useState(1);

const [form, setForm] = useState<FormFatura>({
    clienteNome: "",
    clienteNif: "",
    clienteTelefone: "",
    servicosSelecionados: [],
    funcionarioIds: [],
    modoPagamento: "Dinheiro",
    valorPago: 0,
    impostos: 0,
    desconto: 0,
    total: 0,
    estado: "Pendente",
    observacoes: "",
  });

  // Quantidades por serviço
  const [quantidadesServicos, setQuantidadesServicos] = useState({});

const carregarFaturas = async (pagina = 1) => {
  try {
    setLoading(true);
    const res = await api.get("/faturas", {
      params: {
 page: pagina,
 limit: 10,
 q: searchTerm || undefined,
 estado: filtroEstado || undefined,
 descontoFiltro: filtroDesconto || undefined,
 dataInicio: filtroDataInicio || undefined,
 dataFim: filtroDataFim || undefined,
}
    });
    setFaturas(res.data.faturas || []);
    setTotalPages(res.data.totalPages || 1);
    
    setPage(pagina);
  } catch (err: unknown) {
    console.error(err);
    alert("Erro ao carregar faturas.");
  }
};


useEffect(() => {
  carregarFaturas(1);
}, []);


  useEffect(() => {
  api.get("/configuracoes")
    .then(res => setConfig(res.data))
    .catch(() => setConfig(null));
}, []);


  // Carregar dados de serviços, funcionários e faturas
  useEffect(() => {
  const carregarDadosFixos = async () => {
    try {
      const [resServicos, resFuncionarios] = await Promise.all([
        api.get("/servicos"),
        api.get("/funcionarios"),
      ]);

setServicos(resServicos.data.servicos || []);
      setFuncionarios(resFuncionarios.data || []);

 } catch (err: unknown) {
  console.error(err);
  alert("Erro ao carregar serviços ou funcionários.");
}
};

carregarDadosFixos();
}, []);



  // Calcular subtotal e total automaticamente
 useEffect(() => {
  const subtotal = form.servicosSelecionados.reduce((acc, item) => {
    const servico = servicos.find(s => s.id === item.id);

    if (!servico) return acc;

    const quantidade = Number(item.quantidade) || 1;
const preco = Number(servico.precoUnitario ?? servico.preco ?? 0);

    return acc + (preco * quantidade);
  }, 0);

  const impostos = Number(form.impostos) || 0;
  const desconto = Number(form.desconto) || 0;

  const total = subtotal + impostos - desconto;

  setForm(prev => ({
    ...prev,
    total,
    estado: editarId
      ? prev.estado
      : (Number(prev.valorPago) >= total ? "Paga" : "Pendente")
  }));

}, [
  form.servicosSelecionados,
  form.impostos,
  form.desconto,
  form.valorPago,
  servicos,
  editarId
]);

  // Enviar nova fatura ou atualizar
const handleSubmit = async () => {
  try {
    // 1️⃣ Validação básica
    if (
  !form.clienteNome.trim() || 
  form.servicosSelecionados.length === 0
) {
  return alert("Preencha todos os campos obrigatórios.");
}



    if (form.estado === "Paga" && (!form.modoPagamento || form.modoPagamento === "")) {
      return alert("Selecione o modo de pagamento para faturas pagas.");
    } else if (form.estado === "Pendente") {
  setForm(f => ({ ...f, modoPagamento: "Dinheiro" })); // define padrão
    }

    // 2️⃣ Montar array de serviços no formato esperado pelo backend
  const servicosPayload = form.servicosSelecionados.map(item => {
  if (!item.funcionarioId) {
    throw new Error("Selecione funcionário para todos os serviços.");
  }

  const s = servicos.find(x => x.id === item.id);

  return {
    id: item.id,                    // 👈 renomeado
    funcionarioId: Number(item.funcionarioId),
    quantidade: Number(item.quantidade || 1),
precoUnitario: Number(s?.precoUnitario ?? s?.preco ?? 0),
    percentualAplicado: Number(item.percentualAplicado || 0),
    valorFuncionario: Number(item.valorFuncionario || 0),
  };
});

      // Associa o funcionário correspondente (pega o primeiro da lista para simplicidade)
  
    if (servicosPayload.length === 0) {
      return alert("Adicione pelo menos um serviço válido.");
    }

    // 3️⃣ Payload final
const payloadEditar = {
  nomeCliente: form.clienteNome,
  nifCliente: form.clienteNif || null,
  telefoneCliente: form.clienteTelefone || null,
  modoPagamento: form.estado === "Paga" ? (form.modoPagamento || "Dinheiro") : null,
  valorPago: Number(form.valorPago) || 0,
  observacoes: form.observacoes,
  estado: form.estado,
  desconto: form.desconto || 0,
};

// 🔹 Aqui você deve forçar o modo de pagamento padrão
let modoPagamentoEnvio = form.modoPagamento;
if (form.estado === "Paga") {
  if (!modoPagamentoEnvio || !["Dinheiro","TPA","Transferência","Dinheiro e Transferência","Dinheiro e TPA"].includes(modoPagamentoEnvio)) {
    modoPagamentoEnvio = "Dinheiro"; // define padrão
  }
}

const payloadCriar = {
  nomeCliente: form.clienteNome,
  nifCliente: form.clienteNif || null,
  telefoneCliente: form.clienteTelefone || null,
  modoPagamento: form.estado === "Paga" ? (form.modoPagamento || "Dinheiro") : null,
  valorPago: form.valorPago,
  valorDinheiro: form.valorDinheiro || 0, // ✅ ADICIONAR
  valorTpaOuTransferencia: form.valorTpaOuTransferencia || 0, // ✅ ADICIONAR
  observacoes: form.observacoes,
  estado: form.estado,
  desconto: form.desconto || 0,
  servicos: servicosPayload,
};

    // 4️⃣ Emitente (somente para criação de fatura)
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    const nomeEmitente =
      user.nomeCompleto ||
      user.nome ||
      user.username ||
      user.nomeUsuario ||
      user.email?.split("@")[0] ||
      "Sistema";

if (editarId) {
  await api.put(`/faturas/${editarId}`, payloadEditar);
  alert("✅ Fatura atualizada com sucesso!");
  setEditarId(null);
} else {
  await api.post("/faturas", { ...payloadCriar, emitente: nomeEmitente });
  alert("✅ Fatura emitida com sucesso!");
}



    // 5️⃣ Recarregar lista de faturas
    await carregarFaturas(page);

    // 6️⃣ Resetar formulário
  setForm({
  clienteNome: "",
  clienteNif: "",
  clienteTelefone: "",
  servicosSelecionados: [],
  funcionarioIds: [],
  modoPagamento: "Dinheiro",
  valorPago: 0,
  impostos: 0,
  desconto: 0,
  total: 0,
  estado: "Pendente",
  observacoes: "",
});
setQuantidadesServicos({});
setModalAberto(false);


 } catch (err: unknown) {
  const error = err as any;

  console.error(error);
  alert(error?.response?.data?.message || "Erro ao salvar fatura.");
}
};


  // Pesquisar faturas
 const handlePesquisar = () => {
  carregarFaturas(1); // pesquisa sempre começa na página 1
};


  // Gerar PDF
const gerarPDF = async (faturaId, nomeCliente) => {
  try {
    const res = await api.get(`/faturas/${faturaId}/pdf`, {
      responseType: "blob",
    });

    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement("a");
    link.href = url;

    const safeName = nomeCliente.replace(/[^a-z0-9]/gi, "_");
    link.setAttribute("download", `Fatura_${safeName}.pdf`);

    document.body.appendChild(link);
    link.click();
    link.remove();

  } catch (err) {
    console.error(err);
    alert("Erro ao gerar PDF.");
  }
};

  // Excluir fatura
  const handleExcluir = async (id) => {
    if (!confirm("Tem certeza que deseja excluir esta fatura?")) return;
    try {
await api.delete(`/faturas/${id}`);
      setFaturas(faturas.filter(f => f.id !== id));
      alert("Fatura excluída com sucesso!");
    } catch (err) {
      console.error(err);
      alert("Erro ao excluir fatura.");
    }
  };


    // 🔴 Anular fatura (soft delete)
const handleAnularFatura = async (id) => {
  if (!confirm("Tem certeza que deseja ANULAR esta fatura? Esta ação não pode ser revertida.")) {
    return;
  }

  try {
await api.patch(`/faturas/${id}/anular`);

    // Atualizar lista local sem recarregar página
    setFaturas((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, estado: "Anulada" } : f
      )
    );

    alert("✅ Fatura anulada com sucesso!");
  } catch (err) {
    console.error(err);
    alert((err as any)?.response?.data?.message || "Erro ao anular fatura.");  }
};

  // Editar fatura
  const handleEditar = (f) => {

    if (f.estado === "Anulada") {
  return alert("❌ Não é possível editar uma fatura anulada.");
}

setForm({
  clienteNome: f.clienteNome || "",
  clienteNif: f.clienteNif || "",
  clienteTelefone: f.clienteTelefone || "",
servicosSelecionados: f.fatura_servicos
  ?.filter(item => item.servico || item.servicoId)
  .map(item => ({
    id: item.servico?.id || item.servicoId,
    quantidade: item.quantidade || 1,
    funcionarioId: item.funcionario?.id || null,
    precoUnitario: item.precoUnitario || item.servico?.precoUnitario || item.servico?.preco || 0,
    percentualAplicado: item.percentualAplicado || 0,
    valorFuncionario: item.valorFuncionario || 0
  })) || [],


  funcionarioIds: f.fatura_servicos?.map(item => item.funcionario?.id || null) || [],
  modoPagamento: f.modoPagamento || "Dinheiro",
  valorPago: f.valorPago || 0,
  impostos: 0,
  desconto: f.desconto || 0,
  total: f.total || 0,
  estado: f.estado,
  observacoes: f.observacoes || "",
});


// Preencher quantidades
const qtds = {};
f.fatura_servicos?.forEach(item => {
  qtds[item.servico.id] = item.quantidade || 1;
});
setQuantidadesServicos(qtds);



    setEditarId(f.id);
    setModalAberto(true);
  };

  if (loading) return <p className="p-4 text-center">Carregando...</p>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">Gestão de Faturas</h1>

      <button
  onClick={() => {
    setEditarId(null);
setForm({
  clienteNome: "",
  clienteNif: "",
  clienteTelefone: "",
  servicosSelecionados: [],
  funcionarioIds: [],
  modoPagamento: "Dinheiro",
  valorPago: 0,
  impostos: 0,
  desconto: 0,
  total: 0,
  estado: "Pendente",
  observacoes: "",
});

    setQuantidadesServicos({});
    setModalAberto(true);
  }}
  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md mb-4"
>
  Emitir Nova Fatura
</button>



      {/* Modal Nova Fatura */}
      <AnimatePresence>
        {modalAberto && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center bg-black/50 z-50 p-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative bg-white dark:bg-zinc-900 rounded-2xl shadow-xl w-full max-w-3xl flex flex-col max-h-[90vh]"
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
            >
              {/* Cabeçalho */}
              <div className="flex justify-between items-center px-5 py-3 border-b dark:border-zinc-700">
                <h2 className="text-lg font-semibold">{editarId ? "Editar Fatura" : "Emitir Nova Fatura"}</h2>
                <button onClick={() => setModalAberto(false)} className="hover:text-red-500">
                  <X size={22} />
                </button>
              </div>

              {/* Formulário */}
              <div className="overflow-y-auto px-5 py-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label>Nome do Cliente</label>
                    <input
                      type="text"
                      value={form.clienteNome}
                      onChange={(e) => setForm({ ...form, clienteNome: e.target.value })}
                      className="w-full p-2 border rounded-md"
                    />
                  </div>
                  <div>
                    <label>Telefone</label>
                    <input
                      type="text"
                      value={form.clienteTelefone}
                      onChange={(e) => setForm({ ...form, clienteTelefone: e.target.value })}
                      className="w-full p-2 border rounded-md"
                    />
                  </div>
                </div>

                <div>
                  <label>NIF</label>
                  <input
                    type="text"
                    value={form.clienteNif}
                    onChange={(e) => setForm({ ...form, clienteNif: e.target.value })}
                    className="w-full p-2 border rounded-md"
                  />
                </div>

                {/* Serviços */}
<div>
  <label>Serviços</label>
<select
  multiple
value={form.servicosSelecionados.map(s => String(s.id))}
  onChange={(e) => {
    const selecionados = Array.from(
      e.target.selectedOptions,
      opt => ({
        id: Number(opt.value),
        funcionarioId: null,
        quantidade: 1,
        precoUnitario: servicos.find(s => s.id === Number(opt.value))?.preco || 0,
        percentualAplicado: 0,
        valorFuncionario: 0
      })
    );
    setForm(f => ({ ...f, servicosSelecionados: selecionados }));
  }}
  className="w-full p-2 border rounded-md h-28"
>

  {servicos.map((s) => (
    <option key={s.id} value={s.id}>
      {s.nome} - {s.precoUnitario || s.preco} Kz
    </option>
  ))}
</select>


  {/* Quantidades por serviço */}
{form.servicosSelecionados.map((servicoItem, index) => {
  const s = servicos.find(x => x.id === servicoItem.id);

  return (
    <div key={servicoItem.id} className="flex gap-2 items-center mt-2">

      <span>{s?.nome}</span>

      {/* Seleção individual do funcionário */}
      <select
        value={servicoItem.funcionarioId || ""}
        onChange={(e) => {
          const novos = [...form.servicosSelecionados];
          novos[index].funcionarioId = Number(e.target.value);
          setForm({ ...form, servicosSelecionados: novos });
        }}
        className="border p-1 rounded"
      >
        <option value="">Selecione Funcionário</option>
        {funcionarios.map(f => (
          <option key={f.id} value={f.id}>{f.nome}</option>
        ))}
      </select>

      {/* Quantidade */}
      <input
        type="number"
        min="1"
        value={servicoItem.quantidade}
        onChange={(e) => {
          const novos = [...form.servicosSelecionados];
          novos[index].quantidade = parseInt(e.target.value) || 1;
          setForm({ ...form, servicosSelecionados: novos });
        }}
        className="w-16 border p-1 rounded"
      />

    </div>
  );
})}

</div> {/* ✅ FECHAMENTO CORRETO DOS SERVIÇOS */}

{/* Funcionários */}
<div>
  <label>Funcionários</label>
  <select
    multiple
    value={form.funcionarioIds}
    onChange={(e) =>
      setForm({
        ...form,
        funcionarioIds: Array.from(
          e.target.selectedOptions,
          (opt) => opt.value
        ),
      })
    }
  className="border p-1 rounded text-gray-900 dark:text-white bg-white dark:bg-zinc-800"
  >
    {funcionarios.map((f) => (
      <option key={f.id} value={f.id}>
        {f.nome}
      </option>
    ))}
  </select>
</div>


                {/* Valores */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label>Valor Pago</label>
                    <input
  type="number"
  value={form.valorPago === 0 ? "" : form.valorPago}
  onFocus={(e) => e.target.select()} // opcional: seleciona o valor ao focar
  onChange={(e) =>
    setForm({ ...form, valorPago: parseFloat(e.target.value) || 0 })
  }
  className="w-full p-2 border rounded-md"
/>
                  </div>
                  <div>
                    <label>Impostos</label>
                    <input
  type="number"
  value={form.impostos === 0 ? "" : form.impostos}
  onFocus={(e) => e.target.select()}
  onChange={(e) =>
    setForm({ ...form, impostos: parseFloat(e.target.value) || 0 })
  }
  className="w-full p-2 border rounded-md"
/>
                  </div>
                  <div>
                    <label>Desconto</label>
                    <input
  type="number"
  value={form.desconto === 0 ? "" : form.desconto}
  onFocus={(e) => e.target.select()}
  onChange={(e) =>
    setForm({ ...form, desconto: parseFloat(e.target.value) || 0 })
  }
  className="w-full p-2 border rounded-md"
/>
                  </div>
                </div>

                {/* Modo de pagamento */}
     {/* Modo de pagamento */}
{form.estado === "Paga" && (
  <div>
    <label>Modo de Pagamento</label>
    <select
      value={form.modoPagamento || "Dinheiro"} // ✅ valor padrão
      onChange={(e) =>
        setForm({ ...form, modoPagamento: e.target.value })
      }
      className="w-full p-2 border rounded-md"
      required
    >
      <option value="">Selecione o modo de pagamento</option>
      <option value="Dinheiro">Dinheiro</option>
      <option value="TPA">TPA</option>
      <option value="Transferência">Transferência</option>
      <option value="Dinheiro e Transferência">Dinheiro e Transferência</option>
      <option value="Dinheiro e TPA">Dinheiro e TPA</option>
    </select>

    {/* Campos extras para pagamento combinado */}
    {(form.modoPagamento === "Dinheiro e Transferência" ||
      form.modoPagamento === "Dinheiro e TPA") && (
      <div className="mt-2 grid grid-cols-2 gap-3">
        <div>
          <label>Valor em Dinheiro</label>
          <input
            type="number"
            value={form.valorDinheiro || ""}
            onChange={(e) =>
              setForm({ ...form, valorDinheiro: parseFloat(e.target.value) || 0 })
            }
  className="w-full p-2 border rounded-md text-gray-900 dark:text-white bg-white dark:bg-zinc-800"
          />
        </div>
        <div>
          <label>
            {form.modoPagamento === "Dinheiro e TPA"
              ? "Valor em TPA"
              : "Valor em Transferência"}
          </label>
          <input
            type="number"
            value={form.valorTpaOuTransferencia || ""}
            onChange={(e) =>
              setForm({ ...form, valorTpaOuTransferencia: parseFloat(e.target.value) || 0 })
            }
            className="w-full p-2 border rounded-md"
          />
        </div>
      </div>
    )}
  </div>
)}


{/* Estado da Fatura */}
<div>
  <label>Estado</label>
  <select
    value={form.estado}
    onChange={(e) => setForm({ ...form, estado: e.target.value })}
  className="w-full p-2 border rounded-md text-gray-900 dark:text-white bg-white dark:bg-zinc-800"
  >
    <option value="Pendente">Pendente</option>
    <option value="Paga">Paga</option>
    <option value="Anulada">Anulada</option>
  </select>
</div>

                <div>
                  <label>Observações</label>
                  <textarea
                    rows={3}
                    value={form.observacoes}
                    onChange={(e) => setForm({ ...form, observacoes: e.target.value })}
                    className="w-full p-2 border rounded-md"
                  ></textarea>
                </div>

                {/* Totais */}
                <div className="border-t pt-3">
                 <p>
  Subtotal: <strong>
    {form.servicosSelecionados.reduce((acc, item) => {
      const s = servicos.find(x => x.id === item.id);
      const q = quantidadesServicos[item.id] || item.quantidade || 1;
      return acc + (s ? parseFloat(s.preco || s.preco || 0) * q : 0);
    }, 0)} Kz
  </strong>
</p>

                  <p>Impostos: <strong>{form.impostos} Kz</strong></p>
                  <p>Desconto: <strong>{form.desconto} Kz</strong></p>
                  <p>Total Final: <strong className="text-blue-600">{form.total} Kz</strong></p>
                  <p>Troco: <strong>{Math.max(0, form.valorPago - form.total)} Kz</strong></p>
                </div>
              </div>

              {/* Botões */}
              <div className="flex justify-end gap-3 px-5 py-3 border-t dark:border-zinc-700">
                <button
                  onClick={() => setModalAberto(false)}
                  className="px-3 py-2 border rounded-md hover:bg-gray-100 dark:hover:bg-zinc-800"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSubmit}
                  className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                >
                  {editarId ? "Atualizar Fatura" : "Emitir Fatura"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pesquisar */}
      <div className="mb-4 flex items-center gap-3">
        <input
          type="text"
          placeholder="Pesquisar por Nº, Cliente, Telefone ou Estado"
          className="w-full p-2 border rounded-md"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button
          onClick={handlePesquisar}
          className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
        >
          Pesquisar
        </button>
      </div>



{/* Filtros */}
<div className="mb-4 grid grid-cols-1 md:grid-cols-4 gap-3">
  {/* Estado */}
  <select
    value={filtroEstado}
    onChange={(e) => setFiltroEstado(e.target.value)}
  className="p-2 border rounded-md text-gray-900 dark:text-white bg-white dark:bg-zinc-800"
  >
    <option value="">Todos os estados</option>
    <option value="Paga">Paga</option>
    <option value="Pendente">Pendente</option>
    <option value="Anulada">Anulada</option>
    <option value="">Todos descontos</option>
    <option value="com">Com desconto</option>
    <option value="sem">Sem desconto</option>
  </select>

  {/* Data início */}
  <input
    type="date"
    value={filtroDataInicio}
    onChange={(e) => setFiltroDataInicio(e.target.value)}
    className="p-2 border rounded-md"
  />

  {/* Data fim */}
  <input
    type="date"
    value={filtroDataFim}
    onChange={(e) => setFiltroDataFim(e.target.value)}
    className="p-2 border rounded-md"
  />

  {/* Botão filtrar */}
{/* Botão filtrar */}
<button
  onClick={async () => {
    try {
      setPage(1);
      const res = await api.get("/faturas", {
        params: {
          q: searchTerm,
          estado: filtroEstado,
          dataInicio: filtroDataInicio,
          dataFim: filtroDataFim,
          descontoFiltro: filtroDesconto,
          page: 1,
          limit: 10,
        },
      });
      setFaturas(res.data.faturas || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error(err);
      alert("Erro ao filtrar faturas");
    }
  }}
  className="bg-blue-600 hover:bg-blue-700 text-white rounded-md px-4"
>
  Filtrar
</button>

</div>


      {/* Lista de faturas */}
      <div className="mt-6">
        <h2 className="text-lg font-semibold mb-2">Faturas Emitidas</h2>
        {faturas.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border">
              <thead>
                <tr className="bg-gray-200 dark:bg-zinc-700 text-left">
                  <th className="p-2 border">Nº</th>
                  <th className="p-2 border">Cliente</th>
                  <th className="p-2 border">Telefone</th>
                  <th className="p-2 border">Total</th>
                  <th className="p-2 border">Estado</th>
                  <th className="p-2 border">Ações</th>
                </tr>
              </thead>
              <tbody>
                {faturas.map(f => (
                  <tr key={f.id} className="border-b hover:bg-gray-100 dark:hover:bg-zinc-800">
                    <td className="p-2 border">{f.numero || f.id}</td>
                    <td className="p-2 border">{f.clienteNome}</td>
                    <td className="p-2 border">{f.clienteTelefone || "-"}</td>
                    <td className="p-2 border">{f.total} Kz</td>
<td className="p-2 border">
  <span
    className={`px-2 py-1 rounded text-xs font-semibold ${
      f.estado === "Paga"
        ? "bg-green-100 text-green-700"
        : f.estado === "Pendente"
        ? "bg-yellow-100 text-yellow-700"
        : "bg-red-100 text-red-700"
    }`}
  >
    {f.estado}
  </span>
</td>
                    <td className="p-2 border flex gap-2 items-center">
  {/* PDF */}
  <button
    onClick={() => gerarPDF(f.id, f.clienteNome)}
    title="Exportar PDF"
    disabled={f.estado === "Anulada"}
    className={f.estado === "Anulada" ? "opacity-40 cursor-not-allowed" : ""}
  >
    <Eye size={18} />
  </button>

  {/* Editar */}
  <button
    onClick={() => handleEditar(f)}
    title="Editar"
    disabled={f.estado === "Anulada"}
    className={f.estado === "Anulada" ? "opacity-40 cursor-not-allowed" : ""}
  >
    <Edit size={18} />
  </button>

  {/* Anular */}
  {f.estado !== "Anulada" && (
    <button
      onClick={() => handleAnularFatura(f.id)}
      title="Anular Fatura"
      className="text-red-600 hover:text-red-800"
    >
      <X size={18} />
    </button>
  )}
</td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4">Nenhuma fatura encontrada.</p>
        )}
      </div>

      {/* Paginação */}
{totalPages > 1 && (
  <div className="flex justify-center items-center gap-2 mt-6 flex-wrap">

    {/* Anterior */}
    <button
      onClick={() => carregarFaturas(page - 1)}
      disabled={page === 1}
      className="px-3 py-1 border rounded disabled:opacity-40"
    >
      Anterior
    </button>

    {(() => {
      const paginasPorBloco = 10;

      const blocoAtual = Math.floor((page - 1) / paginasPorBloco);
      const inicio = blocoAtual * paginasPorBloco + 1;
      const fim = Math.min(inicio + paginasPorBloco - 1, totalPages);

      return Array.from({ length: fim - inicio + 1 }, (_, i) => {
        const p = inicio + i;

        return (
          <button
            key={p}
            onClick={() => carregarFaturas(p)}
            className={`px-3 py-1 border rounded ${
              page === p
                ? "bg-blue-600 text-white"
                : "hover:bg-gray-100 dark:hover:bg-zinc-800"
            }`}
          >
            {p.toString().padStart(2, "0")}
          </button>
        );
      });
    })()}

    {/* Próxima */}
    <button
      onClick={() => carregarFaturas(page + 1)}
      disabled={page === totalPages}
      className="px-3 py-1 border rounded disabled:opacity-40"
    >
      Próxima
    </button>
  </div>
)}


    </div>
  );
}
