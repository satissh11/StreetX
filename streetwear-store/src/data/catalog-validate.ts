import type { CatalogProduct, CategoryDefinition, Sku } from "./catalog-model";

/** Checks catalog consistency for fixture imports and future data adapters. */
export function validateCatalog(products: CatalogProduct[], categories: CategoryDefinition[]): string[] {
  const issues: string[] = [];
  const categoryIds = new Set(categories.map(c => c.id));
  if (categoryIds.size !== categories.length) issues.push("Duplicate category ID");
  const ids = new Set<string>(), skus = new Set<string>();
  const validInteger = (n: number) => Number.isSafeInteger(n) && n >= 0;
  const validDate = (date: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const parsed = new Date(date + "T00:00:00Z");
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
  };
  function checkSku(item: Sku, productId: string) {
    if (!item.sku || skus.has(item.sku)) issues.push(`${productId}: missing or duplicate SKU ${item.sku}`);
    skus.add(item.sku);
    if (!validInteger(item.pricePaise)) issues.push(`${item.sku}: invalid price in paise`);
    if (!validInteger(item.stock)) issues.push(`${item.sku}: invalid stock`);
  }
  for (const p of products) {
    if (!p.id || ids.has(p.id)) issues.push(`Duplicate or missing product ID: ${p.id}`);
    ids.add(p.id);
    const category = categories.find(c => c.id === p.category);
    if (!category) issues.push(`${p.id}: unknown category`);
    else if (category.delivery !== p.delivery) issues.push(`${p.id}: delivery mismatch`);
    if (!p.name.en || !p.name.hi || p.currency !== "INR") issues.push(`${p.id}: missing name or currency`);
    if (p.category === "food") {
      checkSku(p.sku, p.id);
      if (p.dietary !== "veg" || p.addOns.some(a => a.dietary !== "veg")) issues.push(`${p.id}: vegetarian food and add-ons only`);
      if (!validInteger(p.prepMinutes) || p.prepMinutes === 0) issues.push(`${p.id}: invalid prep time`);
      p.addOns.forEach(a => { if (!validInteger(a.pricePaise)) issues.push(`${p.id}: invalid add-on price`); });
    } else {
      if (!p.variants.length) issues.push(`${p.id}: no variants`);
      p.variants.forEach(v => checkSku(v, p.id));
    }
    if (p.category === "clothing" || p.category === "shoes" || p.category === "belts" || p.category === "caps") {
      const sizes = new Set(p.sizeGuide.rows.map(r => r.size));
      p.variants.forEach(v => {
        if (!sizes.has(v.size)) issues.push(`${p.id}: size ${v.size} missing from guide`);
        if (!/^#[\da-f]{6}$/i.test(v.colour.hex)) issues.push(`${v.sku}: invalid colour`);
      });
      p.sizeGuide.rows.forEach(r => {
        if (r.minCm <= 0 || r.maxCm < r.minCm) issues.push(`${p.id}: invalid size range`);
      });
    }
    if (p.category === "grocery" || p.category === "produce") {
      p.variants.forEach(v => { if (!validDate(v.expiryDate)) issues.push(`${v.sku}: invalid expiry date`); });
    }
    if (p.category === "furniture") {
      if (Object.values(p.dimensionsCm).some(n => !Number.isFinite(n) || n <= 0)) issues.push(`${p.id}: invalid dimensions`);
      if (p.availableDeliveryDates.some(d => !validDate(d))) issues.push(`${p.id}: invalid delivery date`);
      if (!validInteger(p.assembly.pricePaise)) issues.push(`${p.id}: invalid assembly price`);
    }
  }
  return issues;
}
