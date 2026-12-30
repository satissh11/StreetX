"use client";
import { useEffect, useRef, useState } from "react";
import SeasonWeather from "./SeasonWeather";

const ease = (v: number) => { const t = Math.max(0, Math.min(1, v)); return t*t*(3-2*t); };
export default function HeaderBike() {
  const [time, setTime] = useState(0);
  const elapsed = useRef(0);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, painted = 0;
    const tick = (now: number) => {
      if (last) elapsed.current = (elapsed.current + Math.min(50, now-last)/1000) % 9;
      last = now;
      if (now-painted > 32) { setTime(elapsed.current); painted = now; }
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame); last = 0;
      if (!document.hidden && !media.matches) frame = requestAnimationFrame(tick);
      else if (media.matches) setTime(1.5);
    };
    document.addEventListener("visibilitychange", sync); media.addEventListener("change", sync); sync();
    return () => { cancelAnimationFrame(frame); document.removeEventListener("visibilitychange", sync); media.removeEventListener("change", sync); };
  }, []);
  const x = time < 3 ? -24 + 89*ease(time/3) : time < 6 ? 65 : 65 + 99*ease((time-6)/3);
  const dismount = time < 3 ? 0 : time < 3.8 ? ease((time-3)/.8) :
    time < 5.2 ? 1 : time < 6 ? 1-ease((time-5.2)/.8) : 0;
  const thinking = time >= 3.8 && time < 5.2;
  return <svg className="header-bike" viewBox="0 0 140 48" aria-hidden="true">
    <SeasonWeather />
    <path d="M0 43h140" stroke="#0A0A0A" strokeOpacity=".22" />
    <g transform={`translate(${x} 0)`} stroke="#0A0A0A" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="0" cy="43" rx="23" ry="1.6" fill="#0A0A0A" opacity=".12" stroke="none" />
      {[-15,15].map(wx => <g key={wx}>
        <circle cx={wx} cy="36" r="6" fill="#f1efea" strokeWidth="1.8" />
        <g transform={`rotate(${x*9} ${wx} 36)`} strokeWidth=".8"><path d={`M${wx-4} 36h8m-4 -4v8`} /></g>
      </g>)}
      <path d="M-15 36l9 -11 6 11h-15l 11 -13 13 3 -9 10m9 -10 6 10m-6 -10 1 -5 4 -1" fill="none" strokeWidth="1.8" />
      <path d="M-10 24h7" strokeWidth="2.5" />
      <path d="M-22 17h10l2 3v5h-12Z" fill="#C8FF00" strokeWidth="1.3" /><path d="M-17 17v4" strokeWidth="1" />
    </g>
    <g transform={`translate(${x-5+dismount*16} ${22+dismount*7})`} stroke="#0A0A0A"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M0 0l-2 -10" />
      <path d={dismount > .5 ? "M0 0l-3 7 -4 7m4 -7 6 7 M-2 -9l6 4 2 -5" :
        "M0 0l5 4 -5 5 M0 0l-5 5 5 4 M-2 -9l7 5 5 -2"} />
      <circle cx="-3" cy="-15" r="4" fill="#f4e8d3" /><path d="M-7 -17q4 -5 8 0" fill="#C8FF00" />
    </g>
    {thinking && <g fill="#C8FF00" stroke="#0A0A0A" strokeWidth="1">
      <circle cx={x+21} cy="12" r="1.5" /><circle cx={x+26} cy="7" r="2.5" />
      <ellipse cx={x+35} cy="5" rx="7" ry="4" /><path d={`M${x+32} 5h.5m2 0h.5m2 0h.5`} strokeWidth="1.4" />
    </g>}
  </svg>;
}
