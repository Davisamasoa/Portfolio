"use client";

import { useEffect, useRef, useState } from "react";

type Link = { href: string; label: string };
type ExtraLink = Link & { external?: boolean; accent?: boolean; hrefLang?: string };

export function MobileMenu({
  links,
  extra,
  openLabel,
  closeLabel,
}: {
  links: Link[];
  extra: ExtraLink[];
  openLabel: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen((value) => !value)}
        className="ml-2 inline-flex size-11 items-center justify-center rounded-md border border-line text-muted press hover:text-fg"
      >
        <svg aria-hidden width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
          {open ? <path d="m4.5 4.5 9 9m0-9-9 9" /> : <path d="M3 6h12M3 12h12" />}
        </svg>
      </button>

      {open && (
        <nav
          id="mobile-menu"
          className="absolute inset-x-0 top-full border-b border-line bg-bg px-5 pb-4 pt-2 transition-opacity duration-150 starting:opacity-0"
        >
          <ul className="divide-y divide-line">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center text-base">
                  {link.label}
                </a>
              </li>
            ))}
            {extra.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  hrefLang={link.hrefLang}
                  {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-12 items-center text-base ${link.accent ? "text-accent" : "text-muted"}`}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
