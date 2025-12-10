"use client";

import { useState, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Upload, FileSpreadsheet, ArrowRight, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Student } from "@/interfaces/student";
import Image from "next/image";

export default function UploadPage() {
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const { toast } = useToast();

    const handleFileUpload = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setIsLoading(true);
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    const requiredColumns = ["sorteio", "nome", "escola", "turma", "categoria"];
                    const fileColumns = results.meta.fields;

                    if (!fileColumns || !requiredColumns.every(col => fileColumns.includes(col))) {
                        const errorMessage = `O cabeçalho do arquivo CSV deve conter as seguintes colunas: ${requiredColumns.join(", ")}`;
                        setError(errorMessage);
                        toast({
                            title: "Erro no formato do arquivo",
                            description: errorMessage,
                            variant: "destructive",
                        });
                        setIsLoading(false);
                        return;
                    }

                    const validStudents = results.data
                        .filter((row: any) => row.sorteio === "TRUE")
                        .map((student: any) => ({
                            ...student,
                            nome: student.nome?.toUpperCase(),
                            escola: student.escola?.toUpperCase(),
                            turma: student.turma?.toUpperCase(),
                            categoria: student.categoria?.toUpperCase(),
                        })) as Student[];

                    if (validStudents.length === 0) {
                        const warningMessage = "Nenhum aluno com a coluna 'sorteio' marcada como 'TRUE' foi encontrado.";
                        setError(warningMessage);
                        toast({
                            title: "Nenhum aluno válido",
                            description: "Verifique se a coluna 'sorteio' está marcada como 'TRUE' para os alunos participantes.",
                            variant: "default",
                            className: "bg-yellow-500 text-white"
                        });
                        setIsLoading(false);
                    } else {
                        setError(null);
                        sessionStorage.clear();
                        sessionStorage.setItem("students", JSON.stringify(validStudents));

                        toast({
                            title: "Sucesso!",
                            description: `${validStudents.length} alunos carregados. Redirecionando...`,
                            className: "bg-green-500 text-white"
                        });

                        // Delay slightly for better UX
                        setTimeout(() => {
                            router.push("/waiting");
                        }, 1000);
                    }
                },
                error: (err) => {
                    const errorMessage = `Erro ao processar o arquivo: ${err.message}`;
                    setError(errorMessage);
                    toast({
                        title: "Erro no arquivo",
                        description: `Ocorreu um erro ao ler o arquivo CSV. Verifique o formato.`,
                        variant: "destructive",
                    });
                    setIsLoading(false);
                },
            });
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5 p-4">

            {/* Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
                <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl"></div>
                <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-3xl"></div>
            </div>

            <main className="relative z-10 w-full max-w-lg">
                <div className="text-center mb-10">
                    <div className="relative w-24 h-24 mx-auto mb-6 transition-transform hover:scale-105 duration-500">
                        <Image
                            src="/images/logo-educacao.png"
                            alt="Logo da Secretaria de Educação"
                            fill
                            className="rounded-full object-cover shadow-xl border-4 border-white"
                        />
                    </div>
                    <h1 className="text-3xl font-black mb-2 bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600">
                        Carregar Dados
                    </h1>
                    <p className="text-muted-foreground">
                        Faça o upload da lista de alunos para começar
                    </p>
                </div>

                <div className="glass-card p-8 rounded-3xl shadow-2xl border-white/50 relative overflow-hidden">
                    {error && (
                        <Alert variant="destructive" className="mb-6 border-red-200 bg-red-50 text-red-800 rounded-xl">
                            <AlertTitle className="font-bold">Atenção</AlertTitle>
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    <div className="space-y-6">
                        <div className="border-2 border-dashed border-primary/20 rounded-2xl p-8 text-center hover:bg-primary/5 transition-colors duration-300 group cursor-pointer relative">
                            <input
                                id="csv-upload"
                                type="file"
                                accept=".csv"
                                onChange={handleFileUpload}
                                disabled={isLoading}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20 disabled:cursor-not-allowed"
                            />

                            <div className="relative z-10 flex flex-col items-center">
                                <div className="bg-primary/10 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300">
                                    {isLoading ? (
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                                    ) : (
                                        <Upload className="h-8 w-8 text-primary" />
                                    )}
                                </div>
                                <h3 className="font-bold text-lg text-foreground mb-1">
                                    {isLoading ? "Processando..." : "Clique para selecionar"}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    ou arraste o arquivo CSV aqui
                                </p>
                            </div>
                        </div>

                        <div className="bg-secondary/30 p-4 rounded-xl flex items-start gap-3">
                            <FileSpreadsheet className="h-5 w-5 text-primary mt-0.5" />
                            <div className="text-sm text-muted-foreground">
                                <p className="font-semibold text-foreground mb-1">Formato necessário:</p>
                                <p>O arquivo CSV deve conter as colunas: <code className="bg-white/50 px-1 py-0.5 rounded text-xs font-mono">sorteio, nome, escola, turma, categoria</code></p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <footer className="absolute bottom-6 text-center text-sm text-muted-foreground/60">
                Secretaria Municipal de Educação de Desterro/PB
            </footer>
        </div>
    );
}
