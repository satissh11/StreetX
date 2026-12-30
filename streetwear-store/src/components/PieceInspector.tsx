"use client";
import { useEffect, useRef, useState } from "react";
import { products, inr, SIZES } from "@/data/products";
import { useBag } from "@/store/bag-context";
import GarmentViewer from "./GarmentViewer";
import PrintDesigner, { type PrintDesign } from "./PrintDesigner";
import { useWishlist } from "@/store/wishlist-context";

const palette = [
  { name: "Ink Black", hex: "#161616" },
  { name: "Chalk", hex: "#FFFFFF" },
  { name: "Neon Lime", hex: "#C8FF00" },
  { name: "Olive Drab", hex: "#59613F" },
  { name: "Cobalt", hex: "#1F45C4" },
  { name: "Oxblood", hex: "#5B1A22" },
];

export default function PieceInspector({ index, setIndex, onBack, initialStudio = false }: { index: number; setIndex: (i: number) => void; onBack: () => void; initialStudio?: boolean }) {
  const p = products[index];
  const {ids,toggle}=useWishlist();
  const { items, add, open, setOpen } = useBag();
  const [size, setSize] = useState("M");
  const [selection, setSelection] = useState<{ productId: string; hex: string } | null>(null);
  const [studioOpen, setStudioOpen] = useState(initialStudio);
  const studio = useRef<HTMLDialogElement>(null);
  const [designerOpen, setDesignerOpen] = useState(false);
  const [print, setPrint] = useState<{ productId: string; design: PrintDesign } | null>(null);
  const design = print?.productId === p.id ? print.design : undefined;
  const colors = [{ name: p.colorway, hex: p.color }, ...palette.filter(c => c.hex !== p.color)];
  const color = colors.find(c => selection?.productId === p.id && c.hex === selection.hex) ?? colors[0];
  const variant = color.hex === p.color ? p : { ...p, id: `${p.id}-${color.hex.slice(1)}`, color: color.hex, colorway: color.name };
  const configured = design ? { ...variant, id: `${variant.id}-print-${design.id}`, printDesign: design } : variant;
  const inBag = items.some(i => i.key === `${configured.id}-${size}`);
  const go = (by: number) => { setSelection(null); setPrint(null); setIndex((index + by + products.length) % products.length); };
  useEffect(() => {
    if (!studioOpen) return;
    const el = studio.current;
    el?.showModal();
    return () => el?.close();
  }, [studioOpen]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (open || designerOpen || studioOpen) return;
      if (e.key === "ArrowLeft") setIndex((index - 1 + products.length) % products.length);
      if (e.key === "ArrowRight") setIndex((index + 1) % products.length);
      if (e.key === "Escape") onBack();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [index, setIndex, open, onBack, designerOpen, studioOpen]);
  return (
    <section className="product-detail">
      <GarmentViewer key={p.id} p={configured} color={color.hex} size={size}
        onExpand={() => setStudioOpen(true)} suspended={studioOpen} />
      {studioOpen && <dialog ref={studio} className="studio-dialog" aria-label="Full screen garment studio"
        onCancel={() => setStudioOpen(false)} onClick={e => { if (e.target === e.currentTarget) setStudioOpen(false); }}>
        <div className="studio-header">
          <div><p className="studio-eyebrow">StreetX / PRODUCT STUDIO</p><h2>{p.name}</h2></div>
          <button onClick={() => setStudioOpen(false)} aria-label="Close studio">Close ×</button>
        </div>
        <div className="studio-view"><GarmentViewer p={configured} color={color.hex} size={size} /></div>
      </dialog>}
      <div>
        <h1 className="font-display text-4xl uppercase leading-none lg:text-5xl">{p.name}</h1>
        <button className="custom-design-link" aria-pressed={ids.includes(p.id)} onClick={()=>toggle(p.id)}>{ids.includes(p.id)?"♥ Saved":"♡ Save to wishlist"}</button>
        <p className="mt-3 text-xl">{inr(p.price)}</p>
        <div className="mt-4">
          <p className="text-sm" aria-live="polite">Color · {color.name}</p>
          <div role="group" aria-label="Color" className="mt-3 flex flex-wrap gap-3">
            {colors.map(c => <button key={c.hex} title={c.name} aria-label={c.name} aria-pressed={color.hex === c.hex}
              onClick={() => setSelection({ productId: p.id, hex: c.hex })}
              className={`h-9 w-9 rounded-full border border-ink ${color.hex === c.hex ? "swatch-selected" : ""}`}
              style={{ backgroundColor: c.hex }} />)}
          </div>
        </div>
        <div className="mt-4">
          <p className="text-sm" aria-live="polite">Size · {size}</p>
          <div role="group" aria-label="Size" className="mt-3 flex gap-2">
            {SIZES.map(s => <button key={s} aria-pressed={s === size} onClick={() => setSize(s)}
              className={`h-9 w-9 rounded-full border border-ink ${s === size ? "bg-ink text-white" : ""}`}>{s}</button>)}
          </div>
        </div>
        <div className="custom-print-box">
          <div><p className="font-display text-xl">CUSTOM PRINT</p><p className="text-xs">Create your own shirt artwork</p></div>
          <button onClick={() => setDesignerOpen(true)} className="border border-ink px-3 py-2 text-xs">{design ? "Change print" : "Design now"}</button>
          {design && <button onClick={() => setPrint(null)} className="text-xs underline">Remove print</button>}
        </div>
        {designerOpen && <PrintDesigner product={variant} color={color.hex} size={size} initialDesign={design} onClose={() => setDesignerOpen(false)} onApply={d => { setPrint({ productId: p.id, design: d }); setDesignerOpen(false); }} />}
        <button onClick={() => inBag ? setOpen(true) : add(configured, size)}
          className={`mt-4 w-full border border-ink py-2.5 font-display text-xl ${inBag ? "bg-ink text-lime" : "bg-lime"}`}>
          {inBag ? "IN THE BAG" : "ADD TO BAG"}
        </button>
        <div className="mt-4 flex justify-between text-xs">
          <button onClick={() => go(-1)} className="underline">Previous piece</button>
          <button onClick={() => go(1)} className="underline">Next piece</button>
        </div>
      </div>
    </section>
  );
}
