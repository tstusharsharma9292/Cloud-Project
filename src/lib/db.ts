import { Pool } from "pg";
import crypto from "crypto";
import { AdvisorResult, WorkloadInput } from "./advisor";

export interface SavedScenario {
  id: string;
  name: string;
  createdBy: string;
  createdAt: string;
  input: WorkloadInput;
  result: AdvisorResult;
}

let pool: Pool | null = null;
let tableInitialized = false;

function getPool(): Pool | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!pool) {
    pool = new Pool({
      connectionString: url,
      ssl: url.includes("localhost") || url.includes("127.0.0.1")
        ? false
        : { rejectUnauthorized: false },
      max: 5,
    });
  }
  return pool;
}

async function ensureTable(p: Pool) {
  if (tableInitialized) return;
  await p.query(`
    CREATE TABLE IF NOT EXISTS scenarios (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      created_by TEXT NOT NULL,
      input_json JSONB NOT NULL,
      result_json JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
  tableInitialized = true;
}

// Local-only fallback when DATABASE_URL is not configured (e.g., initial local preview)
const globalForFallback = globalThis as unknown as {
  __cloudwiseFallbackScenarios?: SavedScenario[];
};

function getFallbackStore(): SavedScenario[] {
  if (!globalForFallback.__cloudwiseFallbackScenarios) {
    globalForFallback.__cloudwiseFallbackScenarios = [];
  }
  return globalForFallback.__cloudwiseFallbackScenarios;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export async function saveScenario(
  name: string,
  createdBy: string,
  input: WorkloadInput,
  result: AdvisorResult
): Promise<SavedScenario> {
  const id = crypto.randomBytes(5).toString("hex");
  const p = getPool();

  if (p) {
    await ensureTable(p);
    const res = await p.query(
      `INSERT INTO scenarios (id, name, created_by, input_json, result_json)
       VALUES ($1, $2, $3, $4::jsonb, $5::jsonb)
       RETURNING id, name, created_by, input_json, result_json, created_at`,
      [id, name, createdBy, JSON.stringify(input), JSON.stringify(result)]
    );
    const row = res.rows[0];
    return {
      id: row.id,
      name: row.name,
      createdBy: row.created_by,
      createdAt: new Date(row.created_at).toISOString(),
      input: row.input_json,
      result: row.result_json,
    };
  }

  const item: SavedScenario = {
    id,
    name,
    createdBy,
    createdAt: new Date().toISOString(),
    input,
    result,
  };
  getFallbackStore().unshift(item);
  return item;
}

export async function listScenarios(limit = 30): Promise<SavedScenario[]> {
  const p = getPool();
  if (p) {
    await ensureTable(p);
    const res = await p.query(
      `SELECT id, name, created_by, input_json, result_json, created_at
       FROM scenarios
       ORDER BY created_at DESC
       LIMIT $1`,
      [limit]
    );
    return res.rows.map((row) => ({
      id: row.id,
      name: row.name,
      createdBy: row.created_by,
      createdAt: new Date(row.created_at).toISOString(),
      input: row.input_json,
      result: row.result_json,
    }));
  }
  return getFallbackStore().slice(0, limit);
}

export async function getScenarioById(id: string): Promise<SavedScenario | null> {
  const p = getPool();
  if (p) {
    await ensureTable(p);
    const res = await p.query(
      `SELECT id, name, created_by, input_json, result_json, created_at
       FROM scenarios
       WHERE id = $1`,
      [id]
    );
    if (res.rows.length === 0) return null;
    const row = res.rows[0];
    return {
      id: row.id,
      name: row.name,
      createdBy: row.created_by,
      createdAt: new Date(row.created_at).toISOString(),
      input: row.input_json,
      result: row.result_json,
    };
  }
  return getFallbackStore().find((s) => s.id === id) ?? null;
}
