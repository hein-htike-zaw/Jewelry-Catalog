# Consistent product data for a future admin dashboard

Use one product schema and explicit variant records. Consistent structure does not mean every product offers every option. The frontend already reads this structure; this task does not add an admin dashboard or database.

## Product fields

Store a stable product ID, slug, name, collection, karat, product type, category, style, description, specifications and default photo. Save only confirmed widths, lengths and weights; leave unconfirmed measurements absent and request a quote. New chains use 14K, consistent with the current chain collection.

Gold chains have two browsing categories: Assorted and Fancy. Miami Cuban, Cuban Curb, Figaro, Rope, Franco and Box Link currently belong to Assorted; Paperclip belongs to Fancy. Keep the exact chain design in the separate style field, so search and product details retain the design names without turning them into browsing categories.

Optional `chainDisplay` metadata describes a catalog-only neck assortment image independently from the selected variant's detail gallery. Figaro shows confirmed widths 2–6 mm, each offered across a 16–26-inch length range in solid and hollow. Render those labels as HTML rather than embedding measurements in an AI image. Do not imply that each pictured width has only one specific length.

Optional variant-level `sizeGuide` stores an `approximate` flag, an `overviewImage`, and explicit `{ widthMm, lengthInches, image }` view records. It is display metadata, separate from stock. Both Figaro constructions have all 30 width/length views. The page starts on the overview and changes only after a selection; it preserves dimensions between constructions when matching records exist. Actual measured product photos can replace approximate images later. See `docs/figaro-complete-size-gallery.md`.

## Variant fields

Each row is one combination actually sold. Give it a stable variant ID, construction (Solid/Hollow), base color (Yellow/White/Rose), color pattern (Plain/Two-Tone), optional cut, optional gold surface finish, optional profile, photo and publication/availability status. In the current code, the color-pattern field is named `finish`; textured gold is the separate `surface` field.

- Rope uses `cut`: Regular or Diamond-Cut. Its diamond-cut yellow variants and regular solid rose/white variants each have matching images.
- Cuban Curb uses `surface`: Regular or Pavé. The supplied reference defines Pavé as small white-toned patterned areas on the link faces, with smooth yellow gold on the rest of each link. It is not an all-over texture and contains no stones. It does not use the Diamond-Cut field. Describe the appearance without assuming the white-toned treatment is a separate gold alloy.
- Franco uses `profile`: Round for solid; Square for hollow. White is plain only.
- Box Link (showroom name: David Yurman-style) is hollow only, with yellow, white and rose choices.
- Figaro is yellow only, solid or hollow.
- Miami Cuban is yellow solid/hollow, with white available in solid only.

## Current Cuban Curb rows

| Construction | Gold surface | Base color | Color pattern |
| --- | --- | --- | --- |
| Solid | Regular | Yellow | Plain |
| Solid | Regular | Yellow | Two-Tone (Yellow/White) |
| Solid | Pavé | Yellow | Plain |
| Hollow | Regular | Yellow | Plain |
| Hollow | Pavé | Yellow | Plain |

Two-tone is currently solid/regular only, following the supplied description. Add further combinations only when confirmed; never generate combinations automatically by multiplying option lists.

## Admin validation and presentation

1. Reject duplicate combinations and require a photo before publishing a variant with a distinct appearance.
2. Keep variant IDs stable when names, colors or finishes are edited. Existing older records can receive IDs when imported into the database.
3. Omit inapplicable fields. Do not force every chain to have a cut, pavé finish, all colors, or both constructions.
4. Derive available selectors from saved rows. Hide irrelevant axes; display a single fixed value as text. When a selection changes, choose another real saved row and update the photo with it.
5. If sizes vary by variant, store child size records with width, length, actual approximate weight, stock quantity and price. Do not estimate weight from one unrelated sample.
6. Validate on the server too; the frontend dropdowns are not sufficient validation for an admin API.

The product data currently lives in `lib/products.ts`; shared option rules are in `lib/product-variants.ts`. A later admin/API can return the same shape without changing the catalog behavior.

For chains and bracelets, save each confirmed size in `sizes` on the product or the specific variant. A variant's list overrides the product list when present. Use `{ lengthInches: 7.5 }` for a length-only option or `{ widthMm: 4, lengthInches: 7.5 }` for a confirmed pair. The shared picker reads those rows and filters lengths by the selected width. Existing records can continue to use their legacy lengths or size previews. Enable `showLengthAssortment` when the catalog artwork represents a length assortment. The catalog displays the saved lengths as text, so the artwork can stay free of measurements.

Add an optional `image` to a size row to show it as the main gallery view when that exact size is selected. Set `approximate: true` for illustrative previews. Put appearance-specific images on the variant's own size rows so the displayed construction and color match the selection.
