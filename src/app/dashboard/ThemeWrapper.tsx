"use client";

import React, { useEffect, useState } from "react";
import { ThemeProvider } from "next-themes";

export default function ThemeWrapper({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  // Aguarda o carregamento no cliente antes de renderizar o conteúdo
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    // Enquanto o tema ainda não foi definido, evita piscar ou erros de hidratação
    return <div style={{ visibility: "hidden" }}>{children}</div>;
  }

  return (
    <ThemeProvider attribute="class" defaultTheme="system">
      {children}
    </ThemeProvider>
  );
}
