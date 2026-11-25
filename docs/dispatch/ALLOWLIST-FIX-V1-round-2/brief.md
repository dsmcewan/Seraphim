Read [AGENTS.md](../../../AGENTS.md) first.

Base commit `68106067bd103ee20ca8783e3266d30ae217c354`.

# ALLOWLIST-FIX-V1

Codex dispatches Google's implementer seat for ticket 2 of 10 under EYE-D-BATCH11.

## Ground rules

- Stay inside the write cone.
- Never touch `controller/`, `telos/`, `src/router/`, `router/allowlist.json`, `OWNERSHIP.json`, or `schemas/frozen/`.
- Nobody validates their own work. Leave validation and acceptance to the independent seats.
- No secrets in any file.
- No model identifier in a commit message.
- Flag VAL-ALLOWLIST for re-pinning after the fix commit. Its brief edits are outside the write cone.

## SEAT PLAN

You are seated as the builder for this one ticket, through the SDK's file tools. This is not a fact-check. Do not verify the ticket, the decisions it quotes, the history of these files or the board. Everything you need is in this brief, and the facts it states are given. Do not run `git log`, `git show`, `grep -r`, `find` or any search over the repository or its history: each one costs a model call, and a seat in the previous batch spent 25 of them searching and wrote nothing. Your first tool call is the single edit, made with the file tools, that writes the six failing tests (step 2 below). If something looks missing, say so in your final response; do not go looking for it.

Write with the file tools (create a file, edit a file). Use `run_command` only to run the tests named below and to commit. If a file tool fails twice on the same change, write the same change with one `run_command` that runs a small python3 script, and say in your final response that you did.

Budget at most 15 tool calls. Your first request may think for several minutes; that is allowed, but decide quickly after it.

Do not run npm test. Do not start a background process. For each `node --test` call, set `WaitMsBeforeAsync` to 300000 in the `run_command` arguments so the call returns when the command finishes. Never poll with `ps` or `sleep`. The host runs the full suites. Every tool call and every wait costs one of 40 model calls.

If a step fails twice, stop and say what failed; do not try other approaches.

1. Read nothing else. The sources are in this brief. Do not run `cat` on these files again. If one more file is needed, use one call to `run_command` with `sed -n` for the needed lines. Use `run_command` with `cat` or `sed -n` for any necessary file read. Never use the view or search tools.
2. Write the failing tests in one edit to `tests/router-allowlist.test.mjs`, with one named test for each of the six lines under Tests to write first.
3. Run `node --test tests/router-allowlist.test.mjs` once. CONFIRM each of the six new tests is red for a reason in the code under test. Rewrite any new test that passes before the fix or that only asks a reference and never calls the verifier.
4. Make the fixes in `allowlist.mjs`, the JSON schema file, and the README named under Files. Make the edits with the edit-file tool, at most three calls in this step.
5. Run `node --test tests/router-allowlist.test.mjs` once. Expect green.
6. Run `git checkout -b batch11/ALLOWLIST-FIX-V1`, `git add` only the four write-cone files, then `git -c user.name='Seraphim batch11 seat' -c user.email='seat@batch11.invalid' commit -m '<a plain message with no model name>'`. The jail has no Git identity, so the `-c` flags are required. Do not push.
7. Run `node scripts/completion-packet.mjs build --commit "$(git rev-parse HEAD)" --tickets ALLOWLIST-FIX-V1 --files proposals/router-allowlist/router_allowlist.v1.json,proposals/router-allowlist/allowlist.mjs,proposals/router-allowlist/README.md,tests/router-allowlist.test.mjs --lab GOOGLE` and return its JSON. Read the script header first if the arguments fail.
8. In your final response, include a result note listing what changed, each command you ran with its exit code, and what remains NOT_ESTABLISHED. Flag that VAL-ALLOWLIST's brief needs re-pinning to the fix commit.

If the gate's log cannot be imported or used without touching a file outside the four, stop on the AL1 rollback test, report it as NOT_ESTABLISHED with the reason, and finish the other five tests. Do not widen the cone or write the head into any other file. If you cannot finish all six tests within the cap, say which are unfinished. Do not ask for more calls.

## Title

Fix the router allowlist for Codex's VAL-ALLOWLIST round 1 (items 2, 4, 5, 8, 9)

## Detail

Found by Codex in VAL-ALLOWLIST round 1. The allowlist is ALLOWLIST-DRAFT, built by Claude, in The Eye's cone; it stays a proposal (activation_authority NONE) until The Eye signs it.

## Goal

The allowlist verifier refuses every case Codex found, and the amendment chain and destination rule follow EYE-D-AL1 and EYE-D-AL3.

## Files

- proposals/router-allowlist/router_allowlist.v1.json and allowlist.mjs
- proposals/router-allowlist/README.md (AL1 and AL3 as decided)
- tests/router-allowlist.test.mjs

## Tests to write first

- an approved lab's agreement_ref of only spaces is refused
- verifySignature refuses a signature that is not exactly 128 lower-case hex, including one with a trailing space
- an endpoint on port 0 is refused, ports 1 to 65535 pass, and a host longer than 253 characters is refused
- AL1 A: verifyAmendment refuses a version whose predecessor does not carry a signature that verifies under The Eye's key, and a chain is accepted only if every link back to the first signed version verifies
- AL1 A: each accepted head is appended to the gate's hash-chained log; offering an older version, or a rival version with the same number, after a newer head was recorded is refused as a rollback
- AL3 A: two approved labs whose endpoints share a destination host are refused, comparing the parsed, lower-cased host

## Write cone

- proposals/router-allowlist/router_allowlist.v1.json
- proposals/router-allowlist/allowlist.mjs
- proposals/router-allowlist/README.md
- tests/router-allowlist.test.mjs

## Measure

npm test green; each of Codex's round 1 reproductions is a named test that fails before its fix

## Send back

a completion packet built with node scripts/completion-packet.mjs build, then Codex validates

## Planned by

Claude (planner)

## Planned on

2026-11-23

## NOT_ESTABLISHED

- lineage evidence for local checkpoints (AL5): still unchecked, as the README says; two checkpoints of the same base weights count twice if labelled differently
- which Google service the agreement covers (AL6): The Eye confirms

## Dispatch notes

- the lone-surrogate and inherited-property findings are SHARED-CHECKER-FIX's, not this ticket's
- the VAL-ALLOWLIST brief is re-pinned to the fix commit for round 2
- AL1 A reuses the acceptance gate's log (proposals/acceptance-gate/gate.mjs): if the gate's log cannot be imported or used without touching a file outside the four in the write cone, stop on the AL1 rollback test, report it as NOT_ESTABLISHED with the reason, and finish the other five tests; the seat does not widen the cone and does not record the head in any file of its own
- two checks outside the write cone: allowlist.mjs is imported by amend.mjs, and tests/router-allowlist-amend.test.mjs and tests/router-allowlist-xai-sources.test.mjs pin it (VAL-ROSTER-XAI items 1 to 4 passed on them); the host runs both before and after the change; an unexpected red there is a stop with a receipt, not an edit, because those files are outside the cone
- the seat may be unable to finish all six tests within 40 model calls: an unfinished ticket is reported as unfinished and the cap is not raised
- plan text revised 2026-11-24 by the board's writer, before the ticket was claimed, from the planning session's proposal (docs/plans/2026-11-24-allowlist-fix-v1-cone.md, commit 8aff835 on ccr-731cf5c5-fu8h7g): the earlier note's fallback wrote a file outside the write cone, which the cone audit would have flagged; the first three notes' other content is unchanged

## Team

one Neon lead with up to 3 agents: the schema and URL checks, the signature and amendment checks, and the tests

## The two decisions this ticket applies

- **EYE-D-AL1** (option A, decided by The Eye on 2026-11-23): The router trusts only an unbroken chain of roster versions, each signed with The Eye's key, back to the first version The Eye signs. It refuses any version whose predecessor does not verify, and records each accepted head in the gate's hash-chained log, so a rollback or a rival history is visible.
- **EYE-D-AL3** (option A, decided by The Eye on 2026-11-23): Each approved lab has its own destination host; the verifier refuses two approved labs on one host, so the quorum counts distinct providers. A shared platform can be added later only by a signed amendment.

