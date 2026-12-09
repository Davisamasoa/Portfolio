import { cx } from "./cx";
import { Phone } from "./Phone";
import { SystemWindow } from "./SystemWindow";
import { COINS } from "./glyphs";
import { pt } from "./content";

/**
 * The Treino tab as the app draws it (components/treino/GateWindow.tsx):
 * today's gate, each exercise a monster with [sets done/sets], the boss
 * last, the Dungeon Break warning and the reward. Real catalog names
 * (niveling-app lore.ts MONSTER_NAMES).
 */
const { gate: t, gold } = pt.phones;

/** Sets done per exercise; names come from content phones.gate.rows. */
const sets = [4, 4, 1, 0, 0, 0];
const monsters = t.rows.map((r, i) => ({ ...r, done: sets[i], total: 4, boss: i === t.rows.length - 1 }));
const current = monsters.findIndex((m) => m.done < m.total);

export function GateScreen() {
  return (
    <Phone
      tab="treino"
      label={t.label}
      className="nv-gate"
      actions={
        /* GateActions (GateWindow.tsx): the buttons sit in a bar fixed above the tabs, outside the scroll. */
        <div className="actions">
          <span className="b ghost">{t.swap}</span>
          <span className="b action">{t.back}</span>
        </div>
      }
    >
      <div className="wrap">
        <SystemWindow title={t.window} alert>
          <div className="head">
            <p className="headline">{t.headline}</p>
            <span className="meta">{t.meta}</span>
            <span className="label monsters">{t.monsters}</span>
          </div>
          <ul className="goals">
            {monsters.map((m, i) => (
              <li key={m.ex}>
                <div className="gt">
                  <span className={cx("gn", m.done === m.total && "done")}>{m.ex}</span>
                  <span className={cx("gm", m.boss && "boss")}>
                    {m.name}
                    {m.boss ? t.boss : ""}
                  </span>
                </div>
                <span className={cx("gc", m.done === m.total && "done", i === current && "current")}>
                  [{m.done}/{m.total}]
                </span>
              </li>
            ))}
          </ul>
          <p className="warn">
            <b>{t.warning}</b>
            <br />
            {t.warningText}
          </p>
          <div className="reward">
            <span className="xp">+180 XP</span>
            <span className="gold">
              +60{" "}
              <svg viewBox="0 0 512 512" width="12" height="12" aria-label={gold}>
                <path d={COINS} fill="currentColor"></path>
              </svg>
            </span>
          </div>
        </SystemWindow>
      </div>
      {/* TreinoScreen.tsx: the Ficha block, four SystemRows (a subscriber's view). */}
      <div className="sh">
        <span className="gtext">{t.plan}</span>
        <i></i>
      </div>
      <div className="row frame">
        <div>
          <span className="rt">{t.fullWeek}</span>
          <span className="rs">{t.fullWeekSub}</span>
        </div>
        <span className="ra gtext">{t.view}</span>
      </div>
      <div className="row frame">
        <div>
          <span className="rt">{t.aiPlan}</span>
          <span className="rs">{t.aiPlanSub}</span>
        </div>
        <span className="ra gtext">{t.generate}</span>
      </div>
      <div className="row frame">
        <div>
          <span className="rt">{t.coach}</span>
          <span className="rs">{t.coachSub}</span>
        </div>
        <span className="ra gtext">{t.review}</span>
      </div>
      <div className="row frame">
        <div>
          <span className="rt">{t.manage}</span>
          <span className="rs">{t.manageSub}</span>
        </div>
        <span className="ra gtext">{t.open}</span>
      </div>
    </Phone>
  );
}
