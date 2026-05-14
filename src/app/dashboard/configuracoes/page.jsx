"use client";

import { useEffect, useState } from "react";
import api from "@/services/api";

// =================== COMENTÁRIO ===================
// Componente para exibir campo somente leitura
const ReadOnlyField = ({ label, value }) => (
  <div>
    <label className="block text-sm text-zinc-600 dark:text-zinc-300 mb-1">{label}</label>
    <input
      type="text"
      value={value}
      readOnly
      className="w-full p-2 border rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-800 dark:text-white cursor-not-allowed"
    />
  </div>
);

export default function ConfiguracoesPage() {
  const [abaAtiva, setAbaAtiva] = useState("empresa");
  const [config, setConfig] = useState({});
  const [logoPreview, setLogoPreview] = useState("");
  const [loading, setLoading] = useState(true);

  const API_URL = "http://localhost:5000/api/configuracoes";

  useEffect(() => {
    carregarConfiguracoes();
  }, []);

  const carregarConfiguracoes = async () => {
  try {
    // ✅ Usando o axios já configurado no serviço
    const res = await api.get("/configuracoes"); // sem precisar do URL completo
    setConfig(res.data || {});
    if (res.data?.logotipo) {
      setLogoPreview(`http://localhost:5000/uploads/${res.data.logotipo}`);
    }
  } catch (error) {
    console.error("Erro ao carregar configurações", error);
  } finally {
    setLoading(false);
  }
};

  const salvarConfiguracoes = async () => {
    try {
      const dados = {
        ...config,
        taxaIva: parseFloat(config.taxaIva) || 0,
        nivelMinimoEstoque: parseInt(config.nivelMinimoEstoque) || 0,
        tentativasLogin: parseInt(config.tentativasLogin) || 3,
        expiracaoSessao: parseInt(config.expiracaoSessao) || 30,
        ultimaAtualizacao: config.ultimaAtualizacao
          ? new Date(config.ultimaAtualizacao).toISOString()
          : new Date().toISOString(),
      };

      const res = await api.get("/configuracoes");
      alert("Configurações salvas com sucesso!");
    } catch (error) {
      console.error(error);
      alert("Erro ao salvar configurações.");
    }
  };

const handleUploadGuia = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("guia", file);

  try {
    const res = await axios.post(`${API_URL}/upload-guia`, formData, {
      headers: {
        "Content-Type": "multipart/form-data", // ✅ obrigatório
      },
    });
    setConfig(prev => ({ ...prev, guiaUtilizador: res.data.file }));
    alert("Guia do Utilizador atualizado com sucesso!");
  } catch (error) {
    console.error("Erro ao enviar o Guia:", error);
    alert("Erro ao enviar o Guia do Utilizador.");
  }
};






  const handleUploadLogo = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("logo", file);

    try {
 const res = await axios.post(`${API_URL}/upload-logo`, formData); // ✅
setLogoPreview(`http://localhost:5000/uploads/${res.data.file}`);
setConfig(prev => ({ ...prev, logotipo: res.data.file }));

      alert("Logotipo atualizado com sucesso!");
    } catch {
      alert("Erro ao enviar logotipo.");
    }
  };

  const exportarBackup = () => {
  window.location.href = `${API_URL}/exportar-backup`;
};
;

