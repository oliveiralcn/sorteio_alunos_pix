"use client";

import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-10 left-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      <main className="relative z-10 flex flex-col items-center text-center px-4 max-w-4xl mx-auto">
        <div className="mb-8 relative group">
          <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl group-hover:blur-2xl transition-all duration-500"></div>
          <div className="relative w-40 h-40 md:w-56 md:h-56 transition-transform duration-500 group-hover:scale-105">
            <Image
              src="/images/logo-educacao.png"
              alt="Logo da Secretaria de Educação"
              fill
              className="rounded-full object-cover shadow-2xl border-4 border-white/50"
              priority
            />
          </div>
        </div>

        <h1 className="text-4xl md:text-6xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600 drop-shadow-sm tracking-tight">
          Sorteio de Alunos
        </h1>

        <p className="text-xl md:text-2xl text-muted-foreground font-medium mb-12 max-w-2xl">
          Secretaria Municipal de Educação de Desterro/PB
        </p>

        <Link href="/raffle">
          <Button
            size="lg"
            className="text-xl px-10 py-8 rounded-2xl bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90 shadow-xl hover:shadow-primary/25 transition-all duration-300 transform hover:scale-105 group"
          >
            <Sparkles className="mr-3 h-6 w-6 animate-pulse" />
            Iniciar Sorteio
            <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform" />
          </Button>
        </Link>
      </main>

      <footer className="absolute bottom-6 text-center text-sm text-muted-foreground/60">
        &copy; {new Date().getFullYear()} Secretaria Municipal de Educação. Todos os direitos reservados.
      </footer>
    </div>
  );
}
