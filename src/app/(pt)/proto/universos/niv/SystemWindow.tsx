import type { ReactNode } from "react";
import { cx } from "./cx";

/** The app's SystemWindow: thin glowing frame, corner brackets, optional title box ("!" = a System notice). */
export function SystemWindow({
  title,
  alert = false,
  className,
  children,
}: {
  title?: string;
  alert?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cx("win", className)}>
      <i className="k tl"></i>
      <i className="k tr"></i>
      <i className="k bl"></i>
      <i className="k br"></i>
      {title && (
        <div className="wtitle">
          <span>
            {alert && <b>!</b>}
            {title}
          </span>
        </div>
      )}
      {children}
    </div>
  );
}
