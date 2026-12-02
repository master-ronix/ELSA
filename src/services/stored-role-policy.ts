/**
 * Which roles are worth storing.
 *
 * @everyone is not a role a member holds — it is the guild. Ignored roles are the operator's exclusions.
 * Everything else is stored, and nothing is stored for a member whose roles are all excluded.
 */
export interface RoleFacts {
  readonly id: string;
  readonly name: string;
  readonly managed: boolean;
  readonly position: number;
}

export function shouldStore(
  role: RoleFacts,
  ignoredRoleIds: ReadonlySet<string>,
  botTopPosition: number,
): boolean {
  if (role.name === '@everyone') return false;
  if (ignoredRoleIds.has(role.id)) return false;
  // A role above the bot can never be restored, so storing it promises something that cannot be delivered.
  if (role.position >= botTopPosition) return false;
  return true;
}

export function rolesToStore(
  roles: readonly RoleFacts[],
  ignoredRoleIds: ReadonlySet<string>,
  botTopPosition: number,
): string[] {
  return roles
    .filter((role) => shouldStore(role, ignoredRoleIds, botTopPosition))
    .map((role) => role.id)
    .sort();
}
