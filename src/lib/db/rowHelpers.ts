import { query } from "@/lib/db/mysql";

export interface TableColumnInfo {
  Field: string;
  Type: string;
  Null: "YES" | "NO";
  Default: string | null;
}

export async function getTableColumnInfo(tableName: string): Promise<Map<string, TableColumnInfo>> {
  const rows = await query<TableColumnInfo[]>(`SHOW COLUMNS FROM \`${tableName}\``);
  const map = new Map<string, TableColumnInfo>();
  for (const row of rows) {
    map.set(row.Field.toLowerCase(), row);
  }
  return map;
}

export async function tableExists(tableName: string): Promise<boolean> {
  const rows = await query<{ cnt: number }[]>(
    `SELECT COUNT(*) AS cnt FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ?`,
    [tableName]
  );
  return Number(rows?.[0]?.cnt || 0) > 0;
}

async function prepareInsertValues(
  tableName: string,
  row: Record<string, unknown>
): Promise<{
  filteredEntries: [string, unknown][];
  columnsSql: string;
  placeholdersSql: string;
  values: unknown[];
} | null> {
  const colMap = await getTableColumnInfo(tableName);
  const filteredEntries: [string, unknown][] = [];

  for (const [key, value] of Object.entries(row)) {
    const col = colMap.get(key.toLowerCase());
    if (col) {
      filteredEntries.push([col.Field, value]);
    }
  }

  for (const col of colMap.values()) {
    const alreadyPresent = filteredEntries.some(
      ([f]) => f.toLowerCase() === col.Field.toLowerCase()
    );
    if (!alreadyPresent && col.Null === "NO" && col.Default === null) {
      const lowerType = col.Type.toLowerCase();
      if (
        lowerType.includes("int") ||
        lowerType.includes("decimal") ||
        lowerType.includes("double") ||
        lowerType.includes("float")
      ) {
        filteredEntries.push([col.Field, 0]);
      } else if (lowerType.includes("datetime") || lowerType.includes("timestamp")) {
        filteredEntries.push([col.Field, new Date()]);
      } else {
        filteredEntries.push([col.Field, ""]);
      }
    }
  }

  if (filteredEntries.length === 0) return null;
  const columnsSql = filteredEntries.map(([f]) => `\`${f}\``).join(", ");
  const placeholdersSql = filteredEntries.map(() => "?").join(", ");
  const values = filteredEntries.map(([, v]) => v);
  return { filteredEntries, columnsSql, placeholdersSql, values };
}

/**
 * Inserts a row ignoring duplicates, filtering to columns that exist in `tableName`,
 * and supplying safe defaults for unknown NOT NULL legacy columns if any exist.
 */
export async function insertRowIgnoreSafe(
  tableName: string,
  row: Record<string, unknown>
): Promise<void> {
  const prepared = await prepareInsertValues(tableName, row);
  if (!prepared) return;
  await query(
    `INSERT IGNORE INTO \`${tableName}\` (${prepared.columnsSql}) VALUES (${prepared.placeholdersSql})`,
    prepared.values
  );
}

/**
 * Inserts or updates existing row on duplicate key so synced external feeds stay fresh.
 */
export async function upsertRowSafe(
  tableName: string,
  idColumn: string,
  row: Record<string, unknown>
): Promise<void> {
  const prepared = await prepareInsertValues(tableName, row);
  if (!prepared) return;
  const updateCols = prepared.filteredEntries
    .filter(([f]) => f.toLowerCase() !== idColumn.toLowerCase())
    .map(([f]) => `\`${f}\` = VALUES(\`${f}\`)`);

  if (updateCols.length === 0) {
    await query(
      `INSERT IGNORE INTO \`${tableName}\` (${prepared.columnsSql}) VALUES (${prepared.placeholdersSql})`,
      prepared.values
    );
    return;
  }

  await query(
    `INSERT INTO \`${tableName}\` (${prepared.columnsSql}) VALUES (${prepared.placeholdersSql})
     ON DUPLICATE KEY UPDATE ${updateCols.join(", ")}`,
    prepared.values
  );
}

/**
 * Updates a row filtering strictly to columns that exist in `tableName`.
 */
export async function updateRowSafe(
  tableName: string,
  idColumn: string,
  idValue: string,
  updates: Record<string, unknown>
): Promise<void> {
  const colMap = await getTableColumnInfo(tableName);
  const setClauses: string[] = [];
  const params: unknown[] = [];

  for (const [key, value] of Object.entries(updates)) {
    const col = colMap.get(key.toLowerCase());
    if (col && col.Field.toLowerCase() !== idColumn.toLowerCase()) {
      setClauses.push(`\`${col.Field}\` = ?`);
      params.push(value);
    }
  }

  if (setClauses.length === 0) return;
  params.push(idValue);
  await query(
    `UPDATE \`${tableName}\` SET ${setClauses.join(", ")} WHERE \`${idColumn}\` = ?`,
    params
  );
}
