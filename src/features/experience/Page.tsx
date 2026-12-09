/**
 * Application layer: the server shell of the experience. The home and every project
 * route render this; the client engine takes over when the browser can run it.
 */
import { projects } from "@/projects/registry";
import { Experience } from "./Experience";
import { About, FallbackIndex, FallbackProject, Hero, Outro } from "./content";

export const BASE_PATH = "/dimensoes";
export const projectPath = (slug: string) => `/projects/${slug}`;

export function DimensionsPage({ initial }: { initial?: string }) {
  const project = initial ? projects.find((p) => p.slug === initial) : undefined;
  return (
    <>
      {/* Without JavaScript the plain pages are all there is */}
      <noscript>
        <style>{".dim-fallback-content{display:block!important}.dim-stage,.dim-hero,.dim-labels,.dim-track,.dim-section,.dim-hud{display:none!important}"}</style>
      </noscript>
      <Experience projects={projects} initial={initial} basePath={BASE_PATH} projectBase="/projects/" hero={<Hero count={projects.length} />} about={<About />} outro={<Outro />}>
        {project ? <FallbackProject project={project} basePath={BASE_PATH} /> : <FallbackIndex projects={projects} projectPath={projectPath} />}
      </Experience>
    </>
  );
}
