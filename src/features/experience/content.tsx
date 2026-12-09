/**
 * Server-rendered pieces the engine places: the hero, the closing section and the plain
 * fallback (no JavaScript or no WebGL). Text comes from content.ts and the registry.
 */
import { CopyEmail } from "@/components/copy-email";
import { dictionaries, profile } from "@/content";
import type { ProjectDefinition } from "@/core/types";
import { AboutStacks } from "./AboutStacks";

const t = dictionaries.pt;

export function Hero({ count }: { count: number }) {
  const makes = t.manifest.makes.items.join(", ").replace(/, ([^,]*)$/, " e $1").toLowerCase();
  return (
    <div className="hero-wrap" id="topo">
      <div className="hero-title">
        <p className="hero-kicker">
          {t.hero.role} em {t.hero.location}
        </p>
        <h1 className="hero-name">
          <span>Davi</span> <span>Machado</span>
        </h1>
      </div>
      <div className="hero-side">
        <p className="hero-lede">Faço {makes}.</p>
        <p className="hero-count">
          <b>Um portfólio,</b> {count} dimensões.
        </p>
        <span className="hero-scroll">
          Role para viajar <i aria-hidden />
        </span>
      </div>
    </div>
  );
}

export function About({ id = "sobre" }: { id?: string }) {
  const m = t.manifest;
  const year = new Date().getFullYear();
  return (
    <section className="outro about" id={id} aria-labelledby={`${id}-title`}>
      <div className="about-who">
        <img className="about-photo" src={profile.photo} alt={m.photoAlt} width={96} height={120} loading="lazy" decoding="async" />
        <span>Sobre mim</span>
      </div>
      <h2 id={`${id}-title`} className="outro-title">
        {m.title}.
      </h2>
      <p className="outro-text">{m.bio}</p>
      <div className="about-grid">
        <AboutStacks
          projects={t.work.projects.map((p) => ({ slug: p.slug, name: p.name, stack: p.stack }))}
          title={m.stacks.title}
          hint={m.stacks.hint}
          usedIn={m.stacks.usedIn}
        />
        <div className="about-study">
          <p className="about-label">{m.study.title}</p>
          <p className="about-course">{m.study.course}</p>
          <p className="about-school">{m.study.school}</p>
          {/* 2021 (first code) to today, with the year UFOP began marked on the way */}
          <div className="about-line" style={{ "--k": (m.study.since - m.study.code) / (year - m.study.code + 0.5) } as React.CSSProperties}>
            <span>{m.study.code}</span>
            <i aria-hidden />
            <span>{m.study.now}</span>
            <span>
              {m.study.codeLabel} {m.study.code} · {m.study.sinceLabel} {m.study.since}
            </span>
          </div>
          <p className="about-art">
            <span>{m.art.title}</span> {m.art.items.join(" · ")}
          </p>
        </div>
      </div>
    </section>
  );
}

export function Outro({ id = "contato" }: { id?: string }) {
  return (
    <section className="outro" id={id} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="outro-title">
        O próximo universo pode ser o seu.
      </h2>
      <p className="outro-text">{t.outro.text}</p>
      <div className="outro-actions">
        <a className="outro-btn outro-btn-main" href={`mailto:${profile.email}`}>
          {t.outro.write}
        </a>
        <CopyEmail email={profile.email} label={t.outro.copy} copiedLabel={t.outro.copied} className="outro-btn" />
        <a className="outro-btn" href={t.outro.cvHref}>
          {t.outro.cv} <span aria-hidden>↗</span>
        </a>
      </div>
      <ul className="outro-links">
        <li>
          <a href={profile.github}>GitHub ↗</a>
        </li>
        <li>
          <a href={profile.linkedin}>LinkedIn ↗</a>
        </li>
        <li>{profile.email}</li>
      </ul>
    </section>
  );
}

export function FallbackIndex({ projects, projectPath }: { projects: ProjectDefinition[]; projectPath: (s: string) => string }) {
  return (
    <div className="fb">
      <header className="fb-head" id="fb-inicio">
        <h1>{profile.name}</h1>
        <p>
          {t.hero.role}, {t.hero.location}. {t.work.intro}
        </p>
      </header>
      <ol className="fb-list" id="fb-projetos">
        {projects.map((p) => (
          <li key={p.slug}>
            <a href={projectPath(p.slug)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.assets.cover} alt="" loading="lazy" />
              <span className="fb-name">{p.name}</span>
              <span className="fb-cat">{p.category}</span>
              <span className="fb-line">{p.content.line}</span>
            </a>
          </li>
        ))}
      </ol>
      <About id="fb-sobre" />
      <Outro id="fb-contato" />
    </div>
  );
}

export function FallbackProject({ project: p, basePath }: { project: ProjectDefinition; basePath: string }) {
  return (
    <article className="fb fb-project" style={{ background: p.theme.background, color: p.theme.foreground }}>
      <a href={basePath} className="fb-back">
        ← Todos os projetos
      </a>
      <h1>{p.name}</h1>
      <p className="fb-cat">
        {p.category} · {p.role}
        {p.status ? ` · ${p.status}` : ""}
      </p>
      <p className="fb-lead">{p.content.line}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.assets.cover} alt={`Tela do projeto ${p.name}`} />
      <h2>{t.work.labels.challenge}</h2>
      <p>{p.content.challenge}</p>
      <h2>{t.work.labels.solution}</h2>
      <p>{p.content.solution}</p>
      <h2>{t.work.labels.result}</h2>
      <p>{p.content.result}</p>
      <h2>{t.work.labels.stack}</h2>
      <p>{p.stack.join(", ")}</p>
      <p>
        {p.links.map((l) => (
          <a key={l.url} href={l.url}>
            {l.label} ↗
          </a>
        ))}
      </p>
    </article>
  );
}