## proposals/router-allowlist/router_allowlist.v1.json (918811c2d410cfcb751d61a4c5df8efb9b9208e8)

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "seraphim:schemas/router_allowlist.v1.json",
  "title": "RouterAllowlist v1 (DRAFT proposal; EYE-02 option A)",
  "description": "The approved multi-lab provider roster (roadmap v1.1 section 7, BLK-EYE-02): which labs the router may dispatch to, at which endpoints and models or VPC checkpoints, under which zero-data-retention agreement, and under which cross-lab quorum. Installed by The Eye alone at router/allowlist.json, signed with The Eye's key; changed only by a signed amendment that chains to the version it replaces. Draft by the Claude seat (ALLOWLIST-DRAFT); open choices are in proposals/router-allowlist/README.md.",
  "x-seraphim-signature": {
    "field": "eye_sig_ed25519",
    "algorithm": "Ed25519",
    "signed_bytes": "UTF-8 of \"seraphim-sig-v1\\n\" + \"seraphim:schemas/router_allowlist.v1.json\" + \"\\n\" + RFC 8785 (JCS) canonical JSON of the record without eye_sig_ed25519; every number an integer (EYE-D-SIGBYTES B)"
  },
  "type": "object",
  "additionalProperties": false,
  "required": [
    "allowlist_id",
    "version",
    "supersedes_sha256",
    "issued_ts_epoch",
    "quorum",
    "task_domains",
    "labs",
    "eye_sig_ed25519"
  ],
  "properties": {
    "allowlist_id": {
      "description": "This roster's identifier, the same across amendments.",
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}(?![\\s\\S])"
    },
    "version": {
      "description": "1 for the initial roster; each signed amendment adds 1 (AL1).",
      "type": "integer",
      "minimum": 1,
      "maximum": 9007199254740991
    },
    "supersedes_sha256": {
      "description": "SHA-256 of the full canonical bytes of the signed version this one replaces, its signature included; null exactly on version 1 (AL1, verifier check).",
      "type": [
        "string",
        "null"
      ],
      "pattern": "^[0-9a-f]{64}(?![\\s\\S])"
    },
    "issued_ts_epoch": {
      "description": "When The Eye issued this version, integer Unix-epoch seconds.",
      "type": "integer",
      "minimum": 0,
      "maximum": 9007199254740991
    },
    "quorum": {
      "description": "The cross-lab quorum rules (EYE-02 A).",
      "type": "object",
      "additionalProperties": false,
      "required": [
        "min_distinct_labs_build_review",
        "require_distinct_challenger_lab",
        "lineage_distinct_inside_vpc"
      ],
      "properties": {
        "min_distinct_labs_build_review": {
          "description": "Distinct labs a build plus its review needs; at least 2 (EYE-02 A).",
          "type": "integer",
          "minimum": 2,
          "maximum": 5
        },
        "require_distinct_challenger_lab": {
          "description": "Always true: a challenger's lab differs from the builder's.",
          "const": true
        },
        "lineage_distinct_inside_vpc": {
          "description": "Always true: inside LOCAL_VPC a distinct base-weight lineage counts as distinct (EYE-D-SCH5 A).",
          "const": true
        }
      }
    },
    "task_domains": {
      "description": "The task domains in use, which route policies may name; kept here by The Eye so a new domain is a signed amendment, not a schema change (EYE-D-SCH5 R1 C). A route policy whose task_domain is not listed is refused (a cross-record check for the router, AL8).",
      "type": "array",
      "uniqueItems": true,
      "maxItems": 256,
      "items": {
        "description": "A task domain, in SCH-5's grammar.",
        "type": "string",
        "maxLength": 128,
        "pattern": "^[a-z0-9]+(-[a-z0-9]+)*(\\.[a-z0-9]+(-[a-z0-9]+)*){1,3}(?![\\s\\S])"
      }
    },
    "labs": {
      "description": "One entry per lab, each lab at most once (verifier check). Labs not listed are not approved.",
      "type": "array",
      "minItems": 1,
      "maxItems": 5,
      "items": {
        "description": "A lab on the roster.",
        "type": "object",
        "additionalProperties": false,
        "required": [
          "provider_lab",
          "status",
          "endpoints",
          "vpc_checkpoints",
          "zero_retention"
        ],
        "properties": {
          "provider_lab": {
            "description": "The lab.",
            "type": "string",
            "enum": [
              "OPENAI",
              "ANTHROPIC",
              "GOOGLE",
              "XAI",
              "LOCAL_VPC"
            ]
          },
          "status": {
            "description": "APPROVED: the router may dispatch to it. PENDING_ATTESTATION: proposed, awaiting The Eye's agreement reference and models; never dispatched. SUSPENDED: approved before, now withdrawn; never dispatched (AL2).",
            "type": "string",
            "enum": [
              "APPROVED",
              "PENDING_ATTESTATION",
              "SUSPENDED"
            ]
          },
          "endpoints": {
            "description": "A frontier lab's endpoints: where the credential-brokering proxy forwards. Empty for LOCAL_VPC.",
            "type": "array",
            "maxItems": 16,
            "items": {
              "description": "One endpoint and the models approved on it.",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "endpoint_id",
                "base_url",
                "model_ids"
              ],
              "properties": {
                "endpoint_id": {
                  "description": "Unique across the roster (verifier check).",
                  "type": "string",
                  "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}(?![\\s\\S])"
                },
                "base_url": {
                  "description": "HTTPS only, lower-case host, optional port and path; no user info, query, fragment, or . or .. segment (AL3).",
                  "type": "string",
                  "pattern": "^https://[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+(:[0-9]{1,5})?(/(?!\\.\\.?(?:/|(?![\\s\\S])))[A-Za-z0-9._~-]+)*/?(?![\\s\\S])"
                },
                "model_ids": {
                  "description": "The provider's model names approved on this endpoint, as AgentIdentityChain.model_id names them; empty only while PENDING_ATTESTATION.",
                  "type": "array",
                  "uniqueItems": true,
                  "maxItems": 64,
                  "items": {
                    "description": "A model name.",
                    "type": "string",
                    "pattern": "^[A-Za-z0-9][A-Za-z0-9._:@/-]{0,127}(?![\\s\\S])"
                  }
                }
              }
            }
          },
          "vpc_checkpoints": {
            "description": "LOCAL_VPC's open-weight checkpoints, each pinned by digest and declared lineage. Empty for a frontier lab.",
            "type": "array",
            "maxItems": 64,
            "items": {
              "description": "One local checkpoint.",
              "type": "object",
              "additionalProperties": false,
              "required": [
                "checkpoint_id",
                "base_weight_lineage",
                "weights_sha256",
                "lineage_evidence"
              ],
              "properties": {
                "checkpoint_id": {
                  "description": "Unique across the roster (verifier check).",
                  "type": "string",
                  "pattern": "^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}(?![\\s\\S])"
                },
                "base_weight_lineage": {
                  "description": "The base weights it descends from, as AgentIdentityChain.base_weight_lineage names them (EYE-D-SCH5 A).",
                  "type": "string",
                  "pattern": "^[a-z0-9][a-z0-9._-]{0,63}(?![\\s\\S])"
                },
                "weights_sha256": {
                  "description": "SHA-256 of the weights as deployed (AL4).",
                  "type": "string",
                  "pattern": "^[0-9a-f]{64}(?![\\s\\S])"
                },
                "lineage_evidence": {
                  "description": "What establishes the lineage, e.g. the publisher's model card and release digest (AL5).",
                  "type": "string",
                  "minLength": 1,
                  "maxLength": 4096
                }
              }
            }
          },
          "zero_retention": {
            "description": "The vendor's zero-data-retention terms. No seat can verify a contract, so The Eye attests them (EYE-02 A).",
            "type": "object",
            "additionalProperties": false,
            "required": [
              "required",
              "agreement_ref",
              "attested_by"
            ],
            "properties": {
              "required": {
                "description": "Always true: zero retention is required of every vendor.",
                "const": true
              },
              "agreement_ref": {
                "description": "The agreement's name and date, as a reference; null while not yet attested.",
                "type": [
                  "string",
                  "null"
                ],
                "minLength": 1,
                "maxLength": 1024
              },
              "attested_by": {
                "description": "Always THE_EYE.",
                "const": "THE_EYE"
              }
            }
          }
        },
        "allOf": [
          {
            "if": {
              "required": [
                "provider_lab"
              ],
              "properties": {
                "provider_lab": {
                  "const": "LOCAL_VPC"
                }
              }
            },
            "then": {
              "properties": {
                "endpoints": {
                  "maxItems": 0
                }
              }
            }
          },
          {
            "if": {
              "required": [
                "provider_lab"
              ],
              "properties": {
                "provider_lab": {
                  "enum": [
                    "OPENAI",
                    "ANTHROPIC",
                    "GOOGLE",
                    "XAI"
                  ]
                }
              }
            },
            "then": {
              "properties": {
                "vpc_checkpoints": {
                  "maxItems": 0
                },
                "endpoints": {
                  "minItems": 1
                }
              }
            }
          },
          {
            "if": {
              "required": [
                "status"
              ],
              "properties": {
                "status": {
                  "const": "APPROVED"
                }
              }
            },
            "then": {
              "required": [
                "zero_retention"
              ],
              "properties": {
                "zero_retention": {
                  "properties": {
                    "agreement_ref": {
                      "type": "string"
                    }
                  }
                }
              }
            }
          },
          {
            "if": {
              "required": [
                "status",
                "provider_lab"
              ],
              "properties": {
                "status": {
                  "const": "APPROVED"
                },
                "provider_lab": {
                  "const": "LOCAL_VPC"
                }
              }
            },
            "then": {
              "properties": {
                "vpc_checkpoints": {
                  "minItems": 1
                }
              }
            }
          },
          {
            "if": {
              "required": [
                "status"
              ],
              "properties": {
                "status": {
                  "const": "APPROVED"
                }
              }
            },
            "then": {
              "properties": {
                "endpoints": {
                  "items": {
                    "properties": {
                      "model_ids": {
                        "minItems": 1
                      }
                    }
                  }
                }
              }
            }
          }
        ]
      }
    },
    "eye_sig_ed25519": {
      "description": "The Eye's Ed25519 signature, 128 lower-case hex, over the bytes x-seraphim-signature names; null while a proposal no router may load.",
      "type": [
        "string",
        "null"
      ],
      "pattern": "^[0-9a-f]{128}(?![\\s\\S])"
    }
  }
}
```

## proposals/router-allowlist/allowlist.mjs (c44cb60075c22428d1803e67216dbef94e0c31ab)

```mjs
#!/usr/bin/env node
// The router allowlist verifier (ALLOWLIST-DRAFT; EYE-02 option A). activation_authority: NONE.
//
// verifyAllowlist(doc)       the schema, then what JSON Schema cannot say: each lab once, each base_url agreeing with
//                            the platform's URL parser, endpoint and checkpoint ids unique, version 1 exactly when nothing is superseded, and a signed roster meeting its quorum.
// blockersToSign(doc)        what still stands between this document and The Eye's signature.
// verifySignature(doc, hex)  the Ed25519 signature against a raw 32-byte public key (hex), over the EYE-D-SIGBYTES B bytes.
// verifyAmendment(prev, next) next replaces prev: same roster id, version + 1, and supersedes_sha256 = digest(prev).
// digest(doc)                SHA-256 of the full canonical bytes, signature included: what an amendment chains to.
//
// CLI: node proposals/router-allowlist/allowlist.mjs check FILE [--pubkey HEX] [--previous FILE]
import { readFileSync } from "node:fs";
import { createHash, createPublicKey, verify } from "node:crypto";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { check } from "../../tests/lib/mini-schema.mjs";
import { signedBytes, canonical } from "../../schemas/drafts/signed-bytes.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
export const SCHEMA = JSON.parse(readFileSync(join(HERE, "router_allowlist.v1.json"), "utf8"));
const FRONTIER = new Set(["OPENAI", "ANTHROPIC", "GOOGLE", "XAI"]);

export const digest = doc => createHash("sha256").update(canonical(doc), "utf8").digest("hex");

const dupes = xs => [...new Set(xs.filter((x, i) => xs.indexOf(x) !== i))];

/** The distinct units a quorum counts among APPROVED labs: each frontier lab once, and each distinct lineage of an
 *  approved LOCAL_VPC checkpoint once (EYE-D-SCH5 A). */
export function approvedUnits(doc) {
  const units = new Set();
  for (const l of doc.labs ?? []) {
    if (l?.status !== "APPROVED") continue;
    if (FRONTIER.has(l.provider_lab)) units.add(`lab:${l.provider_lab}`);
    else for (const c of l.vpc_checkpoints ?? []) units.add(`lineage:${c.base_weight_lineage}`);
  }
  return [...units].sort();
}

