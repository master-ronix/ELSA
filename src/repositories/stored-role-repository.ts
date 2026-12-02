/**
 * ELSA's own table.
 *
 * The module holds `data.sql` because the deployment grants it by name (`MODULE_SQL_GRANTS`); no tier grants
 * it. The client arrives through the core's global symbol, so this module never constructs one.
 */
export const DB_TOKEN: symbol = Symbol.for('core.Db');

export interface SqlQuery {
  where(column: string, value: unknown): SqlQuery;
  andWhere(column: string, value: unknown): SqlQuery;
  select(columns: readonly string[]): Promise<readonly unknown[]>;
  insert(row: Record<string, unknown> | readonly Record<string, unknown>[]): Promise<unknown>;
  del(): Promise<number>;
}

export interface SqlClient {
  (table: string): SqlQuery;
}

const TABLE = 'elsa_stored_roles';

export class StoredRoleRepository {
  constructor(private readonly db: SqlClient) {}

  async rolesFor(guildId: string, userId: string): Promise<readonly string[]> {
    const rows = (await this.db(TABLE)
      .where('guild_id', guildId)
      .andWhere('user_id', userId)
      .select(['role_id'])) as readonly Record<string, unknown>[];
    return rows.map((r) => String(r['role_id']));
  }

  /** Replace the member's stored set in one pass — storing is a snapshot, never an accumulation. */
  async replace(guildId: string, userId: string, roleIds: readonly string[]): Promise<void> {
    await this.db(TABLE).where('guild_id', guildId).andWhere('user_id', userId).del();
    if (roleIds.length === 0) return;
    await this.db(TABLE).insert(
      roleIds.map((roleId) => ({ guild_id: guildId, user_id: userId, role_id: roleId })),
    );
  }

  async clear(guildId: string, userId: string): Promise<number> {
    return this.db(TABLE).where('guild_id', guildId).andWhere('user_id', userId).del();
  }
}
