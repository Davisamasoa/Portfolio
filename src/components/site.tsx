import Image from "next/image";
import { profile, type Dictionary, type Project } from "@/content";
import { CopyEmail } from "./copy-email";
import { MobileMenu } from "./mobile-menu";

const mailto = `mailto:${profile.email}`;

export function Site({ t }: { t: Dictionary }) {
  return (
    <>
      <div aria-hidden className="lamp-room pointer-events-none fixed inset-0 animate-[lamp-on_1.6s_ease-out_both]" />
      <a
        href="#conteudo"
        className="sr-only z-[70] rounded-md bg-fg px-4 py-3 text-sm font-medium text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        {t.nav.skip}
      </a>
      <Header t={t} />
      <main id="conteudo" className="relative">
        <Hero t={t} />
        <Work t={t} />
        <Services t={t} />
        <About t={t} />
        <Contact t={t} />
      </main>
      <Footer t={t} />
    </>
  );
}

function Header({ t }: { t: Dictionary }) {
  const links = [
    { href: "#trabalhos", label: t.nav.work },
    { href: "#servicos", label: t.nav.services },
    { href: "#sobre", label: t.nav.about },
    { href: "#contato", label: t.nav.contact },
  ];

  return (
    <header className="lamp-header sticky top-0 z-50 border-b border-line">
      <div className="container-page flex h-16 items-center justify-between">
        <a href="#top" className="flex h-11 items-center gap-3">
          <span className="hidden size-8 place-items-center rounded-full sm:grid border border-accent/40 text-xs font-medium tracking-wide text-accent">
            DM
          </span>
          <span className="whitespace-nowrap text-sm font-medium">{profile.name}</span>
        </a>
        <nav className="flex items-center gap-1 text-sm">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hidden h-11 items-center rounded-md px-3 text-muted press hover:bg-surface hover:text-fg md:inline-flex"
            >
              {link.label}
            </a>
          ))}
          <a
            href={t.nav.switchHref}
            aria-label={t.nav.switchAria}
            hrefLang={t.locale === "pt" ? "en" : "pt-BR"}
            className="ml-2 hidden h-11 min-w-11 items-center justify-center rounded-md border border-line px-2.5 text-xs text-muted press hover:border-subtle hover:text-fg md:inline-flex"
          >
            {t.nav.switchLabel}
          </a>
          <a
            href={mailto}
            className="ml-2 inline-flex h-11 items-center whitespace-nowrap rounded-md bg-fg px-3.5 text-sm font-medium text-bg press hover:opacity-90"
          >
            {t.hero.primary}
          </a>
          <MobileMenu
            links={links}
            extra={[
              { href: t.about.cvHref, label: t.nav.cv, external: true, accent: true },
              { href: t.nav.switchHref, label: t.nav.switchAria, hrefLang: t.locale === "pt" ? "en" : "pt-BR" },
            ]}
            openLabel={t.nav.menuOpen}
            closeLabel={t.nav.menuClose}
          />
        </nav>
      </div>
    </header>
  );
}

function Hero({ t }: { t: Dictionary }) {
  return (
    <section id="top" className="relative overflow-hidden border-b border-line">
      <div className="container-page relative grid gap-12 pb-16 pt-14 md:pb-32 md:pt-28 lg:grid-cols-12 lg:items-center">
        <div className="animate-rise lg:col-span-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted">
            <span className="size-1.5 rounded-full bg-accent" />
            {t.hero.status}
          </span>
          <h1 className="mt-7 text-[clamp(2.5rem,6vw,4.25rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-balance">
            {t.hero.title}
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{t.hero.lede}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href={mailto}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-fg px-5 text-sm font-medium text-bg press hover:opacity-90"
            >
              {t.hero.primary}
              <Arrow />
            </a>
            <a
              href="#trabalhos"
              className="inline-flex h-11 items-center rounded-lg border border-line bg-surface px-5 text-sm font-medium press hover:border-subtle"
            >
              {t.hero.secondary}
            </a>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-4 text-sm">
            <span className="text-muted">{t.hero.proof}:</span>
            {t.work.projects
              .filter((project) => !project.own)
              .map((project) => (
                <a
                  key={project.slug}
                  href={`#${project.slug}`}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center underline decoration-line underline-offset-4 press hover:decoration-accent"
                >
                  {project.name}
                </a>
              ))}
          </div>
        </div>
        <div className="animate-rise [animation-delay:80ms] lg:col-span-5">
          <PortraitCard t={t} />
        </div>
      </div>
    </section>
  );
}

function PortraitCard({ t }: { t: Dictionary }) {
  return (
    <figure className="mx-auto max-w-[17rem] overflow-hidden sm:max-w-sm rounded-2xl border border-line bg-surface p-2 lg:ml-auto lg:mr-0">
      <Image
        src={profile.photo}
        alt={t.about.photoAlt}
        width={800}
        height={800}
        priority
        sizes="(min-width: 1024px) 384px, 90vw"
        className="aspect-[4/5] w-full rounded-xl object-cover"
      />
      <figcaption className="flex items-end justify-between gap-4 px-3 pb-2 pt-4">
        <div>
          <p className="font-medium">{profile.name}</p>
          <p className="mt-0.5 text-sm text-muted">{t.hero.role}</p>
        </div>
        <p className="hidden text-right text-xs text-muted sm:block">{t.hero.location}</p>
      </figcaption>
    </figure>
  );
}

