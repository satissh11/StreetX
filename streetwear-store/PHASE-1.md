# StreetX catalog — phase 1

This phase introduces the typed catalog contract and demo fixtures. The existing clothing rack, bag, print editor and mascot remain unchanged. New category browsing and shopping interactions are planned for phase 2.

## Files

- `src/data/catalog-model.ts` defines category-specific products and SKUs.
- `src/data/sample-catalog.ts` contains the eight category definitions and clearly marked sample products. Clothing fixtures reuse the existing rail data.
- `src/data/catalog-validate.ts` checks IDs, SKUs, prices, stock, size guides and dates.
- Run `node scripts/test-catalog.cjs` and `npm run build` to verify.

## Data conventions

- Prices are integer INR paise. The existing clothing rail still uses rupees, so its fixture adapter multiplies by 100.
- Stock belongs to a SKU. Clothing, shoes, belts and caps use size/colour SKUs and a measurement guide.
- Grocery and produce SKUs represent fixed weight packs and carry an expiry date. Real inventory should track expiry by batch.
- Food includes dietary marking, preparation time and priced add-ons.
- Furniture includes dimensions in cm, material, available delivery dates and optional assembly pricing.
- Delivery types are standard, fresh, food-fast and scheduled. Names and descriptions have English and Hindi fields.
- Every fixture has `isSample: true`. Dates, prices and stock are illustrative and must not be used for live orders.

Phase 3 will connect the catalog to Supabase and implement checkout and payment flows. No live services are connected in phase 1.
