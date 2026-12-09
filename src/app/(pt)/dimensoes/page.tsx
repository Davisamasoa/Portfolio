import type { Metadata } from "next";
import { DimensionsPage } from "@/features/experience/Page";

export const metadata: Metadata = {
  title: "Davi Machado · Um portfólio, múltiplas dimensões",
  description: "Desenvolvedor criativo em Ouro Preto, MG. Cada projeto é uma dimensão própria.",
};

export default function Page() {
  return <DimensionsPage />;
}
