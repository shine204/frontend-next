"use client";
import { useEffect, useState } from "react";


type Cliente = {
  id: number;
  nome: string;
  telefone?: string;
  genero?: string;
  documento?: string;
  ocupacao?: string;
  residencia?: string;
  observacoes?: string;
};
type Props = {
  onEdit?: (cliente: Cliente) => void;
};

export default function ClientesList({
  onEdit = () => {},
}: Props) {
  
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [busca, setBusca] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/clients");
      const data = await res.json();
      setClientes(data);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchClients(); }, []);

  const remove = async (id) => {
    if (!confirm("Deseja realmente excluir este cliente?")) return;
    await fetch(`http://localhost:5000/api/clients/${id}`, { method: "DELETE" });
    fetchClients();
  };

  const filtered = clientes.filter(c => c.nome.toLowerCase().includes(busca.toLowerCase()));

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <input placeholder="Buscar por nome..." value={busca} onChange={(e)=>setBusca(e.target.value)} className="p-2 border rounded w-full" />
        <button onClick={fetchClients} className="px-3 py-2 border rounded">Atualizar</button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-sm text-gray-600">
              <th>Nome</th><th>Telefone</th><th>Documento</th><th>Ocupação</th><th>Residência</th><th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td>Carregando...</td></tr> : filtered.map(c => (
              <tr key={c.id} className="border-t">
                <td>{c.nome}</td>
                <td>{c.telefone}</td>
                <td>{c.documento}</td>
                <td>{c.ocupacao}</td>
                <td>{c.residencia}</td>
                <td className="text-right">
                  <button onClick={()=>onEdit(c)} className="mr-2 text-blue-600">Editar</button>
                  <button onClick={()=>remove(c.id)} className="text-red-600">Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
