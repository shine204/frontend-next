"use client";

import { useEffect, useState } from "react";
import api from "@/services/api";
import { useRouter } from "next/navigation";

export default function AuditoriaPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await api.get("/auditoria"); // rota do backend
        setLogs(res.data);
      } catch (err) {
        console.error("Erro ao buscar auditoria:", err);
        alert("Erro ao buscar auditoria");
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  if (loading) return <p className="p-4">Carregando...</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Auditoria do Sistema</h1>

      {logs.length === 0 ? (
        <p>Nenhum registro encontrado.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border rounded">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-4 py-2 text-left">Usuário</th>
                <th className="border px-4 py-2 text-left">Ação</th>
                <th className="border px-4 py-2 text-left">Data</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="border px-4 py-2">{log.userId}</td>
                  <td className="border px-4 py-2">{log.acao}</td>
                  <td className="border px-4 py-2">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
