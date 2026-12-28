# Source context and synthetic scenario design

## Primary challenge and independent scope

The official [NASA Space Apps 2025 SpaceTrash Hack: Revolutionizing Recycling on Mars](https://www.spaceappschallenge.org/2025/challenges/spacetrash-hack-revolutionizing-recycling-on-mars/) concerns sustainable approaches to inorganic waste associated with hypothetical Martian exploration. The official [2025 challenges index](https://www.spaceappschallenge.org/2025/challenges/) describes the challenge in terms of managing, reusing or recycling waste that is brought to or accumulates on Mars. Its hypothetical mission estimate is not used as an input. Crate Circuit is an independent classroom abstraction of scheduling reusable token allocation, not a Mars-system design, hardware or recycling solution, challenge submission, award or participant project.

The [US EPA non-hazardous materials management hierarchy](https://www.epa.gov/smm/sustainable-materials-management-non-hazardous-materials-and-waste-management-hierarchy), read 2026-12-28, emphasizes preventing waste and reuse before recycling or later treatments, while acknowledging that one approach does not fit all materials or circumstances. This reference informs the educational framing that a reusable stock item might satisfy a request before considering additional production. No actual EPA dataset, recycling process, material safety information or official graphic is incorporated. We do not implement treatment or disposal, recycling rules, environmental savings calculations, cost projections or actual policy interpretation.

## Original model configurations

The data file site/data/scenarios.json is an independently authored fictional configuration marked synthetic. All descriptions, stock names, request names, counts and compatibility sets were chosen to teach an allocation property. No inventory was observed or measured. No participant project, case-study numbers, grant details, personal information or user spreadsheet is copied.

Each scenario has four stock kinds and four request kinds. A kit token can satisfy one request slot under the declared compatibility relation. The names denote hypothetical intact classroom kit categories, not material specifications, grades, real-world items or handling instructions. A count is unitless except for its educational token meaning; it is not mass, volume, monetary cost, time or emissions. Compatibility is a fictional teaching rule and must not be used to infer real suitability or safety.

- **Pop-up exhibit:** stock counts 5 flat, 4 crate, 3 sleeve, 2 tube; request counts 5 flexible, 5 flat-only, 3 box-only, 2 roll. It provides a clear conflict: first-fill the flexible request with all five flat tokens and the flat-only request cannot be filled. Maximum flow can reassign flexible tokens to other accepted stock. There are fourteen stock units and fifteen requested units.
- **Material library:** stock counts 3 flat, 6 crate, 4 sleeve, 5 tube; requests 5 flexible, 3 flat-only, 5 box-only, 2 roll. It demonstrates that having more stock than total requests is not sufficient for greedy allocation to succeed; maximum flow reaches full demand but leaves extra stock.
- **Studio swap:** stock 2 flat, 3 crate, 2 sleeve, 1 tube; demand 3 flexible, 3 flat-only, 4 tray-only, 3 roll. It demonstrates true synthetic scarcity; no optimization can exceed eight available stock tokens.

Each scenario's precise accepted-kind sets are specified in JSON rather than inferred from names or text. The loader verifies fixed schema, declared synthetic status, exact scenario/stock/request IDs, bounded integer counts and truthful set membership; invalid data show error/retry instead of fallback allocations.

## Provenance and appropriate reuse

The primary sources are conceptual references; neither the EPA's materials data nor real astronaut waste statistics are bundled. No protected illustrations, participant source, official logos, music or audiovisual content are included. The crate emblem and rack imagery were designed for this software, not copied. Source notices are in [NOTICE.md](../NOTICE.md).

The model may support learning about capacities and allocation conflicts, but not safety or suitability of actual physical objects, inventory valuation, emissions savings, logistics routing, environmental compliance, procurement, dispatch or crew support. A real resource-matching system would require verified inventory, safety, condition, legal, ownership, transport, priorities, human review and appropriate data permissions. None are represented by the synthetic exercise.
