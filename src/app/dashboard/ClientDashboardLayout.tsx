"use client";

import Sidebar from "@/components/Sidebar";
import ThemeWrapper from "@/app/ThemeWrapper";

export default function ClientDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeWrapper>
      <div className="flex min-h-screen">
        {/* Sidebar fixa à esquerda */}
        <Sidebar />

        {/* Conteúdo principal */}
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </ThemeWrapper>
  );
}
