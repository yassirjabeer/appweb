import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useApp } from "./lib.jsx";

const base = import.meta.env.BASE_URL;

/** Screenshot gallery: changes automatically every 10 seconds, can be swiped or controlled with the buttons. */
export default function Gallery({ shots, interval = 10000 }) {
  const { t, L, lang } = useApp();
  const [i, setI] = useState(0);
  const [bad, setBad] = useState({});
  const [paused, setPaused] = useState(false);
  const [hold, setHold] = useState(false);
  const touch = useRef(null);
  const reduce = useRef(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const list = (shots || []).filter((s) => s && s.src && !bad[s.src]);
  const n = list.length;
  const cur = n ? i % n : 0;
  const go = (k) => setI(((k % n) + n) % n);
  const auto = n > 1 && !paused && !hold && !reduce.current;

  useEffect(() => {
    if (!auto) return undefined;
    const id = setTimeout(() => setI(cur + 1), interval);
    return () => clearTimeout(id);
  }, [auto, cur, interval]);

  if (!n) return null;
  const Prev = lang === "ar" ? ChevronRight : ChevronLeft;
  const Next = lang === "ar" ? ChevronLeft : ChevronRight;
  const onTouchEnd = (e) => {
    if (touch.current == null) return;
    const dx = e.changedTouches[0].clientX - touch.current;
    touch.current = null;
    const sgn = lang === "ar" ? -1 : 1;
    if (dx * sgn < -40) go(cur + 1);
    else if (dx * sgn > 40) go(cur - 1);
  };

  return (
    <section className="banners gallery" role="region" aria-roledescription="carousel" aria-label={t("shotsLabel")}
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="bn-stage" aria-live={auto ? "off" : "polite"}
        onTouchStart={(e) => { touch.current = e.touches[0].clientX; }} onTouchEnd={onTouchEnd}>
        {list.map((s, k) => (
          <div key={s.src} className={`bn-slide ${k === cur ? "on" : ""}`} role="group" aria-roledescription="slide" aria-label={`${k + 1} / ${n}`} aria-hidden={k !== cur}>
            <img src={`${base}${s.src}`} alt={L(s.alt)} onError={() => setBad((p) => ({ ...p, [s.src]: true }))} />
          </div>
        ))}
      </div>
      {n > 1 && (
        <div className="bn-ctl">
          <button className="ib" onClick={() => go(cur - 1)} aria-label={t("prev")}><Prev size={16} /></button>
          <div className="bn-dots">
            {list.map((s, k) => <button key={s.src} className="bn-dot" aria-label={`${t("shotN")} ${k + 1}`} aria-current={k === cur} onClick={() => go(k)} />)}
          </div>
          <button className="ib" onClick={() => go(cur + 1)} aria-label={t("next")}><Next size={16} /></button>
          {!reduce.current && (
            <button className="ib" onClick={() => setPaused(!paused)} aria-label={paused ? t("play") : t("pause")} aria-pressed={paused}>
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