const importarBackup = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append("file", file);

  try {
    await axios.post(`${API_URL}/importar-backup`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    alert("Backup importado com sucesso!");
    carregarConfiguracoes();
  } catch (error) {
    console.error(error);
    alert("Erro ao importar backup.");
  }
};


  if (loading) return <div className="p-4">Carregando configurações...</div>;

  // =========================== INPUT CONTROLADO
  const Input = ({ label, field, type = "text" }) => {
    const [valor, setValor] = useState(config[field] || "");

    // 🌙 Aplicar tema escuro/claro
useEffect(() => {
  if (!config.tema) return;

  const root = document.documentElement;
  if (config.tema === "dark") {
    root.classList.add("dark");
    localStorage.setItem("theme", "dark");
  } else if (config.tema === "light") {
    root.classList.remove("dark");
    localStorage.setItem("theme", "light");
  } else if (config.tema === "auto") {
    // Detecta o tema do sistema
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (prefersDark) {
      root.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }
}, [config.tema]);

// 🌐 Aplicar idioma do sistema
useEffect(() => {
  if (!config.idiomaSistema) return;

  document.documentElement.lang = config.idiomaSistema;
  localStorage.setItem("idioma", config.idiomaSistema);

  // Aqui podes adicionar tradução futura, ex:
  // i18n.changeLanguage(config.idiomaSistema);
}, [config.idiomaSistema]);


    useEffect(() => {
      setValor(config[field] || "");
    }, [config, field]);

    const handleBlur = () => {
      setConfig(prev => ({ ...prev, [field]: valor }));
    };

    return (
      <div>
        <label className="block text-sm text-zinc-600 dark:text-zinc-300 mb-1">{label}</label>
        <input
          type={type}
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          onBlur={handleBlur}
          className="w-full p-2 border rounded bg-white dark:bg-zinc-800 text-black dark:text-white"
        />
      </div>
    );
  };

  // =========================== CHECKBOX CONTROLADO
  const Checkbox = ({ label, field }) => {
    const [checked, setChecked] = useState(!!config[field]);

    useEffect(() => {
      setChecked(!!config[field]);
    }, [config, field]);

    const handleChange = (e) => {
      setChecked(e.target.checked);
      setConfig(prev => ({ ...prev, [field]: e.target.checked }));
    };

    return (
      <label className="flex items-center space-x-2">
        <input type="checkbox" checked={checked} onChange={handleChange} />
        <span className="text-zinc-700 dark:text-zinc-300">{label}</span>
      </label>
    );
  };

  // =========================== SELECT CONTROLADO
  const Select = ({ label, field, options }) => {
    const [valor, setValor] = useState(config[field] || "");

    useEffect(() => {
      setValor(config[field] || "");
    }, [config, field]);

    const handleChange = (e) => {
      setValor(e.target.value);
      setConfig(prev => ({ ...prev, [field]: e.target.value }));
    };

    return (
      <div>
        <label className="block text-sm text-zinc-600 dark:text-zinc-300 mb-1">{label}</label>
        <select
          value={valor}
          onChange={handleChange}
          className="w-full p-2 border rounded bg-white dark:bg-zinc-800 text-black dark:text-white"
        >
          {options.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
    );
  };

  const abas = [
    { id: "empresa", nome: "🏢 Empresa" },
    { id: "faturacao", nome: "💰 Faturação" },
    { id: "financeiro", nome: "🧾 Financeiro" },
    { id: "estoque", nome: "📦 Estoque" },
    { id: "relatorios", nome: "📈 Relatórios" },
    { id: "interface", nome: "🌙 Interface" },
    { id: "seguranca", nome: "🔒 Segurança" },
    { id: "notificacoes", nome: "📬 Notificações" },
    { id: "sobre", nome: "🧠 Sobre" },
  ];

 const renderConteudo = () => {
    switch (abaAtiva) {
      // ------------------- Empresa
      case "empresa":
        return (
          <div className="grid md:grid-cols-2 gap-4">
            <Input label="Nome da Empresa" field="nomeEmpresa" />
            <Input label="NIF" field="nif" />
            <Input label="Endereço" field="endereco" />
            <Input label="Cidade" field="cidade" />
            <Input label="Província" field="provincia" />
            <Input label="País" field="pais" />
            <Input label="Telefone" field="telefone" />
            <Input label="Email Comercial" field="email" />
            <Input label="Website" field="website" />
            <Input label="Mensagem Padrão" field="mensagemPadrao" />
            <div>
              <label className="block text-sm text-zinc-600 dark:text-zinc-300 mb-1">Logotipo da Empresa</label>
              {logoPreview && <img src={logoPreview} alt="Logotipo" className="w-32 h-32 object-contain mb-2 border rounded" />}
              <input type="file" accept="image/*" onChange={handleUploadLogo} />
            </div>
          </div>
        );

      // ------------------- Faturação
      case "faturacao":
        return (
          <div className="grid md:grid-cols-2 gap-4">
            <Input label="Prefixo da Fatura" field="prefixoFatura" />
            <Checkbox label="Numeração Automática" field="numeracaoAutomatica" />
            <Input label="Modelo de Numeração" field="modeloNumeracao" />
            <Select
              label="Moeda Padrão"
              field="moedaPadrao"
              options={[
                { value: "AOA", label: "Kwanza (AOA)" },
                { value: "USD", label: "Dólar (USD)" },
                { value: "EUR", label: "Euro (EUR)" },
              ]}
            />
            <Input label="Taxa IVA (%)" field="taxaIva" type="number" />
            <Select
              label="Formato de Data"
              field="formatoData"
              options={[
                { value: "dd/mm/yyyy", label: "DD/MM/YYYY" },
                { value: "mm/dd/yyyy", label: "MM/DD/YYYY" },
                { value: "yyyy-mm-dd", label: "YYYY-MM-DD" },
              ]}
            />
            <Checkbox label="Exibir Logotipo" field="exibirLogotipo" />
            <Input label="Mensagem de Rodapé" field="mensagemRodape" />
            <Select
              label="Idioma do Documento"
              field="idiomaDocumento"
              options={[
                { value: "pt", label: "Português" },
                { value: "en", label: "English" },
                { value: "es", label: "Español" },
              ]}
            />
          </div>
        );

      // ------------------- Financeiro
      case "financeiro":
        return (
          <div className="grid md:grid-cols-2 gap-4">
            <Input label="Conta Bancária Padrão" field="contaBancariaPadrao" />
            <Checkbox label="Validar Pagamento em Numerário" field="validarNumerario" />
            <Input label="Dias de Vencimento Padrão" field="diasVencimento" type="number" />
            <Checkbox label="Notificar Faturas Vencidas" field="notificacaoFaturaVencida" />
          </div>
        );

      // ------------------- Estoque
      case "estoque":
        return (
          <div className="grid md:grid-cols-2 gap-4">
            <Input label="Nível Mínimo de Estoque" field="nivelMinimoEstoque" type="number" />
            <Checkbox label="Notificar Baixo Estoque" field="notificarBaixoEstoque" />
            <Checkbox label="Controle de Validade" field="controleValidade" />
          </div>
        );

      // ------------------- Relatórios
      case "relatorios":
        return (
          <div className="grid md:grid-cols-2 gap-4">
            <Checkbox label="Incluir Gráficos" field="incluirGraficos" />
            <Checkbox label="Incluir Assinatura" field="incluirAssinatura" />
            <Checkbox label="Exibir QR Code" field="exibirQrCode" />
          </div>
        );

      // ------------------- Interface
      case "interface":
        return (
          <div className="grid md:grid-cols-2 gap-4">
            <Checkbox label="Notificações Visuais" field="notificacoesVisuais" />
            <Checkbox label="Atalhos no Dashboard" field="atalhosDashboard" />
            <Select
              label="Tema Padrão"
              field="tema"
              options={[
                { value: "light", label: "Claro" },
                { value: "dark", label: "Escuro" },
                { value: "auto", label: "Automático" },
              ]}
            />
          </div>
        );

      // ------------------- Segurança
      case "seguranca":
        return (
          <div className="grid md:grid-cols-2 gap-4">
            <Input label="Tentativas Máximas de Login" field="tentativasLogin" type="number" />
            <Input label="Expiração da Sessão (min)" field="expiracaoSessao" type="number" />
            <Checkbox label="Backup Automático" field="backupAutomatico" />
          </div>
        );

      // ------------------- Notificações
      case "notificacoes":
        return (
          <div className="grid md:grid-cols-2 gap-4">
            <Checkbox label="Notificar Agendamento" field="notificacaoAgendamento" />
            <Checkbox label="Notificar Metas de Funcionário" field="notificacaoMeta" />
          </div>
        );

      // ------------------- Sobre
      // ------------------- Sobre
case "sobre":
  return (
    <div className="grid md:grid-cols-1 gap-4">
      <ReadOnlyField label="Nome do Sistema" value={config.nomeSistema || "MILSHA_GF"} />
      <ReadOnlyField label="Versão do Sistema" value={config.versao || "1.0"} />
      <ReadOnlyField label="Desenvolvido Por" value={config.desenvolvidoPor || "MILSHA TI"} />
      <ReadOnlyField label="Email de Suporte" value={config.suporteEmail || "geral.milsha@gmail.com"} />
      <ReadOnlyField label="Telefone de Suporte" value={config.suporteTelefone || "+244 938 653 487"} />
      
      {/* Guia do Utilizador */}
      <div>
        <label className="block text-sm text-zinc-600 dark:text-zinc-300 mb-1">Guia do Utilizador (PDF)</label>
        {config.guiaUtilizador && (
          <div className="flex items-center space-x-2 mb-2">
            <a
              href={`http://localhost:5000/uploads/${config.guiaUtilizador}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 dark:text-blue-400 underline"
            >
              📄 Abrir PDF
            </a>
            <button
              onClick={() => {
                const link = document.createElement("a");
                link.href = `http://localhost:5000/uploads/${config.guiaUtilizador}`;
                link.download = "Guia_do_Utilizador.pdf";
                link.click();
              }}
              className="px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
            >
              ⬇️ Exportar PDF
            </button>
          </div>
        )}
        <input type="file" accept="application/pdf" onChange={handleUploadGuia} />
      </div>
    </div>
  );

      default:
        return <p className="text-zinc-500">Selecione uma aba para editar as configurações.</p>;
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto bg-white dark:bg-zinc-900 rounded-xl shadow-md">
      <h1 className="text-2xl font-bold mb-4 text-zinc-800 dark:text-zinc-100">⚙️ Configurações do Sistema</h1>
      <div className="flex flex-wrap gap-2 mb-6 border-b pb-2">
        {abas.map((aba) => (
          <button
            key={aba.id}
            onClick={() => setAbaAtiva(aba.id)}
            className={`px-3 py-1 rounded-t-md font-medium ${
              abaAtiva === aba.id ? "bg-blue-600 text-white" : "bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
            }`}
          >
            {aba.nome}
          </button>
        ))}
      </div>
      <div className="mb-6">{renderConteudo()}</div>
      <div className="flex flex-wrap gap-4">
        <button onClick={salvarConfiguracoes} className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">💾 Salvar</button>
        <button onClick={exportarBackup} className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700">⬇️ Exportar Configurações</button>
        <label className="px-6 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 cursor-pointer">
          ⬆️ Importar Configurações
          <input type="file" accept=".json" onChange={importarBackup} className="hidden" />
        </label>
      </div>
    </div>
  );
}
