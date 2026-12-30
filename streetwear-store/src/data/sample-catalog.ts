import { products as clothingRail } from "./products";
import type {
  CatalogProduct, CategoryDefinition, Colour, LocalizedText, SizeGuide, SizedProduct,
  SizedVariant, Sku, WeightUnit
} from "./catalog-model";

const label = (en: string, hi: string): LocalizedText => ({ en, hi });
export const categories: CategoryDefinition[] = [
  { id: "clothing", label: label("Clothing", "कपड़े"), display: "rail", delivery: "standard" },
  { id: "shoes", label: label("Shoes", "जूते"), display: "shoe-shelf", delivery: "standard" },
  { id: "belts", label: label("Belts", "बेल्ट"), display: "belt-rack", delivery: "standard" },
  { id: "caps", label: label("Caps", "कैप"), display: "cap-shelf", delivery: "standard" },
  { id: "food", label: label("Food", "खाना"), display: "menu", delivery: "food-fast" },
  { id: "grocery", label: label("Grocery", "किराना"), display: "grocery-shelf", delivery: "fresh" },
  { id: "produce", label: label("Vegetables & Fruits", "सब्ज़ियाँ और फल"), display: "market-crates", delivery: "fresh" },
  { id: "furniture", label: label("Furniture", "फ़र्नीचर"), display: "room", delivery: "scheduled" }
];
const ink: Colour = { id: "ink", name: label("Ink Black", "इंक ब्लैक"), hex: "#161616" };
const lime: Colour = { id: "lime", name: label("Neon Lime", "नीऑन लाइम"), hex: "#C8FF00" };
const guide = (measurement: SizeGuide["measurement"], en: string, hi: string, rows: SizeGuide["rows"]): SizeGuide =>
  ({ measurement, instructions: label(en, hi), rows });
const chest = guide("chest", "Measure around the fullest part of your chest.", "छाती के सबसे चौड़े हिस्से का माप लें।", [
  { size: "S", minCm: 86, maxCm: 94 }, { size: "M", minCm: 95, maxCm: 102 },
  { size: "L", minCm: 103, maxCm: 110 }, { size: "XL", minCm: 111, maxCm: 119 }
]);
function sizedVariants(id: string, sizes: string[], colours: Colour[], pricePaise: number): SizedVariant[] {
  return colours.flatMap(colour => sizes.map((size, i) => ({
    sku: `${id}-${colour.id}-${size}`, size, colour, pricePaise, stock: 5 + i
  })));
}
const clothing: SizedProduct[] = clothingRail.map(p => {
  const colour: Colour = { id: "original", name: label(p.colorway, p.colorway), hex: p.color };
  const hiNames: Record<string, string> = {
    "block-tee": "ब्लॉक लोगो टी", "volt-hoodie": "वोल्ट हुडी", "yard-jacket": "यार्ड जैकेट",
    "match-jersey": "मैच जर्सी 04", "heavy-tee": "हेवीवेट टी", "night-hoodie": "नाइट शिफ्ट हुडी"
  };
  return {
    id: p.id, category: "clothing", currency: "INR", delivery: "standard", isSample: true,
    name: label(p.name, hiNames[p.id] ?? p.name),
    description: label("Sample streetwear from the clothing rail.", "कपड़ों की रेल का नमूना स्ट्रीटवियर।"),
    imageUrl: p.image, sizeGuide: chest,
    variants: sizedVariants(p.id, ["S", "M", "L", "XL"], [colour, p.color.toUpperCase() === lime.hex ? ink : lime], p.price * 100)
  };
});
const sku = (id: string, pricePaise: number, stock: number): Sku => ({ sku: id, pricePaise, stock });
function weights(id: string, prices: [number, number, number], expiryDate: `${number}-${number}-${number}`) {
  return (["250g", "500g", "1kg"] as WeightUnit[]).map((unit, i) =>
    ({ ...sku(`${id}-${unit}`, prices[i], 12-i*2), unit, expiryDate }));
}
/** Demo only. Replace fixtures with inventory from the database before taking orders. */
export const sampleCatalog: CatalogProduct[] = [
  ...clothing,
  {
    id: "street-runner", category: "shoes", delivery: "standard", currency: "INR", isSample: true,
    name: label("Street Runner", "स्ट्रीट रनर"), description: label("Sample everyday sneaker.", "रोज़ पहनने के लिए नमूना स्नीकर।"),
    variants: sizedVariants("runner", ["UK 7", "UK 8", "UK 9"], [ink, lime], 349900),
    sizeGuide: guide("footLength", "Measure heel to longest toe in centimetres.", "एड़ी से सबसे लंबी उँगली तक माप लें।", [
      { size: "UK 7", minCm: 25, maxCm: 25.9 }, { size: "UK 8", minCm: 26, maxCm: 26.9 }, { size: "UK 9", minCm: 27, maxCm: 27.9 }
    ])
  },
  {
    id: "studio-belt", category: "belts", delivery: "standard", currency: "INR", isSample: true,
    name: label("Studio Belt", "स्टूडियो बेल्ट"), description: label("Sample adjustable belt.", "समायोज्य बेल्ट का नमूना।"),
    variants: sizedVariants("belt", ["S", "M", "L"], [ink, lime], 129900),
    sizeGuide: guide("waist", "Measure around the waist where you wear the belt.", "जहाँ बेल्ट पहनते हैं, वहाँ कमर का माप लें।", [
      { size: "S", minCm: 70, maxCm: 79 }, { size: "M", minCm: 80, maxCm: 89 }, { size: "L", minCm: 90, maxCm: 99 }
    ])
  },
  {
    id: "street-cap", category: "caps", delivery: "standard", currency: "INR", isSample: true,
    name: label("Street Cap", "स्ट्रीट कैप"), description: label("Sample street cap.", "स्ट्रीट कैप का नमूना।"),
    variants: sizedVariants("cap", ["S/M", "L/XL"], [ink, lime], 89900),
    sizeGuide: guide("head", "Measure around your head above the ears.", "कानों के ऊपर सिर का घेरा मापें।", [
      { size: "S/M", minCm: 54, maxCm: 57 }, { size: "L/XL", minCm: 58, maxCm: 61 }
    ])
  },
  {
    id: "paneer-roll", category: "food", delivery: "food-fast", currency: "INR", isSample: true,
    name: label("Paneer Roll", "पनीर रोल"), description: label("Sample paneer and vegetable roll.", "पनीर और सब्ज़ियों का नमूना रोल।"),
    sku: sku("roll-veg", 14900, 20), dietary: "veg", prepMinutes: 15,
    addOns: [{ id: "dip", name: label("Mint dip", "पुदीना डिप"), pricePaise: 2500, dietary: "veg" }]
  },
  {
    id: "mushroom-roll", category: "food", delivery: "food-fast", currency: "INR", isSample: true,
    name: label("Mushroom Roll", "मशरूम रोल"), description: label("Sample mushroom roll.", "मशरूम रोल का नमूना।"),
    sku: sku("roll-mushroom", 11900, 15), dietary: "veg", prepMinutes: 12,
    addOns: [{ id: "cheese", name: label("Cheese", "चीज़"), pricePaise: 3000, dietary: "veg" }]
  },
  {
    id: "basmati", category: "grocery", delivery: "fresh", currency: "INR", isSample: true,
    name: label("Basmati Rice", "बासमती चावल"), description: label("Sample pantry rice.", "बासमती चावल का नमूना।"),
    variants: weights("rice", [4500, 8500, 16000], "2030-06-30")
  },
  {
    id: "tomatoes", category: "produce", delivery: "fresh", currency: "INR", isSample: true,
    name: label("Tomatoes", "टमाटर"), description: label("Sample fresh tomatoes.", "ताज़े टमाटर का नमूना।"),
    variants: weights("tomato", [1500, 2800, 5200], "2030-01-15")
  },
  {
    id: "mangoes", category: "produce", delivery: "fresh", currency: "INR", isSample: true,
    name: label("Mangoes", "आम"), description: label("Sample seasonal mangoes.", "मौसमी आम का नमूना।"),
    variants: weights("mango", [3500, 6500, 12000], "2030-06-20")
  },
  {
    id: "studio-chair", category: "furniture", delivery: "scheduled", currency: "INR", isSample: true,
    name: label("Studio Chair", "स्टूडियो कुर्सी"), description: label("Sample compact wooden chair.", "लकड़ी की छोटी कुर्सी का नमूना।"),
    variants: [sku("chair-oak", 799900, 8)], dimensionsCm: { width: 48, depth: 52, height: 82 },
    material: label("Solid wood", "ठोस लकड़ी"), availableDeliveryDates: ["2030-07-10", "2030-07-12"],
    assembly: { available: true, pricePaise: 49900 }
  }
];

