"use client";
import { useEffect, useRef, useState } from "react";

type Season = "summer" | "monsoon" | "autumn" | "winter" | "spring";
type Action = "exit" | "run" | "jump" | "approach" | "shirt" | "pants" | "shoes" | "snack" | "fight" | "highfive" | "out";
type Pose = { lean: number; la: number; le: number; ra: number; re: number; ll: number; lk: number; rl: number; rk: number };
const rest: Pose = { lean: 0, la: -.2, le: -.12, ra: .2, re: .12, ll: -.09, lk: -.08, rl: .09, rk: -.08 };
const timeline: { action: Action; start: number; end: number }[] = [
  { action: "exit", start: 0, end: 2 }, { action: "run", start: 2, end: 5 },
  { action: "jump", start: 5, end: 7 }, { action: "approach", start: 7, end: 8 },
  { action: "shirt", start: 8, end: 11 }, { action: "pants", start: 11, end: 14 },
  { action: "shoes", start: 14, end: 18 }, { action: "snack", start: 18, end: 22 },
  { action: "run", start: 22, end: 25 }, { action: "fight", start: 25, end: 28 }, { action: "highfive", start: 28, end: 30 },
  { action: "out", start: 30, end: 35 }
];
const ink = "#0A0A0A", lime = "#C8FF00";
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => { const t = clamp(x); return t*t*(3-2*t); };
function seasonFor(month: number): Season {
  if (month >= 4 && month <= 6) return "summer";
  if (month >= 7 && month <= 9) return "monsoon";
  if (month >= 10 && month <= 11) return "autumn";
  if (month === 12 || month === 1) return "winter";
  return "spring";
}
function blend(a: Pose, b: Pose, t: number): Pose {
  const out = { ...a };
  (Object.keys(a) as (keyof Pose)[]).forEach(k => { out[k] = a[k] + (b[k]-a[k])*t; });
  return out;
}
function pose(action: Action, p: number, time: number): Pose {
  const wave = Math.sin(time*17);
  const run: Pose = { lean: .22, la: -.8*wave, le: .9, ra: .8*wave, re: .9,
    ll: .98*wave, lk: -.75, rl: -.98*wave, rk: -.75 };
  if (["exit", "run", "approach", "out"].includes(action)) return blend(rest, run, Math.min(1, p*10, (1-p)*10));
  if (action === "jump") return blend(rest, { ...rest, lean: .2, la: 2.3, ra: 2.5, ll: .75, lk: -1.1, rl: -.45, rk: -.8 }, Math.sin(Math.PI*p));
  const envelope = Math.min(smooth(p/.18), smooth((1-p)/.18));
  let target = rest;
  if (action === "shirt" || action === "pants")
    target = { ...rest, lean: .12, ra: 1.35 + .35*Math.sin(p*9), re: .35, la: .7, le: .5 };
  if (action === "shoes") target = { ...rest, lean: .42, ll: 1.45, lk: -1.25, rl: 1.3, rk: -1.15, la: .9, ra: 1, le: .35, re: .35 };
  if (action === "snack") target = { ...rest, ra: 2.15 + .18*Math.sin(p*24), re: .65, la: .35, le: .25 };
  if (action === "fight") target = { ...rest, lean: .14*Math.sin(p*32), la: 1.5-1.1*wave, le: .4, ra: 1.5+1.1*wave, re: .35, ll: .35, rl: -.35 };
  if (action === "highfive") target = { ...rest, ra: 2.55, re: .1, lean: .12 };
  return blend(rest, target, envelope);
}
type Point = [number, number];
function joint(a: Point, length: number, angle: number): Point {
  return [a[0]+Math.sin(angle)*length, a[1]+Math.cos(angle)*length];
}
function Limb({ start, a, bend, upper, lower, foot = false }: {
  start: Point; a: number; bend: number; upper: number; lower: number; foot?: boolean;
}) {
  const mid = joint(start, upper, a), end = joint(mid, lower, a+bend);
  return <g fill="none" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
    <path d={`M${start.join(" ")} L${mid.join(" ")} L${end.join(" ")}`} />
    <circle cx={mid[0]} cy={mid[1]} r="1.6" fill={lime} strokeWidth="1" />
    {foot && <path d={`M${end[0]-2} ${end[1]-2} q4 -3 6 0 l5 2 v3 h-11Z`} fill={lime} strokeWidth="1.5" />}
  </g>;
}
function Snack({ season, x, y }: { season: Season; x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`} stroke={ink} strokeWidth="1.7" strokeLinejoin="round">
    {season === "summer" && <><ellipse rx="7" ry="9" transform="rotate(30)" fill="#ffb52c" /><path d="M1 -8q3 -7 9 -4q-3 6 -9 4" fill={lime} /></>}
    {season === "monsoon" && <><ellipse rx="4.5" ry="10" transform="rotate(25)" fill="#f6c84d" /><path d="M-3 -6l6 9m-7 -5l5 8m-6 1l-1 7m0 -4l5 -4" fill="none" /></>}
    {season === "autumn" && <><circle r="7" fill="#e99a36" /><path d="M-3 -3l2 1m3 3l2 -2m-5 5l2 -1" fill="none" /></>}
    {season === "winter" && <><path d="M-6 -5h12l-2 11h-8Z M6 -3q8 -1 5 5l-6 1" fill="#e9d4b1" /><path d="M-2 -8q-3 -3 0 -6m5 5q-2 -3 1 -6" fill="none" /></>}
    {season === "spring" && <path d="M-9 2Q0 -13 9 2Q0 10 -9 2Z" fill="#f1c995" />}
  </g>;
}
function Character({ x, y, p, season, shirt, pants, shoes, mirror = false }: {
  x: number; y: number; p: Pose; season: Season; shirt: boolean; pants: boolean; shoes: boolean; mirror?: boolean;
}) {
  const shoulder: Point = [Math.sin(p.lean)*29, -Math.cos(p.lean)*29];
  const head: Point = [shoulder[0]+Math.sin(p.lean)*7, shoulder[1]-13];
  return <g transform={`translate(${x} ${144+(y-144)*.58}) scale(${mirror ? -.58 : .58} .58)`}>
    <Limb start={[0,0]} a={p.ll} bend={p.lk} upper={19} lower={19} foot={shoes} />
    <Limb start={[0,0]} a={p.rl} bend={p.rk} upper={19} lower={19} foot={shoes} />
    {pants && <g stroke="#343434" strokeWidth="5" strokeLinecap="round" opacity=".9">
      <path d={`M0 0 L${joint([0,0],19,p.ll).join(" ")} L${joint(joint([0,0],19,p.ll),17,p.ll+p.lk).join(" ")}`} />
      <path d={`M0 0 L${joint([0,0],19,p.rl).join(" ")} L${joint(joint([0,0],19,p.rl),17,p.rl+p.rk).join(" ")}`} />
    </g>}
    <path d={`M0 0 L${shoulder.join(" ")} L${head[0]} ${head[1]+8}`} fill="none" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
    {shirt && <g transform={`rotate(${p.lean*180/Math.PI})`}>
      <path d={season === "winter" ? "M-6 -32q6 -6 12 0l10 6 3 17 -5 1 -4 -15 1 23h-21l1 -23 -4 15 -5 -1 3 -17Z" :
        season === "monsoon" ? "M-5 -32l-10 6 -3 19 5 1 5 -16 -2 29h21l-2 -29 5 16 5 -1 -3 -19 -10 -6Z" :
        season === "autumn" ? "M-5 -31l-10 5 5 8 5 -3 -3 30h19l-3 -30 5 3 5 -8 -12 -5Z" :
        "M-5 -31l-10 5 5 8 5 -3 -1 23h13l-1 -23 5 3 5 -8 -10 -5q-5 5 -11 0Z"}
        fill={season === "spring" ? "#fff" : season === "autumn" ? "#a58b57" : "url(#sx-cloth)"}
        stroke={ink} strokeWidth="1.8" filter="url(#sx-relief)" />
      {season === "winter" && <path d="M-7 -30q7 -8 14 0" fill={ink} />}
      {season === "monsoon" && <path d="M-4 -27v24m7 -24v24" stroke={ink} strokeWidth="1" />}
    </g>}
    <Limb start={shoulder} a={p.la} bend={p.le} upper={16} lower={15} />
    <Limb start={shoulder} a={p.ra} bend={p.re} upper={16} lower={15} />
    <circle cx={head[0]} cy={head[1]} r="9" fill="url(#sx-skin)" stroke={ink} strokeWidth="2.7" />
    <circle cx={head[0]+3} cy={head[1]-1} r="1.4" fill={ink} />
    {shirt && (season === "summer" || season === "winter") && <path
      d={season === "summer" ? "M-10 -48q9 -12 19 0l5 2h-24Z" : "M-10 -48q0 -14 11 -13q10 1 10 13Z"}
      fill={lime} stroke={ink} strokeWidth="1.8" />}
  </g>;
}

function DeliveryBike({ x, time, riding, season }: { x: number; time: number; riding: boolean; season: Season }) {
  const pedal = Math.sin(time*18);
  const rider: Pose = { ...rest, lean: .55, la: 1.05, le: .55, ra: 1.15, re: .5,
    ll: 1.25 + pedal*.35, lk: -1.1, rl: .95 - pedal*.35, rk: -1.15 };
  return <g transform={`translate(${x} 0)`}>
    <ellipse cy="144" rx="25" ry="2.4" fill={ink} opacity=".2" />
    {[-17,17].map(wx => <g key={wx}>
      <circle cx={wx} cy="136" r="8" fill="#e4dfd5" stroke={ink} strokeWidth="2.2" />
      <g transform={`rotate(${riding ? time*650 : 0} ${wx} 136)`} stroke="#69645b" strokeWidth=".8">
        <path d={`M${wx-6} 136h12m-6 -6v12m-4 -10l8 8m0 -8l-8 8`} />
      </g>
      <circle cx={wx} cy="136" r="1.8" fill={lime} stroke={ink} />
    </g>)}
    <g fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-17 136l10 -12 7 12h-17l14 -15 15 2 -12 13m12 -13 5 13m-5 -13 1 -5 5 -1" />
      <path d="M-11 122h8" strokeWidth="3" />
    </g>
    <g transform="translate(-17 112)" stroke={ink} strokeWidth="1.4">
      <path d="M-7 0H6l3 3v10H-7Z" fill="#c59a62" />
      <path d="M-7 0l3 3H9M0 0l3 3v10" fill="none" />
      <path d="M-5 7h5" stroke={lime} strokeWidth="2" />
    </g>
    {riding && <Character x={-5} y={110} p={rider} season={season} shirt pants shoes />}
    {riding && [0,1,2].map(i => <path key={i} d={`M${-29-i*5} ${126+i*5}h-${5+i*2}`}
      stroke={ink} strokeWidth="1" strokeOpacity=".3" />)}
  </g>;
}

export default function StickMan() {
  const host = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(900);
  const [season, setSeason] = useState<Season>("winter");
  const [time, setTime] = useState(0);
  const elapsed = useRef(0);
  useEffect(() => {
    const resize = new ResizeObserver(entries => setWidth(Math.max(320, entries[0].contentRect.width)));
    if (host.current) resize.observe(host.current);
    const override = new URLSearchParams(window.location.search).get("season");
    const valid: Season[] = ["summer", "monsoon", "autumn", "winter", "spring"];
    setSeason(valid.includes(override as Season) ? override as Season : seasonFor(new Date().getMonth()+1));
    return () => resize.disconnect();
  }, []);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0;
    const tick = (now: number) => {
      if (last) elapsed.current = (elapsed.current + Math.min(50, now-last)/1000) % 35;
      last = now; setTime(elapsed.current);
      frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame); last = 0;
      if (!document.hidden && !media.matches) frame = requestAnimationFrame(tick);
      else if (media.matches) setTime(12.5);
    };
    document.addEventListener("visibilitychange", sync); media.addEventListener("change", sync); sync();
    return () => { cancelAnimationFrame(frame); document.removeEventListener("visibilitychange", sync); media.removeEventListener("change", sync); };
  }, []);
  const segment = timeline.find(s => time >= s.start && time < s.end) ?? timeline[0];
  const a = segment.action, p = clamp((time-segment.start)/(segment.end-segment.start));
  const sign = Math.min(52, width*.12), rack = width*.42, bench = width*.53, food = width*.64;
  const start = sign+15, stop = width*.76;
  const positions: Record<Action, [number,number]> = {
    exit: [sign-12,width*.13], run: [width*.13,width*.24], jump: [width*.24,width*.37],
    approach: [width*.37,rack], shirt: [rack,rack], pants: [rack,rack],
    shoes: [rack,bench], snack: [bench,food], fight: [stop,stop], highfive: [stop,stop], out: [stop+65,width+55]
  };
  const [from,to] = a === "run" && time >= 22 ? [food,stop] : positions[a];
  const travel = ["shirt","pants","fight","highfive"].includes(a) ? 0 :
    ["shoes","snack"].includes(a) ? smooth(p/.23) : smooth(p);
  const x = from+(to-from)*travel;
  const jumping = a === "jump" ? Math.sin(Math.PI*p)*37 : 0;
  const sitting = a === "shoes" ? Math.min(smooth(p/.2),smooth((1-p)/.2)) : 0;
  const running = ["exit","run","jump","approach"].includes(a);
  const y = 104 - jumping + sitting*19 - (running ? Math.abs(Math.sin(time*17))*3 : 0);
  const shirt = time >= 10.3, pants = time >= 13.4, shoes = time >= 17.2;
  const actorPose = pose(a,p,time);
  const opponentPose = a === "highfive" ? { ...actorPose, ra: 2.55 } : pose("fight",p,time+.18);
  return <div ref={host} className="mascot-strip" aria-hidden="true">
    <svg viewBox={`0 40 ${width} 120`} width="100%" height="120" preserveAspectRatio="none">
      <defs><linearGradient id="mascot-floor" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#777" stopOpacity=".28" /><stop offset="1" stopColor="#777" stopOpacity="0" />
      </linearGradient>
      <linearGradient id="sx-cloth" x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#f0ff9c" /><stop offset=".4" stopColor={lime} /><stop offset="1" stopColor="#719400" />
      </linearGradient>
      <radialGradient id="sx-skin" cx=".25" cy=".2" r=".9">
        <stop stopColor="#fff6da" /><stop offset=".55" stopColor="#edcfaa" /><stop offset="1" stopColor="#a87658" />
      </radialGradient>
      <linearGradient id="sx-metal" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#fff1cd" /><stop offset=".4" stopColor="#a49881" /><stop offset=".55" stopColor="#514c44" />
        <stop offset="1" stopColor="#b4bfc5" />
      </linearGradient>
      <radialGradient id="sx-sun" cx="0" cy="1" r="1">
        <stop stopColor="#ffbd65" stopOpacity=".32" /><stop offset="1" stopColor="#ffbd65" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="sx-water" x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#e8d2a7" stopOpacity=".8" /><stop offset=".48" stopColor="#849caf" stopOpacity=".7" />
        <stop offset="1" stopColor="#c0d2dc" stopOpacity=".25" />
      </linearGradient>
      <filter id="sx-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" seed="8" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <filter id="sx-relief" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="4" result="height" />
        <feDiffuseLighting in="height" surfaceScale=".7" diffuseConstant="1" lightingColor="#ffe7bf" result="light">
          <feDistantLight azimuth="215" elevation="25" />
        </feDiffuseLighting>
        <feComposite in="light" in2="SourceAlpha" operator="in" result="lit" />
        <feBlend in="SourceGraphic" in2="lit" mode="soft-light" />
      </filter>
      <filter id="sx-shadow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.8" result="blur" />
        <feOffset in="blur" dx="2" dy="2" result="offset" />
        <feFlood floodColor="#392b20" floodOpacity=".28" /><feComposite in2="offset" operator="in" />
        <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <filter id="sx-motion" x="-30%" width="160%">
        <feGaussianBlur stdDeviation={a === "jump" ? ".15 .65" : ".45 .08"} />
      </filter>
      <filter id="sx-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2" result="b" />
        <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <filter id="sx-film" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0 .055 .13 .23 .35 .46 .56 .65 .73 .79 .84 .88 .91 .94 .96 .98 1" />
          <feFuncG type="table" tableValues="0 .055 .13 .23 .35 .46 .56 .65 .73 .79 .84 .88 .91 .94 .96 .98 1" />
          <feFuncB type="table" tableValues="0 .055 .13 .23 .35 .46 .56 .65 .73 .79 .84 .88 .91 .94 .96 .98 1" />
        </feComponentTransfer>
      </filter>
      <clipPath id="sx-puddles">
        {[.19,.37,.58,.8].map((v,i) => <ellipse key={v} cx={width*v} cy="146" rx={15+i*3} ry="3.5" />)}
      </clipPath>
      </defs>
      <rect width={width} height="144" fill="url(#sx-sun)" opacity=".65" />
      <path d={`M0 12L${width*.38} 142H${width*.48}L0 0Z`} fill="#ffe0a3" opacity=".075" />
      <path d={`M0 144H${width}`} stroke={ink} strokeOpacity=".28" />
      <path d={`M0 145H${width}v9H0Z`} fill="url(#mascot-floor)" />
      <rect y="145" width={width} height="12" filter="url(#sx-grain)" opacity=".11" />
      {Array.from({length: 32}, (_,i) => <path key={i}
        d={`M${(i*97+31)%width} ${146+(i*13)%10}l${2+i%4} -.6`}
        stroke={i%3 ? "#77684f" : "#e9d4ad"} strokeOpacity=".22" strokeWidth={i%2 ? ".7" : "1.2"} />)}
      {season === "monsoon" && [0.19,.37,.58,.8].map((v,i) => <g key={v}>
        <ellipse cx={width*v} cy="146" rx={15+i*3} ry="3.5" fill="url(#sx-water)" />
        <path d={`M${width*v-8} 145h13`} stroke="#ffe0ad" strokeOpacity=".6" />
      </g>)}
      <g transform={`translate(${sign} 144) scale(.7) translate(0 -144)`} filter="url(#sx-film)">
        <rect x="-25" y="52" width="50" height="62" rx="5" fill={ink} filter="url(#sx-shadow)" />
        <path d="M-20 58l9 -2m25 46l6 -2m-38 6l5 -1" stroke="#bda47e" strokeOpacity=".42" strokeWidth=".8" />
        <path d="M-21 99H21" stroke={lime} strokeWidth="2" />
        <text x="0" y="81" fill={lime} fontFamily="Impact, sans-serif" fontSize="14" textAnchor="middle">StreetX</text>
      </g>
      <g transform={`translate(${width*.265} 0)`} stroke={ink} strokeWidth="2.4">
        <path d="M-8 143l3 -16h10l4 16Z" fill={lime} /><path d="M-6 135h13" />
      </g>
      <g transform={`translate(${rack} 0)`} stroke="url(#sx-metal)" strokeWidth="2.5" fill="none" filter="url(#sx-shadow)">
        <path d="M-18 143v-71h36v71m-40 0h9m26 0h10 M-18 79h36" />
        <path d="M0 80v5l-10 7h20l-10 -7" />
        {time < 10.3 && <path d="M-5 90l-10 5 4 8 5 -3v15h12v-15l5 3 4 -8 -10 -5Z" fill={lime} />}
      </g>
      <g transform={`translate(${bench} 0)`} stroke={ink} strokeWidth="2.4" filter="url(#sx-shadow)">
        <path d="M-14 126h28v4h-28Zm4 4v13m20 -13v13" fill={lime} />
        <path d="M-11 128h20m-18 2h13" stroke="#6c603d" strokeWidth=".7" />
      </g>
      <Snack season={season} x={food} y={132} />
      {season === "summer" && <g stroke="#c88b22" strokeWidth="1.6" fill="none">
        <circle cx={width*.19} cy="58" r="8" /><path d={`M${width*.19-13} 58h-5m18 -13v-5m13 18h5`} />
      </g>}
      {season === "monsoon" && Array.from({length: 12}, (_,i) => <path key={i}
        d={`M${(width*(i+1)/14+time*19)%width} ${43+(i%4)*12}l-4 8`} stroke="#647d8d" strokeOpacity=".55" strokeWidth="1.4" />)}
      {season === "monsoon" && a === "jump" && <g stroke="#647d8d" fill="none">
        <ellipse cx={x} cy="143" rx={8+12*Math.sin(Math.PI*p)} ry="3" /><path d={`M${x-10} 140l-5 -7m25 7l5 -7`} />
      </g>}
      {season === "autumn" && [0,1,2].map(i => <g key={i} transform={`translate(${width*(.2+i*.24)} 139)`}>
        <path d="M-5 0q5 7 10 0Z" fill="#bf8041" stroke={ink} /><path d="M0 -1q-4 -4 0 -9q4 5 0 9" fill="#edb84c" />
      </g>)}
      {season === "winter" && <g stroke="#b2b7b8" strokeWidth="2" opacity=".55">
        <path d={`M${width*.12} 42h32m${width*.24} 9h42m${width*.28} -20h35`} />
      </g>}
      {season === "spring" && [0,1,2,3].map(i => <g key={i} transform={`translate(${width*(.18+i*.22)} 138)`}>
        <path d="M0 5v-8" stroke={ink} /><circle cy="-5" r="3" fill={i%2 ? "#e593af" : lime} />
      </g>)}
      {(a === "fight" || a === "highfive") && <Character x={stop+(a === "highfive" ? 32 : 46)} y={104} p={opponentPose}
        season={season} shirt pants shoes mirror />}
      <ellipse cx={x} cy="143" rx={13-jumping*.13} ry="2.5" fill={ink} opacity=".16" />
      {season === "monsoon" && <g clipPath="url(#sx-puddles)" opacity=".38">
        <use href="#sx-actor" transform="translate(0 161.28) scale(1 -.12)" />
      </g>}
      {(a === "highfive" || a === "out") && <DeliveryBike x={a === "out" ? x : stop+65} time={time} riding={a === "out"} season={season} />}
      {a !== "out" && <g id="sx-actor" filter={running ? "url(#sx-motion)" : "url(#sx-shadow)"}>
        <Character x={x} y={y} p={actorPose} season={season} shirt={shirt} pants={pants} shoes={shoes} />
      </g>}
      {a === "shirt" && p < .78 && <g transform={`translate(${x+12*(1-p)} ${92-20*smooth(p/.78)})`}
        fill={lime} stroke={ink} strokeWidth="1.5">
        <path d="M-5 -9l-9 5 4 7 5 -3 -1 14h13v-14l5 3 4 -7 -10 -5q-5 5 -11 0Z" />
      </g>}
      {a === "pants" && p < .8 && <g transform={`translate(${x+10*(1-p)} ${104-7*smooth(p/.8)})`}
        fill="#343434" stroke={ink} strokeWidth="1.5"><path d="M-7 -10h14l1 25h-6L0 -1l-3 16h-6Z" /></g>}
      {a === "snack" && <Snack season={p < .5 ? season : "winter"} x={x+10} y={144+(y-144)*.58-21} />}
      {a === "highfive" && p > .35 && p < .75 && <g stroke={lime} strokeWidth="2.2" strokeLinecap="round" filter="url(#sx-glow)">
        <path d={`M${x+14} 110l-3 -4m6 3l2 -5m1 9l5 -2`} />
      </g>}
      {Array.from({length: 9}, (_,i) => <circle key={i} cx={(width*(i+1)/10+time*(2+i%3))%width}
        cy={25+(i*17)%91} r={i%2 ? .7 : 1.1} fill="#ffe4b6" opacity=".55" />)}
    </svg>
  </div>;
}
