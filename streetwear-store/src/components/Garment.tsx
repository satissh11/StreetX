import Fx from "./Fx";
import { Kind, Product } from "@/data/products";

const shapes: Record<Kind, string> = {
  tee: "M70 45 L100 35 Q120 55 140 35 L170 45 L225 90 L200 125 L175 108 L178 250 L62 250 L65 108 L40 125 L15 90Z",
  jersey: "M72 42 L100 34 L120 62 L140 34 L168 42 L215 80 L195 118 L172 105 L176 255 L64 255 L68 105 L45 118 L25 80Z",
  hoodie: "M75 55 Q80 12 120 12 Q160 12 165 55 L195 70 L228 225 L198 232 L175 130 L178 255 L62 255 L65 130 L42 232 L12 225 L45 70Z",
  jacket: "M75 40 L105 30 L120 48 L135 30 L165 40 L198 62 L225 230 L196 236 L176 120 L178 248 L62 248 L64 120 L44 236 L15 230 L42 62Z",
};

function Art({ p }: { p: Product }) {
  if (p.image) return <img src={p.image} alt={p.name} className="h-full w-full object-contain" />;
  return (
    <svg viewBox="0 0 240 280" role="img" aria-label={p.name} className="h-full w-full drop-shadow-xl">
      <path d={shapes[p.kind]} fill={p.color} stroke="#0A0A0A" strokeWidth="1.5" strokeLinejoin="round" />
      {p.kind === "jacket" && <path d="M120 48V248M78 170h25M137 170h25" stroke="#0A0A0A" strokeWidth="2" />}
      {p.kind === "hoodie" && <path d="M92 55Q120 90 148 55M85 225l12-45h46l12 45Z" fill="none" stroke="#0A0A0A" strokeWidth="2" />}
      <text x={p.kind === "jacket" ? 152 : 120} y="135" textAnchor="middle" fontSize={p.kind === "jersey" ? 54 : 18}
        fill={["#FFFFFF", "#C8FF00"].includes(p.color) ? "#0A0A0A" : "#FFFFFF"} style={{ fontFamily: "var(--display)" }}>
        {p.kind === "jersey" ? "04" : "StreetX"}
      </text>
    </svg>
  );
}

export default function Garment({ p, live, grade, off }: { p: Product; live?: boolean; grade?: boolean; off?: string }) {
  return <Fx src={p.image} live={live} grade={grade} off={off}><Art p={p} /></Fx>;
}
