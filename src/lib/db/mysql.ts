import mysql, { Pool, PoolOptions, RowDataPacket } from "mysql2/promise";
import fs from "fs";
import path from "path";

interface CurrentDbRow extends RowDataPacket {
  current_db: string;
}

interface CountRow extends RowDataPacket {
  count: number;
}

// Global singleton for Next.js hot reload preservation
interface GlobalWithMySQL {
  _ncMySQLPool?: Pool;
}

const globalWithMySQL = globalThis as unknown as GlobalWithMySQL;

function createPoolConfig(): PoolOptions {
  const host = process.env.DB_HOST || "localhost";
  const port = parseInt(process.env.DB_PORT || "3306", 10);
  const user = process.env.DB_USER || "root";
  const password = process.env.DB_PASSWORD ?? "";
  const database = process.env.DB_NAME || "nusacare_db";
  const socketPath = process.env.DB_SOCKET || "/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock";

  const config: PoolOptions = {
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  };

  // If XAMPP unix socket exists on mac, use it for fastest and zero-permission local connection
  if (fs.existsSync(socketPath)) {
    config.socketPath = socketPath;
  } else {
    config.host = host === "localhost" ? "127.0.0.1" : host;
    config.port = port;
  }

  return config;
}

export function getPool(): Pool {
  if (!globalWithMySQL._ncMySQLPool) {
    globalWithMySQL._ncMySQLPool = mysql.createPool(createPoolConfig());
  }
  return globalWithMySQL._ncMySQLPool;
}

/**
 * Execute a query with parameterized inputs
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function query<T = unknown>(sql: string, params: any[] = []): Promise<T> {
  const pool = getPool();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [rows] = await pool.execute(sql, params as any);
  return rows as T;
}

/**
 * Test MySQL connection and return status details
 */
export async function testConnection(): Promise<{
  connected: boolean;
  message: string;
  database?: string;
  tables?: string[];
  tableCounts?: { name: string; count: number }[];
  host?: string;
  socketUsed?: boolean;
}> {
  try {
    const pool = getPool();
    const [result] = await pool.query<CurrentDbRow[]>("SELECT DATABASE() as current_db;");
    const currentDb = Array.isArray(result) && result[0] ? result[0].current_db : process.env.DB_NAME;

    const [tableRows] = await pool.query<RowDataPacket[]>("SHOW TABLES;");
    const tables = Array.isArray(tableRows)
      ? tableRows.map((r) => Object.values(r)[0] as string).filter(Boolean)
      : [];

    const tableCounts: { name: string; count: number }[] = [];
    for (const name of tables) {
      try {
        const [cnt] = await pool.query<CountRow[]>(`SELECT COUNT(*) as count FROM \`${name}\`;`);
        const count = Array.isArray(cnt) && cnt[0] ? Number(cnt[0].count) : 0;
        tableCounts.push({ name, count });
      } catch {
        tableCounts.push({ name, count: 0 });
      }
    }

    const socketPath = process.env.DB_SOCKET || "/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock";
    const socketUsed = fs.existsSync(socketPath);

    return {
      connected: true,
      message: "Terhubung ke MySQL Localhost (" + currentDb + ")",
      database: currentDb,
      tables,
      tableCounts,
      host: process.env.DB_HOST || "localhost",
      socketUsed,
    };
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : "Gagal terhubung ke MySQL";
    return {
      connected: false,
      message: errorMsg,
      database: process.env.DB_NAME,
      host: process.env.DB_HOST,
    };
  }
}

/**
 * Run schema initialization from schema.sql
 */
export async function initDatabaseSchema(): Promise<boolean> {
  try {
    const schemaPath = path.join(process.cwd(), "src/lib/db/schema.sql");
    if (!fs.existsSync(schemaPath)) return false;

    const sql = fs.readFileSync(schemaPath, "utf-8");
    const pool = getPool();

    // Strip SQL single-line comments before splitting so statements preceded by "-- ..." headers are preserved
    const cleanedSql = sql.replace(/^\s*--.*$/gm, "");
    const statements = cleanedSql
      .split(/;\s*$/m)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    for (const stmt of statements) {
      if (stmt.toLowerCase().startsWith("use ") || stmt.toLowerCase().startsWith("create database")) {
        continue;
      }
      await pool.query(stmt);
    }

    return true;
  } catch (err) {
    console.error("[initDatabaseSchema error]", err);
    return false;
  }
}
