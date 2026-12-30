export type Kind = "tee" | "hoodie" | "jacket" | "jersey";
export type PrintLayer = {
  id: string; type: "text" | "image"; text: string; image: string; color: string; font: string;
  scale: number; x: number; y: number; rotation: number; opacity: number;
};
export type PrintDesign = {
  id: string; png: string; backPng?: string; fullCanvas?: boolean;
  layers?: { front: PrintLayer[]; back: PrintLayer[] };
};
export type Product = { printDesign?: PrintDesign; id: string; name: string; price: number; colorway: string; color: string; kind: Kind; image?: string };
export const SIZES = ["S", "M", "L", "XL"];
export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
// Apni photo lagane ke liye: public/ mein PNG daalo aur image: "/tee.png" add karo
export const products: Product[] = [
  { id: "block-tee", name: "Block Logo Tee", price: 1499, colorway: "Ink Black", color: "#161616", kind: "tee" },
  { id: "volt-hoodie", name: "Volt Hoodie", price: 3299, colorway: "Neon Lime", color: "#C8FF00", kind: "hoodie" },
  { id: "yard-jacket", name: "Yard Jacket", price: 4999, colorway: "Olive Drab", color: "#59613F", kind: "jacket" },
  { id: "match-jersey", name: "Match Jersey 04", price: 2199, colorway: "Cobalt", color: "#1F45C4", kind: "jersey" },
  { id: "heavy-tee", name: "Heavyweight Tee", price: 1299, colorway: "Chalk", color: "#FFFFFF", kind: "tee" },
  { id: "night-hoodie", name: "Night Shift Hoodie", price: 3499, colorway: "Oxblood", color: "#5B1A22", kind: "hoodie" },
];
