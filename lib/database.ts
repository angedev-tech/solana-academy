import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from "pg";

const schemaStatements = [
  `CREATE TABLE IF NOT EXISTS academy_accounts (
    wallet TEXT PRIMARY KEY,
    username VARCHAR(16) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS academy_accounts_username_ci_unique
    ON academy_accounts (LOWER(username))`,
  `CREATE TABLE IF NOT EXISTS academy_challenges (
    id UUID PRIMARY KEY,
    mission_id INTEGER NOT NULL CHECK (mission_id BETWEEN 1 AND 10),
    challenger_wallet TEXT NOT NULL REFERENCES academy_accounts(wallet),
    opponent_wallet TEXT NOT NULL REFERENCES academy_accounts(wallet),
    status TEXT NOT NULL CHECK (status IN ('pending', 'active', 'completed', 'declined')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    winner_wallet TEXT REFERENCES academy_accounts(wallet),
    challenger_finished_at TIMESTAMPTZ,
    opponent_finished_at TIMESTAMPTZ,
    CHECK (challenger_wallet <> opponent_wallet),
    CHECK (
      winner_wallet IS NULL OR
      winner_wallet IN (challenger_wallet, opponent_wallet)
    )
  )`,
  `CREATE INDEX IF NOT EXISTS academy_challenges_participants_created_idx
    ON academy_challenges (challenger_wallet, opponent_wallet, created_at DESC)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS academy_challenges_open_pair_unique
    ON academy_challenges (
      mission_id,
      LEAST(challenger_wallet, opponent_wallet),
      GREATEST(challenger_wallet, opponent_wallet)
    )
    WHERE status IN ('pending', 'active')`,
  `CREATE TABLE IF NOT EXISTS academy_auth_challenges (
    id UUID PRIMARY KEY,
    wallet TEXT NOT NULL,
    message TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS academy_auth_challenges_expiry_idx
    ON academy_auth_challenges (expires_at)`,
  `CREATE TABLE IF NOT EXISTS academy_auth_sessions (
    token_hash TEXT PRIMARY KEY,
    wallet TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS academy_auth_sessions_expiry_idx
    ON academy_auth_sessions (expires_at)`,
];

export class DatabaseUnavailableError extends Error {
  constructor() {
    super("La base PostgreSQL n'est pas configurée. Définis DATABASE_URL.");
    this.name = "DatabaseUnavailableError";
  }
}

let pool: Pool | null = null;
let schemaPromise: Promise<void> | null = null;

function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new DatabaseUnavailableError();
  }

  if (!pool) {
    pool = new Pool({
      connectionString,
      max: 1,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 5_000,
    });
  }

  return pool;
}

async function ensureSchema(database: Pool): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      for (const statement of schemaStatements) {
        await database.query(statement);
      }
    })().catch((error: unknown) => {
      schemaPromise = null;
      throw error;
    });
  }

  await schemaPromise;
}

export async function query<Row extends QueryResultRow = QueryResultRow>(
  text: string,
  values: (string | number | boolean | Date | null)[] = [],
): Promise<QueryResult<Row>> {
  const database = getPool();
  await ensureSchema(database);
  return database.query<Row>(text, values);
}

export async function withTransaction<T>(
  operation: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const database = getPool();
  await ensureSchema(database);
  const client = await database.connect();

  try {
    await client.query("BEGIN");
    const result = await operation(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
