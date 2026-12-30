"use client";
import { useEffect, useId, useRef, useState } from "react";
import { categories } from "@/data/sample-catalog";
import type { CatalogProduct, CategoryId, Sku, SizedVariant, WeightedVariant } from "@/data/catalog-model";
import { useBag } from "@/store/bag-context";
import { inr } from "@/data/products";
import { useCatalog } from "@/store/catalog-context";
import Link from "next/link";
import StudioObject, { StudioThumbnail } from "./StudioObject";
import CategoryDesigner from "./CategoryDesigner";
import { canCustomize } from "@/data/custom-design";
import PhotoModelViewer from "./PhotoModelViewer";
import UploadedModel from "./UploadedModel";
import { useWishlist } from "@/store/wishlist-context";
function isSized(v: Sku): v is SizedVariant { return "size" in v && "colour" in v; }
function isWeighted(v: Sku): v is WeightedVariant { return "unit" in v && "expiryDate" in v; }

export function MarketArt({ category }: { category: CategoryId }) {
  const id = useId().replace(/:/g, "");
  const fill = `url(#${id})`;
  return <svg viewBox="0 0 120 76" className="market-art" aria-hidden="true">
    <defs><linearGradient id={id} x1="0" y1="0" x2=".8" y2="1">
      <stop stopColor="#e1ff72" /><stop offset=".5" stopColor="#c8ff00" /><stop offset="1" stopColor="#87a900" />
    </linearGradient></defs>
    <ellipse cx="60" cy="66" rx="39" ry="4" fill="#0a0a0a" opacity=".13" />
    <g stroke="#0a0a0a" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      {category === "clothing" && <path d="M39 17l13 -4q8 10 16 0l13 4 19 15 -10 13 -11 -7 2 25H39l2 -25 -11 7 -10 -13Z" fill={fill} />}
      {category === "shoes" && <><path d="M24 40l8 -19 16 4 12 13 25 5q13 3 13 13H23Z" fill={fill} />
        <path d="M23 56h75v6H23Z M49 29l-7 6m13 -1l-7 6m13 -1l-7 5" fill="#f4f1e8" /></>}
      {category === "belts" && <><path d="M22 39q34 -23 72 -5l-3 14q-35 -14 -65 7Z" fill="#a88b62" />
        <rect x="24" y="34" width="24" height="19" rx="3" fill={fill} /><path d="M29 39h14v9H29Z M36 44h9" fill="none" /></>}
      {category === "caps" && <><path d="M29 45q1 -29 30 -30 28 0 29 30Z" fill={fill} />
        <path d="M30 45q34 -8 60 0l15 9q-34 8 -64 -4Z" fill="#a7ce00" /><path d="M58 16q-10 13 -9 27" fill="none" /></>}
      {category === "food" && <><path d="M24 38q3 24 36 25 32 -1 36 -25Z" fill={fill} />
        <ellipse cx="60" cy="38" rx="36" ry="10" fill="#e5ad63" /><path d="M37 35l10 4 8 -6 12 6 12 -5m-25 -7q-5 -5 0 -10m12 10q-5 -5 0 -10" fill="none" /></>}
      {category === "grocery" && <><path d="M37 22h46l-3 40H40Z" fill={fill} />
        <rect x="34" y="15" width="52" height="9" rx="3" fill="#0a0a0a" /><path d="M41 35h38v15H41Z" fill="#f5f1e7" /></>}
      {category === "produce" && <><circle cx="49" cy="43" r="19" fill="#e57343" /><circle cx="74" cy="46" r="16" fill={fill} />
        <path d="M49 25l-9 -5 9 2 6 -7 -1 9 8 1 -13 3 M74 31l-6 -4 7 1 5 -5 -1 8" fill="#719536" /></>}
      {category === "furniture" && <><path d="M37 17h39v26H37Z" fill="#ae865a" />
        <path d="M33 42h46l9 8H40Z" fill={fill} /><path d="M40 50l-3 14m43 -14l4 14M38 42l-3 20m42 -20l4 19" fill="none" strokeWidth="3" /></>}
    </g>
  </svg>;
}

