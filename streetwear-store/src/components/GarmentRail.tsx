"use client";
import { useEffect, useRef } from "react";
import type { PointerEvent } from "react";
import { motion } from "framer-motion";
import { products, inr } from "@/data/products";
import GarmentViewer from "./GarmentViewer";

export default function GarmentRail({ active, setActive, open }: { active: number; setActive: (i: number) => void; open: () => void }) {
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = rail.current!;
    el.children[active]?.scrollIntoView({ inline: "center", block: "nearest" });
    const wheel = (e: WheelEvent) => {
      if (el.scrollWidth <= el.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault(); el.scrollLeft += e.deltaY;
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  function tilt(e: PointerEvent<HTMLButtonElement>) {
    if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - .5) * 2));
    const y = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - .5) * 2));
    e.currentTarget.style.setProperty("--tilt-x", `${-y * 2}deg`);
    e.currentTarget.style.setProperty("--tilt-y", `${x * 3}deg`);
    e.currentTarget.style.setProperty("--shift-x", `${x * 1}px`);
  }
  function untilt(e: PointerEvent<HTMLButtonElement>) {
    e.currentTarget.style.removeProperty("--tilt-x");
    e.currentTarget.style.removeProperty("--tilt-y");
    e.currentTarget.style.removeProperty("--shift-x");
  }
  const p = products[active];
  return (
    <section className="py-8">
      <div className="relative">
        <div className="absolute inset-x-0 top-6 h-2 bg-gradient-to-b from-neutral-300 via-neutral-500 to-neutral-700" />
        <div ref={rail} className="garment-rail relative flex snap-x snap-mandatory overflow-x-auto px-[20vw] pb-8 sm:px-8">
          {products.map((item, i) => (
            <button key={item.id} aria-label={item.name} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}
              onPointerMove={tilt} onPointerLeave={untilt} onPointerCancel={untilt}
              onClick={() => { setActive(i); open(); }}
              className="rail-piece w-[60vw] shrink-0 snap-center sm:w-auto sm:min-w-[180px] sm:flex-1">
              {/* hanger alag layer hai, sirf kapda lift hota hai */}
              <svg viewBox="0 0 100 50" className="mx-auto h-14 w-24" fill="none" stroke="#0A0A0A" strokeWidth="2">
                <path d="M50 28V20q10-4 6-12t-13-2M50 28 8 48h84Z" />
              </svg>
              <motion.div animate={{ y: i === active ? -2 : 2, scale: i === active ? 1.02 : 0.99, opacity: i === active ? 1 : 0.8 }} transition={{ duration: 0.55, ease: "easeOut" }} className="-mt-4 origin-top">
                <div className="home-garment-tilt">
                  <motion.div layoutId={`garment-${item.id}`} className="aspect-[6/7]"><GarmentViewer p={item} color={item.color} size="M" staticView /></motion.div>
                </div>
              </motion.div>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-6 text-center" aria-live="polite">
        <h1 className="font-display text-5xl uppercase sm:text-7xl">{p.name}</h1>
        <p className="mt-2 text-sm">{p.colorway}, {inr(p.price)}</p>
        <button onClick={open} className="mt-4 bg-ink px-6 py-3 text-xs text-white hover:bg-lime hover:text-ink">VIEW THE PIECE</button>
      </div>
    </section>
  );
}

