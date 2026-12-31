# Issue #9 catalog audit

62 populated routes were checked on desktop Chrome and Pixel 7 emulation. The route list includes the showroom, collection landings, cross-collection types, collection types and populated URL subcategories. Style choices within a category are covered by interaction tests.

Checks cover the current breadcrumb and its expected number of linked parents, heading, active subcategory, search, filter button and drawer, chips and reset, count, card structure, image loading, page changes, empty results, pricing and layout. The updated checks also verify that closing the drawer with Escape restores focus to Filters. The image inventory test checks every recorded local image URL.

## Changes verified

- Filters now show an explained disabled state where a scope has no useful filter values. Full Showroom and Fine Gold retain their approved simpler toolbars.
- Scope filters now generate removable chips. Clear All resets scopes, ranges and attributes while preserving search and category. The drawer remains keyboard-dismissible after reset.
- Empty Diamond Chains search results no longer imply that the category is empty.
- The fixed detail and variant tests cover Gold ring/bracelet facts, wedding band and bracelet selection, pendant size/weight and quote context, and the Diamond chain galleries. Issue #6 pendant-specific work remains separately scoped. Pricing follows Issue #7 and the [missing-price list](catalog-missing-public-prices.md).

## Verification

- Lint, TypeScript checking and the production build passed.
- All 48 Playwright cases passed on desktop Chrome and Pixel 7 emulation, including 62 route checks per viewport. No cases were skipped.
- The baseline omitted Filters on 18 routes in each viewport. It also exposed scope filters that lacked chips and a focus loss when Clear All became disabled. The updated route matrix has no failing checks.
- Remaining price gaps require authorized amounts from the owner. The shared UI omits these prices and keeps the applicable wholesale quote controls.
- This work builds on the open pricing PR #8 and adds only the catalog contract link to AGENTS.md. The broader agent workflow proposed in PR #2 stays separate.

## Visual evidence

- [Gold Fancy Chains desktop before and after](previews/issue-9-fancy-desktop.webp)
- [Gold Fancy Chains mobile before and after](previews/issue-9-fancy-mobile.webp)

Each comparison places the baseline on the left and the updated page on the right. The regression suite also checks the order and viewport fit of the Gold Rings, Gold Pendants and Diamond Fancy reference layouts on both devices. No image baseline was automatically accepted.

## Route results

? passed. Disabled indicates a visible control with an explanation and no drawer. A dash means the check does not apply in that scope. Cards and results order are unchanged.

### Desktop

| Route | Breadcrumb | Heading | Navigation | Search | Filters | Drawer | Chips / reset | Count | Cards | Image | Pager | Empty | Pricing | Layout |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/catalog` | ? | ? | ? | ? | Search only | — | — | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?collection=Diamond` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?collection=Diamond&type=Earrings` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Diamond&type=Pendants` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold` | ? | ? | ? | ? | Karat quick filter | — | — | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?collection=Gold&type=Anklets` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Bracelets` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Assorted` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Bangles` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Child+ID` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Evil+Eyes` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Fancy` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Bracelets&subcategory=ID` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Chains` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Chains&subcategory=Assorted` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Chains&subcategory=Fancy` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Earrings` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Earrings&subcategory=Drops+%26+Dangles` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Earrings&subcategory=Hoops` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Earrings&subcategory=Huggies` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Angels` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Animals` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Crosses` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Hearts` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Initials+%26+Names` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Jesus+Faces` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Religious+Medals` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Saints` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Symbols+%26+Charms` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Virgin+Mary` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Zodiac` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Rings` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?collection=Gold&type=Rings&subcategory=Engagement` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Rings&subcategory=Fancy` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Rings&subcategory=Men%27s` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?collection=Gold&type=Rings&subcategory=Trio+Sets` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Rings&subcategory=Wedding+Bands` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Rings&subcategory=Women%27s` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Bracelets` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Bracelets&subcategory=Color+Stones` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Bracelets&subcategory=Fancy` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Bracelets&subcategory=Tennis` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Earrings` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Pendants` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Rings` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Rings&subcategory=Engagement` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Rings&subcategory=Wedding+Band` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Watches` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Watches&type=Timepieces` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?type=Anklets` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?type=Bracelets` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?type=Chains` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?type=Earrings` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?type=Pendants` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?type=Rings` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?type=Timepieces` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog/diamond-chains` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog/diamond-chains?subcategory=Fancy` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog/diamond-chains?subcategory=Miami+Cuban` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog/diamond-chains?subcategory=Tennis` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |

Baseline failures on the same routes

| Route | Failed checks |
| --- | --- |
| `/catalog?collection=Diamond` | Drawer |
| `/catalog?collection=Diamond&type=Earrings` | Drawer |
| `/catalog?collection=Diamond&type=Pendants` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Anklets` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Bracelets` | Drawer |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Bangles` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Evil+Eyes` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Fancy` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Bracelets&subcategory=ID` | Drawer |
| `/catalog?collection=Gold&type=Chains` | Drawer |
| `/catalog?collection=Gold&type=Chains&subcategory=Assorted` | Drawer |
| `/catalog?collection=Gold&type=Chains&subcategory=Fancy` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Earrings&subcategory=Drops+%26+Dangles` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Earrings&subcategory=Hoops` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Pendants` | Drawer |
| `/catalog?collection=Gold&type=Rings` | Drawer |
| `/catalog?collection=Gold&type=Rings&subcategory=Engagement` | Drawer |
| `/catalog?collection=Gold&type=Rings&subcategory=Men%27s` | Drawer |
| `/catalog?collection=Gold&type=Rings&subcategory=Trio+Sets` | Drawer |
| `/catalog?collection=Gold&type=Rings&subcategory=Women%27s` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Lab+Diamond` | Search, Chips / reset |
| `/catalog?collection=Lab+Diamond&type=Bracelets` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Lab+Diamond&type=Bracelets&subcategory=Color+Stones` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Lab+Diamond&type=Bracelets&subcategory=Fancy` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Lab+Diamond&type=Bracelets&subcategory=Tennis` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Lab+Diamond&type=Earrings` | Drawer |
| `/catalog?collection=Lab+Diamond&type=Pendants` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Lab+Diamond&type=Rings` | Drawer |
| `/catalog?collection=Lab+Diamond&type=Rings&subcategory=Engagement` | Drawer |
| `/catalog?collection=Watches` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Watches&type=Timepieces` | Filters, Drawer, Chips / reset |
| `/catalog?type=Anklets` | Filters, Drawer, Chips / reset |
| `/catalog?type=Bracelets` | Search, Chips / reset |
| `/catalog?type=Chains` | Search, Chips / reset |
| `/catalog?type=Earrings` | Search, Chips / reset |
| `/catalog?type=Pendants` | Search, Chips / reset |
| `/catalog?type=Rings` | Search, Chips / reset |
| `/catalog?type=Timepieces` | Filters, Drawer, Chips / reset |
| `/catalog/diamond-chains` | Drawer |

### Mobile

