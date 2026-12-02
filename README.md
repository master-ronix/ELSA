# ELSA — sticky roles

A Dumby Suite module. Roles are treated as property: stored when a member leaves, restored when they
rejoin, with a conflict strategy that decides what happens to roles gained in the meantime.

| | |
|---|---|
| Tier | `marketplace` — opt-in, disabled by default, guild-scoped |
| Package | `@quixotic_mnemonics/module-elsa` |
| Intents | `GuildMembers` |
| Table | `elsa_stored_roles` — the module's own |
| Capability | `data.sql`, granted by the deployment (`MODULE_SQL_GRANTS`) |

## No billing, on purpose

The original sold sticky roles behind ₹10–₹199 subscription tiers, and the entitlement was checked by
scanning **every guild member** for an admin who held a subscription — one database query per member, per
join, to answer a question about a *guild*. That model was wrong three ways: one cheap subscription served
an unlimited server; the feature was hostage to one person leaving; and it cost O(n) queries per join.

Here, enablement in a guild **is** the entitlement. There is no subscription to check, no price table to
drift, and no scan. The ₹ pricing and the tier labels are gone from the product.

## The three strategies are implemented

The original validated `merge` / `replace` / `skip`, stored the value, echoed it back to the customer in
the confirmation embed — and never read it. The behaviour was always `skip`, whatever had been selected.

| Strategy | Behaviour |
|---|---|
| `merge` | grant every stored role the member lacks; remove nothing |
| `replace` | grant what is missing **and** remove current roles that are neither stored nor protected |
| `skip` | do nothing if the member already holds any non-protected role |

`planRestoration` takes a mandatory `protected` set — the bot's own role, integration-managed roles, boost
roles. Without it, a `replace` would strip a moderator's role the moment they rejoined.

## What is never stored

`@everyone` (not a role a member holds), ignored roles, and **any role above the bot's own** — storing a
role that cannot be restored promises something the module cannot deliver, so it is refused at store time
rather than discovered at restore time.

## Verified

- 15 assertions over the pure services executed and passing: all three strategies against the same input
  (proving they actually differ), the protected-role guard under `replace`, the retry ladder's bounds, and
  the store-time filters including the above-bot case.
- `manifest.json` parses.

**Not verified here:** the SDK-facing surface (`index.ts`, commands, pages, repository) was **not**
typechecked in this environment, because the host workspace cannot install — `apps/main` depends on
`@quixotic_mnemonics/module-dashboard@1.0.1`, which is not published. It mirrors BARD's surface, which was
typechecked against the SDK.
