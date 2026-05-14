"use client";

import { useEffect, useState } from "react";

/** TIPOS */
type Cliente = {
  nome: string;
};

type Servico = {
  nome: string;
};

type Funcionario = {
  nome: string;
};
type Props = {
  onEdit?: (agendamento: Agendamento) => void;
};

type Agendamento = {
  id: number;
  dataInicio: string;
  status: string;
  valorPrevisto?: number;

  cliente?: Cliente;
  servico?: Servico;
  funcionario?: Funcionario;
};

export default function AgendamentosList({ onEdit = () => {} }: Props) {
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([]);
  const [dataFiltro, setDataFiltro] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [funcionarioId, setFuncionarioId] = useState("");
  const [busca, setBusca] = useState("");

  const fetchList = async () => {
    let url = `http://localhost:5000/api/agendamentos?data=${dataFiltro}`;
    if (funcionarioId) url += `&funcionarioId=${funcionarioId}`;

    const res = await fetch(url);
    const data = await res.json();

    setAgendamentos(data);
  };

  useEffect(() => {
    fetchList();
  }, [dataFiltro, funcionarioId]);

  const remove = async (id: number) => {
    if (!confirm("Deseja cancelar esse agendamento?")) return;

    await fetch(`http://localhost:5000/api/agendamentos/${id}`, {
      method: "DELETE",
    });

    fetchList();
  };

  const statusColor = (s: string) => {
    switch (s) {
      case "confirmado":
        return "text-green-600";
      case "pendente":
        return "text-yellow-600";
      case "concluido":
        return "text-blue-600";
      case "cancelado":
      case "nao_compareceu":
        return "text-red-600";
      default:
        return "";
    }
  };

  const filtered = agendamentos.filter((a) =>
    a.cliente?.nome?.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <div>
      <div className="flex gap-2 items-center mb-3">
        <input
          type="date"
          className="p-2 border rounded"
          value={dataFiltro}
          onChange={(e) => setDataFiltro(e.target.value)}
        />

        <input
          placeholder="Buscar por cliente..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="p-2 border rounded"
        />

        <button onClick={fetchList} className="px-3 py-2 border rounded">
          Filtrar
        </button>
      </div>

      <div className="overflow-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-sm text-gray-600">
              <th>Hora</th>
              <th>Cliente</th>
              <th>Serviço</th>
              <th>Profissional</th>
              <th>Valor</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((a) => (
              <tr key={a.id} className="border-t">
                <td>
                  {new Date(a.dataInicio).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </td>

                <td>{a.cliente?.nome}</td>
                <td>{a.servico?.nome}</td>
                <td>{a.funcionario?.nome}</td>

                <td>{a.valorPrevisto ? `€ ${a.valorPrevisto}` : "-"}</td>

                <td className={statusColor(a.status)}>{a.status}</td>

                <td className="text-right">
                  <button
                    onClick={() => onEdit(a)}
                    className="mr-2 text-blue-600"
                  >
                    Editar
                  </button>

                  <button
                    onClick={() => remove(a.id)}
                    className="text-red-600"
                  >
                    Cancelar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}