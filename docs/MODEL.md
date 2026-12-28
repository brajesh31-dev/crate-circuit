# Integer matching and maximum flow

## Formal exercise

Let stock kinds i=1..m have nonnegative integer capacities S_i, request kinds j=1..n have demands D_j, and a binary compatibility matrix C_ij. The decision variable X_ij is an integer number of kit tokens moved from stock i to request j. The constraints are:

- X_ij ≥ 0, and X_ij=0 if C_ij=0.
- For every stock kind, sum_j X_ij ≤ S_i.
- For every request kind, sum_i X_ij ≤ D_j.

The current objective is maximize sum_i,j X_ij, meaning total fulfilled synthetic unit slots. There is no cost, priority, value, mass, quality or fairness objective. Multiple optimal plans may exist and the deterministic algorithm chooses one, not a uniquely preferred plan.

The application inspects every attempted manual change to ensure matrix dimensions, bounded integer values, compatibility and capacity constraints. It derives remaining supply and demand from that same matrix. A successful edit returns a new matrix, preserving previous state for undo. An invalid edit throws before the current state changes. The invariant ensures total placed + total remaining stock = total stock, and total placed + total unfilled demand = total demand. Returning tokens is an integer decrement of an existing cell. The app does not manufacture replacement units or silently move existing allocations.

## First-fit heuristic

Visit requests in their listed order. For each request, visit stock kinds in listed order. If compatible, assign min(remaining stock, remaining request) tokens. Skip incompatible pairs and move on. This algorithm is deterministic and feasible, but unable to reverse an earlier assignment. When a flexible request and a restrictive request compete for a limited kind, the flexible request can consume the constrained kind unnecessarily.

For the pop-up exhibit scenario, a flexible request initially accepts flat stock and consumes all five flat kits first. The flat-only request therefore remains unfilled. The heuristic fills ten slots, while a reassigned globally maximal plan fills fourteen. First-fit is retained as an intentionally simple comparator, not a recommended planning strategy for real resources.

## Maximum-flow formulation

Construct a graph with vertices source s, each stock kind, each request kind and sink t. Add edges s→stock i with capacity S_i; stock i→request j only if C_ij is true, with capacity equal to the total available supply (a valid finite upper bound); and request j→t with capacity D_j. Every feasible flow corresponds to an allocation matrix and vice versa, since flow conservation at the stock/request vertices equals the row/column model constraints. Maximizing total s-t flow is therefore equivalent to maximizing the objective.

Implement Edmonds–Karp, a breadth-first augmenting-path algorithm. Start with the original capacities as residual capacities. Find a shortest number-of-edges path with positive residual capacity from source to sink. Compute the path bottleneck (minimum residual capacity along its edges), subtract that amount along the forward edges, and add it to the reverse residual edges. Those reverse edges let later paths cancel some previous flow and redirect the same units into other compatible requests. Repeat until no augmenting path exists. Because capacities are integral, each augmentation preserves integral flow. At termination, there is no augmenting path, which is the maximum-flow condition. Extract flow on each stock→request edge as original capacity minus its current residual capacity and inspect the resulting matrix again.

The algorithm is deterministic because the vertex scan order follows fixed stock/request arrays. With m=n=4 there are only ten vertices and a small bounded set of capacities, making it appropriate to run synchronously in the browser. Edmonds–Karp has polynomial worst-case time O(VE²); this is not benchmarked as a large-scale allocation engine.

## Independent correctness oracle

The test suite constructs every 2×2 compatibility matrix (16 masks), and each of four stock/request capacities in {0,1,2}, yielding 16 × 3⁴ = 1,296 cases. An independent brute-force loop enumerates all possible four cell values in {0,1,2}, discards assignments violating the mask or row/column capacity, and records the largest count. Every maximum-flow result is compared to that oracle's optimum. Additional tests prove exact known three-scenario outputs, deterministic results, data validation and conservation, incompatible and excessive edits, and filtered ledger behavior. The finite test is not a formal proof for arbitrary graph sizes, but its independent method catches residual-edge and capacity bugs in a broad exhaustive small space. The standard theoretical correspondence supplies the general optimality rationale.

## Interpretation

A maximum count cannot make a real item safe, acceptable, available, deliverable or desired. There may be many maximum solutions with different fairness outcomes. A hypothetical unused stock token is not an environmental burden or measured waste. A request not satisfied in the exercise is not an actual person's need. If real logistics were added, objective priorities, safety, ownership, condition, costs and human review would require a distinct validated model. No such claims or data are in this application.
