# Plan: a client and engagement register

**Planner:** Claude. **Status:** a plan for The Eye. It builds nothing and changes nothing on the board.

**Why now.** A review forwarded by the owner on 2026-11-23 found that Seraphim can name an engagement on a draft audit report, but has no way to go from a client to their engagements, reports and open work. I checked that against the repository, on this branch and on PR #3's head (`8aa58b0`), and it holds:

- The draft audit schema requires `engagement_id` and `engagement_mode`. Nothing else in the repository refers to an engagement.
- There is no client record, no intake and no follow-up workflow.
- The board tracks internal work. It records that the product catalogue (W5-L1) waits on The Eye's engagement firewall decision (EYE-01).

## One thing the review understates

The review says a client with both build work and audit work needs access controls on each engagement. The roadmap asks for more than that. Section 7 (BLK-EYE-01) says the assurance product "audits only third-party systems you did not design, build, or run", and Wave 4's independence gate refuses a covered audit when the auditor built or operated the system, or when a reviewer held a material role at the auditee in the previous 12 months.

So the register isn't only a contact list with permissions. **It is the record the independence gate needs.** To answer "may we audit this system for this client?", something has to know which systems were built or operated under which engagements, and who worked on them. Today nothing does.

## What to build, in two parts

**Part 1: client relationships.** Names, contacts, history, follow-ups. Use an existing CRM. Building one adds nothing Seraphim is for.

**Part 2: the engagement register.** This is Seraphim's own, because the gate reads it.

| Record | Fields | Notes |
|---|---|---|
| Client | `client_id` (opaque), CRM reference | **No name or contact detail.** Those stay in the CRM. |
| System | `system_id` (opaque), `client_id`, digests that identify it | What an engagement is about |
| Engagement | `engagement_id`, `client_id`, `system_id`, `engagement_mode`, role (built, operated, or audited), owner, status, next action, due date, start and end | `engagement_id` and `engagement_mode` already exist in the audit schema and link reports to it |
| Staffing | `engagement_id`, person or seat, role, start and end | Needed for the 12-month rule |

**Views:** open engagements by client, with overdue next actions first; and for any system, every engagement that ever touched it.

## Rules it must enforce

1. **No names in the repository.** The register holds opaque ids only. Client names and contacts live in the CRM, which is private.
2. **Access is per engagement.** Access granted to one engagement never carries to another, including another engagement for the same client.
3. **The conflict check.** A covered audit (`THIRD_PARTY_COVERED_AUDIT` or `SB813_IVO_ASSESSMENT`) can't be opened on a system that any engagement built or operated, or where a staffed person held a material role at that client in the previous 12 months. It is refused, not warned about.
4. **Nothing is deleted.** An engagement closes; its record stays. The audit bundle is kept at least ten years (EYE-D-A5), and the engagement it names has to stay findable for as long.

## Acceptance check

One synthetic client with two engagements on two different systems: a build engagement and a covered audit.

- An authorized operator finds both from the client, and sees who owns each next action and when it's due.
- A report traces to the right engagement by `engagement_id`.
- Access granted to one engagement gives nothing on the other.
- **Opening a covered audit on the system the build engagement built is refused.** So is one where a staffed reviewer worked on that client's build 11 months ago; at 13 months it is allowed.
- No client name appears anywhere in the repository.

## Proposed tickets, for the board's writer

| Ticket | Seat | Waits on |
|---|---|---|
| EYE-D-REGISTER: where the private register lives, which CRM, and who may read it | The Eye | Nothing |
| REGISTER-SCHEMA: the four records above as a schema draft | Google (implements); Codex validates | EYE-D-REGISTER |
| REGISTER-CONFLICT: the conflict check, with the acceptance cases | Google; Codex validates | REGISTER-SCHEMA, EYE-01 |
| W4-L2 (the independence gate) reads the register | Already on the board | REGISTER-CONFLICT |

## Decisions for The Eye

1. **EYE-01 comes first.** The firewall decision sets what counts as a conflict. The register enforces that decision; it doesn't make it.
2. **Where the private data lives.** A CRM for names and contacts. The register's opaque records could live in this repository or outside it.
3. **Is "a client" one legal entity?** A parent and a subsidiary may or may not be the same client for the conflict check. That is a legal question, for the same counsel reviewing the audit schema (COUNSEL-AB1405).

## What this plan doesn't settle

- **Which CRM.** Any that can hold a stable external id per client will do.
- **Timing.** None of this is on the critical path to Wave 1. The conflict check is needed by Wave 4, when the independence gate is built.
- **Whether the statute requires more.** The 12-month and self-review rules here are the roadmap's reading of AB 1405, which counsel hasn't yet confirmed.
