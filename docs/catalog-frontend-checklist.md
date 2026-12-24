# Customer-facing catalog checklist

- [x] Audit the showroom, collection routes, category navigation, shared cards and detail templates against Gold Rings.
- [x] Keep category selection visible and use compact photographic style cards where products have recorded styles.
- [x] Verify contextual multi-select filters, single-configuration matching, search, and restoration after navigating back from a product.
- [x] Standardize fixed product details and verify single-select configurations for wedding bands, bracelets and the Plain Cross Pendant.
- [x] Verify desktop and mobile layouts in Playwright. All 16 checks passed, including the audit of local catalog and gallery images.
- [x] Run the production build, frontend lint, type check and the 27 product and visualization tests.
- [ ] Deploy to production after approval.

## Local verification

```sh
npm run lint
npm run typecheck
npm run build
node --test tests/product-variants.test.cjs tests/wedding-band-visualization.test.cjs
npm run test:catalog
```

The Playwright suite starts a local production server. It uses installed Chrome on Windows and Playwright Chromium on other platforms by default. On platforms that use Playwright Chromium, install it with `npx playwright install chromium`.
