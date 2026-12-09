import type { CSSProperties, ReactNode } from "react";
import { cx } from "./cx";
import { Logo } from "./Logo";
import { Icon } from "./Icon";
import { BARBELL, COINS, STATUS_GLYPH } from "./glyphs";
import { pt } from "./content";

/**
 * A phone showing an app screen, drawn in HTML/CSS with the app's own
 * metrics (src/components/common/TopBar.tsx, navigation/MainTabs.tsx): the
 * screen is laid out at the app's real width (390) and scaled with `zoom`,
 * so sizes can be copied 1:1 from the React Native styles. A screen
 * pushed on top of the tabs (`header`) shows the app's SettingsHeader
 * (components/settings/SettingsUI.tsx) instead of the TopBar and tab bar.
 */
const { tabs, rank } = pt.phones;

type Tab = "status" | "treino" | "missoes" | "registro" | "loja";

export function Phone({
  tab,
  header,
  label,
  className,
  children,
  actions,
}: {
  tab?: Tab;
  /** A stack screen: back button, title and subtitle; no TopBar, no tab bar. */
  header?: { title: string; subtitle?: string };
  label: string;
  className?: string;
  children?: ReactNode;
  /** Rendered below the content, above the tab bar (the "actions" slot). */
  actions?: ReactNode;
}) {
  const t = (v: string) => ({ "--t": v }) as CSSProperties;
  return (
    <figure className={cx("phone-wrap", "nv-phone", className)} aria-label={label}>
      <div className="phone">
        <div className="scr">
          <div className="sbar" aria-hidden="true">
            <span>9:41</span>
            <span>●●● 82%</span>
          </div>
          {header ? (
            <div className="sheader" aria-hidden="true">
              <span className="back">
                <Icon name="chevron-left" size={20} />
              </span>
              <span className="ht">
                <span className="htitle">{header.title}</span>
                {header.subtitle && <span className="hsub">{header.subtitle}</span>}
              </span>
            </div>
          ) : (
            <div className="topbar" aria-hidden="true">
              <span className="brand">
                <Logo size={42} className="mark" />
                <span className="wm gtext">NIVELING</span>
              </span>
              <span className="right">
                <span className="gold">
                  <svg viewBox="0 0 512 512" width="11" height="11">
                    <path d={COINS} fill="currentColor"></path>
                  </svg>
                  1240
                </span>
                <span className="rank">{rank} C</span>
                <Icon name="settings" size={19} className="gear" />
              </span>
            </div>
          )}
          <div className={cx("content", header && "stack")}>{children}</div>
          {actions}
          {!header && (
            <nav className="tabs" aria-hidden="true">
              <span className={cx(tab === "status" && "on")} style={t("var(--acc)")}>
                <svg viewBox="132 128 990 990" width="21.6" height="21.6" className="glyph">
                  <g transform="translate(0,1254) scale(0.1,-0.1)">
                    <path fill="currentColor" d={STATUS_GLYPH}></path>
                  </g>
                </svg>
                {tabs.status}
              </span>
              <span className={cx(tab === "treino" && "on")} style={t("color-mix(in srgb, var(--acc), var(--acc2))")}>
                <svg viewBox="0 0 512 512" width="18" height="18" className="barbell">
                  <path d={BARBELL} fill="currentColor"></path>
                </svg>
                {tabs.workout}
              </span>
              <span className={cx(tab === "missoes" && "on")} style={t("var(--acc2)")}>
                <Icon name="check-square" size={18} />
                {tabs.quests}
              </span>
              <span className={cx(tab === "registro" && "on")} style={t("color-mix(in srgb, var(--acc2), var(--acc3))")}>
                <Icon name="trending-up" size={18} />
                {tabs.log}
              </span>
              <span className={cx(tab === "loja" && "on")} style={t("var(--acc3)")}>
                <svg viewBox="0 0 512 512" width="16" height="16">
                  <path d={COINS} fill="currentColor"></path>
                </svg>
                {tabs.shop}
              </span>
            </nav>
          )}
        </div>
      </div>
      <figcaption>{label}</figcaption>
    </figure>
  );
}
