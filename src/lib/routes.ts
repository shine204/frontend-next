export const routes = {
  dashboard: {
    path: "/dashboard",
    related: ["clientes", "servicos", "funcionarios", "agendamentos", "estoque", "faturas", "relatorios"]
  },
  clientes: { path: "/clientes", related: ["agendamentos", "dashboard", "relatorios"] },
  funcionarios: { path: "/funcionarios", related: ["agendamentos", "faturas", "dashboard", "relatorios"] },
  servicos: { path: "/servicos", related: ["agendamentos", "faturas", "dashboard", "relatorios"] },
  agendamentos: { path: "/agendamentos", related: ["clientes", "servicos", "funcionarios", "dashboard", "relatorios"] },
  estoque: { path: "/estoque", related: ["dashboard", "relatorios"] },
  faturas: { path: "/faturas", related: ["funcionarios", "servicos", "dashboard", "relatorios"] },
  usuarios: { path: "/usuarios", related: ["dashboard", "funcionarios", "relatorios"] },
  relatorios: { path: "/relatorios", related: ["clientes", "servicos", "funcionarios", "agendamentos", "estoque", "faturas", "usuarios", "configuracoes"] },
  configuracoes: { path: "/configuracoes", related: [] }
};
