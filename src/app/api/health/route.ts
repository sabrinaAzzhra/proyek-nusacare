import { apiFail, apiOk, handleCorsOptions } from "@/lib/api/http";
import { ensureUserSchemaReady } from "@/lib/db/migrations";
import { testConnection } from "@/lib/db/mysql";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET() {
  try {
    const conn = await testConnection();
    if (!conn.connected) {
      return apiFail(conn.message || "Database tidak terhubung", "DB_UNAVAILABLE", 503);
    }
    await ensureUserSchemaReady();
    return apiOk({
      status: "ok",
      database: conn.database,
      tablesCount: conn.tables?.length || 0,
      timestamp: new Date().toISOString(),
    });
  } catch (err: unknown) {
    return apiFail(
      err instanceof Error ? err.message : "Health check gagal",
      "INTERNAL_ERROR",
      500
    );
  }
}
