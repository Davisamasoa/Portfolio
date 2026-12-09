"use client";

/**
 * Universe components, loaded on demand. Each key maps to a dynamic import the bundler
 * can see, so a universe's code (and its fonts and styles) loads only when its portal is
 * near. Projects without a custom universe use the template.
 */
import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import type { UniverseProps } from "../core/types";

type Loader = () => Promise<{ default: ComponentType<UniverseProps> }>;

const loaders: Record<string, Loader> = {
  sabbatai: () => import("./sabbatai/Universe"),
  "federal-folia": () => import("./federal-folia/Universe"),
  default: () => import("./templates/DefaultUniverse"),
};

const cache = new Map<string, LazyExoticComponent<ComponentType<UniverseProps>>>();

const keyOf = (component?: string) => (component && loaders[component] ? component : "default");

export function preloadUniverse(component?: string) {
  void loaders[keyOf(component)]();
}

export function getUniverse(component?: string) {
  const key = keyOf(component);
  let c = cache.get(key);
  if (!c) {
    c = lazy(loaders[key]);
    cache.set(key, c);
  }
  return c;
}
