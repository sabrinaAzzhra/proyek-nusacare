import { apiCorsJson, handleCorsOptions } from "@/lib/api/http";
import { syncBmkgAndNotify } from "@/lib/services/officialDisasterSyncService";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function GET() {
  try {
    const result = await syncBmkgAndNotify(true);
    return apiCorsJson({
      timestamp: new Date().toISOString(),
      syncedCount: result.alerts.length,
      ...result,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "BMKG sync failed";
    return apiCorsJson(
      {
        success: false,
        error: message,
      },
      500
    );
  }
}

export async function POST() {
  return GET();
}
