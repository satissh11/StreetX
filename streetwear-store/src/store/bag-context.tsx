"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import type { Product } from "@/data/products";
import type { CategoryId, DeliveryType } from "@/data/catalog-model";
import BagFlight, { type Flight } from "@/components/BagFlight";

export type BagProduct = Pick<Product, "id"|"name"|"price"|"colorway"|"printDesign"> & {
  catalog?: { category: CategoryId; delivery: DeliveryType };
  customDesign?: string;
};
export type Item = { key: string; product: BagProduct; size: string; qty: number };
type Bag = {
  items: Item[]; count: number; open: boolean; setOpen: (v: boolean) => void; flight: Flight | null;
  add: (p: BagProduct, size: string) => void; change: (key: string, by: number) => void;
};
const Ctx = createContext<Bag | null>(null);
export function BagProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const [open, setOpen] = useState(false);
  const [flight, setFlight] = useState<Flight | null>(null);
  function fly(name: string) {
    const dest = document.querySelector("[data-bag-target]")?.getBoundingClientRect();
    const source = document.activeElement?.getBoundingClientRect();
    if (!dest) return;
    setFlight({ id: Date.now()+Math.random(), name, from: {
      x: source ? source.left+source.width/2 : innerWidth/2, y: source ? source.top+source.height/2 : innerHeight/2
    }, to: { x: dest.left+dest.width/2, y: dest.top+dest.height/2 } });
  }
  function add(product: BagProduct, size: string) {
    const key = `${product.id}-${size}`;
    setItems(list => list.some(i=>i.key===key) ? list.map(i=>i.key===key ? {...i,qty:i.qty+1} : i) :
      [...list, { key, product, size, qty:1 }]);
    fly(product.name);
  }
  function change(key: string, by: number) {
    if (by > 0) { const item = items.find(i=>i.key===key); if (item) fly(item.product.name); }
    setItems(list=>list.map(i=>i.key===key ? {...i,qty:i.qty+by} : i).filter(i=>i.qty>0));
  }
  return <Ctx.Provider value={{ items, count:items.reduce((n,i)=>n+i.qty,0), open, setOpen, add, change, flight }}>
    {children}<BagFlight flight={flight} />
  </Ctx.Provider>;
}
export const useBag = () => useContext(Ctx)!;
