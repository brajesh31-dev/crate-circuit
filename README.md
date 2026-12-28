# Crate Circuit

![Original Crate Circuit emblem](site/assets/emblem.svg)

**A fictional reuse allocation workshop.** Match intact reusable kit tokens to compatible request slots, account for each placed and remaining token, and compare familiar first-fit allocation with an exact maximum-flow allocation. The project develops constraint-based resource-allocation literacy through a tactile industrial label and rack interface, not another passive dashboard.

Inspired by the official [NASA Space Apps 2025 SpaceTrash Hack: Revolutionizing Recycling on Mars challenge](https://www.spaceappschallenge.org/2025/challenges/spacetrash-hack-revolutionizing-recycling-on-mars/), which asks for sustainable approaches to inorganic waste in a hypothetical Mars mission. Crate Circuit is an independent, narrower classroom adaptation about matching reusable supplies to abstract needs. It is not a mission design, actual materials management, spacecraft or engineering software, hazard or recycling guide, competition submission, award or claim of affiliation with NASA/EPA.

## Contents

- [Workshop walkthrough](#workshop-walkthrough)
- [Run locally](#run-locally)
- [What the model optimizes](#what-the-model-optimizes)
- [Three scenario outcomes](#three-scenario-outcomes)
- [Original source and architecture](#original-source-and-architecture)
- [Verification and deployment](#verification-and-deployment)
- [Repository guides](#repository-guides)

## Workshop walkthrough

1. Choose a fictional scenario: pop-up exhibit, material library or studio swap. The scenario resets to an empty allocation. The four stock kinds have integer token counts and four request kinds have integer demand; their allowed pairings are explicitly defined.
2. Select a stock card and a request card, using the keyboard-operable cards or the native dropdowns. The selected pair shows its compatibility, number of tokens already assigned, and exactly how many additional tokens can be moved without exceeding stock and request capacity.
3. Adjust the integer move quantity and allocate. Incompatible, fractional, excessive or negative changes are disallowed. Returning tokens reverses part of an existing allocation; you cannot return more than you placed. Rack cards report remaining stock and unfilled demand, with a visual strip of slots. Numbers are the authoritative readings.
4. Inspect the movement ledger. Every displayed row refers to an actual nonzero compatible connection. Filter by stock kind without changing the plan. A filtered-empty state is distinguished from a completely empty allocation. The remaining stock and shortage lists account for all stock and demand regardless of the filter.
5. Compare **Current**, **First-fit** and **Maximum** in the scoreboard. These show the number of requests filled out of total demand. First-fit uses the declared list order; maximum-flow finds the highest possible integer fulfilled count under the defined constraints. Both model alternatives start empty independently of the current manual plan.
6. Replace the plan with first-fit or maximum-flow using an explicit button. This replacement can reassign earlier choices; it never silently changes your manual plan. The button's feedback and ledger show what occurred. Undo restores the previous changed plan once, and Clear allocation creates an empty plan that can also be undone. Reloading forgets all state.
7. Read the context and limitations before applying the idea elsewhere. These are fictional kits, not physically measured items or a real safety classification. The app only provides an educational abstraction.

## Run locally

```sh
python3 -m http.server 8000 --directory site
```

Open http://localhost:8000. The site uses a native ES module and bundles its configuration as one local JSON file, so an HTTP origin is needed. No runtime libraries, credentials, actual inventory upload, browser permissions, backend or build step are required. No fallback stock is fabricated if the configuration cannot load; an error with retry appears and the editable bench is hidden.

The canonical public source preview is live at https://brajesh31-dev.github.io/crate-circuit/. Only site/ is deployed.

## What the model optimizes

Let a nonnegative integer matrix represent how many units of each stock kind are assigned to each request kind. A row cannot exceed its stock count, a column cannot exceed its demand, and disallowed pairs must stay zero. A token fills exactly one request slot and is not transformed, divided, weighed, processed or recycled. The current plan invariant is checked on every state change.

The first-fit strategy considers requests in their listed order; for each request it considers available compatible stock in listed order and transfers as many as possible. This greedy method is deterministic, fast and feasible, but it cannot reverse a prior choice, so it can perform poorly when a flexible request consumes stock needed by a restrictive request.

The maximum-flow strategy builds a directed network with a source, one vertex per stock kind, one per request kind and a sink. Source-to-stock capacity is the stock count, stock-to-request edges are present only when compatible, and request-to-sink capacity is the demand. Edmonds–Karp searches residual paths by breadth-first search, including reverse edges that allow earlier assignments to be replaced. It stops when there is no augmenting path; integral capacities ensure integral assignments. The result maximizes the total number of compatible request slots filled, not value, urgency, fairness, shipping cost, material mass, environmental impact or physical suitability.

Read [algorithm and correctness](docs/MODEL.md) for the derivation, edge cases and independent exhaustive oracle.

## Three scenario outcomes

| Synthetic scenario | Stock units | Demand units | First-fit filled | Exact maximum filled |
|---|---:|---:|---:|---:|
| Pop-up exhibit | 14 | 15 | 10 | 14 |
| Material library | 18 | 15 | 11 | 15 |
| Studio swap | 8 | 13 | 8 | 8 |

The first two deliberately teach the cost of an early flexible choice. The third shows an actual synthetic stock shortage: optimization cannot create units. These values are computed from the original JSON constraints and verified by tests; they are not actual inventory, waste or mission statistics. Unallocated stock is not automatically waste, nor are fulfilled slots automatically avoided emissions.

## Original source and architecture

```
 fictional scenario JSON
        |
   shape / capacity validation
        |
   immutable integer allocation matrix
        |
   +-----------------+---------------------+
   |                 |                     |
 manual changes    first-fit          exact maximum-flow
   |                 |                     |
   +---------- explicit plan replacement --+
        |
  conservation inspection + derived ledger
        |
 rack counts / shortage / surplus / comparisons
```

The application uses native HTML controls, original SVG token graphics, and simple CSS rack/slot styling. Model functions are independent of DOM and I/O. The controller owns the current matrix and one undo snapshot; derived quantities come only from inspection of that matrix. Source data are wholly synthetic and original, as is the artwork. No external runtime requests, user data collection, export, actual swap, or transaction occurs.

The [EPA non-hazardous materials hierarchy](https://www.epa.gov/smm/sustainable-materials-management-non-hazardous-materials-and-waste-management-hierarchy) provides general reuse-before-recycling context. We do not implement actual waste processing, disposal rules or material safety recommendations. See [source/provenance](docs/DATA.md) and [architecture](docs/ARCHITECTURE.md).

## Verification and deployment

```sh
npm test
npm install --no-save --ignore-scripts --package-lock=false playwright@1.62.1
CHROMIUM_PATH=/path/to/existing/chrome npm run test:browser
```

Eleven Node model/static tests pass. The optimizer is independently checked against exhaustive enumeration of every feasible matrix for 1,296 distinct two-stock/two-request capacity and compatibility cases (all 16 compatibility masks and four capacities each in 0–2). These are separate from the three application scenarios. Tests verify exact expected first-fit/optimum counts, integral capacity invariants, immutable edits, invalid values, filters, source links, CSP, provenance and static canonical files.

The native browser suite is prepared for 1280, 768, 390 and 320 CSS-pixel widths, each in normal and reduced motion, including actual allocation and return, incompatible and fractional rejection, keyboard rack selection, filtering/empty state, first-fit and max-flow replacement, undo, reset, scenario switch, explicit configuration failure/retry and HTTP 404. Local Chromium was unavailable and browser results remain **unverified locally**. No local installation or alternate network route was attempted. At exact source commit `0461d7371310d8944d58e976863aae883b3fc4b8`, [the hosted Pages and browser workflow](https://github.com/brajesh31-dev/crate-circuit/actions/runs/52223461339) and [CodeQL](https://github.com/brajesh31-dev/crate-circuit/actions/runs/52223461372) passed. Direct public checks matched exact home, sitemap, robots, scenario JSON and custom 404 bytes; an unknown route returned genuine HTTP 404. Independent live interaction verified first-fit 10/15, exact maximum-flow 14/15 and undo returning to 10/15. All four actual open security alert categories were zero.

The pinned GitHub Actions Pages workflow uses the hosted runner's existing Chrome/Chromium, installs only the explicitly versioned QA library, and requires all browser and model tests before deploying site/ from main. A separate pinned CodeQL workflow analyzes JavaScript and Actions. Project-specific release and licensing approval remain pending; the separately retained release draft is withheld from this preview and inactive, not a workflow dispatch or publication. There is no registry package publication.

## Repository guides

[Model and correctness](docs/MODEL.md) · [Data and provenance](docs/DATA.md) · [Architecture](docs/ARCHITECTURE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing and release](docs/TESTING.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Privacy](PRIVACY.md) · [Support](SUPPORT.md) · [Notice](NOTICE.md).
