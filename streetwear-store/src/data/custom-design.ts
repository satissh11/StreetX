import type { CategoryId } from "@/data/catalog-model";

export type CustomCategory = Extract<CategoryId, "shoes"|"belts"|"caps"|"food"|"furniture">;
export type CustomDesign = {
  category: CustomCategory;
  colors: Record<string,string>;
  material?: string;
  style?: string;
  ingredients?: string[];
  details?: Record<string,string>;
  monogram?: string;
  dimensions?: { width:number; depth:number; height:number };
  text?: string;
};
export const canCustomize = (category: CategoryId): category is CustomCategory =>
  ["shoes","belts","caps","food","furniture"].includes(category);
export const swatches = [
  { name:"Ink", hex:"#202329" }, { name:"Chalk", hex:"#e9e4d8" },
  { name:"Lime", hex:"#a9ca27" }, { name:"Cobalt", hex:"#3154aa" },
  { name:"Oxblood", hex:"#792e39" }, { name:"Olive", hex:"#59613f" },
  { name:"Tan", hex:"#a87b44" }
];
export const ingredients = [
  { name:"Rice", price:25, color:"#e7d49c" }, { name:"Paneer", price:45, color:"#eee1bc" },
  { name:"Vegetables", price:25, color:"#719344" }, { name:"Mushroom", price:35, color:"#ac8d72" },
  { name:"Corn", price:20, color:"#e4b641" }, { name:"Chilli", price:10, color:"#ba392a" }
];
export const woods = [
  { name:"Oak", color:"#c49a64", price:0 }, { name:"Teak", color:"#a46b3b", price:800 },
  { name:"Walnut", color:"#70472d", price:1200 }, { name:"Pine", color:"#dfbf82", price:0 }
];
export const materials: Record<CustomCategory,string[]> = {
  shoes:["Mesh","Leather","Suede"], belts:["Leather","Canvas","Webbing"],
  caps:["Cotton","Twill","Ripstop"], food:[], furniture:woods.map(w=>w.name)
};
export const styles: Record<CustomCategory,string[]> = {
  shoes:["Low top","High top"], belts:["Classic buckle","Square buckle"],
  caps:["Classic brim","Flat brim"], food:[], furniture:["Chair","Stool","Lounge chair"]
};
export const colorFields: Record<CustomCategory,string[]> = {
  shoes:["Upper","Sole","Laces","Mark"], belts:["Strap","Buckle","Mark"], caps:["Crown","Brim","Mark"],
  food:[], furniture:["Finish tint"]
};
export const designOptions: Record<CustomCategory,Record<string,string[]>> = {
  shoes:{Finish:["Matte","Satin","Gloss"],Panel:["Plain","Contrast stripe","Double stripe"]},
  belts:{Finish:["Matte","Satin","Gloss"],Stitching:["Hidden","Contrast stitch"],Holes:["Five","Seven"]},
  caps:{Finish:["Matte","Satin"],Panels:["Plain","Contrast seams"]},
  food:{Portion:["Regular","Small","Large"],Spice:["Mild","Medium","Hot"],Sauce:["None","Mint","Tamarind"]},
  furniture:{Legs:["Straight","Tapered","Splayed"],Seat:["Wood","Cushioned"],Finish:["Matte","Satin","Gloss"]}
};
export function initialDesign(category: CustomCategory): CustomDesign {
  return { category, colors: Object.fromEntries(colorFields[category].map((f,i)=>[f,
    category==="furniture"?"#c49a64": i===0?"#202329":i===1?"#e9e4d8":"#a9ca27"])),
    material:materials[category][0], style:styles[category][0],
    details:Object.fromEntries(Object.entries(designOptions[category]).map(([key,values])=>[key,values[0]])),
    ingredients:category==="food"?["Rice","Paneer","Vegetables"]:undefined };
}
export function designExtras(d: CustomDesign) {
  if(d.category==="food") return ingredients.filter(i=>d.ingredients?.includes(i.name)).reduce((sum,i)=>sum+i.price,0)
    +(d.details?.Portion==="Large"?35:0)+(d.details?.Sauce&&d.details.Sauce!=="None"?15:0);
  if(d.category==="furniture") return woods.find(w=>w.name===d.material)?.price??0;
  return 0;
}
export function designSummary(d: CustomDesign) {
  return [d.style,d.material,...Object.entries(d.colors).map(([k,v])=>`${k} ${swatches.find(s=>s.hex===v)?.name??v}`),
    ...Object.entries(d.details??{}).map(([k,v])=>`${k}: ${v}`),d.text?`Text: ${d.text}`:undefined,
    d.dimensions?`Dimensions: ${d.dimensions.width} × ${d.dimensions.depth} × ${d.dimensions.height} cm`:undefined,
    d.ingredients?.length?`Ingredients: ${d.ingredients.join(", ")}`:undefined].filter(Boolean).join(" · ");
}