function SectionHeading({ title }: { title: string }) {
  return (
    <div className="max-w-2xl">
      <h2 className="text-balance text-3xl font-semibold tracking-[-0.025em] md:text-4xl">{title}</h2>
    </div>
  );
}

function Work({ t }: { t: Dictionary }) {
  return (
    <section id="trabalhos" className="container-page py-24 md:py-32">
      <SectionHeading title={t.work.title} />
      <div className="mt-14 space-y-8">
        {t.work.projects
          .filter((project) => !project.own)
          .map((project) => (
            <CaseStudy key={project.slug} project={project} labels={t.work.labels} />
          ))}
      </div>

      <h2 className="mt-24 text-xl font-semibold tracking-[-0.015em]">{t.work.ownTitle}</h2>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {t.work.projects
          .filter((project) => project.own)
          .map((project) => (
            <OwnProduct key={project.slug} project={project} />
          ))}
      </div>
    </section>
  );
}

function BrowserShot({ project, sizes }: { project: Project; sizes: string }) {
  const host = new URL(project.links[0].url).host;

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-bg">
      <div className="flex items-center gap-3 border-b border-line px-3 py-2">
        <div className="flex gap-1.5">
          <span className="size-2 rounded-full bg-line" />
          <span className="size-2 rounded-full bg-line" />
          <span className="size-2 rounded-full bg-line" />
        </div>
        <span className="flex-1 truncate rounded bg-surface px-2 py-0.5 text-center text-xs text-subtle">{host}</span>
      </div>
      <Image
        src={project.image}
        alt={`${project.name}: ${project.category}`}
        width={1600}
        height={900}
        sizes={sizes}
        className="aspect-[16/10] w-full object-cover object-top transition-transform duration-300 ease-snappy group-hover:scale-[1.02]"
      />
    </div>
  );
}

function ProjectLinks({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2">
      {project.links.map((link) => (
        <a
          key={link.url}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium press hover:text-accent"
        >
          {link.label}
          <Arrow external />
        </a>
      ))}
    </div>
  );
}

function ProjectMeta({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-muted">{project.category}</span>
      {project.status && (
        <span className="rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-xs text-accent">
          {project.status}
        </span>
      )}
    </div>
  );
}

function OwnProduct({ project }: { project: Project }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <a
        href={project.links[0].url}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        aria-hidden
        className="group border-b border-line p-4 sm:p-6"
      >
        <BrowserShot project={project} sizes="(min-width: 768px) 560px, 100vw" />
      </a>
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <ProjectMeta project={project} />
        <h3 className="mt-3 text-xl font-semibold tracking-[-0.015em]">{project.name}</h3>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{project.result}</p>
        <div className="mt-auto pt-4">
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
}

