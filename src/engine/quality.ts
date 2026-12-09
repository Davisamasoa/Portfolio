/**
 * Picks a quality tier from what the device says about itself (WebGL support, GPU name,
 * cores, memory). Screen width is not used: a small screen can have a strong GPU. The
 * renderer also lowers its resolution at runtime if frames run slow.
 */
export type Quality = "high" | "medium" | "low" | "fallback";

export const QUALITY_PROFILE = {
  high: { stars: 9000, maxDpr: 2, extras: 1, sky: 1024, bgScale: 1, dust: 1400 },
  medium: { stars: 6000, maxDpr: 1.5, extras: 0.6, sky: 768, bgScale: 0.85, dust: 800 },
  low: { stars: 3000, maxDpr: 1, extras: 0.35, sky: 512, bgScale: 0.75, dust: 400 },
} as const;

export function detectQuality(): Quality {
  if (typeof window === "undefined") return "fallback";
  const forced = new URLSearchParams(window.location.search).get("quality");
  if (forced === "high" || forced === "medium" || forced === "low" || forced === "fallback") return forced;
  let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
  try {
    const c = document.createElement("canvas");
    gl = c.getContext("webgl2") ?? c.getContext("webgl");
  } catch {
    gl = null;
  }
  if (!gl) return "fallback";
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)).toLowerCase() : "";
  gl.getExtension("WEBGL_lose_context")?.loseContext();
  if (/swiftshader|llvmpipe|software/.test(gpu)) return "low";
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  const mobileGpu = /adreno [1-5]\d\d|mali-[gt]\d|powervr|apple gpu/.test(gpu);
  if (cores <= 4 || mem <= 2) return "low";
  if (mobileGpu || cores <= 6 || mem <= 4) return "medium";
  return "high";
}
