<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Product visualization

Read [Product visualization standards](docs/product-visualization-standards.md) before creating or changing product images, product variants, or product detail pages. Resolve visuals from the selected combination, preserve shared studio settings, label illustrative or fallback visuals, and verify representative variants side by side before release.

# Catalog UI consistency

Follow the [catalog UI contract](docs/catalog-ui-contract.md) for shared behavior and regression checks.

Consistency across the whole website is the default. Introduce a different visual style, layout, or interaction only when the user explicitly requests it. Before changing a catalog screen, compare it with the closest existing screen and reuse shared components, backgrounds, typography, spacing, control styling, and section order. On product detail pages, show dimensions first, then construction and color where applicable, followed by Specifications and Request Wholesale Quote.

When a request applies across a category or across the site, check every affected page and shared surface. For catalog imagery, check both the display cards and the corresponding galleries, including applicable variant views. Verify the scope before calling the work complete and name any remaining exceptions.

For small edits, make the requested change directly. If asked to remove copy, remove it without adding replacement copy.

Write customer-facing catalog copy for a live showroom. Avoid internal labels such as “illustrative,” “demo,” and “sample.” Use accurate product facts and concise customer-facing wording such as “Reference photo” or “By inquiry” when needed.
