# StreetX

StreetX is a streetwear and lifestyle storefront built with Next.js App Router, TypeScript, Tailwind CSS and Framer Motion.

## Run locally

Install Node.js 20 or newer, then run these commands from the `streetwear-store` directory.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The product admin is at [http://localhost:3000/admin](http://localhost:3000/admin).

## Production preview

```bash
npm run build
npm run start -- -p 3001
```

Open [http://localhost:3001](http://localhost:3001).

## Store features

- Browse clothing, shoes, belts, caps, vegetarian food, grocery, produce and furniture.
- Explore product previews, customize supported products, and use the bag and wishlist.
- The home page has a day to night lighting cycle and a navigation rail.
- The header includes an animated delivery rider with seasonal weather.
- Use Product Studio to add sample products, attach or replace GLB models, and delete products.

## Product storage

This is a local demo storefront. Catalog changes and shopping preferences are saved in the current browser. Uploaded GLB models are stored in its IndexedDB. These changes do not automatically sync to other devices.

GLB uploads support actual model geometry and materials. A photo upload produces a shallow preview and cannot recover an exact 3D model from a single image.