export function MarketCategories({ active, onChange }: { active: CategoryId | null; onChange: (id: CategoryId) => void }) {
  return <section className="market-nav-wrap" aria-label="Shop categories">
    <div className="market-heading"><div><p className="market-kicker">STREETX MARKET</p><h1>Shop by category</h1></div>
      <Link href="/admin" className="admin-link">Product admin ↗</Link></div>
    <nav className="market-categories">
      {categories.map(c => <button key={c.id} className={`market-category category-${c.id}${active===c.id?" selected":""}`}
        aria-pressed={active === c.id} onClick={() => onChange(c.id)}>
        {c.id === "clothing" ? <MarketArt category={c.id} /> :
          <StudioThumbnail category={c.id} name={c.label.en} fallback={<MarketArt category={c.id} />} />}
        <span>{c.label.en}</span>
      </button>)}
    </nav>
  </section>;
}

function ProductDialog({ product: p, close, customize }: { product: CatalogProduct; close: () => void; customize: () => void }) {
  const {ids,toggle}=useWishlist();
  const dialog = useRef<HTMLDialogElement>(null);
  const variants = p.category === "food" ? [p.sku] : p.variants;
  const [sku, setSku] = useState(variants[0].sku);
  const [addons, setAddons] = useState<string[]>([]);
  const [assembly, setAssembly] = useState(false);
  const [date, setDate] = useState(p.category === "furniture" ? p.availableDeliveryDates[0] ?? "" : "");
  const { items, add, change, setOpen } = useBag();
  useEffect(() => { const el = dialog.current; el?.showModal(); return () => el?.close(); }, []);
  const chosen = variants.find(v => v.sku === sku) ?? variants[0];
  const sized = "sizeGuide" in p ? p : null;
  const sv = sized?.variants.find(v => v.sku === sku);
  const weighted = isWeighted(chosen) ? chosen : null;
  const extras = p.category === "food" ? p.addOns.filter(a => addons.includes(a.id)) : [];
  const price = chosen.pricePaise + extras.reduce((sum, a) => sum+a.pricePaise, 0) +
    (p.category === "furniture" && assembly ? p.assembly.pricePaise : 0);
  const option = sv ? `${sv.size} · ${sv.colour.name.en}` : weighted ? weighted.unit :
    p.category === "furniture" ? date : "Standard portion";
  const suffix = [...addons].sort().join("-") + (assembly ? "-assembly" : "") + (date ? "-"+date : "");
  const id = `${p.id}-${sku}-${suffix}`;
  function putInBag() {
    const key = `${id}-${option}`, existing = items.find(i => i.key === key);
    if (existing) change(key, 1);
    else add({ id, name: p.name.en, price: price/100, colorway: extras.map(a => a.name.en).join(", ") || "Sample",
      catalog: { category: p.category, delivery: p.delivery } }, option);
    close(); setOpen(true);
  }
  return <dialog ref={dialog} className="market-dialog" onCancel={close} aria-label={p.name.en}>
    <div className="market-dialog-top"><span className="sample-pill">Sample product</span>
      <button onClick={()=>toggle(p.id)} aria-pressed={ids.includes(p.id)}>{ids.includes(p.id)?"♥ Saved":"♡ Save"}</button><button onClick={close}>Close ×</button></div>
    {p.modelKey ? <UploadedModel modelKey={p.modelKey} name={p.name.en} /> :
      p.imageUrl && p.photoModel ? <PhotoModelViewer image={p.imageUrl} name={p.name.en} /> :
      p.imageUrl ? <img className="market-photo" src={p.imageUrl} alt="" /> : <StudioObject category={p.category} name={p.name.en} interactive />}
    <h2>{p.name.en}</h2><p className="text-sm">{p.description.en}</p>
    <p className="market-price">{inr(price/100)}</p>
    <label className="market-field">Option
      <select value={sku} onChange={e => setSku(e.target.value)}>
        {variants.map(v => <option key={v.sku} value={v.sku}>
          {isSized(v) ? `${v.size} · ${v.colour.name.en}` : isWeighted(v) ? v.unit : v.sku}
        </option>)}
      </select>
    </label>
    <p className="text-xs">Stock: {chosen.stock}</p>
    {sized && <details className="market-guide"><summary>Size guide</summary>
      <p>{sized.sizeGuide.instructions.en}</p>
      {sized.sizeGuide.rows.map(r => <p key={r.size}>{r.size} · {r.minCm}–{r.maxCm} cm</p>)}
    </details>}
    {weighted && <p className="text-xs">Expiry: {weighted.expiryDate}</p>}
    {p.category === "food" && <>
      <p className="text-sm">{p.dietary === "veg" ? "🟢 Veg" : "🔴 Non-veg"} · {p.prepMinutes} min prep</p>
      {p.addOns.map(a => <label key={a.id} className="market-check"><input type="checkbox" checked={addons.includes(a.id)}
        onChange={e => setAddons(old => e.target.checked ? [...old, a.id] : old.filter(id => id !== a.id))} />
        {a.name.en} · {inr(a.pricePaise/100)}</label>)}
    </>}
    {p.category === "furniture" && <>
      <p className="text-sm">{p.material.en} · {p.dimensionsCm.width} × {p.dimensionsCm.depth} × {p.dimensionsCm.height} cm</p>
      <label className="market-field">Delivery date<select value={date} onChange={e => setDate(e.target.value)}>
        {p.availableDeliveryDates.map(d => <option key={d}>{d}</option>)}
      </select></label>
      {p.assembly.available && <label className="market-check"><input type="checkbox" checked={assembly}
        onChange={e => setAssembly(e.target.checked)} /> Assembly · {inr(p.assembly.pricePaise/100)}</label>}
    </>}
    {canCustomize(p.category)&&<button className="custom-design-link" onClick={customize}>✧ Create your own</button>}
    <button className="market-add" onClick={putInBag} disabled={!chosen.stock}>ADD TO BAG</button>
  </dialog>;
}

