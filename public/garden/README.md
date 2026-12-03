# 2D Learning Garden Artwork

Drop or replace local 2D artwork in this folder anytime. Files here are discovered automatically (zero missing-image errors while files are absent) and precached in the offline Service Worker on build.

## 1. Dynamic 16:9 Garden Background & Optional Overrides

- **Default background:** Built-in dynamic 16:9 SVG + CSS garden scene (`FlatMeadowBackdrop2D`) featuring drifting clouds, rotating sun / crescent moon, wooden picket fence with hedges, a bilingual wooden signboard (`Ou Yin` in English / `ဥယျာဉ်` in Burmese), swaying grass tufts, pebbles, butterfly, and theme-matched Light / Warm / Dark palettes.
- **Optional raster background override:** Drop `public/garden/garden-bg.webp` (or `.png`) to replace the dynamic background anytime.
- **Optional soil bed override:** Drop `public/garden/soil-patch.webp` (or `.png`) to replace the built-in soft oval earthy soil bed where the Seed → Tree grows.

## 2. Continuous 10-Stage Seed-to-Tree Sprites (Optional Transparent PNG/WebP Drop-In)

Place transparent `.webp` or `.png` cutouts under `public/garden/rewards/` using each stage's `id` from `src/data/gardenCatalog.js`:

1. `public/garden/rewards/seed.webp` — Little Seed
2. `public/garden/rewards/sprout.webp` — Tiny Sprout
3. `public/garden/rewards/leaves.webp` — Fresh Leaves
4. `public/garden/rewards/seedling.webp` — Leafy Seedling
5. `public/garden/rewards/sapling.webp` — Young Sapling
6. `public/garden/rewards/small-tree.webp` — Small Tree
7. `public/garden/rewards/budding-tree.webp` — Budding Tree
8. `public/garden/rewards/blossoming-tree.webp` — Blossoming Tree
9. `public/garden/rewards/fruiting-tree.webp` — Fruiting Tree
10. `public/garden/rewards/special-tree.webp` — Special Wonder Tree

Each sprite anchors at its **bottom center** on the soil bed with a soft ground shadow. Until a custom PNG/WebP file is dropped in, the built-in SVG artwork is shown automatically.
