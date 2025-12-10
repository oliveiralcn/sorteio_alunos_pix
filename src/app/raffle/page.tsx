"use client";
import { useState, useEffect, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import Confetti from "react-confetti";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Upload, Users, Award, Trash2, RotateCw, Printer, Sparkles, Trophy, Smartphone, Bike } from "lucide-react";
import { Student } from "@/interfaces/student";
import { groupStudents } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";

// Componente para a página de sorteio
export default function RafflePage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [groupedStudents, setGroupedStudents] = useState<{ [key: string]: Student[] }>({});
  const [winners, setWinners] = useState<{ [key: string]: Student[] }>({});
  const [error, setError] = useState<string | null>(null);

  const [showClearCategoryDialog, setShowClearCategoryDialog] = useState<boolean>(false);
  const [categoryToClear, setCategoryToClear] = useState<string | null>(null);

  const [showWinnerModal, setShowWinnerModal] = useState<boolean>(false);
  const [newlySelectedWinners, setNewlySelectedWinners] = useState<Student[]>([]);
  const [currentPrize, setCurrentPrize] = useState<string>(""); // "Celular" or "Bicicleta"

  const [showAllWinnersModal, setShowAllWinnersModal] = useState<boolean>(false);

  // State for animation
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [shufflingName, setShufflingName] = useState<string>("");
  const [animationPool, setAnimationPool] = useState<Student[]>([]);
  const [showConfetti, setShowConfetti] = useState<boolean>(false);


  const router = useRouter();
  const { toast } = useToast();

  // Carregar dados da sessionStorage ao montar o componente
  useEffect(() => {
    const savedStudents = sessionStorage.getItem("students");
    if (savedStudents) {
      const parsedStudents = JSON.parse(savedStudents);
      setStudents(parsedStudents);
      setGroupedStudents(groupStudents(parsedStudents));
    } else {
      // Se não houver alunos, redirecionar para a página de upload
      router.push("/");
    }

    const savedWinners: { [key: string]: Student[] } = {};
    for (let i = 0; i < sessionStorage.length; i++) {
      const key = sessionStorage.key(i);
      if (key && key.startsWith("winners_")) {
        savedWinners[key.replace("winners_", "")] = JSON.parse(sessionStorage.getItem(key)!);
      }
    }
    setWinners(savedWinners);
  }, [router]);

  // Atualizar sessionStorage quando os vencedores mudam
  useEffect(() => {
    Object.keys(winners).forEach((key) => {
      if (winners[key] && winners[key].length > 0) {
        sessionStorage.setItem(`winners_${key}`, JSON.stringify(winners[key]));
      } else {
        sessionStorage.removeItem(`winners_${key}`);
      }
    });
  }, [winners, groupedStudents]);

  // Animation Effect
  useEffect(() => {
    if (showWinnerModal) {
      setIsAnimating(true);
      setShufflingName("");

      const shuffleInterval = setInterval(() => {
        if (animationPool.length > 0) {
          const randomIndex = Math.floor(Math.random() * animationPool.length);
          setShufflingName(animationPool[randomIndex].nome);
        }
      }, 80); // Slightly faster shuffle

      const animationTimeout = setTimeout(() => {
        clearInterval(shuffleInterval);
        setIsAnimating(false);
        setShowConfetti(true);
        const confettiTimeout = setTimeout(() => setShowConfetti(false), 10000);
        return () => clearTimeout(confettiTimeout);
      }, 5000); // 5 seconds suspense

      return () => {
        clearInterval(shuffleInterval);
        clearTimeout(animationTimeout);
      };
    }
  }, [showWinnerModal, animationPool]);

  const handleCloseWinnerModal = () => {
    setShowWinnerModal(false);

    // Check if all prizes in all categories are drawn
    const totalCategories = Object.keys(groupedStudents).length;
    if (totalCategories > 0) {
      // We expect 2 winners per category
      const totalExpectedWinners = totalCategories * 2;
      const currentTotalWinners = Object.values(winners).reduce((acc, curr) => acc + curr.length, 0);

      // If we just added a winner, check if we reached the total
      if (currentTotalWinners >= totalExpectedWinners) {
        setTimeout(() => {
          setShowAllWinnersModal(true);
          setShowConfetti(true);
        }, 500);
      }
    }
  };

  // Função para iniciar o sorteio
  const handleRaffle = (category: string, prizeName: string) => {
    const categoryStudents =
      groupedStudents[category]?.filter(
        (student: Student) =>
          !winners[category]?.some(
            (winner) => winner.nome === student.nome
          ) // Excluir vencedores
      ) || [];

    if (categoryStudents.length === 0) {
      toast({
        title: "Alunos insuficientes",
        description: `Não há alunos suficientes na categoria para sortear o ${prizeName}.`,
        variant: "destructive",
      });
      return;
    }

    const randomIndex = Math.floor(Math.random() * categoryStudents.length);
    const selectedStudent = categoryStudents[randomIndex];

    setAnimationPool(categoryStudents);
    setNewlySelectedWinners([selectedStudent]);
    setCurrentPrize(prizeName);

    setWinners(prevWinners => {
      const currentCategoryWinners = prevWinners[category] || [];
      // If drawing Celular (index 0), just add/replace at 0.
      // If drawing Bicicleta (index 1), ensure index 0 exists or just push.
      // Logic: 
      // Celular is always the first winner in the array.
      // Bicicleta is always the second winner in the array.

      const newCategoryWinners = [...currentCategoryWinners];
      if (prizeName === "Celular") {
        newCategoryWinners[0] = selectedStudent;
      } else {
        newCategoryWinners[1] = selectedStudent;
      }

      return {
        ...prevWinners,
        [category]: newCategoryWinners
      };
    });

    setShowWinnerModal(true);
  };

  // Função para resortear um vencedor
  const handleRedrawWinner = (category: string, prizeName: string) => {
    handleRaffle(category, prizeName);
  };

  // Função para limpar os vencedores de uma categoria
  const handleClearCategory = (category: string) => {
    setCategoryToClear(category);
    setShowClearCategoryDialog(true);
  };

  // Confirmação para limpar a categoria
  const confirmClearCategory = () => {
    if (categoryToClear) {
      const category = categoryToClear;
      setWinners(prevWinners => {
        const updatedWinners = { ...prevWinners };
        delete updatedWinners[category];
        return updatedWinners;
      });
      sessionStorage.removeItem(`winners_${category}`);
      toast({
        title: "Lista de vencedores limpa!",
        description: `Os vencedores da categoria ${category} foram removidos.`,
      });
    }
    setShowClearCategoryDialog(false);
    setCategoryToClear(null);
  };

  // Função para imprimir todos os vencedores
  const handlePrintWinners = () => {
    const allWinners = Object.values(winners).flat().filter(Boolean); // Filter out potential undefined/nulls
    if (allWinners.length === 0) {
      toast({
        title: "Nenhum vencedor para imprimir",
        description: "Realize os sorteios antes de imprimir.",
        variant: "default",
      });
      return;
    }
    router.push(`/print-winners?winners=${JSON.stringify(allWinners)}`);
  };

  const renderPrizeSlot = (category: string, prizeName: "Celular" | "Bicicleta", index: number) => {
    const winner = winners[category]?.[index];
    const Icon = prizeName === "Celular" ? Smartphone : Bike;
    const colorClass = prizeName === "Celular" ? "text-blue-600" : "text-orange-600";
    const bgClass = prizeName === "Celular" ? "bg-blue-100" : "bg-orange-100";
    const borderClass = prizeName === "Celular" ? "border-blue-200" : "border-orange-200";
    const gradientClass = prizeName === "Celular" ? "from-blue-50 to-indigo-50" : "from-orange-50 to-amber-50";

    if (winner) {
      return (
        <div className={`flex items-center justify-between p-4 bg-gradient-to-r ${gradientClass} border ${borderClass} rounded-xl shadow-sm animate-draw-reveal mb-3`}>
          <div className="flex items-center gap-4">
            <div className={`${bgClass} p-3 rounded-full`}>
              <Icon className={`h-6 w-6 ${colorClass}`} />
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-0.5">{prizeName}</p>
              <span className={`font-bold text-lg ${colorClass.replace('600', '800')}`}>{winner.nome}</span>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => handleRedrawWinner(category, prizeName)}
            className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-full"
            title="Sortear novamente"
          >
            <RotateCw className="h-4 w-4" />
          </Button>
        </div>
      );
    }

    return (
      <div className="mb-3">
        <Button
          onClick={() => handleRaffle(category, prizeName)}
          className={`w-full ${prizeName === "Celular" ? "bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700" : "bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700"} text-white shadow-lg h-14 rounded-xl font-bold text-lg transition-all duration-300 transform hover:scale-[1.02] flex items-center justify-center gap-3`}
        >
          <Icon className="h-6 w-6" />
          Sortear {prizeName}
        </Button>
      </div>
    );
  };

  return (
    <div className="min-h-screen pb-20">
      {showConfetti && <Confetti style={{ zIndex: 2000 }} numberOfPieces={500} recycle={false} />}

      <div className={`transition-all duration-700 ease-in-out ${showWinnerModal ? "blur-md brightness-50 scale-95 opacity-60 pointer-events-none" : ""}`}>
        {/* Header Glass */}
        <header className="sticky top-0 z-50 glass border-b-0 mb-8">
          <div className="container mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center">
            <div className="flex items-center mb-4 sm:mb-0 group">
              <div className="relative w-[60px] h-[60px] transition-transform group-hover:scale-110 duration-300">
                <Image
                  src="/images/logo-educacao.png"
                  alt="Logo da Secretaria de Educação"
                  fill
                  className="rounded-full object-cover shadow-lg border-2 border-white/50"
                />
              </div>
              <div className="ml-4">
                <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent drop-shadow-sm">
                  Painel de Sorteios
                </h1>
                <p className="text-sm text-muted-foreground font-medium">
                  Secretaria Municipal de Educação de Desterro/PB
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button onClick={handlePrintWinners} variant="outline" className="glass-card border-0 hover:bg-white/50 text-foreground font-semibold">
                <Printer className="mr-2 h-4 w-4 text-primary" />
                Imprimir
              </Button>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4">
          {error && (
            <Alert variant="destructive" className="mb-6 glass border-red-200 bg-red-50/50 text-red-800">
              <AlertTitle className="font-bold text-lg">Ops! Algo deu errado</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {students.length === 0 && !error && (
            <div className="text-center py-20 animate-float">
              <div className="bg-white/30 p-8 rounded-full inline-block mb-6 backdrop-blur-sm shadow-xl border border-white/40">
                <Users className="h-20 w-20 text-primary/60" />
              </div>
              <h3 className="mt-4 text-2xl font-bold text-foreground">
                Nenhum aluno carregado
              </h3>
              <p className="mt-2 text-lg text-muted-foreground max-w-md mx-auto">
                Para começar o sorteio, carregue o arquivo CSV com a lista de alunos participantes.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
            {Object.keys(groupedStudents).map((category) => (
              <div key={category} className="glass-card rounded-2xl p-6 flex flex-col relative overflow-hidden group">
                {/* Decorative background element */}
                <div className="absolute -right-10 -top-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-all duration-500"></div>

                <div className="flex justify-between items-start mb-6 relative z-10">
                  <div>
                    <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                      <Trophy className="h-5 w-5 text-yellow-500" />
                      {category}
                    </h3>
                    <span className="text-sm font-medium text-muted-foreground bg-secondary/50 px-2 py-1 rounded-md mt-1 inline-block">
                      {groupedStudents[category].length} alunos
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleClearCategory(category)}
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    title="Limpar vencedores"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="mt-6 relative z-10 space-y-4">
                  {renderPrizeSlot(category, "Celular", 0)}
                  {renderPrizeSlot(category, "Bicicleta", 1)}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* Modal de Limpar Categoria */}
      <AlertDialog
        open={showClearCategoryDialog}
        onOpenChange={setShowClearCategoryDialog}
      >
        <AlertDialogContent className="glass-card border-0">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold text-destructive">Limpar Categoria?</AlertDialogTitle>
            <AlertDialogDescription className="text-base">
              Você está prestes a remover todos os vencedores da categoria <strong className="text-foreground">{categoryToClear}</strong>.
              <br />Isso não pode ser desfeito.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-0 bg-secondary/50 hover:bg-secondary">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmClearCategory} className="bg-destructive hover:bg-destructive/90 text-white">
              Sim, limpar tudo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Modal de Anúncio de Vencedor */}
      <AlertDialog open={showWinnerModal} onOpenChange={(isOpen) => !isOpen && handleCloseWinnerModal()}>
        <AlertDialogContent className="glass-card border-white/50 max-w-3xl p-0 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 z-0"></div>

          <div className="relative z-10 p-10 text-center">
            {isAnimating ? (
              <div className="py-10">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-3xl font-bold text-primary mb-8 animate-pulse">
                    Sorteando {currentPrize}...
                  </AlertDialogTitle>
                </AlertDialogHeader>
                <div className="text-5xl md:text-6xl font-black p-12 bg-white/50 backdrop-blur-sm rounded-3xl shadow-inner border border-white/60 text-foreground min-h-[200px] flex items-center justify-center transform transition-all duration-100">
                  {shufflingName}
                </div>
              </div>
            ) : (
              <div className="py-6">
                <AlertDialogHeader>
                  <div className="mx-auto bg-yellow-100 p-4 rounded-full w-20 h-20 flex items-center justify-center mb-4 shadow-lg animate-bounce">
                    {currentPrize === "Celular" ? <Smartphone className="h-10 w-10 text-blue-600" /> : <Bike className="h-10 w-10 text-orange-600" />}
                  </div>
                  <AlertDialogTitle className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 to-orange-500 mb-2">
                    GANHADOR DO {currentPrize.toUpperCase()}!
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-lg font-medium text-muted-foreground">
                    Parabéns pela conquista!
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="my-8 space-y-4">
                  {newlySelectedWinners.map((winner, index) => (
                    <div key={index} className="transform hover:scale-105 transition-transform duration-300">
                      <p className="text-4xl md:text-5xl font-black text-foreground bg-white/60 backdrop-blur-md rounded-2xl p-8 shadow-xl border border-white/50 animate-pulse-glow">
                        {winner.nome}
                      </p>
                      <p className="mt-4 text-xl font-medium text-primary/80">
                        {winner.escola}
                      </p>
                    </div>
                  ))}
                </div>
                <AlertDialogFooter className="justify-center sm:justify-center">
                  <AlertDialogAction onClick={handleCloseWinnerModal} className="bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-white font-bold text-lg px-8 py-6 rounded-xl shadow-lg hover:shadow-xl transition-all">
                    Incrível! Próximo Sorteio
                  </AlertDialogAction>
                </AlertDialogFooter>
              </div>
            )}
          </div>
        </AlertDialogContent>
      </AlertDialog>

      {/* Modal de Todos os Vencedores */}
      <AlertDialog open={showAllWinnersModal} onOpenChange={(isOpen) => {
        setShowAllWinnersModal(isOpen);
        if (!isOpen) setShowConfetti(false);
      }}>
        <AlertDialogContent className="glass-card max-w-4xl max-h-[90vh] flex flex-col">
          <AlertDialogHeader className="text-center pb-4 border-b border-border/50">
            <AlertDialogTitle className="text-4xl font-black text-primary flex items-center justify-center gap-3">
              <Trophy className="h-10 w-10 text-yellow-500" />
              Resultado Final
            </AlertDialogTitle>
            <AlertDialogDescription className="text-lg">
              Confira a lista completa de todos os sortudos de hoje!
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="flex-1 overflow-y-auto pr-2 my-4 custom-scrollbar">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.keys(winners).sort().map(category => (
                <div key={category} className="bg-white/40 rounded-xl p-5 border border-white/30">
                  <h4 className="font-bold text-xl mb-4 text-primary border-b border-primary/20 pb-2 flex items-center justify-between">
                    {category}
                    <span className="text-xs bg-primary/10 px-2 py-1 rounded text-primary/80">
                      {winners[category].length} ganhadores
                    </span>
                  </h4>
                  <ul className="space-y-2">
                    {winners[category].map((winner, index) => (
                      <li key={index} className="flex items-center gap-2 text-foreground font-medium p-2 hover:bg-white/40 rounded-lg transition-colors">
                        <div className={`h-2 w-2 rounded-full ${index === 0 ? 'bg-blue-500' : 'bg-orange-500'}`}></div>
                        <span className="text-xs font-bold uppercase text-muted-foreground w-16">
                          {index === 0 ? 'Celular' : 'Bicicleta'}
                        </span>
                        {winner.nome}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <AlertDialogFooter className="pt-4 border-t border-border/50">
            <AlertDialogAction onClick={() => {
              setShowAllWinnersModal(false);
              setShowConfetti(false);
            }} className="w-full sm:w-auto bg-secondary text-secondary-foreground hover:bg-secondary/80 font-bold">
              Fechar Painel
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}