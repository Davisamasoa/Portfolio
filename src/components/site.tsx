import type { Dictionary } from "@/content";
import { profile } from "@/content";
import { Stage } from "@/components/experience/stage";
import { Hero } from "@/components/experience/hero";
import { Manifest } from "@/components/experience/manifest";
import { Work } from "@/components/experience/work";
import { Lab } from "@/components/experience/lab";
import { Outro } from "@/components/experience/outro";
import { Cursor } from "@/components/experience/cursor";

export function Site({ t }: { t: Dictionary }) {
  return (
    <>
      <a
        href="#main"
        className="mono fixed left-4 top-4 z-[60] -translate-y-24 bg-[#ece6da] px-4 py-3 text-black focus:translate-y-0"
      >
        {t.nav.skip}
      </a>

      <header className="nav fixed inset-x-0 top-0 z-40 flex items-start justify-between px-5 pt-5 text-[#ece6da] mix-blend-difference md:px-10 md:pt-7">
        <a href="#top" className="text-[0.95rem] tracking-[-0.01em] [font-variation-settings:'wght'_500]" aria-label={t.nav.home}>
          {profile.name}
        </a>
        <nav className="mono flex gap-4 md:gap-8">
          <a href="#work" className="link-line">{t.nav.work}</a>
          <a href="#lab" className="link-line">{t.nav.lab}</a>
          <a href="#contact" className="link-line">{t.nav.contact}</a>
          <a href={t.nav.switchHref} aria-label={t.nav.switchAria} hrefLang={t.locale === "pt" ? "en" : "pt-BR"} className="link-line">
            {t.nav.switchLabel}
          </a>
        </nav>
      </header>

      <div className="mono pointer-events-none fixed bottom-5 left-10 z-40 hidden gap-3 text-[#ece6da] mix-blend-difference md:bottom-7 lg:flex" aria-hidden>
        <span data-chapter-num>01</span>
        <span className="opacity-60" data-chapter-label>{t.chapters[0]}</span>
      </div>

      <main id="main">
        <Hero t={t} name={profile.name} />
        <Manifest t={t} photo={profile.photo} />
        <Work t={t} />
        <Lab t={t} />
        <Outro t={t} />
      </main>

      <Stage chapters={t.chapters} />
      <Cursor />
    </>
  );
}