export function MarketShelf({ category, onlyAdded = false, initialProductId }: { category: CategoryId; onlyAdded?: boolean; initialProductId?: string|null }) {
  const { products } = useCatalog();
  const [selected, setSelected] = useState<CatalogProduct | null>(()=>products.find(p=>p.id===initialProductId&&p.category===category)??null);
  const [designProduct,setDesignProduct] = useState<CatalogProduct|null>(null);
  const [active, setActive] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const meta = categories.find(c => c.id === category)!;
  const items = products.filter(p => p.category === category && (!onlyAdded || p.id.startsWith("demo-")));
  if (!items.length) return null;
  const current = items[Math.min(active, items.length-1)];
  const priceOf = (p: CatalogProduct) => p.category === "food" ? p.sku.pricePaise : Math.min(...p.variants.map(v => v.pricePaise));
  return <section className={`market-shelf display-${meta.display}`}>
    <div className="market-shelf-heading"><div><p className="market-kicker">STREETX MARKET</p><h2>{meta.label.en}</h2></div>
      <span className="sample-pill">Sample products</span></div>
    <div className="market-rail-line" />
    <div ref={rail} className="market-selection-rail">
      {items.map((p, i) => <button key={p.id} className={`market-selection-piece ${i === active ? "is-active" : ""}`}
        aria-label={p.name.en} aria-pressed={i === active} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}
        onClick={() => { setActive(i); setSelected(p); }}>
        {p.modelKey && i===active ? <UploadedModel modelKey={p.modelKey} name={p.name.en} /> :
          p.imageUrl && !p.modelKey ? <img className="market-photo" src={p.imageUrl} alt="" loading="lazy" /> : <StudioObject category={p.category} name={p.name.en} animate={i===active} />}
      </button>)}
    </div>
    <div className="market-selection-info" aria-live="polite">
      <h3>{current.name.en}</h3><p>{inr(priceOf(current)/100)}</p>
      <button onClick={() => setSelected(current)}>VIEW THE PIECE</button>
      {canCustomize(category)&&<button className="custom-design-link" onClick={()=>setDesignProduct(current)}>✧ Create your own</button>}
    </div>
    {selected && <ProductDialog key={selected.id} product={selected} close={() => setSelected(null)}
      customize={()=>{setDesignProduct(selected);setSelected(null);}} />}
    {designProduct&&<CategoryDesigner key={designProduct.id} product={designProduct} close={()=>setDesignProduct(null)} />}
  </section>;
}
