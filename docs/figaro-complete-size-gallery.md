# Complete Figaro detail gallery

The Figaro product page opens on its layered neck-display comparison, matching the catalog presentation. The three straight-chain comparison and older oval full-chain photos are removed from the detail gallery. Catalog browsing and individual chain variants remain in the existing product record.

## Confirmed options

- Construction: Solid or Hollow, yellow gold.
- Widths: 2, 3, 4, 5 and 6 mm.
- Lengths: 16, 18, 20, 22, 24 and 26 inches for every width and both constructions.
- Sixty explicit width/length/construction images, plus solid and hollow overview images.

The first visit shows the overview with width and length unselected. Selecting Solid or Hollow updates the matching overview without choosing a size. Customers can choose width and length in either order; the single-chain image appears once both are selected. Completed sizes are preserved when changing between solid and hollow. Clicking the comparison thumbnail clears both size selections and returns to the current construction's overview.

All generated previews are approximate visual guides, not calibrated measurements or stock weight estimates. Captions clearly say fit varies with neck size. Internal hollow construction cannot be established from a photograph; the hollow illustrations use tubular link shoulders without implying a different external millimeter width.

Selecting 2 mm automatically selects 16 inches and opens that size preview for the current construction. Customers can then choose another length.

## Assets and prompts

Built-in imagegen produced 55 new size images and one hollow assortment image. Five original solid 4 mm guides were reused. Every final image is saved in `public/images/products/`:

- `figaro-solid-{width}mm-{length}in-guide.webp`
- `figaro-hollow-{width}mm-{length}in-guide.webp`
- `figaro-solid-neck-assortment-v2.webp` (existing solid overview)
- `figaro-hollow-neck-assortment.webp` (new hollow overview)

The complete prompt set for new images is in `docs/figaro-complete-image-prompts.json`. The five reused guides' prompts remain in `docs/figaro-length-guide.md`.

For each generated size image, the input reference was the existing solid 4 mm guide at the same length; 26-inch images used the 24-inch reference and extended its drape. Width instructions changed the chain's link scale while holding the bust fixed. The hollow overview used the solid catalog assortment as its framing reference.

`lib/products.ts` expands the confirmed width and length lists into explicit guide records per variant. These are media mappings rather than extra stock variants. In an admin dashboard, store the same `widthMm`, `lengthInches` and `image` records under each construction/color variant, with `overviewImage` and `approximate` metadata.

Validation: `node --test tests/product-variants.test.cjs` checks all 60 records and variant rules. `node tests/rope-variant-browser.cjs` clicks all 60 combinations in Chrome, checks actual image loads/captions, preserves selections between constructions, restores the overview, and verifies the catalog link opens on the overview.
