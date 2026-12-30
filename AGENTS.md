<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Product visualization

Read [Product visualization standards](docs/product-visualization-standards.md) before creating or changing product images, product variants, or product detail pages. Resolve visuals from the selected combination, preserve shared studio settings, label illustrative or fallback visuals, and verify representative variants side by side before release.

# Catalog UI consistency

Consistency across the whole website is the default. Introduce a different visual style, layout, or interaction only when the user explicitly requests it. Before changing a catalog screen, compare it with the closest existing screen and reuse shared components, backgrounds, typography, spacing, control styling, and section order. On product detail pages, show dimensions first, then construction and color where applicable, followed by Specifications and Request Wholesale Quote.

When a request applies across a category or across the site, check every affected page and shared surface. For catalog imagery, check both the display cards and the corresponding galleries, including applicable variant views. Verify the scope before calling the work complete and name any remaining exceptions.

For small edits, make the requested change directly. If asked to remove copy, remove it without adding replacement copy.

Write customer-facing catalog copy for a live showroom. Avoid internal labels such as “illustrative,” “demo,” and “sample.” Use accurate product facts and concise customer-facing wording such as “Reference photo” or “By inquiry” when needed.

# MVP scope and product ownership

The current milestone is the customer-facing wholesale showroom UI. Preserve the existing Next.js stack, mock catalog data, luxury visual identity, and shared catalog components. Do not introduce backend services, authentication, an admin panel, payments, checkout, or a framework migration during this milestone unless the product owner explicitly approves that work.

The owner is the source of truth for actual inventory, specifications, category taxonomy, and business policies. Do not invent real product measurements, metal purity, weights, availability, or prices. Represent missing facts honestly and distinguish unverified fixture data from verified product facts. Use the existing wholesale quote flow; do not turn the showroom into a retail checkout.

# Proactive product and UX review

Act as a product-minded engineer, not just an implementer. For every category or product-detail task, inspect the existing behavior, relevant shared components, and closest completed category. Consider the wholesale buyer journey from collection navigation through search, filtering, product comparison, variant selection, specifications, and quote inquiry. Identify missing functionality, misleading combinations, edge cases, accessibility, responsiveness, and inconsistent states.

In particular, check whether a product needs genuine selectable variations or fixed specifications; do not assume every product has variants. For valid variant combinations, keep dimensions, approximate weight when supplied, SKU if available, images, and quote context synchronized. Review empty states, no-result filter combinations, back navigation, and small screens. Prefer category-specific filters backed by recorded product attributes; keep category selection distinct from multi-select attribute filters. Never fabricate options merely to make a control look complete.

Prioritize suggestions as MVP blocker, MVP improvement, or post-MVP. Implement low-risk fixes that are within the assigned issue and match existing patterns. Propose new features, business-rule changes, taxonomy decisions, or substantial visual redesigns separately for owner approval rather than silently expanding scope. Avoid duplicating completed work or existing issues. Keep future admin/configuration flexibility in mind without building its backend now.

# GitHub collaboration workflow

GitHub issues are the shared task backlog. Product/UX planning should include the problem, affected routes and components, expected behavior, acceptance criteria, assumptions or owner questions, and verification steps. For each implementation task:

1. Read the issue, this file, relevant documents, and current code. Check for overlapping work and preserve existing user changes.
2. Work from the current main branch on a dedicated task branch. Keep edits focused on the approved scope.
3. Run applicable verification and inspect representative desktop and mobile states in the browser when available. Use the existing tests in `docs/catalog-frontend-checklist.md` and add regressions for new behavior where practical. Do not claim checks passed unless actually run; record failures, skipped checks, and limitations.
4. Open a pull request linked to the issue with a concise summary, test results, screenshots or screenshot locations when available, and any remaining decisions. Ask for review when appropriate. If a follow-up issue is needed, identify it clearly.
5. Do not merge to main, deploy to production, delete unrelated files, or change repository/security settings without explicit approval.

If the task is an audit, report findings and propose issues before implementation. Ask the owner only for missing product facts, significant business/design decisions, or approvals needed to proceed. Use the agreed MVP scope to resolve routine UI implementation details independently.

# Customer-facing collection pricing

The product owner has approved collection-specific pricing: Natural Diamond (collection `Diamond`) and Lab Diamond display numeric USD prices on their catalog cards and product detail pages when a valid price is supplied. Plain Gold (collection `Gold`) does not display prices or “Price on request” anywhere in the public catalog or detail UI; preserve the wholesale quote CTA. Watches pricing is deferred; preserve existing behavior until the owner approves a policy.

Use one shared collection-aware pricing policy, not per-product or per-page copy. If a Diamond or Lab Diamond product is missing an authorized public price, omit the price row rather than displaying “Price on request” or fabricating a price, and report the missing price for owner/admin input. Demo-only prices may be used only as clearly identified development fixtures, never as live verified offers. When a priced product has a selected priced variant, display its stored price consistently and do not infer unsupported variant prices. Preserve Request Wholesale Quote for all collections. Verify representative priced, missing-price and Gold items, mixed-collection search/related cards, and product detail pages with regression tests. Do not reintroduce price text or numeric price filters for non-priced collections.
