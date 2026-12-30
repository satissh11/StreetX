"use client";
import { useEffect, useRef, useState } from "react";
import type { Product, PrintDesign, PrintLayer } from "@/data/products";
export type { PrintDesign } from "@/data/products";
import GarmentViewer from "./GarmentViewer";
import { shapes } from "./cloth-mesh";
import type { Kind } from "@/data/products";

type Side = "front" | "back";
type Layers = Record<Side, PrintLayer[]>;
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
function textLayer(text = "YOUR PRINT"): PrintLayer {
  return { id: uid(), type: "text", text, image: "", color: "#ffffff", font: "Impact",
    scale: 45, x: 50, y: 44, rotation: 0, opacity: 100 };
}
function imageLayer(image: string): PrintLayer {
  return { ...textLayer(""), type: "image", image };
}
function initialLayers(design?: PrintDesign): Layers {
  if (design?.layers) return structuredClone(design.layers);
  if (design) {
    const front = { ...imageLayer(design.png), scale: design.fullCanvas ? 100 : 42,
      x: 50, y: design.fullCanvas ? 50 : 44 };
    const back = design.backPng ? [{ ...imageLayer(design.backPng), scale: 100, x: 50, y: 50 }] : [];
    return { front: [front], back };
  }
  return { front: [textLayer()], back: [] };
}
async function loadImage(src: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}
async function renderSide(layers: PrintLayer[], width: number, kind: Kind): Promise<string> {
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = Math.round(width * 280 / 240);
  const c = canvas.getContext("2d")!;
  const w = canvas.width, h = canvas.height;
  c.save();
  c.scale(w / 240, h / 280);
  c.clip(new Path2D(shapes[kind]));
  c.setTransform(1, 0, 0, 1, 0, 0);
  for (const layer of layers) {
    const image = layer.type === "image" && layer.image ? await loadImage(layer.image) : null;
    c.save();
    c.translate(w * layer.x / 100, h * layer.y / 100);
    c.rotate(layer.rotation * Math.PI / 180);
    c.globalAlpha = layer.opacity / 100;
    const maxW = w * layer.scale / 100, maxH = h * layer.scale / 100;
    if (image) {
      const ratio = Math.min(maxW / image.width, maxH / image.height);
      const iw = image.width * ratio, ih = image.height * ratio;
      c.drawImage(image, -iw / 2, -ih / 2, iw, ih);
    } else if (layer.type === "text" && layer.text.trim()) {
      let fontSize = maxH * .38;
      c.font = `bold ${fontSize}px "${layer.font}", sans-serif`;
      while (c.measureText(layer.text).width > maxW && fontSize > 4) {
        fontSize -= 1;
        c.font = `bold ${fontSize}px "${layer.font}", sans-serif`;
      }
      c.fillStyle = layer.color; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(layer.text, 0, 0);
    }
    c.restore();
  }
  c.restore();
  return canvas.toDataURL("image/png");
}

