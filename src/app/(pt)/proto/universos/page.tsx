import { Bricolage_Grotesque, Chakra_Petch, Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import Universos from "./universos";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], axes: ["wdth", "opsz"], variable: "--u-home" });
const chakra = Chakra_Petch({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--u-chakra" });
const jet = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--u-jet" });
const inter = Inter({ subsets: ["latin"], variable: "--u-inter" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["500", "700", "800"], variable: "--u-jakarta" });

export const metadata = { title: "Davi Machado · Desenvolvedor criativo", robots: { index: false } };

export default function Page() {
  return <Universos fonts={[bricolage, chakra, jet, jakarta, inter].map((f) => f.variable).join(" ")} />;
}
