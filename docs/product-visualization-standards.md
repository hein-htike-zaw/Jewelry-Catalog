# Product visualization standards

These standards apply across the catalog. The Classic Domed rendering pilot is pending visual approval. Its model and studio settings are provisional and apply only to that product.

## Variant data and accuracy

- Derive the display and quote from the same supported selection. Assign a stable identifier from the design key and all applicable attributes, such as `classic-domed-band-yellow-3mm-us6`. Add diamond shape and carat weight to the identity when they affect the selected product.
- Use recorded availability to constrain the options. Preserve compatible attributes when switching axes. Use the applicable default only when the previous value is unavailable or unset. Quote-only preview options do not establish stock.
- Use verified photos tied to the complete variant or render it from a shared, approved model. If neither is available, label the reference image and identify any selected characteristics the image cannot demonstrate. Keep unknown weights and manufacturing specifications out of the merchandising data.
- Use one published size reference per numbering system. For the current pilot, use the opening diameters in the [Tiffany & Co. ring size guide](https://www.tiffany.com/client-services/size-guide.html/). Illustrative model dimensions and materials belong in rendering configuration and do not establish product specifications.

## Geometry and studio

- Lock the model profile, studio backdrop, reflection cards, lighting, shadow treatment, camera angle, distance, perspective, crop, orientation, center, resolution, and framing across a product family. Keep a reference image or model with clear ownership and approval.
- Change the inner diameter for ring size and the axial dimension for width. Preserve the selected width during size changes and preserve the opening during width changes. Keep radial thickness and the edge/profile treatment independent of both dimensions unless verified data requires a change.
- Change only material settings when the customer changes metal. Preserve calibrated geometry and shared studio settings. Keep diamond geometry, setting and gemstone dimensions tied to the approved design and verified stone specification.
- Prefer deterministic parametric rendering for dimension-sensitive ranges. Verified photography is suitable when matching combinations and studio consistency can be confirmed. Reference-based editing is suitable for a qualified illustration when it preserves appearance, but an independent AI image series is unsuitable for dimensions requiring a fixed camera and model.

## Gallery and assets

- Preserve the established gallery and selector layout. Use a fixed media container and render the current selection as an HTML overlay, for example `Yellow Gold · 3 mm · US 5`. Keep availability and illustrative disclosures readable.
- Render variants on demand or encode approved offline renders in WebP at the needed resolution. Avoid preloading variant sets and duplicating assets. Keep master references, fallback photos, and variant IDs traceable to the product. Review existing asset use before replacing or deleting files.

## Validation and approval

- Verify size changes at fixed width and metal, width changes at fixed size and metal, and color changes at fixed geometry. Compare side-by-side renders. Test repeated switching against selected buttons, gallery captions, and quote payloads. Check that unsupported combinations cannot become selectable.
- Review mobile and desktop framing, visual stability and fallback labels. Require approval of the model, studio quality and representative comparisons before expanding to another product or producing an offline asset set.

## Classic Domed pilot

The catalog currently has six reference images for this design and draft quote options for 48 combinations. One independently edited size image previously covered a single combination. The pilot derives allowed combinations and IDs in `lib/wedding-band-variants.ts` and renders each selected variant on demand with the same software studio in `lib/wedding-band-studio.ts`. It uses the browser’s 2D canvas and requires no 3D runtime or generated variant files. The gallery uses the existing reference when the selection is incomplete or canvas is unavailable.

The studio uses a fixed orthographic camera. The nominal bore and axial width drive separate geometry inputs. The cross-section, edge radius and optical material are illustrative and require supplier drawings or CAD and approved material references before the render can represent the production SKU. Blender or an equivalent renderer with approved CAD and physically based studio lighting is a reliable path if the catalog requires production-grade photorealism.

The [comparison sheet](previews/classic-domed-variant-comparison.webp) shows US 5, 6, and 7 at 3 mm in the first row, 3, 4, and 5 mm at US 6 in the second row, and yellow and white gold at 4 mm and US 6 in the third row. The [product page capture](previews/classic-domed-product-detail.png) shows the selected render and its live label in the gallery. Local Chrome verification covered repeated selection, the quote email payload, mobile overflow, and the absence of unsupported half-size and width controls. Automated tests cover the 48 renderable options and sparse availability data.
