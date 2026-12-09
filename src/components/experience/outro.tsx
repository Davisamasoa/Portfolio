"use client";

import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/content";
import { profile } from "@/content";
import { CopyEmail } from "@/components/copy-email";
import { gsap, reducedMotion } from "@/lib/motion";

function LocalTime({ locale }: { locale: string }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, [locale]);
  return <span className="tabular-nums">{time || "--:--"}</span>;
}

export function Outro({ t }: { t: Dictionary }) {
  const section = useRef<HTMLElement>(null);
  const o = t.outro;
  const [user, domain] = profile.email.split("@");

  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-outro-line]", {
        yPercent: 105,
        duration: 1.3,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: "[data-outro-title]", start: "top 85%" },
      });
    }, section);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={section}
      id="contact"
      data-chapter="4"
      data-bg="#ece6da"
      data-fg="#0b0a09"
      data-accent="#8a6526"
      data-muted="#6e665b"
      style={{ backgroundColor: "#ece6da", color: "#0b0a09", "--fg": "#0b0a09", "--accent": "#8a6526", "--muted": "#6e665b" } as React.CSSProperties}
      className="chapter relative flex min-h-svh flex-col px-5 pb-6 pt-28 md:px-10 md:pt-36"
    >
      <div className="grid grid-cols-12 gap-x-4 gap-y-8">
        <h2
          data-outro-title
          className="col-span-12 -mb-[0.12em] overflow-hidden text-[clamp(4rem,17vw,17rem)] leading-[0.82] tracking-[-0.07em] [font-variation-settings:'wght'_600] md:col-span-9"
        >
          <span data-outro-line className="block pb-[0.12em]">
            {o.title}
          </span>
        </h2>
        <p className="col-span-12 max-w-[30ch] self-end text-[1.25rem] leading-snug md:col-span-3">{o.text}</p>
      </div>

      <a
        href={`mailto:${profile.email}`}
        data-cursor={o.write}
        className="email-link mt-16 block w-fit max-w-full overflow-hidden pb-[0.1em] text-[8.3vw] md:text-[clamp(2rem,7.2vw,7.6rem)] leading-[0.95] tracking-[-0.05em] [font-variation-settings:'wght'_400] md:mt-24"
      >
        <span data-outro-line className="block whitespace-nowrap">
          {user}
          <span className="text-[var(--accent)]">@</span>
          <wbr />
          {domain}
        </span>
      </a>

      <div className="mt-8 flex flex-wrap gap-3 max-md:[&>*]:w-full max-md:[&>*]:justify-center">
        <a
          href={`mailto:${profile.email}`}
          className="press inline-flex min-h-12 items-center rounded-full bg-[var(--fg)] px-6 text-[0.95rem] text-[#ece6da]"
        >
          {o.write} ↗
        </a>
        <CopyEmail
          email={profile.email}
          label={o.copy}
          copiedLabel={o.copied}
          className="press inline-flex min-h-12 items-center rounded-full border border-[var(--fg)] px-6 text-[0.95rem]"
        />
      </div>

      <footer className="mono mt-auto grid grid-cols-2 gap-x-4 gap-y-6 pt-28 md:grid-cols-12">
        <div className="md:col-span-3">
          <span className="block text-[var(--muted)]">{o.time}</span>
          <LocalTime locale={t.htmlLang} />
        </div>
        <ul className="space-y-1 md:col-span-3 md:col-start-5">
          <li>
            <a className="link-line inline-flex min-h-8 items-center" href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a>
          </li>
          <li>
            <a className="link-line inline-flex min-h-8 items-center" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          </li>
          <li>
            <a className="link-line inline-flex min-h-8 items-center" href={o.cvHref} download>{o.cv} ↓</a>
          </li>
        </ul>
        <div className="col-span-2 flex items-end justify-between md:col-span-5 md:col-start-8">
          <span className="text-[var(--muted)]">© {new Date().getFullYear()} {profile.name}</span>
          <a href="#top" className="link-line inline-flex min-h-8 items-center">{o.back} ↑</a>
        </div>
      </footer>
    </section>
  );
}
