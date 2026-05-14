import Sidebar from "@/components/Sidebar";
import ThemeWrapper from "@/app/ThemeWrapper";
import "@/app/globals.css";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeWrapper>
      <div className="flex min-h-screen bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-gray-100">
        <Sidebar />
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </ThemeWrapper>
  );
}
