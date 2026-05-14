// components/ProtectedRoute.jsx
import { useAuth } from "../hooks/useAuth";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function ProtectedRoute({ children, permission }) {
  const user = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) return; // ainda carregando

    if (permission && !user[permission]) {
      // redireciona para dashboard se não tiver permissão
      router.push("/dashboard");
    }
  }, [user]);

  if (!user) return <p>Carregando...</p>;
  if (permission && !user[permission]) return null;

  return children;
}
