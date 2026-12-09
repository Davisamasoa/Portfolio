import { Archivo, Big_Shoulders, Familjen_Grotesk, Hanken_Grotesk, IBM_Plex_Mono, Newsreader, Space_Mono } from "next/font/google";

export const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--f-archivo" });
export const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400"], variable: "--f-plex" });
export const bigShoulders = Big_Shoulders({ subsets: ["latin"], variable: "--f-shoulders" });
export const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--f-hanken" });
export const familjen = Familjen_Grotesk({ subsets: ["latin"], variable: "--f-familjen" });
export const spaceMono = Space_Mono({ subsets: ["latin"], weight: ["400"], variable: "--f-spacemono" });
export const newsreader = Newsreader({ subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"], variable: "--f-news" });

export const protoFonts = [archivo, plexMono, bigShoulders, hanken, familjen, spaceMono, newsreader].map((f) => f.variable).join(" ");

/** Licensed under the Unsplash License. Placeholder until Davi's own photographs exist. */
export const STREET = "https://images.unsplash.com/photo-1706875311168-bd3b08547236?w=2000&q=80&auto=format";