/** Why a base_url is refused beyond the schema's pattern, or null. The pattern is one reading of a URL; the platform's
 *  parser is the one a proxy will use. They must agree: the URL must parse, and its parsed form must be its own text.
 *  Kept from the reflection experiment ownership/parsed-url (2026-11-23), which found the pattern admits hosts such as
 *  0x7f.0.0.1 and 127.1 (parsed as 127.0.0.1), 010.010.010.010 (parsed as 8.8.8.8) and ports that cannot exist. */
export function urlRefusal(u) {
  if (typeof u !== "string") return null;   // the schema reports a wrong type
  let x; try { x = new URL(u); } catch { return "does not parse as a URL"; }
  if (x.protocol !== "https:" || x.username || x.password || x.search || x.hash) return "is not a plain https URL";
  const parsed = x.origin + (x.pathname === "/" && !u.endsWith("/") ? "" : x.pathname);
  if (parsed !== u) return `parses as ${parsed}, not as written`;
  if (/^[0-9]+$/.test(x.hostname.split(".").at(-1))) return "names an IP address, not a DNS name (AL9)";
  return null;
}

export function verifyAllowlist(doc) {
  const errors = check(SCHEMA, doc);
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) return errors;
  const labs = Array.isArray(doc.labs) ? doc.labs.filter(l => l && typeof l === "object") : [];
  for (const d of dupes(labs.map(l => l.provider_lab))) errors.push(`$.labs: ${d} is listed more than once`);
  for (const l of labs) for (const e of Array.isArray(l.endpoints) ? l.endpoints : []) { const why = urlRefusal(e?.base_url); if (why) errors.push(`$.labs: base_url ${e.base_url} ${why}`); }
  for (const d of dupes(labs.flatMap(l => (Array.isArray(l.endpoints) ? l.endpoints : []).map(e => e?.endpoint_id)))) errors.push(`$.labs: endpoint_id ${d} is used more than once`);
  for (const d of dupes(labs.flatMap(l => (Array.isArray(l.vpc_checkpoints) ? l.vpc_checkpoints : []).map(c => c?.checkpoint_id)))) errors.push(`$.labs: checkpoint_id ${d} is used more than once`);
  for (const d of dupes(labs.flatMap(l => (Array.isArray(l.vpc_checkpoints) ? l.vpc_checkpoints : []).map(c => c?.weights_sha256)))) errors.push(`$.labs: weights_sha256 ${d} is pinned more than once`);
  if (Number.isInteger(doc.version) && "supersedes_sha256" in doc && ((doc.version === 1) !== (doc.supersedes_sha256 === null))) {
    errors.push("$: supersedes_sha256 is null exactly on version 1");
  }
  if (typeof doc.eye_sig_ed25519 === "string" && Number.isInteger(doc.quorum?.min_distinct_labs_build_review)) {
    const n = approvedUnits(doc).length;
    if (n < doc.quorum.min_distinct_labs_build_review) errors.push(`$: a signed roster needs ${doc.quorum.min_distinct_labs_build_review} distinct approved labs or lineages, has ${n}`);
  }
  return errors;
}

export function blockersToSign(doc) {
  const out = verifyAllowlist({ ...doc, eye_sig_ed25519: null });
  for (const l of doc.labs ?? []) {
    if (l?.status !== "PENDING_ATTESTATION") continue;
    const missing = [
      ...(l.zero_retention?.agreement_ref == null ? ["zero-retention agreement reference"] : []),
      ...((l.endpoints ?? []).some(e => !e.model_ids?.length) ? ["approved model ids"] : []),
      ...(l.provider_lab === "LOCAL_VPC" && !(l.vpc_checkpoints ?? []).length ? ["pinned checkpoints"] : []),
    ];
    out.push(`${l.provider_lab}: PENDING_ATTESTATION${missing.length ? `, needs ${missing.join(" and ")}` : ""}; The Eye sets APPROVED`);
  }
  if (Array.isArray(doc.task_domains) && doc.task_domains.length === 0) out.push("task_domains: none listed, so no route policy can name a domain; The Eye lists the domains in use");
  const n = approvedUnits(doc).length, min = doc.quorum?.min_distinct_labs_build_review ?? 2;
  if (n < min) out.push(`quorum: ${n} distinct approved labs or lineages, ${min} needed`);
  return out;
}

const SPKI_ED25519 = Buffer.from("302a300506032b6570032100", "hex");
export function verifySignature(doc, publicKeyHex) {
  if (typeof doc?.eye_sig_ed25519 !== "string" || !/^[0-9a-f]{64}$/.test(publicKeyHex)) return false;
  const key = createPublicKey({ key: Buffer.concat([SPKI_ED25519, Buffer.from(publicKeyHex, "hex")]), format: "der", type: "spki" });
  return verify(null, signedBytes(SCHEMA, doc), key, Buffer.from(doc.eye_sig_ed25519, "hex"));
}

export function verifyAmendment(prev, next) {
  const errors = [];
  if (next.allowlist_id !== prev.allowlist_id) errors.push("amendment: allowlist_id changed");
  if (next.version !== prev.version + 1) errors.push(`amendment: version must be ${prev.version + 1}`);
  if (next.supersedes_sha256 !== digest(prev)) errors.push("amendment: supersedes_sha256 is not the digest of the version it replaces");
  if (Number.isInteger(next.issued_ts_epoch) && Number.isInteger(prev.issued_ts_epoch) && next.issued_ts_epoch <= prev.issued_ts_epoch) errors.push("amendment: issued_ts_epoch must be after the version it replaces");
  return errors;
}

