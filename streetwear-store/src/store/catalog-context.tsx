"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { CatalogProduct } from "@/data/catalog-model";
import { categories, sampleCatalog } from "@/data/sample-catalog";
import { validateCatalog } from "@/data/catalog-validate";
import { modelOperation } from "@/data/model-store";

const KEY = "streetx-demo-products-v1";
type Catalog = { products: CatalogProduct[]; addProduct: (product: CatalogProduct) => string | null; deleteProduct: (id: string) => void; attachModel: (id: string, file: File) => Promise<void>; removeModel: (id: string) => Promise<void> };
const Context = createContext<Catalog | null>(null);
const vegetarianOnly = (p: CatalogProduct) => p.category !== "food" ||
  (p.dietary === "veg" && p.addOns.every(a => a.dietary === "veg"));
export function CatalogProvider({ children }: { children: ReactNode }) {
  const [local, setLocal] = useState<CatalogProduct[]>([]);
  const [ready, setReady] = useState(false);
  const [hidden, setHidden] = useState<string[]>([]);
  const [models, setModels] = useState<Record<string,string>>({});
  useEffect(() => {
    try {
      setHidden(JSON.parse(localStorage.getItem(KEY + "-hidden") ?? "[]") as string[]);
      setModels(JSON.parse(localStorage.getItem(KEY + "-models") ?? "{}") as Record<string,string>);
      const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(saved) && !validateCatalog([...sampleCatalog, ...saved.filter(vegetarianOnly)], categories).length) setLocal(saved);
    } catch { /* Ignore incomplete demo data. */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      try { localStorage.setItem(KEY, JSON.stringify(local)); } catch { /* Storage may be unavailable. */ }
    }
  }, [local, ready]);
  function addProduct(product: CatalogProduct) {
    const errors = validateCatalog([...sampleCatalog, ...local.filter(vegetarianOnly), product], categories);
    if (errors.length) return errors[0];
    setLocal(old => [...old, product]); return null;
  }
  function deleteProduct(id: string) {
    if (models[id]) void removeModel(id).catch(() => {});
    const product = local.find(p => p.id === id);
    if (product?.modelKey) void modelOperation(product.modelKey, "delete").catch(() => {});
    if (product) setLocal(old => old.filter(p => p.id !== id));
    else setHidden(old => { const next = [...old, id]; localStorage.setItem(KEY + "-hidden", JSON.stringify(next)); return next; });
  }
  async function attachModel(id: string, file: File) {
    const key = "model-" + id;
    await modelOperation(key, "put", file);
    const next = { ...models, [id]: key };
    localStorage.setItem(KEY + "-models", JSON.stringify(next));
    setModels(next);
  }
  async function removeModel(id: string) {
    if (models[id]) await modelOperation(models[id], "delete");
    const next = { ...models }; delete next[id];
    localStorage.setItem(KEY + "-models", JSON.stringify(next)); setModels(next);
  }
  const products = [...sampleCatalog.filter(p => !hidden.includes(p.id)), ...local.filter(vegetarianOnly)]
    .map(p => models[p.id] ? { ...p, modelKey: models[p.id] } : p);
  return <Context.Provider value={{ products, addProduct, deleteProduct, attachModel, removeModel }}>{children}</Context.Provider>;
}
export function useCatalog() {
  const context = useContext(Context);
  if (!context) throw new Error("CatalogProvider is required");
  return context;
}