function CaseStudy({ project, labels }: { project: Project; labels: Dictionary["work"]["labels"] }) {
  return (
    <article id={project.slug} className="grid scroll-mt-24 rounded-2xl border border-line bg-surface lg:grid-cols-12">
      {/* The screenshot stays in view while the longer story scrolls past it. */}
      <div className="border-b border-line p-4 sm:p-6 lg:col-span-7 lg:border-b-0 lg:border-r">
        <div className="lg:sticky lg:top-24">
          <a
            href={project.links[0].url}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={-1}
            aria-hidden
            className="group block"
          >
            <BrowserShot project={project} sizes="(min-width: 1024px) 640px, 100vw" />
          </a>
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={labels.stack}>
            {project.stack.map((tech) => (
              <li key={tech} className="rounded-md border border-line bg-raised px-2 py-1 text-xs text-muted">
                {tech}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex flex-col p-6 sm:p-8 lg:col-span-5">
        <ProjectMeta project={project} />
        <h3 className="mt-3 text-2xl font-semibold tracking-[-0.02em]">{project.name}</h3>
        <p className="mt-1 text-sm text-muted">
          {labels.role}: {project.role}
        </p>

        <div className="mt-6 border-y border-line py-5">
          <p className="text-sm font-medium text-accent">{labels.result}</p>
          <p className="mt-1.5 text-base leading-relaxed text-fg">{project.result}</p>
        </div>

        <dl className="mt-6 space-y-5 text-[0.9375rem] leading-relaxed">
          <div>
            <dt className="font-medium text-fg">{labels.challenge}</dt>
            <dd className="mt-1.5 text-muted">{project.challenge}</dd>
          </div>
          <div className="hidden lg:block">
            <dt className="font-medium text-fg">{labels.solution}</dt>
            <dd className="mt-1.5 text-muted">{project.solution}</dd>
          </div>
        </dl>
        {/* On small screens the longest block folds away to keep the list scannable. */}
        <details className="group/more mt-3 lg:hidden">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-lg border border-line px-4 text-[0.9375rem] font-medium press hover:border-subtle [&::-webkit-details-marker]:hidden">
            {labels.more}
            <svg aria-hidden width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" className="transition-transform duration-200 ease-snappy group-open/more:rotate-180">
              <path d="m4 6 4 4 4-4" />
            </svg>
          </summary>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{project.solution}</p>
        </details>

        <div className="mt-auto pt-6">
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
}

function Services({ t }: { t: Dictionary }) {
  return (
    <section id="servicos" className="border-y border-line bg-surface/40">
      <div className="container-page py-24 md:py-32">
        <SectionHeading title={t.services.title} />
        <div className="mt-14 grid divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface md:grid-cols-2 md:divide-x md:divide-y-0">
          {t.services.items.map((service) => (
            <div key={service.title} className="p-7 sm:p-10">
              <h3 className="text-xl font-semibold tracking-[-0.015em]">{service.title}</h3>
              <p className="mt-3 leading-relaxed text-muted">{service.text}</p>
              <ul className="mt-6 grid gap-2.5 border-t border-line pt-6 sm:grid-cols-2">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm text-muted">
                    <span className="size-1.5 rounded-sm bg-accent" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h3 className="text-xl font-semibold tracking-[-0.015em]">{t.services.processTitle}</h3>
            <p className="text-sm text-muted">{t.services.note}</p>
          </div>
          <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {t.services.process.map((step, i) => (
              <li key={step.title} className="border-t border-line pt-5">
                <span className="text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-3 font-medium">{step.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function About({ t }: { t: Dictionary }) {
  return (
    <section id="sobre" className="container-page py-24 md:py-32">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <SectionHeading title={t.about.title} />
          <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted">
            {t.about.paragraphs.map((paragraph, i) => (
              <p key={i} className={i === 0 ? "text-fg" : undefined}>
                {paragraph}
              </p>
            ))}
          </div>
          <a
            href={t.about.cvHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-flex h-11 items-center gap-2 rounded-lg border border-accent/40 px-5 text-sm font-medium text-accent press hover:border-accent hover:bg-accent/10"
          >
            <IconDownload />
            {t.about.cv}
          </a>
        </div>
        <div className="lg:col-span-5 lg:col-start-8 lg:pt-14">
          <dl className="divide-y divide-line border-y border-line">
            {t.about.facts.map((fact) => (
              <div key={fact.label} className="flex justify-between gap-6 py-4 text-sm">
                <dt className="text-muted">{fact.label}</dt>
                <dd className="text-right">{fact.value}</dd>
              </div>
            ))}
          </dl>
          <dl className="mt-10 divide-y divide-line border-y border-line">
            {t.about.stack.map((group) => (
              <div key={group.label} className="grid gap-3 py-4 sm:grid-cols-[7.5rem_1fr] sm:items-center">
                <dt className="text-sm text-muted">{group.label}</dt>
                <dd>
                  <ul className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <li key={item} className="rounded-md border border-line bg-surface px-2.5 py-1 text-xs text-muted">
                        {item}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Contact({ t }: { t: Dictionary }) {
  return (
    <section id="contato" className="container-page pb-24 md:pb-32">
      <div className="relative overflow-hidden rounded-2xl border border-line bg-surface px-6 py-16 text-center sm:px-12 md:py-24">
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_100%,rgb(201_180_138/0.12),transparent_70%)]"
        />
        <div className="relative">
          <h2 className="mx-auto text-balance max-w-2xl text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
            {t.contact.title}
          </h2>
          <p className="mx-auto mt-5 max-w-lg leading-relaxed text-muted">{t.contact.text}</p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={mailto}
              className="inline-flex h-12 items-center gap-2 rounded-lg bg-fg px-6 text-sm font-medium text-bg press hover:opacity-90"
            >
              {profile.email}
              <Arrow />
            </a>
            <CopyEmail
              email={profile.email}
              label={t.contact.copy}
              copiedLabel={t.contact.copied}
              className="inline-flex h-12 items-center rounded-lg border border-line bg-raised px-5 text-sm text-muted press hover:border-subtle hover:text-fg"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer({ t }: { t: Dictionary }) {
  return (
    <footer className="relative border-t border-line">
      <div className="container-page flex flex-col gap-4 py-8 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {profile.name} · {t.footer.location}
        </p>
        <div className="flex gap-6">
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 min-w-11 items-center justify-center press hover:text-fg">
            GitHub
          </a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 min-w-11 items-center justify-center press hover:text-fg">
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}

function Arrow({ external = false }: { external?: boolean }) {
  return (
    <svg aria-hidden width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
      {external ? <path d="M5 11 11 5M6 5h5v5" /> : <path d="M3 8h10M9 4l4 4-4 4" />}
    </svg>
  );
}

function IconDownload() {
  return (
    <svg aria-hidden width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10" />
    </svg>
  );
}
