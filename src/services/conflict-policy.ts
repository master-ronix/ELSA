/**
 * The conflict strategies, implemented.
 *
 * The original bot shipped `merge` / `replace` / `skip` in its pricing copy, validated the value, stored it,
 * echoed it back to the customer — and then never read it. The behaviour was always "skip", whatever had
 * been selected. Here the strategy is the whole of the decision, and it is a pure function so the three
 * answers are provable rather than claimed.
 */

export type ConflictStrategy = 'merge' | 'replace' | 'skip';

export const STRATEGIES: readonly ConflictStrategy[] = ['merge', 'replace', 'skip'];

export function isStrategy(value: unknown): value is ConflictStrategy {
  return typeof value === 'string' && (STRATEGIES as readonly string[]).includes(value);
}

export interface RoleRef {
  readonly id: string;
}

export interface RestorationPlan {
  /** Roles to grant from the stored set. */
  readonly add: readonly string[];
  /** Roles to remove before granting — only ever roles the caller may manage. */
  readonly remove: readonly string[];
  /** True when the plan is a deliberate no-op, with the reason. */
  readonly skippedReason: string | null;
}

/**
 * What restoring a member's stored roles means under a strategy.
 *
 * - `merge`   — grant every stored role the member lacks; remove nothing. Old and new coexist.
 * - `replace` — grant every stored role the member lacks, and remove current roles that are neither stored
 *               nor protected. The member ends up with exactly what they left with.
 * - `skip`    — if the member already holds any non-protected role, do nothing at all.
 *
 * `protected` is the set the bot must never touch (its own role, integration-managed roles, boost roles).
 * Passing it is mandatory rather than optional: a `replace` that forgot it would strip a moderator's role
 * the moment they rejoined.
 */
export function planRestoration(
  stored: readonly RoleRef[],
  current: readonly RoleRef[],
  protectedRoles: ReadonlySet<string>,
  strategy: ConflictStrategy,
): RestorationPlan {
  const storedIds = new Set(stored.map((r) => r.id));
  const currentIds = new Set(current.map((r) => r.id));
  const add = [...storedIds].filter((id) => !currentIds.has(id)).sort();

  if (strategy === 'skip') {
    const held = [...currentIds].filter((id) => !protectedRoles.has(id));
    if (held.length > 0) {
      return { add: [], remove: [], skippedReason: `member already holds ${held.length} role(s)` };
    }
    return { add, remove: [], skippedReason: null };
  }

  if (strategy === 'merge') {
    return { add, remove: [], skippedReason: null };
  }

  // replace
  const remove = [...currentIds]
    .filter((id) => !storedIds.has(id) && !protectedRoles.has(id))
    .sort();
  return { add, remove, skippedReason: null };
}

/**
 * The retry ladder.
 *
 * Attempts back off quadratically rather than linearly, because the reason a restore fails is usually an
 * approval flow that has not finished granting roles yet — waiting longer each time is the right shape.
 * Bounded: a ladder that can run forever is a task that can outlive the guild it serves.
 */
export function attemptDelayMs(attempt: number, baseDelayMs: number): number {
  const n = Math.max(0, Math.floor(attempt));
  return baseDelayMs + n * 1000 + Math.floor((n * n) / 2) * 1000;
}

/** The total time a ladder of `maxAttempts` will spend waiting — for the log line, and for the operator. */
export function totalLadderMs(maxAttempts: number, baseDelayMs: number): number {
  let total = 0;
  for (let i = 0; i < Math.max(0, maxAttempts); i += 1) total += attemptDelayMs(i, baseDelayMs);
  return total;
}