// Additional demo pieces let every collection use the same selection rail.
const additional: [CategoryDefinition["id"], string, string, string][] = [
  ["shoes", "runner-high", "High Top Runner", "हाई टॉप रनर"],
  ["shoes", "runner-slate", "Slate Runner", "स्लेट रनर"],
  ["belts", "belt-tan", "Tan Utility Belt", "टैन यूटिलिटी बेल्ट"],
  ["belts", "belt-ink", "Ink Web Belt", "इंक वेब बेल्ट"],
  ["caps", "cap-slate", "Slate Street Cap", "स्लेट स्ट्रीट कैप"],
  ["caps", "cap-olive", "Olive Street Cap", "ऑलिव स्ट्रीट कैप"],
  ["grocery", "rice-brown", "Brown Rice", "ब्राउन चावल"],
  ["grocery", "rice-sona", "Sona Rice", "सोना चावल"],
  ["furniture", "chair-walnut", "Walnut Studio Chair", "अखरोट लकड़ी की कुर्सी"],
  ["furniture", "chair-oak", "Oak Studio Chair", "ओक की कुर्सी"],
  ["food", "roll-spiced", "Spiced Paneer Roll", "मसाला पनीर रोल"],
  ["produce", "mango-ripened", "Ripe Mangoes", "पके आम"]
];
for (const [category, id, en, hi] of additional) {
  const base = sampleCatalog.find(p => p.category === category && (id !== "mango-ripened" || p.id === "mangoes"))!;
  const copy = { ...base, id, name: label(en, hi), description: label(`Sample ${en}.`, `${hi} का नमूना।`) };
  if ("sku" in copy) copy.sku = { ...copy.sku, sku: `${id}-standard` };
  else copy.variants = copy.variants.map(v => ({ ...v, sku: `${id}-${v.sku}` })) as typeof copy.variants;
  sampleCatalog.push(copy as CatalogProduct);
}
