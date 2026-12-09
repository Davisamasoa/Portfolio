import type { CSSProperties } from "react";
import { Phone } from "./Phone";
import { PlayerAvatar } from "./PlayerAvatar";
import { SystemWindow } from "./SystemWindow";
import { pt } from "./content";

/**
 * The Status tab as the app draws it (screens/StatusScreen.tsx +
 * components/status/StatusCard.tsx), with a sample player. Sizes are the
 * app's (the phone scales the whole screen).
 */
const t = pt.phones.status;

/** One theme color per attribute (StatusCard): a gradient theme shows all three here. */
const attrs = [
  [t.attrs[0], 42, "--acc-rgb"],
  [t.attrs[1], 35, "--acc2-rgb"],
  [t.attrs[2], 51, "--acc3-rgb"],
] as const;

export function StatusScreen() {
  return (
    <Phone tab="status" label={t.label} className="nv-status">
      {/* StatusScreen.tsx order: Hoje = today's workout (TodayWorkout) and Missões; the STATUS card and the quote;
          Desafios = Ligas, Chefe, Raid; then Arquivo do Sistema. */}
      <div className="sh">
        <span className="gtext">{t.today}</span>
        <i></i>
      </div>
      <div className="condition frame">
        <i className="dot"></i>
        <span className="ct">
          <span className="muted">{t.condition}</span>
          {t.conditionValue}
        </span>
        <span className="ca gtext">{t.enter}</span>
      </div>
      <div className="row frame">
        <div>
          <span className="rt">{t.quests}</span>
          <span className="rs">{t.questsDone}</span>
        </div>
        <span className="ra gtext">{t.view}</span>
      </div>
      <SystemWindow title="STATUS" className="card">
        {/* StatusCard.tsx: avatar, name, level on top; class (with the rank line) and title full width below. */}
        <div className="top">
          <PlayerAvatar size={64} id="s2-m-short" />
          <div className="name">
            <span className="label">{t.name}</span>
            <span className="v">Davi</span>
          </div>
          <div className="level">
            <span className="label">{t.level}</span>
            <span className="n">27</span>
          </div>
        </div>
        <div className="kv">
          <div>
            <span className="label">{t.class}</span>
            <span className="v grow">{t.className}</span>
            <span className="rankline gtext">{t.rankLine}</span>
          </div>
          <div>
            <span className="label">{t.title}</span>
            <span className="v grow">{t.titleName}</span>
          </div>
        </div>
        <div className="meters">
          <div className="meter xp">
            <span className="label">{t.vigor}</span>
            <span className="track">
              <i style={{ width: "63%" }}></i>
            </span>
            <span className="mv">{t.vigorValue}</span>
          </div>
          <div className="meter rank">
            <span className="label">{t.rank}</span>
            <span className="track">
              <i style={{ width: "76%" }}></i>
            </span>
            <span className="mv">{t.rankNext}</span>
          </div>
        </div>
        <hr className="rule" />
        <div className="attrs">
          {attrs.map(([k, v, rgb]) => (
            <div className="attr" key={k} style={{ "--a-rgb": `var(${rgb})` } as CSSProperties}>
              <span className="label">{k}</span>
              <b>{v}</b>
            </div>
          ))}
        </div>
      </SystemWindow>

      <p className="quote">{t.quote}</p>

      <div className="sh">
        <span className="gtext">{t.challenges}</span>
        <i></i>
      </div>
      <div className="row frame">
        <div>
          <span className="rt">{t.leagues}</span>
          <span className="rs">{t.leaguesPosition}</span>
        </div>
        <span className="ra gtext">{t.view}</span>
      </div>
      <div className="row frame">
        <div>
          <span className="rt">{t.personalBoss}</span>
          <span className="rs">{t.personalBossLife}</span>
        </div>
        <span className="ra gtext">{t.view}</span>
      </div>
      <div className="row frame">
        <div>
          <span className="rt">{t.raid}</span>
          <span className="rs">{t.raidLife}</span>
        </div>
        <span className="ra gtext">{t.view}</span>
      </div>
      <div className="sh">
        <span className="gtext">{t.archive}</span>
        <i></i>
      </div>
      <div className="row frame">
        <div>
          <span className="rt">{t.chronicles}</span>
          <span className="rs">{t.chaptersUnlocked}</span>
        </div>
        <span className="ra gtext">{t.read}</span>
      </div>
      <div className="row frame">
        <div>
          <span className="rt">{t.bestiary}</span>
          <span className="rs">{t.monstersCatalogued}</span>
        </div>
        <span className="ra gtext">{t.open}</span>
      </div>
    </Phone>
  );
}
