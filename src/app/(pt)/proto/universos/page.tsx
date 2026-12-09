import Universos from "./universos";
import { uFonts } from "./fonts";

export const metadata = { title: "Davi Machado · Desenvolvedor criativo", robots: { index: false } };

export default function Page() {
  return <Universos fonts={uFonts} />;
}
