import { apiCorsJson, clearSessionCookie, handleCorsOptions } from "@/lib/api/http";

export async function OPTIONS() {
  return handleCorsOptions();
}

export async function POST() {
  const res = apiCorsJson({
    success: true,
    message: "Sesi berhasil diakhiri.",
  });
  return clearSessionCookie(res);
}
