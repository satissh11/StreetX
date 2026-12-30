"use client";
import { useDeferredValue, useEffect, useRef, useState } from "react";
import type { CatalogProduct } from "@/data/catalog-model";
import { canCustomize, colorFields, designExtras, designOptions, designSummary, ingredients, initialDesign, materials, styles, swatches, woods, type CustomDesign } from "@/data/custom-design";
import { inr } from "@/data/products";
import { useBag } from "@/store/bag-context";
import StudioObject from "./StudioObject";

export default function CategoryDesigner({product:p, close}:{product:CatalogProduct;close:()=>void}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const category=canCustomize(p.category)?p.category:null;
  const [design,setDesign]=useState<CustomDesign>(()=>({...initialDesign(category??"shoes"),
    dimensions:p.category==="furniture"?{...p.dimensionsCm}:undefined}));
  const previewDesign=useDeferredValue(design);
  const sizes="sizeGuide" in p ? [...new Set(p.variants.map(v=>v.size))] : [];
  const [size,setSize]=useState(sizes[0]??"");
  const [date,setDate]=useState(p.category==="furniture"?p.availableDeliveryDates[0]??"":"");
  const [assembly,setAssembly]=useState(false);
  const {add,setOpen}=useBag();
  useEffect(()=>{const el=dialog.current;el?.showModal();return()=>el?.close();},[]);
  if(!category)return null;
  const variant=p.category==="food"?p.sku:"sizeGuide" in p?p.variants.find(v=>v.size===size)??p.variants[0]:p.variants[0];
  const base=variant.pricePaise/100;
  const price=base+designExtras(design)+(p.category==="furniture"&&assembly?p.assembly.pricePaise/100:0);
  const valid=variant.stock>0&&(category!=="food"||!!design.ingredients?.length)&&
    (category!=="furniture"||Object.values(design.dimensions??{}).every(n=>Number.isFinite(n)&&n>=10&&n<=250));
  function material(value:string) {
    setDesign(d=>({...d,material:value,colors:category==="furniture"?{...d.colors,"Finish tint":woods.find(w=>w.name===value)!.color}:d.colors}));
  }
  function order() {
    if(!valid)return;
    const extra=p.category==="furniture"?`${date}${assembly?" · Assembly":""}`:"";
    const summary=[designSummary(design),extra].filter(Boolean).join(" · ");
    const id=`${p.id}-custom-${encodeURIComponent(JSON.stringify({design,size,date,assembly}))}`;
    add({id,name:p.name.en,price,colorway:"Custom design",customDesign:summary,catalog:{category:p.category,delivery:p.delivery}},size||"Custom");
    close();setOpen(true);
  }
  return <dialog ref={dialog} className="category-designer" aria-label={`Create your own ${category}`} onCancel={close}>
    <div className="designer-head"><div><p className="market-kicker">STREETX STUDIO</p><h2>Create your own</h2></div><button onClick={close}>Close ×</button></div>
    <div className="designer-layout"><div><StudioObject category={category} name={p.name.en} design={previewDesign} interactive />
      <p className="designer-hint">Drag to rotate · Preview updates as you edit</p></div>
      <div className="designer-controls"><h3>{p.name.en}</h3>
        {sizes.length>0&&<label className="market-field">Size<select value={size} onChange={e=>setSize(e.target.value)}>{sizes.map(s=><option key={s}>{s}</option>)}</select></label>}
        {!!materials[category].length&&<label className="market-field">{category==="furniture"?"Wood type":"Material"}
          <select value={design.material} onChange={e=>material(e.target.value)}>{materials[category].map(m=><option key={m}>{m}</option>)}</select></label>}
        {!!styles[category].length&&<label className="market-field">Design style<select value={design.style} onChange={e=>setDesign(d=>({...d,style:e.target.value}))}>
          {styles[category].map(s=><option key={s}>{s}</option>)}</select></label>}
        {Object.entries(designOptions[category]).map(([field,values])=><label key={field} className="market-field">{field}
          <select value={design.details?.[field]??values[0]} onChange={e=>setDesign(d=>({...d,details:{...d.details,[field]:e.target.value}}))}>
            {values.map(v=><option key={v}>{v}</option>)}</select></label>)}
        {colorFields[category].map(field=><fieldset key={field} className="designer-field"><legend>{field}</legend><div className="designer-swatches">
          {[...swatches,...(category==="furniture"?woods.map(w=>({name:w.name,hex:w.color})):[])].map(s=><button key={s.name} type="button" title={s.name} aria-label={`${field} ${s.name}`}
            aria-pressed={design.colors[field]===s.hex} style={{background:s.hex}} onClick={()=>setDesign(d=>({...d,colors:{...d.colors,[field]:s.hex}}))} />)}
          <label className="designer-color-picker" title="Choose a custom colour">Custom<input type="color" value={design.colors[field]} onChange={e=>setDesign(d=>({...d,colors:{...d.colors,[field]:e.target.value}}))} /></label>
        </div></fieldset>)}
        {category==="food"&&<fieldset className="designer-field"><legend>Ingredients</legend>{ingredients.map(i=><label key={i.name} className="market-check">
          <input type="checkbox" checked={design.ingredients?.includes(i.name)??false} onChange={e=>setDesign(d=>({...d,ingredients:e.target.checked?[...(d.ingredients??[]),i.name]:(d.ingredients??[]).filter(n=>n!==i.name)}))} />
          {i.name} · +{inr(i.price)}</label>)}
          <p className="designer-hint">Vegetarian ingredients only</p></fieldset>}
        {category==="furniture"&&<fieldset className="designer-field"><legend>Dimensions · cm</legend><div className="admin-row">
          {(["width","depth","height"] as const).map(axis=><label key={axis} className="market-field">{axis}
            <input type="number" min={10} max={250} value={design.dimensions?.[axis]||""} onChange={e=>setDesign(d=>({...d,dimensions:{width:0,depth:0,height:0,...d.dimensions,[axis]:Number(e.target.value)}}))} /></label>)}
        </div><p className="designer-hint">Enter 10–250 cm per dimension.</p></fieldset>}
        <label className="market-field">{category==="food"?"Order note":category==="furniture"?"Engraving text":"Personalized text"}
          <input value={design.text??""} maxLength={16} placeholder={category==="food"?"e.g. less salt":"e.g. STREETX"}
            onChange={e=>setDesign(d=>({...d,text:e.target.value}))} /></label>
        <p className="designer-hint">{category==="food"?"This note is included in the bag.":"Text appears on the 3D preview and in your order."}</p>
        {p.category==="furniture"&&<><label className="market-field">Delivery date<select value={date} onChange={e=>setDate(e.target.value)}>{p.availableDeliveryDates.map(d=><option key={d}>{d}</option>)}</select></label>
          {p.assembly.available&&<label className="market-check"><input type="checkbox" checked={assembly} onChange={e=>setAssembly(e.target.checked)} />Assembly · +{inr(p.assembly.pricePaise/100)}</label>}</>}
        <p className="market-price">{inr(price)}</p><p className="designer-hint">Sample pricing · Base {inr(base)}{designExtras(design)?` + ${inr(designExtras(design))}`:""}</p>
        <button className="market-add" disabled={!valid} onClick={order}>ADD CUSTOM DESIGN TO BAG</button>
      </div></div>
  </dialog>;
}
