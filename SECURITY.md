# Security

Crate Circuit is a static educational application, with no personal identity input, actual inventory data, uploads, payment, third-party runtime requests, backend, account or tracking. Its primary risks are malformed same-origin scenario data, unsafe DOM rendering, incorrect allocation state and workflow supply chain.

The scenario validator rejects malformed schema, category sets, non-integer bounded counts, unknown compatibility keys and false synthetic flags. Each plan edit is inspected for exact matrix dimensions, nonnegative integer values, compatibility and stock/request capacity. Invalid changes are never committed. The interface uses textContent and typed native controls; no HTML evaluation, remote processing or credentials are required. The CSP restricts scripts, styles, images and network connections to same origin, blocks objects/forms and base rewrites. Response headers remain under the host's control; no frame protection claim is made beyond actual configuration.

CI uses full commit-pinned actions, read-only verification without persisted checkout credentials, a pinned QA dependency with scripts disabled and the existing runner's Chrome. Only main-only Pages deployment receives Pages/OIDC permissions. CodeQL analysis is separate and must be evaluated for findings. No active release workflow, registry publication or package token exists. The inactive release draft is not authorization.

Report vulnerabilities through private repository reporting if enabled. Otherwise ask for a private disclosure channel without exposing exploit details or personal information publicly. Give the affected revision and narrow authorized reproduction. The model is not a safety, legal, environmental compliance or actual logistics decision system.
