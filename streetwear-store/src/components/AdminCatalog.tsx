"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { categories } from "@/data/sample-catalog";
import type { CatalogProduct, CategoryId, Colour, ISODate, SizeGuide, WeightUnit } from "@/data/catalog-model";
import { useCatalog } from "@/store/catalog-context";
import StudioObject from "./StudioObject";
import GarmentViewer from "./GarmentViewer";
import PhotoModelViewer from "./PhotoModelViewer";
import UploadedModel from "./UploadedModel";
import { preparePhoto, downloadPhotoGlb } from "@/data/photo-model";

const localized = (en: string, hi: string) => ({ en, hi });
export default function AdminCatalog() {
  const { products, addProduct, deleteProduct, attachModel, removeModel } = useCatalog();
  const [model, setModel] = useState<File | null>(null);
  const [previewKey, setPreviewKey] = useState("");
  const [busy, setBusy] = useState(false);
  async function chooseModel(file?: File) {
    setModel(null); setPreviewKey(""); setMessage("");
    if (!file) return;
    const header = new Uint8Array(await file.slice(0, 4).arrayBuffer());
    if (!file.name.toLowerCase().endsWith(".glb") || file.size > 50*1024*1024 ||
        String.fromCharCode(...header) !== "glTF") { setMessage("Choose a valid GLB under 50 MB."); return; }
    setModel(file);
  }
  const [category, setCategory] = useState<CategoryId>("clothing");
  const [message, setMessage] = useState("");
  const [image, setImage] = useState("");
  const [draft,setDraft]=useState({name:"",price:"",stock:""});
  const sized = ["clothing","shoes","belts","caps"].includes(category);
  const weighted = category === "grocery" || category === "produce";
  async function photo(file?: File) {
    setImage("");
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 5*1024*1024) { setMessage("Choose an image under 5 MB."); return; }
    try {
      setImage(await preparePhoto(file));
    } catch { setMessage("Could not read the image."); }
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const formElement = e.currentTarget; setMessage("");
    const form = new FormData(e.currentTarget);
    const field = (key: string) => String(form.get(key) ?? "").trim();
    const number = (key: string) => Number(field(key));
    const paise = Math.round(number("price")*100), stock = number("stock");
    if (!field("name") || !field("hi") || !Number.isSafeInteger(paise) || paise < 0 || !Number.isSafeInteger(stock) || stock < 0) {
      setMessage("Enter valid names, price and stock."); return;
    }
    const id = `demo-${crypto.randomUUID()}`;
    const base = { id, name: localized(field("name"),field("hi")),
      description: localized(field("description") || "Demo product",field("descriptionHi") || "नमूना उत्पाद"),
      currency: "INR" as const, isSample: true, imageUrl: image || undefined, photoModel: !!image };
    const sku = { sku: id, pricePaise: paise, stock };
    let product: CatalogProduct;
    if (sized) {
      const sizes = field("sizes").split(",").map(s=>s.trim()).filter(Boolean);
      const colours: Colour[] = field("colours").split(",").map((part,i) => {
        const [name,hex] = part.split(":").map(s=>s.trim());
        return { id: String(i), name: localized(name,name), hex: hex ?? "" };
      });
      const rows = field("ranges").split(",").map(part => {
        const [size,range] = part.split(":"); const [min,max] = (range ?? "").split("-").map(Number);
        return { size: size.trim(), minCm: min, maxCm: max };
      });
      if (!sizes.length || colours.some(c=> !c.name.en || !/^#[0-9a-f]{6}$/i.test(c.hex)) ||
          rows.some(r=> !Number.isFinite(r.minCm) || !Number.isFinite(r.maxCm)) ||
          sizes.some(s=> !rows.some(r=>r.size === s))) { setMessage("Check sizes, colour hex codes and size ranges."); return; }
      const measurement: SizeGuide["measurement"] = category === "shoes" ? "footLength" :
        category === "belts" ? "waist" : category === "caps" ? "head" : "chest";
      product = { ...base, category: category as "clothing"|"shoes"|"belts"|"caps", delivery: "standard",
        sizeGuide: { measurement, instructions: localized("Measure in centimetres.", "सेंटीमीटर में मापें।"), rows },
        variants: colours.flatMap(c=>sizes.map(size=>({ ...sku, sku: `${id}-${c.id}-${size}`, size, colour: c }))) };
    } else if (weighted) {
      const units = field("units").split(",").map(s=>s.trim()) as WeightUnit[];
      if (!units.length || units.some(u=>!["250g","500g","1kg"].includes(u)) || !field("expiry")) {
        setMessage("Use 250g, 500g or 1kg and enter an expiry date."); return;
      }
      product = { ...base, category: category as "grocery"|"produce", delivery: "fresh",
        variants: units.map(unit=>({ ...sku, sku: `${id}-${unit}`, unit, expiryDate: field("expiry") as ISODate })) };
    } else if (category === "food") {
      product = { ...base, category, delivery: "food-fast", sku, dietary:"veg", prepMinutes: number("prep"), addOns: [] };
    } else {
      product = { ...base, category: "furniture", delivery: "scheduled", variants: [sku],
        dimensionsCm: { width: number("width"), depth: number("depth"), height: number("height") },
        material: localized(field("material"),field("materialHi") || field("material")),
        availableDeliveryDates: [field("date") as ISODate],
        assembly: { available: form.has("assembly"), pricePaise: Math.round(number("assemblyPrice")*100) } };
    }
    const error = addProduct(product);
    if (error) { setMessage(error); return; }
    if (model) {
      try { await attachModel(id, model); }
      catch { setMessage("Product added, but model storage failed. Attach it from the catalog below."); return; }
    }
    setMessage("Product added to the local demo catalog.");
    formElement.reset(); setImage(""); setModel(null); setPreviewKey(""); setDraft({name:"",price:"",stock:""});
  }
  const input = (label: string, name: string, type = "text", value = "", required = true) =>
    <label className="market-field">{label}<input name={name} type={type} defaultValue={value}
      required={required} min={type === "number" ? "0" : undefined} step={name === "price" || name === "assemblyPrice" ? ".01" : undefined} /></label>;
  return <main className="admin-catalog admin-studio">
    <div className="market-atmosphere" aria-hidden="true"><i/><i/><b/></div>
    <div className="admin-heading"><div><p className="market-kicker">STREETX MARKET</p><h1>Product admin</h1></div><Link href="/">← Storefront</Link></div>
    <p className="admin-note">Local demo only. Products are saved in this browser and marked as samples.</p>
    <div className="admin-workspace"><form onSubmit={submit} onChange={e=>{const f=new FormData(e.currentTarget);setDraft({name:String(f.get("name")??""),price:String(f.get("price")??""),stock:String(f.get("stock")??"")});}}>
      <h2 className="admin-section-title">01 · Product details</h2>
      <label className="market-field">Category<select value={category} onChange={e=>{setCategory(e.target.value as CategoryId);setMessage("");setImage("");}}>
        {categories.map(c=><option key={c.id} value={c.id}>{c.label.en}</option>)}
      </select></label>
      {input("Product name · English","name")}{input("Product name · Hindi","hi")}
      {input("Description · English","description","text","",false)}{input("Description · Hindi","descriptionHi","text","",false)}
      <div className="admin-row">{input("Price · ₹","price","number")}{input("Stock per option","stock","number")}</div>
      <h2 className="admin-section-title">02 · Category options</h2>
      {sized && <>
        {input("Sizes (comma separated)","sizes","text","S,M,L")}
        {input("Colours (Name:#hex, Name:#hex)","colours","text","Black:#161616,Lime:#C8FF00")}
        {input("Size ranges (S:86-94,M:95-102,L:103-110)","ranges","text","S:86-94,M:95-102,L:103-110")}
      </>}
      {weighted && <>{input("Weight units","units","text","250g,500g,1kg")}{input("Expiry date","expiry","date")}</>}
      {category === "food" && <>
        <p className="designer-hint">🟢 Vegetarian food only</p>
        {input("Prep time · minutes","prep","number","15")}
      </>}
      {category === "furniture" && <>
        <div className="admin-row">{input("Width · cm","width","number")}{input("Depth · cm","depth","number")}{input("Height · cm","height","number")}</div>
        {input("Material","material")}{input("Material · Hindi","materialHi","text","",false)}
        {input("Delivery date","date","date")}
        <label className="market-check"><input name="assembly" type="checkbox" /> Assembly available</label>
        {input("Assembly price · ₹","assemblyPrice","number","0")}
      </>}
      <h2 className="admin-section-title">03 · Media</h2>
      <label className="market-field">Actual 3D model · GLB (up to 50 MB)<input type="file" accept=".glb,model/gltf-binary" key={"model"+category} onChange={e=>void chooseModel(e.target.files?.[0])} /></label>
      <label className="market-field">Product photo · generate 3D showcase<input type="file" accept="image/*" key={category} onChange={e=>void photo(e.target.files?.[0])} /></label>
      <p className="designer-hint">Use a clear product photo on a plain background. The generated model is a shallow photo-based preview.</p>
      <button className="market-add" type="submit">ADD SAMPLE PRODUCT</button>
      {message && <p role="status">{message}</p>}
    </form><aside className="admin-live-preview"><p className="market-kicker">LIVE STUDIO</p><h2>Product preview</h2>
      {image?<PhotoModelViewer image={image} name={draft.name||"Uploaded product"} />:
        category==="clothing"?<GarmentViewer p={{id:"admin-preview",name:draft.name||"Clothing preview",price:0,colorway:"Ink",color:"#292b30",kind:"tee"}} color="#292b30" size="M" />:
          <StudioObject category={category} name={categories.find(c=>c.id===category)!.label.en} interactive />}
      <div className="admin-preview-info"><strong>{draft.name||"Untitled product"}</strong><p>{categories.find(c=>c.id===category)!.label.en}</p>
        <p>{draft.price?`₹${Number(draft.price).toLocaleString("en-IN")}`:"Price pending"} · {draft.stock||"0"} stock</p></div>
      <p className="designer-hint">Preview updates as you enter details. Upload a photo to replace the sample 3D preview.</p>
      {model && <p className="designer-hint">GLB selected. Save the product to view its actual model in the catalog.</p>}
      {image&&<button type="button" className="market-add" onClick={()=>void downloadPhotoGlb(image,draft.name||"streetx-model").catch(()=>setMessage("Could not export this photo."))}>DOWNLOAD SHOWCASE GLB</button>}
    </aside></div>
    <h2>Catalog · {products.length} products</h2>
    <ul className="admin-list">{products.map(p=><li key={p.id}><span>{p.name.en}</span><small>{p.category}</small>
      <label className="market-field">Attach / replace GLB<input type="file" accept=".glb,model/gltf-binary" disabled={busy} onChange={async e=>{
        const input=e.currentTarget, file=input.files?.[0]; if (!file) return;
        const header=new Uint8Array(await file.slice(0,4).arrayBuffer());
        if (!file.name.toLowerCase().endsWith(".glb") || file.size>50*1024*1024 || String.fromCharCode(...header)!=="glTF") { setMessage("Choose a valid GLB under 50 MB."); input.value=""; return; }
        setBusy(true); try { await attachModel(p.id,file); setMessage("3D model attached to "+p.name.en); }
        catch { setMessage("Could not store model."); } finally { setBusy(false); input.value=""; }
      }}/></label>
      {p.modelKey && <button onClick={()=>void removeModel(p.id).catch(()=>setMessage("Could not remove model."))}>Remove model</button>}
      <button onClick={()=>{if (confirm("Delete "+p.name.en+" from this local catalog?")) deleteProduct(p.id);}}>Delete product</button>
    </li>)}</ul>
  </main>;
}
