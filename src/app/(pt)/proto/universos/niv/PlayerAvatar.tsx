/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";
import { cx } from "./cx";

/**
 * The player's avatar as the app draws it (components/common/PlayerAvatar.tsx):
 * a transparent cutout over the theme's colors in a thin accent frame. `id` is
 * the app's avatar id (public/u/niv/avatars/<id>.webp); default is the
 * anonymous hooded shadow.
 */
export function PlayerAvatar({ size, id = "anon", className }: { size: number; id?: string; className?: string }) {
  return (
    <span className={cx("nv-avatar", className)} style={{ "--s": `${size}px` } as CSSProperties} aria-hidden="true">
      <img src={`/u/niv/avatars/${id}.webp`} alt="" width={size} height={size} loading="lazy" />
    </span>
  );
}
