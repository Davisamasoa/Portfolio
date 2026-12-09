"use client";

/**
 * The technologies from every project, each one a switch: hovering or tapping it lights
 * the portals of the projects that used it (the space listens for "dim:lit"), and a
 * project's name flies there ("dim:go"). Without the space it is still a plain list.
 */
import { useMemo, useState } from "react";

type Item = { slug: string; name: string; stack: string[] };

export function AboutStacks({ projects, title, hint, usedIn }: { projects: Item[]; title: string; hint: string; usedIn: string }) {
  const techs = useMemo(() => {
    const count = new Map<string, number>();
    for (const p of projects) for (const s of p.stack) count.set(s, (count.get(s) ?? 0) + 1);
    return [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [projects]);
  const [on, setOn] = useState<string | null>(null);
  const [pinned, setPinned] = useState(false);

  const light = (tech: string | null) => {
    setOn(tech);
    const slugs = tech ? projects.filter((p) => p.stack.includes(tech)).map((p) => p.slug) : [];
    window.dispatchEvent(new CustomEvent("dim:lit", { detail: { tech, slugs } }));
  };
  const used = on ? projects.filter((p) => p.stack.includes(on)) : [];

  return (
    <div className="about-stacks" onMouseLeave={() => !pinned && light(null)}>
      <p className="about-label">
        {title} <span>{hint}</span>
      </p>
      <ul>
        {techs.map(([tech, n]) => (
          <li key={tech}>
            <button
              type="button"
              aria-pressed={on === tech}
              onMouseEnter={() => !pinned && light(tech)}
              onFocus={() => light(tech)}
              onClick={() => {
                const same = pinned && on === tech;
                setPinned(!same);
                light(same ? null : tech);
              }}
            >
              {tech}
              <sup>{n}</sup>
            </button>
          </li>
        ))}
      </ul>
      <p className="about-used" aria-live="polite">
        {on && (
          <>
            <span>{usedIn}</span>
            {used.map((p) => (
              <button key={p.slug} type="button" onClick={() => window.dispatchEvent(new CustomEvent("dim:go", { detail: p.slug }))}>
                {p.name} <i aria-hidden>↗</i>
              </button>
            ))}
          </>
        )}
      </p>
    </div>
  );
}
