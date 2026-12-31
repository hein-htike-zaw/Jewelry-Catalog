# Catalog UI contract

Use [Gold Rings](/catalog?collection=Gold&type=Rings) for parent category tabs and compact photographic style cards. Use [Gold Pendants](/catalog?collection=Gold&type=Pendants) for categories that go directly to their product grid. Keep existing collection and product-type photography, category depth, cream palette and typography.

## Shared catalog behavior

- Use the shared catalog view, toolbar, drawer, filter groups, product cards and pagination. Every populated route has one heading, clickable breadcrumb parents, a current location, search, a live design count and a consistent grid.
- Category and style navigation is single-select per level. Attribute filters support OR within an attribute and AND across attributes. Variant attributes must match one supported configuration. Keep compatible filters when changing categories. Opening a product and returning restores filters, search, pagination and scroll.
- Use the same Filters button and drawer when there are contextual options. When the scope has no meaningful options, show the shared disabled button and its explanation. Full Showroom retains search and count. Fine Gold retains its approved Karat shortcut, search and count. A style layer appears only where the category has relevant styles and uses its existing navigation depth.
- Active scope and attribute filters have removable chips. Clear All resets filters while preserving the URL category and search. Show Results reflects the live count. The drawer supports keyboard dismissal and returns focus to its trigger.
- A search with no matches uses the shared empty state. Pagination appears only when results exceed the page size.

## Detail and price rules

- Use shared breadcrumbs, gallery, product facts, quote and related cards. Fixed details show known facts. Variant pickers remain single-select by axis and synchronize the gallery and selected specifications. Keep category-specific detail rows.
- Diamond and Lab Diamond show only approved numeric USD prices. Omit missing prices and record the gap for the owner. Gold has no price display or price filter. Watches retain their existing price and inquiry behavior. Related cards follow the same rules as listing cards.
- Keep the existing catalog photography and variant-asset rules. Follow the [product visualization standards](product-visualization-standards.md) when touching galleries or assets.

## Definition of done

Run lint, type-check, build, and the Playwright catalog suite on desktop and mobile. The route matrix is generated from populated product scopes, so additions receive baseline checks automatically. Review representative screenshots against the approved layouts and record intentional differences before approving visual changes. Run the suite as a required CI check before merge once the owner approves CI configuration.
