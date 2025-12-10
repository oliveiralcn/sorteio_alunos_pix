import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { Student, StudentCategory } from "@/interfaces/student";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getCategoryFromClass(className: string): StudentCategory {
  const lowerClassName = className.toLowerCase();

  if (lowerClassName.includes("infantil") || lowerClassName.includes("maternal") || lowerClassName.includes("jardim") || lowerClassName.includes("pré")) {
    return "Ensino Infantil";
  }

  const fundamentalMatch = lowerClassName.match(/(\d+)º ano/);
  if (fundamentalMatch) {
    const year = parseInt(fundamentalMatch[1], 10);
    if (year >= 1 && year <= 5) {
      return "Fundamental I";
    }
    if (year >= 6 && year <= 9) {
      return "Fundamental II";
    }
  }

  return "Outros";
}

export const groupStudents = (students: Student[]) => {
  return students.reduce((acc, student) => {
    const { categoria } = student;
    if (!acc[categoria]) {
      acc[categoria] = [];
    }
    acc[categoria].push(student);
    return acc;
  }, {});
};
