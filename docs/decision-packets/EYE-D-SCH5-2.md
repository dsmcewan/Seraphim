# Decision packet: EYE-D-SCH5, part 2 (R1, R3, R4, R6, R7)

**Board ticket:** EYE-D-SCH5, state `ready`. You have already decided R2 (option A, 2026-11-23), and EYE-D-SIGBYTES B settled R5. This packet covers the rest of the route policy, SCH-5, as drafted at `5784564`. **Decides:** The Eye only.

Each choice below changes at most a field description, a pattern or one field in `model_route_policy.v1.json`. R3 also settles SCH-2's matching choice, M5.

---

## R1: what a `task_domain` is

Today it's any id up to 128 characters, such as `code.build`, and no list of domains exists. The router matches a task to a policy by domain, so two spellings of one domain mean two policies, or none.

| | Rule | Change |
|---|---|---|
| A | Keep it opaque. | None. `Code.Build` and `code.build` stay different domains. |
| B | A closed list in the schema. | Every new domain needs a schema change and a re-freeze. |
| **C** | **A grammar in the schema, with the list kept by The Eye outside it.** Lower case, dot-separated, 2 to 4 parts (e.g. `code.build`, `policy.compile`, `review.challenge`). The list of domains in use goes into `router/allowlist.json` as an amendment. | The pattern is tightened. The allowlist gains a `task_domains` list (a small change to ALLOWLIST-DRAFT). |

**Recommendation: C.** Case and spelling can't split a domain, and a new domain costs a signed amendment rather than a schema freeze.

## R3: which currency `max_cost_per_step_micros` is in

The roadmap says "micros" but never names the currency, and neither does the mandate's `max_spend_micros` (M5).

| | Rule | Change |
|---|---|---|
| **A** | **US dollars, fixed in both schemas:** 1 = one millionth of a US dollar. | Only the descriptions change, in SCH-5 and SCH-2. |
| B | A `currency` field (ISO 4217) on each record. | Two new fields. A child mandate's spend can no longer be compared with its parent's (M4) unless the currencies match, which needs another rule. |
| C | Leave it unstated. | Caps from different sources can't be compared, so the attenuation check means nothing. |

**Recommendation: A.** The three labs on your roster publish their API prices in US dollars. A Google Cloud billing account can be invoiced in another currency, so the router converts at the price list, not the invoice. One fixed unit keeps "child spend ≤ parent spend" a plain integer comparison. Choosing A settles M5 as well.

## R4: what `fallback_order` means

Today it's 1 to 5 unique labs, each of them eligible. It doesn't say what an eligible lab that is missing from the list is for.

| | Rule | Change |
|---|---|---|
| A | Keep it as is. | The meaning stays undefined, and the router writer decides. |
| B | It must list every eligible lab, in order. | Every eligible lab can be dispatched build work. |
| **C** | **The order in which labs get build dispatch. An eligible lab left off the list serves only review and challenge.** | The description changes, plus one verifier note. A policy can now keep a lab as reviewer-only: e.g. build on OpenAI and Anthropic, with Google kept for challenge. |

**Recommendation: C.** It gives the field a meaning you can test, and it lets a policy hold one lab back for independent challenge, which the cross-lab rule needs. Whatever the order, a failover never moves a review onto the builder's own lab. That is enforced at run time (Wave 1's SoD check), not by this field.

## R6: approval inside the record, or as a separate record

Today `eye_approval_sig_ed25519` is `null` on a draft, and a router refuses any policy that isn't signed.

| | Rule | Change |
|---|---|---|
| **A** | **Keep the signature in the record**, as the gate decision and the allowlist do. To withdraw a policy, issue a signed policy that replaces it, recorded as an `EYE_DECISION` ledger line. | None to the schema. One sentence on withdrawal goes into the README. |
| B | Keep the policy unsigned, and record approval as its own ledger event. | The router must look the approval up in the ledger before it can trust a policy. That adds a dependency, and an attack surface, to every dispatch. |

**Recommendation: A.** One signed object per policy, the same pattern as everywhere else. A router can check it without reading the ledger.

## R7: fallback between lineages inside `LOCAL_VPC`

The R2 decision lets a VPC-only policy name two or more base-weight lineages. But `fallback_order` lists labs, so it can't say which lineage to try first.

| | Rule | Change |
|---|---|---|
| **A** | **A `fallback_vpc_lineages` field:** lineages in order, each one in `eligible_vpc_lineages`. It is non-empty exactly when `LOCAL_VPC` is in `fallback_order`. As in R4, an eligible lineage left off it serves only review and challenge. | One new SCH-5 field, plus two rules. |
| B | No order: the router picks any eligible lineage. | None, but failover inside the VPC is then unpredictable, and Wave 1's failover test can't pin it. |
| C | Entries like `LOCAL_VPC:example-base-a` inside `fallback_order`. | That mixes two kinds of value in one field, and the lab enum no longer validates it. |

**Recommendation: A.** It mirrors `fallback_order`, so the R4 meaning carries over to lineages.

---

## What happens after you decide

- I revise SCH-5 (and, for R3, SCH-2's description), plus the allowlist if R1 C.
- I rerun the tests and the deliberate breaks, then send Codex a new VAL-SCH-V11 brief.
- **Timing:** if Codex has already started on `5784564`, its results still hold for SCH-1, SCH-3 and SCH-4, and for everything in SCH-2 and SCH-5 that this packet doesn't touch. Only the changed fields need rechecking.

**To decide, say:** "EYE-D-SCH5: R1 C, R3 A, R4 C, R6 A, R7 A". Any item can take a different option.