| Route | Breadcrumb | Heading | Navigation | Search | Filters | Drawer | Chips / reset | Count | Cards | Image | Pager | Empty | Pricing | Layout |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/catalog` | ? | ? | ? | ? | Search only | — | — | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?collection=Diamond` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?collection=Diamond&type=Earrings` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Diamond&type=Pendants` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold` | ? | ? | ? | ? | Karat quick filter | — | — | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?collection=Gold&type=Anklets` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Bracelets` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Assorted` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Bangles` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Child+ID` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Evil+Eyes` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Fancy` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Bracelets&subcategory=ID` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Chains` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Chains&subcategory=Assorted` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Chains&subcategory=Fancy` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Earrings` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Earrings&subcategory=Drops+%26+Dangles` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Earrings&subcategory=Hoops` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Earrings&subcategory=Huggies` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Angels` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Animals` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Crosses` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Hearts` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Initials+%26+Names` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Jesus+Faces` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Religious+Medals` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Saints` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Symbols+%26+Charms` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Virgin+Mary` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Pendants&subcategory=Zodiac` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Rings` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?collection=Gold&type=Rings&subcategory=Engagement` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Rings&subcategory=Fancy` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Rings&subcategory=Men%27s` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?collection=Gold&type=Rings&subcategory=Trio+Sets` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Rings&subcategory=Wedding+Bands` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Gold&type=Rings&subcategory=Women%27s` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Bracelets` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Bracelets&subcategory=Color+Stones` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Bracelets&subcategory=Fancy` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Bracelets&subcategory=Tennis` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Earrings` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Pendants` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Rings` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Rings&subcategory=Engagement` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Lab+Diamond&type=Rings&subcategory=Wedding+Band` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Watches` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?collection=Watches&type=Timepieces` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?type=Anklets` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog?type=Bracelets` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?type=Chains` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?type=Earrings` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?type=Pendants` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?type=Rings` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog?type=Timepieces` | ? | ? | ? | ? | Disabled | — | — | ? | ? | ? | — | ? | ? | ? |
| `/catalog/diamond-chains` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? |
| `/catalog/diamond-chains?subcategory=Fancy` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog/diamond-chains?subcategory=Miami+Cuban` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |
| `/catalog/diamond-chains?subcategory=Tennis` | ? | ? | ? | ? | ? | ? | ? | ? | ? | ? | — | ? | ? | ? |

Baseline failures on the same routes

| Route | Failed checks |
| --- | --- |
| `/catalog?collection=Diamond` | Drawer |
| `/catalog?collection=Diamond&type=Earrings` | Drawer |
| `/catalog?collection=Diamond&type=Pendants` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Anklets` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Bracelets` | Drawer |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Assorted` | Drawer |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Bangles` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Evil+Eyes` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Bracelets&subcategory=Fancy` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Bracelets&subcategory=ID` | Drawer |
| `/catalog?collection=Gold&type=Chains` | Drawer |
| `/catalog?collection=Gold&type=Chains&subcategory=Fancy` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Earrings` | Drawer |
| `/catalog?collection=Gold&type=Earrings&subcategory=Drops+%26+Dangles` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Earrings&subcategory=Hoops` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Gold&type=Pendants&subcategory=Jesus+Faces` | Drawer |
| `/catalog?collection=Gold&type=Rings` | Drawer |
| `/catalog?collection=Gold&type=Rings&subcategory=Men%27s` | Drawer |
| `/catalog?collection=Gold&type=Rings&subcategory=Trio+Sets` | Drawer |
| `/catalog?collection=Gold&type=Rings&subcategory=Women%27s` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Lab+Diamond` | Search, Chips / reset |
| `/catalog?collection=Lab+Diamond&type=Bracelets` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Lab+Diamond&type=Bracelets&subcategory=Color+Stones` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Lab+Diamond&type=Bracelets&subcategory=Fancy` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Lab+Diamond&type=Bracelets&subcategory=Tennis` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Lab+Diamond&type=Pendants` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Lab+Diamond&type=Rings&subcategory=Engagement` | Drawer |
| `/catalog?collection=Watches` | Filters, Drawer, Chips / reset |
| `/catalog?collection=Watches&type=Timepieces` | Filters, Drawer, Chips / reset |
| `/catalog?type=Anklets` | Filters, Drawer, Chips / reset |
| `/catalog?type=Bracelets` | Search, Chips / reset |
| `/catalog?type=Chains` | Search, Chips / reset |
| `/catalog?type=Earrings` | Search, Chips / reset |
| `/catalog?type=Pendants` | Search, Chips / reset |
| `/catalog?type=Rings` | Search, Chips / reset |
| `/catalog?type=Timepieces` | Filters, Drawer, Chips / reset |
| `/catalog/diamond-chains` | Drawer |
| `/catalog/diamond-chains?subcategory=Tennis` | Drawer |