function main(argv) {
  const [cmd, file, ...rest] = argv;
  const opt = k => { const i = rest.indexOf(k); return i >= 0 ? rest[i + 1] : undefined; };
  if (cmd !== "check" || !file) { console.error("usage: allowlist.mjs check FILE [--pubkey HEX] [--previous FILE]"); return 2; }
  const doc = JSON.parse(readFileSync(resolve(file), "utf8"));
  const errors = verifyAllowlist(doc);
  const pub = opt("--pubkey"), prevFile = opt("--previous");
  if (prevFile) errors.push(...verifyAmendment(JSON.parse(readFileSync(resolve(prevFile), "utf8")), doc));
  const signed = typeof doc.eye_sig_ed25519 === "string";
  if (signed && !pub) errors.push("$: signed, but no --pubkey to verify it against");
  if (signed && pub && !verifySignature(doc, pub)) errors.push("$: eye_sig_ed25519 does not verify");
  const out = { valid: errors.length === 0, signed, sha256: digest(doc), approved_units: approvedUnits(doc), errors, blockers_to_sign: blockersToSign(doc) };
  console.log(JSON.stringify(out, null, 2));
  return errors.length ? 1 : 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
```

## proposals/router-allowlist/README.md (58d08d9f6b794593987ae6f4dbf851d55ba1bf33)

````md
# The router allowlist (proposal)

```
activation_authority: NONE
```

This is the draft of `router/allowlist.json`: the multi-lab provider roster the router may dispatch to (roadmap v1.1 section 7, BLK-EYE-02). It follows The Eye's decision **EYE-02 option A** of 2026-11-23 ([packet](../../docs/decision-packets/EYE-02.md)).

`router/allowlist.json` is in The Eye's write-cone and in the control plane, so this directory is a proposal by the Claude seat (board ticket ALLOWLIST-DRAFT). Only The Eye fills it in, signs it and installs it. Codex validates it (VAL-ALLOWLIST). The schema is not one of v1.1's five frozen schemas, so it sits here rather than in `schemas/drafts/`. It does reuse their checker and their signed bytes.

## Files

| File | What it is |
|---|---|
| `router_allowlist.v1.json` | The schema (Draft 2020-12) |
| `allowlist.proposed.json` | The proposed initial roster: version 1, unsigned |
| `allowlist.mjs` | The verifier and a CLI |
| `../../tests/router-allowlist.test.mjs` | The tests |

```sh
node proposals/router-allowlist/allowlist.mjs check proposals/router-allowlist/allowlist.proposed.json
node proposals/router-allowlist/allowlist.mjs check FILE --pubkey EYE_PUBLIC_KEY_HEX [--previous PREVIOUS_VERSION]
```

`check` prints:
- whether the document is valid;
- whether it is signed;
- its SHA-256, which is what an amendment chains to;
- the approved labs and lineages the quorum counts;
- every error;
- `blockers_to_sign`: what still stands between the document and The Eye's signature.

## The proposed roster

- **Labs:** OpenAI, Anthropic and Google. No xAI. No VPC, because no checkpoint exists to pin.
- **Quorum:**
  - a build plus its review needs 2 distinct labs;
  - the challenger's lab differs from the builder's;
  - inside `LOCAL_VPC`, a distinct base-weight lineage counts as distinct (EYE-D-SCH5 A).
- **Status:** every lab is `PENDING_ATTESTATION`. Two things are The Eye's, and no seat fills them in:
  - each vendor's **zero-data-retention agreement reference**, because no seat can verify a contract;
  - the **approved model ids** on each endpoint.
- **Before signing:** The Eye sets each lab to `APPROVED` and sets `issued_ts_epoch` to the time of issue. Until then the router dispatches to nothing.

- **Task domains:** `task_domains` lists the domains route policies may name (EYE-D-SCH5 R1 C). The proposal leaves it empty, because which domains are in use is The Eye's to say.

Today `check` gives five blockers: one per lab, the empty domain list, and the quorum (0 of 2 approved).

## The rules

| Rule | Where it is enforced |
|---|---|
| Only `https://` with a lower-case host. No user info, query, fragment, or `.` or `..` path segment. | Schema |
| A frontier lab has endpoints and no checkpoints. `LOCAL_VPC` has checkpoints and no endpoints. | Schema |
| `APPROVED` needs a zero-retention agreement reference. A frontier lab also needs at least one model id; `LOCAL_VPC` needs at least one checkpoint. | Schema |
| Zero retention is always required, and always attested by `THE_EYE`. | Schema |
| The quorum is at least 2, and the challenger and lineage rules are fixed `true`. | Schema |
| `task_domains` uses SCH-5's domain grammar (lower case, 2 to 4 dot-separated parts), with each domain listed once. | Schema |
| Each `base_url` agrees with the platform's URL parser: it parses, its parsed form is its own text, and its host is a DNS name, not an IP address. The pattern alone admits `0x7f.0.0.1` and `127.1` (both parse as `127.0.0.1`), `010.010.010.010` (parses as `8.8.8.8`) and ports that can't exist. | Verifier |
| Each lab appears once. Endpoint ids, checkpoint ids and weight digests are each unique across the roster. | Verifier |
| `supersedes_sha256` is `null` exactly on version 1. | Verifier |
| A **signed** roster meets its quorum. Each approved frontier lab counts once, and each distinct lineage of an approved VPC checkpoint counts once. Pending and suspended labs don't count. | Verifier |
| The signature is Ed25519 over the EYE-D-SIGBYTES B bytes (`seraphim-sig-v1`, then this schema's `$id`, then JCS without `eye_sig_ed25519`). | Verifier |
| An amendment keeps the roster id, adds 1 to the version, is issued later, and sets `supersedes_sha256` to the previous signed version's full digest, signature included. | Verifier (`--previous`) |

**Tests:** 9 of 9 pass, including the Python jsonschema cross-check. Sixteen deliberate breaks of the verifier and schema each turned them red. Writing the tests found one real gap: the URL path pattern first admitted a `..` segment. It is fixed, and those cases are now tested.

## Open choices for The Eye

| # | Question | Draft choice |
|---|---|---|
| AL1 | How amendments chain | Versions count up from 1. Each version names the SHA-256 of the full signed version it replaces, so a re-signed or edited earlier version breaks the chain. |
| AL2 | Withdrawing a lab | `SUSPENDED` keeps the entry, and the router never dispatches to it. Removing the entry also works. Either way it takes a signed amendment. |
| AL3 | What an endpoint is | A base URL that the credential-brokering proxy (W1-C1) forwards to. Seats never see it with a key. Regional endpoints are separate entries. |
| AL4 | What `weights_sha256` hashes | Not defined: one file, or a manifest of shards. It has to be fixed before the first VPC checkpoint is pinned. |
| AL5 | What establishes a lineage | Free text (`lineage_evidence`), declared by The Eye. Nothing checks it. |
| AL6 | **Google's endpoint** | Proposed as Vertex AI (`aiplatform.googleapis.com`) rather than the Gemini API (`generativelanguage.googleapis.com`). **This is an assumption.** The endpoint must be the one the zero-retention agreement covers, and only The Eye knows which service the agreement is for. The same goes for OpenAI's and Anthropic's endpoints. |
| AL7 | Spend and budget | Not in this file. Per-step caps are in the route policy (SCH-5), in millionths of a US dollar (EYE-D-SCH5 R3 A), and the budget is in COORD-LIVE-ROUTING. |
| AL9 | IP addresses as endpoints | Refused: a roster endpoint is a DNS name. A VPC appliance reached by private address would need this relaxed, by The Eye. |
| AL8 | Checking a policy's domain against this list | That is a check across two records, which the router makes when it loads a policy (W1-C1). This verifier checks only the list itself: the SCH-5 grammar, with each domain listed once. |

The parsed-URL rule came from the builder team's reflection experiment `ownership/parsed-url` (2026-11-23), kept because it found those gaps.

## What this does not do

- It doesn't sign anything. The Eye's key comes from the key ceremony (EYE-03), and signing is board ticket EYE-02-SIGN.
- It doesn't install `router/allowlist.json`, and nothing loads it yet. The router is W1-C1.
- It holds no API keys. Keys belong to the credential-brokering proxy, not to this file or any seat.
````

## tests/router-allowlist.test.mjs (e1ed757905a236e57e152733c478e33f96a9913f)

```mjs
// ALLOWLIST-DRAFT: the router/allowlist.json schema and the proposed initial roster (EYE-02 option A, decided by The
// Eye 2026-11-23). The proposal is exactly OpenAI, Anthropic and Google, no VPC, all pending The Eye's attestation; the
// schema and verifier refuse anything that could widen dispatch; the signature uses the EYE-D-SIGBYTES B bytes; an
// amendment chains to the version it replaces; Python jsonschema gives the same schema verdicts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { generateKeyPairSync, sign } from "node:crypto";
import { check } from "./lib/mini-schema.mjs";
import { signedBytes } from "../schemas/drafts/signed-bytes.mjs";
import { urlRefusal, SCHEMA, verifyAllowlist, blockersToSign, verifySignature, verifyAmendment, digest, approvedUnits } from "../proposals/router-allowlist/allowlist.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DIR = join(ROOT, "proposals/router-allowlist");
const PROPOSED = JSON.parse(readFileSync(join(DIR, "allowlist.proposed.json"), "utf8"));
const END = "(?![\\s\\S])";
const LINE_ENDINGS = { LF: "\n", CRLF: "\r\n", CR: "\r", LS: " ", PS: " ", NEL: "\u0085" };
const clone = v => JSON.parse(JSON.stringify(v));

// A completed roster, as The Eye might fill the proposal in. Agreement names and model ids are placeholders.
const approved = () => {
  const d = clone(PROPOSED);
  d.task_domains = ["code.build", "policy.build", "review.challenge"];
  for (const l of d.labs) {
    l.status = "APPROVED";
    l.zero_retention.agreement_ref = `example zero-retention agreement for ${l.provider_lab}, 2026-11-23`;
    l.endpoints[0].model_ids = [`example-${l.provider_lab.toLowerCase()}-model`];
  }
  return d;
};
const vpcLab = (lineages = ["example-base-a", "example-base-b"]) => ({
  provider_lab: "LOCAL_VPC", status: "APPROVED", endpoints: [],
  vpc_checkpoints: lineages.map((g, i) => ({ checkpoint_id: `ckpt-${i}`, base_weight_lineage: g, weights_sha256: String(i + 1).repeat(64), lineage_evidence: "Publisher model card and release digest." })),
  zero_retention: { required: true, agreement_ref: "Runs inside the client perimeter; no egress.", attested_by: "THE_EYE" },
});
const keys = () => { const k = generateKeyPairSync("ed25519"); return { ...k, hex: k.publicKey.export({ format: "der", type: "spki" }).subarray(-32).toString("hex") }; };
const signed = (d, k) => ({ ...d, eye_sig_ed25519: sign(null, signedBytes(SCHEMA, d), k.privateKey).toString("hex") });

const allPatterns = (s, at = "$") => !s || typeof s !== "object" ? [] : [
  ...(typeof s.pattern === "string" ? [[at, s.pattern]] : []),
  ...Object.entries(s.properties ?? {}).flatMap(([k, v]) => allPatterns(v, `${at}.${k}`)),
  ...allPatterns(s.items, `${at}[]`), ...allPatterns(s.if, `${at}<if>`), ...allPatterns(s.then, `${at}<then>`),
  ...(s.allOf ?? []).flatMap((b, i) => allPatterns(b, `${at}<allOf ${i}>`)),
];

test("the schema: anchored patterns at every depth, closed objects, and the EYE-D-SIGBYTES B signature", () => {
  const ps = allPatterns(SCHEMA);
  assert.ok(ps.length >= 9);
  for (const [at, p] of ps) assert.ok(p.startsWith("^") && p.endsWith(END) && !/(^|[^\\])\$/.test(p), `${at}: ${p}`);
  const closed = (s, at) => { if (s?.type === "object") assert.equal(s.additionalProperties, false, at); for (const [k, v] of Object.entries(s?.properties ?? {})) closed(v, `${at}.${k}`); if (s?.items) closed(s.items, `${at}[]`); };
  closed(SCHEMA, "$");
  assert.equal(SCHEMA["x-seraphim-signature"].field, "eye_sig_ed25519");
  assert.ok(SCHEMA["x-seraphim-signature"].signed_bytes.includes(SCHEMA.$id));
  assert.deepEqual(SCHEMA.properties.labs.items.properties.provider_lab.enum, ["OPENAI", "ANTHROPIC", "GOOGLE", "XAI", "LOCAL_VPC"]);
});

test("the proposal is EYE-02 A exactly: OpenAI, Anthropic, Google, no VPC, quorum 2, unsigned, every lab pending The Eye", () => {
  assert.deepEqual(verifyAllowlist(PROPOSED), []);
  assert.deepEqual(PROPOSED.labs.map(l => l.provider_lab), ["OPENAI", "ANTHROPIC", "GOOGLE"]);
  assert.deepEqual(PROPOSED.quorum, { min_distinct_labs_build_review: 2, require_distinct_challenger_lab: true, lineage_distinct_inside_vpc: true });
  assert.equal(PROPOSED.version, 1); assert.equal(PROPOSED.supersedes_sha256, null); assert.equal(PROPOSED.eye_sig_ed25519, null);
  for (const l of PROPOSED.labs) {
    assert.equal(l.status, "PENDING_ATTESTATION", l.provider_lab);
    assert.equal(l.zero_retention.agreement_ref, null, `${l.provider_lab}: no seat attests a contract`);
    assert.deepEqual(l.vpc_checkpoints, []); assert.deepEqual(l.endpoints[0].model_ids, [], `${l.provider_lab}: models are The Eye's to name`);
  }
  assert.deepEqual(PROPOSED.task_domains, [], "the domains in use are The Eye's to list (EYE-D-SCH5 R1 C)");
  assert.deepEqual(approvedUnits(PROPOSED), []);
  const b = blockersToSign(PROPOSED);
  assert.equal(b.length, 5);
  assert.ok(b.some(e => e.startsWith("task_domains: none listed")));
  assert.ok(b.at(-1).startsWith("quorum: 0"));
});

test("a completed roster signed with The Eye's key verifies; any edit, another key or another schema's prefix does not", () => {
  const k = keys(), d = signed(approved(), k);
  assert.deepEqual(verifyAllowlist(d), []);
  assert.deepEqual(blockersToSign(d), []);
  assert.equal(verifySignature(d, k.hex), true);
  assert.equal(verifySignature(d, keys().hex), false, "another key");
  const edited = clone(d); edited.labs[2].endpoints[0].base_url = "https://generativelanguage.googleapis.com/v1beta";
  assert.equal(verifySignature(edited, k.hex), false, "an edited endpoint");
  const added = clone(d); added.labs[0].endpoints[0].model_ids.push("another-model");
  assert.equal(verifySignature(added, k.hex), false, "an added model");
  const asMandate = { ...approved(), eye_sig_ed25519: sign(null, signedBytes(JSON.parse(readFileSync(join(ROOT, "schemas/drafts/mandate_envelope.v1.json"), "utf8")), approved()), k.privateKey).toString("hex") };
  assert.equal(verifySignature(asMandate, k.hex), false, "signed under the mandate schema's prefix");
  assert.equal(verifySignature(approved(), k.hex), false, "unsigned");
});

