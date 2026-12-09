import { Archivo, Gloock, Big_Shoulders, Familjen_Grotesk, Hanken_Grotesk, IBM_Plex_Mono, Newsreader, Space_Mono } from "next/font/google";

export const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--f-archivo" });
export const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400"], variable: "--f-plex" });
export const bigShoulders = Big_Shoulders({ subsets: ["latin"], variable: "--f-shoulders" });
export const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-hanken" });
export const familjen = Familjen_Grotesk({ subsets: ["latin"], variable: "--f-familjen" });
export const spaceMono = Space_Mono({ subsets: ["latin"], weight: ["400"], variable: "--f-spacemono" });
export const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--f-news" });

export const gloock = Gloock({ subsets: ["latin"], weight: ["400"], variable: "--f-gloock" });

export const protoFonts = [gloock, archivo, plexMono, bigShoulders, hanken, familjen, spaceMono, newsreader].map((f) => f.variable).join(" ");

/** Photographs under the Unsplash License, until Davi shoots his own. */
export const STREET = "https://images.unsplash.com/photo-1706875311168-bd3b08547236?w=2000&q=80&auto=format";
export const FIELD = "https://images.unsplash.com/photo-1766325706450-6cf85c8dc258?w=2400&q=80&auto=format";

/** Real facts from src/content.ts, shared by the three prototypes. */
export const about = {
  bio: "Sou Davi Machado, desenvolvedor criativo. Estudo Ciência da Computação na UFOP e programo desde 2021. Cuido de tudo num projeto, da estrutura do código ao último detalhe de movimento, e você fala direto comigo do início ao fim.",
  facts: [
    ["Formação", "Ciência da Computação, UFOP"],
    ["Programando", "Desde 2021"],
    ["Base", "Ouro Preto, MG"],
    ["Atendimento", "Remoto, em português e inglês"],
  ],
  makes: ["Sites institucionais e landing pages", "Aplicações web sob medida", "Experiências interativas"],
};
