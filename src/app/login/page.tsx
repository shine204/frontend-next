"use client";

import { useState } from "react";
import api from "@/services/api";
import { useRouter } from "next/navigation";

export default function Login() {
const [login, setLogin] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

 const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    // ✅ usa api que já tem baseURL
    const res = await api.post("/auth/login", { login, senha });
    const { token, user } = res.data;

    // Adiciona isAdmin
    const userComIsAdmin = { ...user, isAdmin: user.funcao === "Administrador" };

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userComIsAdmin));

    router.push("/dashboard");
  } catch (err: any) {
    console.error(err);
    alert(err.response?.data?.msg || "Erro ao fazer login");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-blue-100 to-blue-200 dark:from-zinc-900 dark:to-zinc-800">
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-zinc-800 shadow-lg rounded-2xl px-10 pt-8 pb-10 w-full max-w-md animate-fadeIn"
      >
        <h1 className="text-3xl font-bold mb-8 text-center text-gray-800 dark:text-gray-100">
          Login
        </h1>

        {/* Email */}
        <div className="mb-6">
          <label>Email ou Usuário</label>
<input
  type="text"
  value={login}
  onChange={(e) => setLogin(e.target.value)}
  required
  className="shadow-sm appearance-none border border-gray-300 dark:border-zinc-600 rounded-xl w-full py-3 px-4 text-gray-700 dark:text-gray-200 dark:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
/>
        </div>

        {/* Senha */}
        <div className="mb-8">
          <label className="block text-gray-700 dark:text-gray-200 text-sm font-semibold mb-2">
            Senha
          </label>
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            required
            className="shadow-sm appearance-none border border-gray-300 dark:border-zinc-600 rounded-xl w-full py-3 px-4 text-gray-700 dark:text-gray-200 dark:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
          />
        </div>

        {/* Botão */}
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl w-full shadow-md hover:shadow-lg transition-all disabled:opacity-50"
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}
