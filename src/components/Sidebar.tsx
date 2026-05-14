"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  UserCog,
  FileText,
  CalendarCheck,
  Package,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Percent, // ✅ NOVO
} from "lucide-react";

const navItems = [
  { name: "Início", path: "/dashboard", icon: LayoutDashboard },
  { name: "Agendamentos", path: "/dashboard/agendamentos", icon: CalendarCheck },
  { name: "Clientes", path: "/dashboard/clientes", icon: Users },
  { name: "Estoque", path: "/dashboard/estoque", icon: Package },
  { name: "Faturas", path: "/dashboard/faturas", icon: FileText },
  { name: "Funcionários", path: "/dashboard/funcionarios", icon: UserCog },
  
  // 🔥 NOVO MENU
  { name: "Comissões", path: "/dashboard/comissoes", icon: Percent },

  { name: "Relatórios", path: "/dashboard/relatorios", icon: BarChart3 },
  { name: "Serviços", path: "/dashboard/servicos", icon: Package },
  { name: "Usuários", path: "/dashboard/usuarios", icon: Users },
  { name: "Configurações", path: "/dashboard/configuracoes", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const handleLogout = () => {
    // Limpa localStorage
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("isAdmin");
    localStorage.removeItem("user");

    // Redireciona para /login via router do Next.js
    router.push("/login");
  };

  return (
    <>
      {/* Botão Hamburger para mobile */}
      <button
        onClick={() => setOpen(!open)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-gray-900 text-white p-2 rounded-md shadow-md"
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`bg-gradient-to-b from-gray-900 to-gray-800 text-gray-200 shadow-xl flex flex-col h-screen w-64 transform transition-transform duration-300 z-40
          ${open ? "translate-x-0 fixed top-0 left-0" : "-translate-x-full fixed top-0 left-0"} 
          lg:translate-x-0 lg:relative lg:top-auto lg:left-auto lg:w-64`}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-6 py-5 border-b border-gray-700">
          <span className="text-yellow-400 text-2xl">⚡</span>
          <h1 className="text-xl font-bold">Milsha</h1>
        </div>

        {/* Links */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.path;
            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-yellow-500 text-black font-semibold shadow-md"
                    : "hover:bg-gray-700 hover:text-white"
                }`}
                onClick={() => setOpen(false)} // Fecha menu no mobile
              >
                <item.icon size={20} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer: Perfil + Logout */}
        <div className="px-6 py-4 border-t border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center text-sm font-bold">
              N
            </div>
            <div>
              <p className="text-sm font-medium">Administrador</p>
              <p className="text-xs text-gray-400">Online</p>
            </div>
          </div>

          {/* Botão Logout */}
          <button
            onClick={handleLogout}
            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
            title="Sair"
          >
            <LogOut size={20} />
          </button>
        </div>
      </aside>
    </>
  );
}
