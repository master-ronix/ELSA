/** ELSA's table. Reversible, and indexed on the read path a rejoin takes. */
export const name = '001_elsa_stored_roles';

export async function up(db: { raw(sql: string): Promise<unknown> }): Promise<void> {
  await db.raw(`
    CREATE TABLE IF NOT EXISTS elsa_stored_roles (
      guild_id   TEXT NOT NULL,
      user_id    TEXT NOT NULL,
      role_id    TEXT NOT NULL,
      stored_at  BIGINT NOT NULL DEFAULT 0,
      PRIMARY KEY (guild_id, user_id, role_id)
    )
  `);
  await db.raw('CREATE INDEX IF NOT EXISTS elsa_stored_roles_user_idx ON elsa_stored_roles (guild_id, user_id)');
}

export async function down(db: { raw(sql: string): Promise<unknown> }): Promise<void> {
  await db.raw('DROP TABLE IF EXISTS elsa_stored_roles');
}