test("everything that could widen dispatch is refused", () => {
  const cases = {
    "a lab listed twice": d => { const l = clone(d.labs[0]); l.endpoints[0].endpoint_id = "openai-api-2"; d.labs.push(l); },
    "a frontier lab with checkpoints": d => d.labs[0].vpc_checkpoints = vpcLab().vpc_checkpoints,
    "a frontier lab with no endpoint": d => d.labs[0].endpoints = [],
    "LOCAL_VPC with an endpoint": d => d.labs.push({ ...vpcLab(), endpoints: [{ ...clone(d.labs[0].endpoints[0]), endpoint_id: "vpc-endpoint" }] }),
    "APPROVED LOCAL_VPC with no checkpoint": d => d.labs.push({ ...vpcLab(), vpc_checkpoints: [] }),
    "APPROVED without an agreement": d => d.labs[0].zero_retention.agreement_ref = null,
    "APPROVED with no model": d => d.labs[0].endpoints[0].model_ids = [],
    "zero retention not required": d => d.labs[0].zero_retention.required = false,
    "attested by a seat": d => d.labs[0].zero_retention.attested_by = "CLAUDE",
    "an unknown status": d => d.labs[0].status = "TRIAL",
    "an unknown lab": d => d.labs[0].provider_lab = "META",
    "plain http": d => d.labs[0].endpoints[0].base_url = "http://api.openai.com/v1",
    "credentials in the URL": d => d.labs[0].endpoints[0].base_url = "https://user:pw@api.openai.com/v1",
    "a query string": d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/v1?key=x",
    "an upper-case host": d => d.labs[0].endpoints[0].base_url = "https://API.openai.com/v1",
    "a bare host with no dot": d => d.labs[0].endpoints[0].base_url = "https://localhost/v1",
    "a path with ..": d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/../v1",
    "a trailing ..": d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/v1/..",
    "a . segment": d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/./v1",
    "an endpoint id reused": d => d.labs[1].endpoints[0].endpoint_id = d.labs[0].endpoints[0].endpoint_id,
    "a repeated model": d => d.labs[0].endpoints[0].model_ids.push(d.labs[0].endpoints[0].model_ids[0]),
    "quorum of one": d => d.quorum.min_distinct_labs_build_review = 1,
    "challenger rule off": d => d.quorum.require_distinct_challenger_lab = false,
    "lineage rule off": d => d.quorum.lineage_distinct_inside_vpc = false,
    "version 1 superseding something": d => d.supersedes_sha256 = "a".repeat(64),
    "version 2 superseding nothing": d => d.version = 2,
    "an unknown top-level field": d => d.note = "x",
    "an unknown lab field": d => d.labs[0].note = "x",
    "an upper-case lineage": d => d.labs.push(vpcLab(["Example-base-a", "example-base-b"])),
    "a checkpoint id reused": d => { const v = vpcLab(); v.vpc_checkpoints[1].checkpoint_id = v.vpc_checkpoints[0].checkpoint_id; d.labs.push(v); },
    "one weights digest pinned twice": d => { const v = vpcLab(); v.vpc_checkpoints[1].weights_sha256 = v.vpc_checkpoints[0].weights_sha256; d.labs.push(v); },
    "empty lineage evidence": d => { const v = vpcLab(); v.vpc_checkpoints[0].lineage_evidence = ""; d.labs.push(v); },
    "a fractional quorum": d => d.quorum.min_distinct_labs_build_review = 2.5,
    "an upper-case task domain": d => d.task_domains.push("Code.Review"),
    "a one-part task domain": d => d.task_domains.push("code"),
    "a repeated task domain": d => d.task_domains.push(d.task_domains[0]),
    "task_domains missing": d => delete d.task_domains,
  };
  for (const [n, f] of Object.entries(cases)) { const d = approved(); f(d); assert.ok(verifyAllowlist(d).length > 0, n); }
});

test("a signed roster must meet its quorum, counting each approved frontier lab and each distinct VPC lineage once", () => {
  const sig = d => ({ ...d, eye_sig_ed25519: "ab".repeat(64) });
  const one = approved(); one.labs = one.labs.slice(0, 1);
  assert.ok(verifyAllowlist(sig(one)).some(e => e.includes("has 1")), "one lab");
  assert.deepEqual(verifyAllowlist(one), [], "an unsigned draft may be short; blockersToSign says so");
  assert.ok(blockersToSign(one).some(e => e.startsWith("quorum: 1")));
  const pending = approved(); pending.labs[1].status = "PENDING_ATTESTATION"; pending.labs[2].status = "SUSPENDED";
  assert.ok(verifyAllowlist(sig(pending)).some(e => e.includes("has 1")), "pending and suspended labs do not count");
  const vpc = { ...approved(), labs: [vpcLab()] };
  assert.deepEqual(approvedUnits(vpc), ["lineage:example-base-a", "lineage:example-base-b"]);
  assert.deepEqual(verifyAllowlist(sig(vpc)), [], "VPC-only, two lineages");
  const sameLineage = { ...approved(), labs: [vpcLab(["example-base-a", "example-base-a"])] };
  assert.ok(verifyAllowlist(sig(sameLineage)).some(e => e.includes("has 1")), "two checkpoints of one lineage are one");
  const three = approved(); three.quorum.min_distinct_labs_build_review = 4;
  assert.ok(verifyAllowlist(sig(three)).some(e => e.includes("needs 4")));
});

test("an amendment chains to the exact signed version it replaces", () => {
  const k = keys(), v1 = signed(approved(), k);
  const v2 = () => { const d = clone(v1); d.version = 2; d.supersedes_sha256 = digest(v1); d.issued_ts_epoch = v1.issued_ts_epoch + 86400; d.labs.push({ ...vpcLab(), status: "PENDING_ATTESTATION" }); d.eye_sig_ed25519 = null; return signed(d, k); };
  assert.deepEqual(verifyAllowlist(v2()), []);
  assert.deepEqual(verifyAmendment(v1, v2()), []);
  assert.equal(verifySignature(v2(), k.hex), true);
  const resigned = { ...v1, eye_sig_ed25519: signed({ ...approved(), issued_ts_epoch: v1.issued_ts_epoch }, keys()).eye_sig_ed25519 };
  assert.ok(verifyAmendment(resigned, v2()).some(e => e.includes("digest")), "the digest covers v1's signature");
  for (const [n, f, frag] of [["a skipped version", d => d.version = 3, "version"], ["a new roster id", d => d.allowlist_id = "other", "allowlist_id"], ["an earlier issue time", d => d.issued_ts_epoch = v1.issued_ts_epoch, "issued_ts_epoch"]]) {
    const d = v2(); f(d); assert.ok(verifyAmendment(v1, d).some(e => e.includes(frag)), n);
  }
});

const PATCHED = {
  allowlist_id: (d, v) => d.allowlist_id = v, task_domain: (d, v) => d.task_domains = [v], endpoint_id: (d, v) => d.labs[0].endpoints[0].endpoint_id = v, base_url: (d, v) => d.labs[0].endpoints[0].base_url = v,
  model_id: (d, v) => d.labs[0].endpoints[0].model_ids = [v], checkpoint_id: (d, v) => d.labs.push({ ...vpcLab(), vpc_checkpoints: [{ ...vpcLab().vpc_checkpoints[0], checkpoint_id: v }, vpcLab().vpc_checkpoints[1]] }),
  base_weight_lineage: (d, v) => d.labs.push({ ...vpcLab(), vpc_checkpoints: [{ ...vpcLab().vpc_checkpoints[0], base_weight_lineage: v }, vpcLab().vpc_checkpoints[1]] }),
  weights_sha256: (d, v) => d.labs.push({ ...vpcLab(), vpc_checkpoints: [{ ...vpcLab().vpc_checkpoints[0], weights_sha256: v }, vpcLab().vpc_checkpoints[1]] }),
  supersedes_sha256: (d, v) => { d.version = 2; d.supersedes_sha256 = v; }, eye_sig_ed25519: (d, v) => d.eye_sig_ed25519 = v,
};
const SAMPLES = { allowlist_id: "roster", task_domain: "code.build", endpoint_id: "openai-api", base_url: "https://api.openai.com/v1", model_id: "example-model", checkpoint_id: "ckpt-0", base_weight_lineage: "example-base-a", weights_sha256: "1".repeat(64), supersedes_sha256: "a".repeat(64), eye_sig_ed25519: "ab".repeat(64) };

test("a leading or trailing line ending on any patterned value is refused, at every depth", () => {
  for (const [f, patch] of Object.entries(PATCHED)) {
    const ok = approved(); patch(ok, SAMPLES[f]);
    assert.deepEqual(check(SCHEMA, ok), [], `${f} sample`);
    for (const [n, e] of Object.entries(LINE_ENDINGS)) for (const v of [SAMPLES[f] + e, e + SAMPLES[f]]) {
      const d = approved(); patch(d, v); assert.ok(check(SCHEMA, d).length > 0, `${f} with ${n}`);
    }
  }
});