export default function PrintDesigner({ onApply, onClose, product, color, size, initialDesign }: {
  onApply: (design: PrintDesign) => void; onClose: () => void; product: Product;
  color: string; size: string; initialDesign?: PrintDesign;
}) {
  const [layers, setLayers] = useState<Layers>(() => initialLayers(initialDesign));
  const [side, setSide] = useState<Side>("front");
  const [selected, setSelected] = useState<string | null>(() => initialDesign?.layers?.front.at(-1)?.id ?? null);
  const [preview, setPreview] = useState<{ png: string; backPng: string } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const revision = useRef(0);
  const active = layers[side].find(l => l.id === selected) ?? layers[side].at(-1);
  useEffect(() => {
    const el = dialog.current; el?.showModal();
    return () => el?.close();
  }, []);
  useEffect(() => {
    const id = ++revision.current;
    const timer = window.setTimeout(() => {
      Promise.all([renderSide(layers.front, 480, product.kind), renderSide(layers.back, 480, product.kind)])
        .then(([png, backPng]) => { if (id === revision.current) setPreview({ png, backPng }); })
        .catch(() => setError("Could not load artwork."));
    }, 100);
    return () => { window.clearTimeout(timer); revision.current++; };
  }, [layers, product.kind]);
  function add(layer: PrintLayer, target: Side = side) {
    setLayers(old => ({ ...old, [target]: [...old[target], layer] }));
    setSelected(layer.id);
  }
  function update(patch: Partial<PrintLayer>) {
    if (!active) return;
    setLayers(old => ({ ...old, [side]: old[side].map(l => l.id === active.id ? { ...l, ...patch } : l) }));
  }
  function remove() {
    if (!active) return;
    setLayers(old => ({ ...old, [side]: old[side].filter(l => l.id !== active.id) }));
    setSelected(null);
  }
  function reorder(by: number) {
    if (!active) return;
    setLayers(old => {
      const list = [...old[side]], i = list.findIndex(l => l.id === active.id), j = i + by;
      if (j < 0 || j >= list.length) return old;
      [list[i], list[j]] = [list[j], list[i]];
      return { ...old, [side]: list };
    });
  }
  async function upload(file?: File) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Choose a PNG, JPG or WebP up to 5 MB."); return;
    }
    const target = side;
    try {
      const src = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(file);
      });
      await loadImage(src); add(imageLayer(src), target); setError("");
    } catch { setError("Could not read artwork."); }
  }
  async function apply() {
    setBusy(true); setError("");
    try {
      const [png, backPng] = await Promise.all([renderSide(layers.front, 1200, product.kind), renderSide(layers.back, 1200, product.kind)]);
      onApply({ id: uid(), png, backPng, fullCanvas: true, layers });
    } catch { setError("Could not prepare the print."); }
    finally { setBusy(false); }
  }
  return <dialog ref={dialog} onCancel={onClose} className="print-dialog" aria-labelledby="print-title">
    <div className="flex items-center justify-between gap-4">
      <h2 id="print-title" className="font-display text-3xl">CUSTOM PRINT</h2>
      <button onClick={onClose} className="underline">Close</button>
    </div>
    <div className="print-grid">
      <div>
        <div role="group" aria-label="Garment side" className="mb-2 flex gap-2">
          {(["front", "back"] as const).map(s => <button key={s} aria-pressed={side === s}
            className={`border border-ink px-4 py-1 text-xs uppercase ${side === s ? "bg-ink text-white" : ""}`}
            onClick={() => { setSide(s); setSelected(null); }}>{s}</button>)}
        </div>
        <GarmentViewer p={preview ? { ...product, printDesign: { id: "live", ...preview, fullCanvas: true } } : product}
          color={color} size={size} autoRotate={false} viewSide={side} />
        <p className="mt-2 text-xs">Live preview · drag to inspect</p>
      </div>
      <div className="print-fields">
        <div className="flex flex-wrap gap-2">
          <button className="border border-ink px-2 py-1" onClick={() => add(textLayer("Text"))}>+ Text</button>
          <label className="cursor-pointer border border-ink px-2 py-1">+ Image
            <input className="sr-only" type="file" accept="image/png,image/jpeg,image/webp"
              onChange={e => { void upload(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
        </div>
        <div className="print-layers" role="group" aria-label="Print layers">
          {layers[side].map((l, i) => <button key={l.id} onClick={() => setSelected(l.id)}
            aria-pressed={active?.id === l.id} className={active?.id === l.id ? "layer-active" : ""}>
            {i+1}. {l.type === "image" ? "Artwork" : l.text || "Text"}
          </button>)}
          {!layers[side].length && <p className="text-xs">No layers on this side.</p>}
        </div>
        {active && <>
          {active.type === "text" && <>
            <label>Print text<input value={active.text} maxLength={80} onChange={e => update({ text: e.target.value })} /></label>
            <label>Font<select value={active.font} onChange={e => update({ font: e.target.value })}>
              <option value="Impact">Bold display</option><option value="Arial">Arial</option>
              <option value="Georgia">Georgia</option><option value="Courier New">Monospace</option>
            </select></label>
            <label>Text color<input type="color" value={active.color} onChange={e => update({ color: e.target.value })} /></label>
          </>}
          {([["scale","Size",5,150],["x","Horizontal",0,100],["y","Vertical",0,100],
            ["rotation","Rotation",-180,180],["opacity","Opacity",5,100]] as const).map(([key,label,min,max]) =>
            <label key={key}>{label} · {active[key]}<input type="range" min={min} max={max} value={active[key]}
              onChange={e => update({ [key]: Number(e.target.value) })} /></label>)}
          <div className="flex gap-3 text-xs">
            <button onClick={() => reorder(-1)} className="underline">Send back</button>
            <button onClick={() => reorder(1)} className="underline">Bring forward</button>
            <button onClick={remove} className="underline">Remove</button>
          </div>
        </>}
      </div>
    </div>
    {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    <button onClick={apply} disabled={busy} className="mt-4 w-full bg-lime py-3 font-display text-xl disabled:opacity-50">
      APPLY FRONT &amp; BACK
    </button>
  </dialog>;
}
