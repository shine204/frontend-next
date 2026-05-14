"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import Login from "@/components/Login";


export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-6 bg-gray-50 p-4">
      <Card className="p-6 shadow-md w-full max-w-md">
        <h2 className="text-xl font-bold mb-4 text-center">Bem-vindo a Milsha</h2>
        <Login /> {/* 👈 o componente de login vem aqui dentro */}
      </Card>
    </div>
  );
}
