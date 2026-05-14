"use client";

import { useEffect, useState } from "react";
import dayjs from "dayjs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Bell, User, Package, CalendarCheck, FileText, Target } from "lucide-react";

export default function DashboardPage() {
  const [dados, setDados] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [notificacoes, setNotificacoes] = useState<string[]>([]);
  const [user, setUser] = useState<any>(null);

  // ✅ Carrega usuário do localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // ✅ Busca dados do dashboard quando o usuário estiver carregado
  useEffect(() => {
    const fetchDashboard = async () => {
      if (!user) return;

      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/dashboard`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Erro ao buscar dados do dashboard");

        const data = await res.json();
        setDados(data);

        // Monta notificações de forma segura
        const n: string[] = [];
        if (data?.notificacoes?.produtosVencidos?.length)
          n.push(`⚠️ ${data.notificacoes.produtosVencidos.length} produtos vencidos`);
        if (data?.notificacoes?.estoqueBaixo?.length)
          n.push(`📦 ${data.notificacoes.estoqueBaixo.length} produtos com estoque baixo`);
        if (data?.notificacoes?.aniversariantes?.mes?.length)
          n.push(`🎉 ${data.notificacoes.aniversariantes.mes.length} aniversariantes este mês`);
        setNotificacoes(n);
      } catch (error) {
        console.error("Erro ao carregar dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [user]);

  if (loading) return <div className="p-6">Carregando dashboard...</div>;
  if (!dados) return <div className="p-6 text-red-500">Não foi possível carregar os dados do dashboard.</div>;

  const resumo = dados?.resumo || {};
  const metas = dados?.metas || [];

  return (
    <div className="p-6 space-y-6">
      {/* Cabeçalho */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Bem-vindo, {user?.nome || user?.nomeCompleto || "Usuário"} ({user?.isAdmin ? "Administrador" : "Funcionário"})
          </p>
        </div>
        <Button variant="outline" className="flex items-center gap-2">
          <Bell className="w-4 h-4" /> Notificações ({notificacoes.length})
        </Button>
      </div>

      {/* Cards de resumo */}
      <div className="grid md:grid-cols-4 gap-4">
        <ResumoCard icon={<FileText />} titulo="Faturas" valor={resumo?.totalFaturas ?? 0} />
        <ResumoCard icon={<CalendarCheck />} titulo="Agendamentos" valor={resumo?.totalAgendamentos ?? 0} />
        <ResumoCard icon={<Package />} titulo="Serviços" valor={resumo?.totalServicos ?? 0} />
        <ResumoCard icon={<User />} titulo="Funcionários" valor={resumo?.totalFuncionarios ?? 0} />
      </div>

      {/* Aniversariantes */}
      {["hoje", "mes"].map((periodo) => (
        <Card key={periodo} className="p-4">
          <CardHeader>
            <CardTitle>
              {periodo === "hoje" ? "Aniversariantes de Hoje" : "Aniversariantes do Mês"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {dados?.notificacoes?.aniversariantes?.[periodo]?.length > 0 ? (
              dados.notificacoes.aniversariantes[periodo].map((f: any) => (
                <div key={f.id} className="flex items-center gap-2 mb-2">
                  <img
                    src={f.foto ? `http://localhost:5000/uploads/${f.foto}` : "/default-avatar.png"}
                    className="w-10 h-10 rounded-full"
                  />
                  <span>
                    {f.nome || "—"} ({dayjs(f.dataNascimento).format("DD/MM")}) - {f.cargo || "—"}
                  </span>
                </div>
              ))
            ) : (
              <p>{periodo === "hoje" ? "Nenhum aniversariante hoje." : "Nenhum aniversariante este mês."}</p>
            )}
          </CardContent>
        </Card>
      ))}



      {/* Faturamento Mensal */}
      <Card className="p-4">
        <CardHeader>
          <CardTitle>Faturamento Mensal</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={[{ mes: "Atual", valor: resumo?.totalMensal ?? 0 }]}>
              <XAxis dataKey="mes" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="valor" fill="#3b82f6" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

{/* Metas dos Funcionários */}
<Card className="p-4">
  <CardHeader className="flex items-center gap-2">
    <Target className="w-5 h-5 text-blue-500" />
    <CardTitle>Metas Ativas</CardTitle>
  </CardHeader>
  <CardContent>
    {metas.length === 0 ? (
      <p className="text-gray-500">Nenhuma meta ativa no momento.</p>
    ) : (
      <div className="grid md:grid-cols-3 sm:grid-cols-2 gap-4">
        {metas.map((meta: any, i: number) => (
          <Card
            key={i}
            className={`border ${
              meta.atingida
                ? "border-green-500 bg-green-50 dark:bg-green-900/20"
                : "border-red-500 bg-red-50 dark:bg-red-900/20"
            }`}
          >
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{meta.funcionario?.nome || "—"}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-gray-700 dark:text-gray-300">
              <p>
                Meta: {meta.realizados} / {meta.meta} ({meta.periodo})
              </p>
              <p>
                Período:{" "}
                {dayjs(meta.dataInicio).format("DD/MM/YYYY")} -{" "}
                {dayjs(meta.dataFim).format("DD/MM/YYYY")}
              </p>
              <p>
                Status:{" "}
                <span
                  className={`font-semibold ${
                    meta.atingida
                      ? "text-green-600 dark:text-green-400"
                      : "text-red-600 dark:text-red-400"
                  }`}
                >
                  {meta.atingida ? "Atingida ✅" : "Não atingida ❌"}
                </span>
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    )}
  </CardContent>
</Card>

      {/* Notificações */}
      {notificacoes.length > 0 && (
        <Card className="p-4">
          <CardHeader>
            <CardTitle>Notificações</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {notificacoes.map((n, i) => (
                <li key={i} className="text-sm text-gray-700 dark:text-gray-300">
                  {n}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ResumoCard({ icon, titulo, valor }: { icon: React.ReactNode; titulo: string; valor: number }) {
  return (
    <Card className="flex flex-col items-center justify-center text-center p-4 shadow-sm">
      <CardHeader className="flex flex-col items-center gap-2">
        <div className="text-blue-500">{icon}</div>
        <CardTitle className="text-lg">{titulo}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{valor}</p>
      </CardContent>
    </Card>
  );
}
