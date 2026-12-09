import { Archivo, Bricolage_Grotesque, Chakra_Petch, IBM_Plex_Mono, Inter, Inter_Tight, JetBrains_Mono } from "next/font/google";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], axes: ["wdth", "opsz"], variable: "--u-home" });
const chakra = Chakra_Petch({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--u-chakra" });
const jet = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--u-jet" });
const inter = Inter({ subsets: ["latin"], variable: "--u-inter" });
const sabSans = Inter_Tight({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--u-sabsans" });
const plex = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--u-plex" });
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--u-archivo" });

export const uFonts = [bricolage, chakra, jet, inter, sabSans, plex, archivo].map((f) => f.variable).join(" ");