const PY = spawnSync("python3", ["-I", "-c", "import jsonschema"], { encoding: "utf8" });
test("Python jsonschema and the Node checker agree on every schema case", { skip: PY.status !== 0 ? "python3 with jsonschema is not installed" : false }, () => {
  const cases = [{ name: "proposed", record: PROPOSED }, { name: "approved", record: approved() }, { name: "vpc", record: { ...approved(), labs: [vpcLab()] } }];
  const mut = (name, f) => { const d = approved(); f(d); cases.push({ name, record: d }); };
  mut("frontier with checkpoint", d => d.labs[0].vpc_checkpoints = vpcLab().vpc_checkpoints);
  mut("frontier no endpoint", d => d.labs[0].endpoints = []);
  mut("vpc with endpoint", d => d.labs.push({ ...vpcLab(), endpoints: [{ ...clone(d.labs[0].endpoints[0]), endpoint_id: "vpc-endpoint" }] }));
  mut("approved vpc no checkpoint", d => d.labs.push({ ...vpcLab(), vpc_checkpoints: [] }));
  mut("approved no agreement", d => d.labs[0].zero_retention.agreement_ref = null);
  mut("approved no model", d => d.labs[0].endpoints[0].model_ids = []);
  mut("pending no model", d => { d.labs[0].status = "PENDING_ATTESTATION"; d.labs[0].endpoints[0].model_ids = []; d.labs[0].zero_retention.agreement_ref = null; });
  mut("http", d => d.labs[0].endpoints[0].base_url = "http://api.openai.com/v1");
  mut("query", d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/v1?x=1");
  mut("port", d => d.labs[0].endpoints[0].base_url = "https://api.openai.com:8443/v1/");
  mut("dot-dot segment", d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/v1/../x");
  mut("dot-prefixed segment", d => d.labs[0].endpoints[0].base_url = "https://api.openai.com/.well-known");
  mut("quorum 1", d => d.quorum.min_distinct_labs_build_review = 1);
  mut("extra field", d => d.labs[0].note = "x");
  mut("upper-case domain", d => d.task_domains = ["Code.Build"]);
  mut("five-part domain", d => d.task_domains = ["a.b.c.d.e"]);
  for (const [f, patch] of Object.entries(PATCHED)) for (const [n, e] of Object.entries(LINE_ENDINGS)) mut(`${f} + ${n}`, d => patch(d, SAMPLES[f] + e));
  const file = join(mkdtempSync(join(tmpdir(), "allowlist-")), "schema.json");
  writeFileSync(file, JSON.stringify(SCHEMA));
  const run = spawnSync("python3", ["-I", join(ROOT, "tests/cross/jsonschema_check.py"), file], { input: JSON.stringify(cases), encoding: "utf8", maxBuffer: 64 << 20 });
  assert.equal(run.status, 0, run.stderr);
  const py = JSON.parse(run.stdout);
  for (const c of cases) assert.equal(py[c.name], check(SCHEMA, c.record).length === 0, `${c.name}: python=${py[c.name]}`);
});

test("the CLI: 0 for a valid document, 1 for an invalid or unverified one, 2 for bad usage", () => {
  const cli = (...a) => spawnSync(process.execPath, [join(DIR, "allowlist.mjs"), ...a], { encoding: "utf8" });
  const r = cli("check", join(DIR, "allowlist.proposed.json"));
  assert.equal(r.status, 0, r.stdout);
  const out = JSON.parse(r.stdout);
  assert.equal(out.valid, true); assert.equal(out.signed, false); assert.equal(out.sha256, digest(PROPOSED)); assert.equal(out.blockers_to_sign.length, 5);
  const w = mkdtempSync(join(tmpdir(), "allowlist-")), k = keys(), d = signed(approved(), k);
  writeFileSync(join(w, "v1.json"), JSON.stringify(d));
  assert.equal(cli("check", join(w, "v1.json"), "--pubkey", k.hex).status, 0);
  assert.equal(cli("check", join(w, "v1.json"), "--pubkey", keys().hex).status, 1, "wrong key");
  assert.equal(cli("check", join(w, "v1.json")).status, 1, "signed but no key given");
  assert.equal(cli("nonsense").status, 2);
});

test("a base_url must agree with the platform's URL parser: hosts that parse as another address, and impossible ports, are refused", () => {
  const url = u => { const d = approved(); d.labs[0].endpoints[0].base_url = u; return { schema: check(SCHEMA, d).length === 0, verifier: verifyAllowlist(d).length === 0 }; };
  for (const u of ["https://api.openai.com/v1", "https://api.openai.com/v1/", "https://api.openai.com", "https://api.openai.com:8443/v1", "https://aiplatform.googleapis.com/v1", "https://a.b/v1/.well-known"]) {
    assert.deepEqual(url(u), { schema: true, verifier: true }, u);
  }
  // Each of these passes the schema's pattern, and is caught only by parsing.
  const caught = { "https://0x7f.0.0.1/v1": /parses as https:\/\/127\.0\.0\.1/, "https://127.1/v1": /127\.0\.0\.1/, "https://010.010.010.010/v1": /8\.8\.8\.8/, "https://api.openai.com:443/v1": /not as written/,
    "https://a.b:00443/v1": /not as written/, "https://a.b:99999/v1": /does not parse/, "https://1.2.3.256/v1": /does not parse/, "https://1.2.3.4/v1": /IP address/, "https://a.1/v1": /does not parse/ };
  for (const [u, why] of Object.entries(caught)) { assert.deepEqual(url(u), { schema: true, verifier: false }, u); assert.match(urlRefusal(u), why, u); }
  for (const u of ["https://api.openai.com/v1", "https://xn--pple-43d.com/v1"]) assert.equal(urlRefusal(u), null, u);
  assert.equal(urlRefusal(42), null, "a wrong type is the schema's to report");
  // The parser never admits what the pattern refuses: the verifier needs both.
  for (const u of ["http://api.openai.com/v1", "https://user:pw@api.openai.com/v1", "https://api.openai.com/v1?x=1", "https://API.openai.com/v1", "https://api.openai.com/../v1", "https://a-.b/v1"]) assert.equal(url(u).verifier, false, u);
});
```

## proposals/acceptance-gate/gate.mjs (f095eabc7eb7278da3f8e4f2c285a4c1887e7f44)

```mjs
#!/usr/bin/env node
// Seraphim acceptance gate -- PROPOSAL, activation_authority: NONE (see README.md beside this file).
//
// A candidate is accepted only when all of these hold, checked here and again on every replay:
//   1. the candidate's tree hash is re-derived from the bytes on disk (never taken from a seat's report);
//   2. a decision record names exactly that tree hash and says ACCEPT;
//   3. the decision is signed with Ed25519 by the one trusted, pinned public key;
//   4. the acceptance log it would extend verifies end to end (chain, signatures, no torn tail).
// Anything missing, malformed or mismatched is a typed refusal and nothing is recorded as accepted.
//
// Tree hash: Git's tree object id in a SHA-256 repository (git init --object-format=sha256; git add -A;
// git write-tree) over the directory as it is on disk, excluding .git entries. Regular files are 100644 or
// 100755 (owner execute bit), symlinks 120000 (the link text), directories 40000; empty directories are
// omitted, as Git omits them. Any other file type is refused.
import { createHash, createPublicKey, verify as edVerify } from "node:crypto";
import { lstatSync, readdirSync, readFileSync, readlinkSync, openSync, writeSync, fsyncSync, closeSync,
  existsSync, ftruncateSync, unlinkSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const DECISION_SCHEMA = "seraphim.acceptance.decision/v1";
export const LOG_SCHEMA = "seraphim.acceptance.log/v1";
export const KEY_SCHEMA = "seraphim.trusted-key/v1";
export const CHECKPOINT_SCHEMA = "seraphim.acceptance.checkpoint/v1";
const HEX64 = /^[0-9a-f]{64}(?![\s\S])/;
const HEX128 = /^[0-9a-f]{128}(?![\s\S])/;
const SUBJECT = /^[A-Za-z0-9][A-Za-z0-9._:/@-]{0,127}(?![\s\S])/;
const sha256 = b => createHash("sha256").update(b).digest();
const sha256hex = b => createHash("sha256").update(b).digest("hex");

export class Refusal extends Error {
  constructor(code, why, extra = {}) { super(`${code}: ${why}`); this.code = code; this.why = why; Object.assign(this, extra); }
}
const refuse = (code, why, extra) => { throw new Refusal(code, why, extra); };

// ---------------------------------------------------------------- tree hash (Git, SHA-256 object format)

function gitObject(type, body) { return sha256(Buffer.concat([Buffer.from(`${type} ${body.length}\0`), body])); }

function treeOf(dir) {
  const entries = [];
  for (const name of readdirSync(dir, { encoding: "buffer" })) {
    if (name.equals(Buffer.from(".git"))) continue;
    const p = Buffer.concat([Buffer.from(dir), Buffer.from("/"), name]);
    const st = lstatSync(p);
    if (st.isFile()) {
      entries.push({ name, mode: st.mode & 0o100 ? "100755" : "100644", id: gitObject("blob", readFileSync(p)) });
    } else if (st.isSymbolicLink()) {
      entries.push({ name, mode: "120000", id: gitObject("blob", readlinkSync(p, { encoding: "buffer" })) });
    } else if (st.isDirectory()) {
      const sub = treeOf(p);  // a Buffer path, so names that are not valid UTF-8 survive exactly
      if (sub) entries.push({ name, mode: "40000", id: sub, dir: true });
    } else {
      refuse("UNSUPPORTED_FILE", `${p.toString()} is neither a regular file, a symlink nor a directory`);
    }
  }
  if (entries.length === 0) return null;
  // Git orders entries by name bytes, comparing a directory's name as if it ended in "/".
  const key = e => e.dir ? Buffer.concat([e.name, Buffer.from("/")]) : e.name;
  entries.sort((a, b) => Buffer.compare(key(a), key(b)));
  return gitObject("tree", Buffer.concat(entries.map(e => Buffer.concat([Buffer.from(`${e.mode} `), e.name, Buffer.from([0]), e.id]))));
}

/** The candidate's tree hash, re-derived from disk: Git's SHA-256 tree id, lower-case hex. */
export function treeHash(dir) {
  const st = (() => { try { return statSync(dir); } catch { return null; } })();
  if (!st?.isDirectory()) refuse("NO_CANDIDATE", `${dir} is not a directory`);
  return (treeOf(resolve(dir)) ?? gitObject("tree", Buffer.alloc(0))).toString("hex");
}

// ---------------------------------------------------------------- canonical bytes and signatures

/** RFC 8785 (JCS) for the subset decisions use: strings, safe integers, booleans, null, arrays, objects. */
export function canonical(v) {
  if (v === null || typeof v === "boolean" || typeof v === "string") return JSON.stringify(v);
  if (typeof v === "number") {
    if (!Number.isSafeInteger(v)) refuse("NOT_CANONICAL", `only safe integers are canonical here, got ${v}`);
    return String(v);
  }
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  if (typeof v === "object") return `{${Object.keys(v).sort().map(k => `${JSON.stringify(k)}:${canonical(v[k])}`).join(",")}}`;
  refuse("NOT_CANONICAL", `${typeof v} has no canonical form`);
}

/** The signature domain The Eye chose for every Seraphim record (EYE-D-SIGBYTES B, 2026-11-23). */
export const SIG_DOMAIN = "seraphim-sig-v1";

/** The bytes an Eye signature covers: the domain prefix, the decision schema, then the canonical decision without its
 *  signature field. The prefix binds the signature to this record type, so no other signed Seraphim record verifies as
 *  a decision. */
export function signedBytes(decision) {
  const { sig_ed25519, ...rest } = decision;
  return Buffer.from(`${SIG_DOMAIN}\n${DECISION_SCHEMA}\n${canonical(rest)}`, "utf8");
}

const SPKI_ED25519 = Buffer.from("302a300506032b6570032100", "hex");
const publicKeyOf = hex => createPublicKey({ key: Buffer.concat([SPKI_ED25519, Buffer.from(hex, "hex")]), format: "der", type: "spki" });
export const keyIdOf = hex => sha256hex(Buffer.from(hex, "hex"));

/**
 * The trusted key, from a key file, pinned by the key id the gate was configured with. A key file whose key
 * does not hash to the pinned id is refused: replacing the file does not replace the trust.
 */
export function loadTrustedKey(path, pinnedKeyId) {
  if (!pinnedKeyId) refuse("NO_TRUSTED_KEY", "no trusted key id is pinned; nothing can be accepted");
  if (!HEX64.test(pinnedKeyId)) refuse("NO_TRUSTED_KEY", "the pinned key id is not 64 lower-case hex characters");
  let k;
  try { k = JSON.parse(readFileSync(path, "utf8")); } catch (e) { refuse("NO_TRUSTED_KEY", `cannot read the trusted key file ${path}: ${e.message}`); }
  const keys = Object.keys(k ?? {}).sort().join(",");
  if (keys !== "alg,key_id,public_key_hex,schema" || k.schema !== KEY_SCHEMA || k.alg !== "ed25519" || !HEX64.test(k.public_key_hex ?? "")) {
    refuse("NO_TRUSTED_KEY", `${path} is not a ${KEY_SCHEMA} Ed25519 key file`);
  }
  const id = keyIdOf(k.public_key_hex);
  if (id !== k.key_id) refuse("KEY_PIN_MISMATCH", "the key file's key_id is not the hash of its key");
  if (id !== pinnedKeyId) refuse("KEY_PIN_MISMATCH", `the key file holds ${id}, not the pinned ${pinnedKeyId}`);
  return { keyId: id, publicKey: publicKeyOf(k.public_key_hex) };
}

const DECISION_KEYS = ["decided_ts_epoch", "decision", "key_id", "schema", "sig_ed25519", "subject", "tree_sha256"];

/** Parse and check a decision's shape and signature against the trusted key. Returns the decision. */
export function verifyDecision(decision, trusted) {
  if (!decision || typeof decision !== "object" || Array.isArray(decision)) refuse("DECISION_MALFORMED", "a decision is a JSON object");
  const keys = Object.keys(decision).sort();
  if (keys.join(",") !== DECISION_KEYS.join(",")) refuse("DECISION_MALFORMED", `a decision has exactly the fields ${DECISION_KEYS.join(", ")}; got ${keys.join(", ")}`);
  const d = decision;
  if (d.schema !== DECISION_SCHEMA) refuse("DECISION_MALFORMED", `schema must be ${DECISION_SCHEMA}`);
  if (typeof d.subject !== "string" || !SUBJECT.test(d.subject)) refuse("DECISION_MALFORMED", "subject must be an id");
  if (typeof d.tree_sha256 !== "string" || !HEX64.test(d.tree_sha256)) refuse("DECISION_MALFORMED", "tree_sha256 must be 64 lower-case hex characters");
  if (d.decision !== "ACCEPT" && d.decision !== "REFUSE") refuse("DECISION_MALFORMED", "decision must be ACCEPT or REFUSE");
  if (!Number.isSafeInteger(d.decided_ts_epoch) || d.decided_ts_epoch < 0) refuse("DECISION_MALFORMED", "decided_ts_epoch must be a non-negative integer");
  if (typeof d.key_id !== "string" || !HEX64.test(d.key_id)) refuse("DECISION_MALFORMED", "key_id must be 64 lower-case hex characters");
  if (typeof d.sig_ed25519 !== "string" || !HEX128.test(d.sig_ed25519)) refuse("DECISION_MALFORMED", "sig_ed25519 must be 128 lower-case hex characters");
  if (d.key_id !== trusted.keyId) refuse("UNTRUSTED_KEY", `the decision names key ${d.key_id}, not the pinned ${trusted.keyId}`);
  if (!edVerify(null, signedBytes(d), trusted.publicKey, Buffer.from(d.sig_ed25519, "hex"))) refuse("BAD_SIGNATURE", "the signature does not verify with the pinned key");
  return d;
}

export function readDecision(path) {
  let raw;
  try { raw = readFileSync(path, "utf8"); } catch (e) { refuse("NO_DECISION", `cannot read the decision ${path}: ${e.message}`); }
  try { return JSON.parse(raw); } catch (e) { refuse("DECISION_MALFORMED", `the decision is not JSON: ${e.message}`); }
}

// ---------------------------------------------------------------- the acceptance log

const LINE_KEYS = ["accepted_ts_epoch", "decision", "prev_sha256", "schema", "seq", "tree_sha256_rederived"];

/**
 * Verify the whole log: every line parses, chains to the one before, carries a decision that verifies with the
 * pinned key and says ACCEPT, and records a re-derived tree hash equal to the decision's. With resolveTree, each
 * accepted tree is re-derived again from its archived copy; a tree that cannot be found is a failure, not a pass.
 */
export function verifyLog(logPath, trusted, { resolveTree = null, checkpoint = null } = {}) {
  if (checkpoint) verifyCheckpoint(checkpoint, trusted);
  if (!existsSync(logPath)) { if (checkpoint) refuse("LOG_BEHIND_CHECKPOINT", `there is no log; the checkpoint records ${checkpoint.lines} line(s)`); return { ok: true, lines: 0, head: null, entries: [] }; }
  const buf = readFileSync(logPath);
  if (buf.length && buf[buf.length - 1] !== 0x0a) refuse("TORN_TAIL", "the log ends in an incomplete line (an interrupted append); nothing after the last complete line counts. Run `recover` to drop it.");
  const lines = buf.length ? buf.toString("utf8").slice(0, -1).split("\n") : [];
  if (checkpoint && lines.length < checkpoint.lines) refuse("LOG_BEHIND_CHECKPOINT", `the log has ${lines.length} line(s); the checkpoint records ${checkpoint.lines}: lines were removed from the end`);
  let prev = null;
  const entries = [];
  lines.forEach((text, i) => {
    let e;
    try { e = JSON.parse(text); } catch { refuse("LOG_INVALID", `line ${i} is not JSON`, { line: i }); }
    if (Object.keys(e ?? {}).sort().join(",") !== LINE_KEYS.join(",") || e.schema !== LOG_SCHEMA) refuse("LOG_INVALID", `line ${i} is not a ${LOG_SCHEMA} line`, { line: i });
    if (canonical(e) !== text) refuse("LOG_INVALID", `line ${i} is not in canonical form`, { line: i });
    if (e.seq !== i) refuse("LOG_INVALID", `line ${i} has seq ${e.seq}`, { line: i });
    if (e.prev_sha256 !== prev) refuse("LOG_INVALID", `line ${i} does not chain to line ${i - 1}`, { line: i });
    try { verifyDecision(e.decision, trusted); } catch (err) { refuse("LOG_INVALID", `line ${i}: ${err.message}`, { line: i }); }
    if (e.decision.decision !== "ACCEPT") refuse("LOG_INVALID", `line ${i} records a decision that is not ACCEPT`, { line: i });
    if (e.tree_sha256_rederived !== e.decision.tree_sha256) refuse("LOG_INVALID", `line ${i} records a tree that is not the decision's`, { line: i });
    if (resolveTree) {
      const dir = resolveTree(e.decision.tree_sha256);
      if (!dir) refuse("TREE_NOT_ARCHIVED", `line ${i}: tree ${e.decision.tree_sha256} is not in the archive`, { line: i });
      const again = treeHash(dir);
      if (again !== e.decision.tree_sha256) refuse("TREE_MISMATCH", `line ${i}: the archived tree re-derives to ${again}`, { line: i });
    }
    prev = sha256hex(Buffer.from(text, "utf8"));
    if (checkpoint && i === checkpoint.lines - 1 && prev !== checkpoint.head_sha256) refuse("CHECKPOINT_MISMATCH", `line ${i} is not the line the checkpoint recorded: the log was replaced or rewritten before that point`, { line: i });
    entries.push(e);
  });
  return { ok: true, lines: lines.length, head: prev, entries, checkpointed: checkpoint ? checkpoint.lines : null };
}

// ---------------------------------------------------------------- checkpoints
//
// The chain shows an edit, a deletion in the middle or a reordering. It cannot show lines cut off the END: a shorter
// log is still a valid chain. A checkpoint is The Eye's signed statement "the log had `lines` lines and its last line
// hashed to `head_sha256`", kept somewhere the log's writer cannot rewrite. A log that is shorter than a checkpoint, or
// whose line at that position is another line, is refused. (The reflection experiment gate/anchored-log, 2026-11-23.)
const CHECKPOINT_KEYS = ["head_sha256", "issued_ts_epoch", "key_id", "lines", "schema", "sig_ed25519"];

/** The bytes a checkpoint's signature covers: the same domain rule as a decision, under the checkpoint schema. */
export function checkpointSignedBytes(cp) {
  const { sig_ed25519, ...rest } = cp;
  return Buffer.from(`${SIG_DOMAIN}\n${CHECKPOINT_SCHEMA}\n${canonical(rest)}`, "utf8");
}

/** The unsigned checkpoint of a verified log, for The Eye to sign. An empty log has none. */
export function checkpointOf(log, { key_id, now = () => Math.floor(Date.now() / 1000) }) {
  if (!log.lines) refuse("CHECKPOINT_EMPTY", "an empty log has nothing to checkpoint");
  return { schema: CHECKPOINT_SCHEMA, lines: log.lines, head_sha256: log.head, issued_ts_epoch: now(), key_id };
}

/** Check a checkpoint's shape and signature with the pinned key. */
export function verifyCheckpoint(cp, trusted) {
  if (!cp || typeof cp !== "object" || Array.isArray(cp) || Object.keys(cp).sort().join(",") !== CHECKPOINT_KEYS.join(",") || cp.schema !== CHECKPOINT_SCHEMA) refuse("CHECKPOINT_MALFORMED", `a checkpoint has exactly ${CHECKPOINT_KEYS.join(", ")}`);
  if (!Number.isSafeInteger(cp.lines) || cp.lines < 1 || !HEX64.test(cp.head_sha256 ?? "") || !Number.isSafeInteger(cp.issued_ts_epoch) || cp.issued_ts_epoch < 0 || !/^[0-9a-f]{128}$/.test(cp.sig_ed25519 ?? "")) refuse("CHECKPOINT_MALFORMED", "lines, head_sha256, issued_ts_epoch or sig_ed25519 is malformed");
  if (cp.key_id !== trusted.keyId) refuse("UNTRUSTED_KEY", "the checkpoint names a key that is not the pinned key");
  if (!edVerify(null, checkpointSignedBytes(cp), trusted.publicKey, Buffer.from(cp.sig_ed25519, "hex"))) refuse("BAD_SIGNATURE", "the checkpoint's signature does not verify with the pinned key");
  return cp;
}

/** Drop an incomplete final line left by an interrupted append. Complete lines are never touched. */
export function recover(logPath) {
  if (!existsSync(logPath)) return { removed_bytes: 0 };
  const buf = readFileSync(logPath);
  if (!buf.length || buf[buf.length - 1] === 0x0a) return { removed_bytes: 0 };
  const keep = buf.lastIndexOf(0x0a) + 1;
  const fd = openSync(logPath, "r+");
  try { ftruncateSync(fd, keep); fsyncSync(fd); } finally { closeSync(fd); }
  return { removed_bytes: buf.length - keep };
}

function withLock(logPath, fn) {
  const lock = `${logPath}.lock`;
  let fd;
  try { fd = openSync(lock, "wx"); } catch { refuse("LOCKED", `${lock} exists: another acceptance is running, or one was interrupted. Inspect it before removing it.`); }
  try { return fn(); } finally { closeSync(fd); unlinkSync(lock); }
}

/**
 * The acceptance path. Returns { ok:true, code:"ACCEPTED" | "ALREADY_ACCEPTED", ... } or throws a Refusal.
 * `afterFirstHash` and `beforeAppend` are test seams: the first runs between the two tree re-derivations, the
 * second between the final re-derivation and the append. Neither can change what is checked.
 */
export function accept({ candidateDir, decisionPath, keyPath, pinnedKeyId, logPath, now = () => Math.floor(Date.now() / 1000), afterFirstHash = null, beforeAppend = null }) {
  const trusted = loadTrustedKey(keyPath, pinnedKeyId);
  return withLock(logPath, () => {
    const log = verifyLog(logPath, trusted);
    const d = verifyDecision(readDecision(decisionPath), trusted);
    if (d.decision !== "ACCEPT") refuse("DECISION_REFUSES", `the signed decision for ${d.subject} is REFUSE`);
    const first = treeHash(candidateDir);
    if (first !== d.tree_sha256) refuse("TREE_MISMATCH", `the candidate on disk is ${first}; the decision signs ${d.tree_sha256}`, { rederived: first });
    const decisionDigest = sha256hex(Buffer.from(canonical(d)));
    const seen = log.entries.find(e => sha256hex(Buffer.from(canonical(e.decision))) === decisionDigest);
    if (seen) return { ok: true, code: "ALREADY_ACCEPTED", seq: seen.seq, tree_sha256: first };
    // Re-derive once more immediately before recording: a candidate that changed during the check is refused.
    afterFirstHash?.();
    const second = treeHash(candidateDir);
    if (second !== first) refuse("CANDIDATE_CHANGED", `the candidate changed during the check (${first} then ${second})`);
    beforeAppend?.();
    const line = canonical({ schema: LOG_SCHEMA, seq: log.lines, prev_sha256: log.head, decision: d, tree_sha256_rederived: second, accepted_ts_epoch: now() }) + "\n";
    const fd = openSync(logPath, "a");
    try { writeSync(fd, line); fsyncSync(fd); } finally { closeSync(fd); }
    try { const dfd = openSync(dirname(resolve(logPath)), "r"); try { fsyncSync(dfd); } finally { closeSync(dfd); } } catch { /* directory fsync is best effort */ }
    return { ok: true, code: "ACCEPTED", seq: log.lines, tree_sha256: second, line_sha256: sha256hex(Buffer.from(line.slice(0, -1))) };
  });
}

// ---------------------------------------------------------------- CLI

function main(argv) {
  const [cmd, ...rest] = argv;
  const a = {};
  for (let i = 0; i < rest.length; i++) if (rest[i].startsWith("--")) a[rest[i].slice(2)] = rest[++i]; else (a._ ??= []).push(rest[i]);
  const out = o => process.stdout.write(JSON.stringify(o, null, 2) + "\n");
  try {
    if (cmd === "tree") { out({ tree_sha256: treeHash(a._?.[0] ?? ".") }); return 0; }
    if (cmd === "accept") {
      out(accept({ candidateDir: a.candidate, decisionPath: a.decision, keyPath: a.key, pinnedKeyId: a.pin, logPath: a.log }));
      return 0;
    }
    if (cmd === "replay") {
      const trusted = loadTrustedKey(a.key, a.pin);
      const archive = a.archive;
      let checkpoint = null;
      if (a.checkpoint) { try { checkpoint = JSON.parse(readFileSync(a.checkpoint, "utf8")); } catch (e) { refuse("CHECKPOINT_MALFORMED", `cannot read the checkpoint ${a.checkpoint}: ${e.message}`); } }
      const r = verifyLog(a.log, trusted, { ...(archive ? { resolveTree: h => existsSync(join(archive, h)) ? join(archive, h) : null } : {}), checkpoint });
      out({ ok: true, lines: r.lines, head: r.head, trees_rederived: Boolean(archive), ...(checkpoint ? { checkpointed: r.checkpointed } : {}) });
      return 0;
    }
    if (cmd === "checkpoint") { out(checkpointOf(verifyLog(a.log, loadTrustedKey(a.key, a.pin)), { key_id: a.pin })); return 0; }
    if (cmd === "recover") { out(recover(a.log)); return 0; }
  } catch (e) {
    if (e instanceof Refusal) { out({ ok: false, code: e.code, why: e.why }); return 1; }
    throw e;
  }
  process.stderr.write(`usage: gate.mjs tree DIR
       gate.mjs accept --candidate DIR --decision FILE --key KEYFILE --pin KEY_ID --log LOG
       gate.mjs replay --log LOG --key KEYFILE --pin KEY_ID [--archive DIR] [--checkpoint FILE]   (DIR/<tree_sha256>/ per accepted tree)
       gate.mjs checkpoint --log LOG --key KEYFILE --pin KEY_ID   (prints the unsigned checkpoint for The Eye to sign)
       gate.mjs recover --log LOG
exit 0: done / accepted; exit 1: refused (typed code on stdout); exit 2: usage\n`);
  return 2;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
```

## proposals/router-allowlist/amend.mjs (71ec8d1aa93a72d1d0efbd44babb9d84c58103d8)

```mjs
#!/usr/bin/env node
// Builds a roster amendment (AL1) from an Eye-signed previous version: board ticket ROSTER-XAI, for The Eye's Final
// Decision EYE-D-THIRD-LAB (2026-11-23). activation_authority: NONE. It signs nothing and installs nothing.
//
// amend(prev, {add, issuedTsEpoch, publicKeyHex})
//   prev          a valid roster whose eye_sig_ed25519 verifies against publicKeyHex (The Eye's raw Ed25519 key, hex).
//                 An amendment chains to a signed version only, so an unsigned previous version is refused.
//   add           the lab entries to add; each lab must be absent from prev.
//   issuedTsEpoch when this version is issued: an integer later than prev's.
// Returns the next version: prev's labs unchanged and in order, then the added ones; version + 1; supersedes_sha256 =
// the full digest of prev, signature included; eye_sig_ed25519 null. It must pass verifyAllowlist and
// verifyAmendment(prev, next), or nothing is returned. The Eye then attests the new lab and signs.
//
// CLI: node proposals/router-allowlist/amend.mjs PREVIOUS --add ENTRY.json [--add ...] --issued EPOCH --pubkey HEX [--out FILE]
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { verifyAllowlist, verifySignature, verifyAmendment, digest } from "./allowlist.mjs";

const refuse = (code, why) => { throw Object.assign(Error(`${code}: ${why}`), { code }); };

export function amend(prev, { add, issuedTsEpoch, publicKeyHex } = {}) {
  const invalid = verifyAllowlist(prev);
  if (invalid.length) refuse("AMEND_PREVIOUS_INVALID", invalid.join("; "));
  if (typeof prev.eye_sig_ed25519 !== "string") refuse("AMEND_PREVIOUS_UNSIGNED", "an amendment chains to a version The Eye has signed");
  if (typeof publicKeyHex !== "string" || !/^[0-9a-f]{64}$/.test(publicKeyHex) || !verifySignature(prev, publicKeyHex)) {
    refuse("AMEND_PREVIOUS_SIGNATURE", "the previous version's signature does not verify against the given key");
  }
  if (!Array.isArray(add) || add.length === 0) refuse("AMEND_NOTHING", "no lab entry to add");
  for (const l of add) if (prev.labs.some(p => p.provider_lab === l?.provider_lab)) refuse("AMEND_LAB_PRESENT", `${l.provider_lab} is already on the roster; changing it is a different amendment`);
  if (!Number.isInteger(issuedTsEpoch)) refuse("AMEND_ISSUED", "issued_ts_epoch is an integer, set by The Eye at issue");
  const next = {
    ...structuredClone(prev),
    version: prev.version + 1,
    supersedes_sha256: digest(prev),
    issued_ts_epoch: issuedTsEpoch,
    labs: [...structuredClone(prev.labs), ...structuredClone(add)],
    eye_sig_ed25519: null,
  };
  const errors = [...verifyAllowlist(next), ...verifyAmendment(prev, next)];
  if (errors.length) refuse("AMEND_INVALID", errors.join("; "));
  return next;
}

function main(argv) {
  const [prevFile, ...rest] = argv;
  const all = k => rest.flatMap((x, i) => (x === k ? [rest[i + 1]] : []));
  const one = k => all(k)[0];
  if (!prevFile || prevFile.startsWith("--")) { console.error("usage: amend.mjs PREVIOUS --add ENTRY.json [--add ...] --issued EPOCH --pubkey HEX [--out FILE]"); return 2; }
  const read = f => JSON.parse(readFileSync(resolve(f), "utf8"));
  try {
    const issued = one("--issued");
    const next = amend(read(prevFile), { add: all("--add").map(read), issuedTsEpoch: issued === undefined ? undefined : Number(issued), publicKeyHex: one("--pubkey") });
    const text = JSON.stringify(next, null, 2) + "\n";
    if (one("--out")) writeFileSync(resolve(one("--out")), text); else process.stdout.write(text);
    return 0;
  } catch (e) { console.error(e.message); return 1; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
```
