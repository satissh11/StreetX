/** Shared catalog contract. Money is integer paise, measurements are centimetres. */
export type Locale = "en" | "hi";
export type LocalizedText = Record<Locale, string>;
export type CategoryId = "clothing" | "shoes" | "belts" | "caps" | "food" | "grocery" | "produce" | "furniture";
export type SizedCategory = "clothing" | "shoes" | "belts" | "caps";
export type WeightedCategory = "grocery" | "produce";
export type DeliveryType = "standard" | "fresh" | "food-fast" | "scheduled";
export type ISODate = `${number}-${number}-${number}`;
export type CategoryDefinition = {
  id: CategoryId;
  label: LocalizedText;
  display: "rail" | "shoe-shelf" | "belt-rack" | "cap-shelf" | "menu" | "grocery-shelf" | "market-crates" | "room";
  delivery: DeliveryType;
};

type ProductBase<C extends CategoryId, D extends DeliveryType> = {
  id: string;
  category: C;
  name: LocalizedText;
  description: LocalizedText;
  currency: "INR";
  delivery: D;
  /** Demo fixtures must never be mistaken for live inventory. */
  isSample: boolean;
  imageUrl?: string;
  modelKey?: string;
  /** Photo-derived relief preview, generated locally from imageUrl. */
  photoModel?: boolean;
};
export type Sku = { sku: string; pricePaise: number; stock: number };
export type Colour = { id: string; name: LocalizedText; hex: string };
export type SizeGuide = {
  measurement: "chest" | "footLength" | "waist" | "head";
  instructions: LocalizedText;
  rows: { size: string; minCm: number; maxCm: number }[];
};
export type SizedVariant = Sku & { size: string; colour: Colour };
export type SizedProduct = {
  [C in SizedCategory]: ProductBase<C, "standard"> & { variants: SizedVariant[]; sizeGuide: SizeGuide }
}[SizedCategory];
export type WeightUnit = "250g" | "500g" | "1kg";
export type WeightedVariant = Sku & { unit: WeightUnit; expiryDate: ISODate };
export type WeightedProduct = {
  [C in WeightedCategory]: ProductBase<C, "fresh"> & { variants: WeightedVariant[] }
}[WeightedCategory];
export type DietaryMark = "veg" | "non-veg";
export type FoodAddon = { id: string; name: LocalizedText; pricePaise: number; dietary: DietaryMark };
export type FoodProduct = ProductBase<"food", "food-fast"> & {
  sku: Sku;
  dietary: DietaryMark;
  prepMinutes: number;
  addOns: FoodAddon[];
};
export type FurnitureProduct = ProductBase<"furniture", "scheduled"> & {
  variants: Sku[];
  dimensionsCm: { width: number; depth: number; height: number };
  material: LocalizedText;
  availableDeliveryDates: ISODate[];
  assembly: { available: boolean; pricePaise: number };
};
export type CatalogProduct = SizedProduct | WeightedProduct | FoodProduct | FurnitureProduct;
