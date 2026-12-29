import { NextResponse } from "next/server";
import { testConnection, initDatabaseSchema } from "@/lib/db/mysql";
import { seedDatabase } from "@/lib/db/seed";
import { runMySqlCrudVerification } from "@/lib/db/crud";
import { runAuthRolesVerification } from "@/lib/auth/authAudit";

export async function GET() {
  try {
    const status = await testConnection();
    return NextResponse.json(status);
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : "Error checking DB status";
    return NextResponse.json(
      { connected: false, message: errorMsg },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { action } = body;

    if (action === "test-crud") {
      const crudResult = await runMySqlCrudVerification();
      return NextResponse.json({
        success: crudResult.success,
        action: "test-crud",
        passed: crudResult.passed,
        total: crudResult.total,
        tests: crudResult.tests,
        message: crudResult.success
          ? `Seluruh pengujian CRUD MySQL berhasil: ${crudResult.passed}/${crudResult.total} (100% Lulus)`
          : `Terdapat pengujian yang gagal: ${crudResult.passed}/${crudResult.total} berhasil.`,
      });
    }

    if (action === "test-auth") {
      const authResult = await runAuthRolesVerification();
      return NextResponse.json({
        success: authResult.success,
        action: "test-auth",
        passed: authResult.passed,
        total: authResult.total,
        items: authResult.items,
        message: authResult.message,
      });
    }

    if (action === "seed") {
      const seedResult = await seedDatabase();
      return NextResponse.json(seedResult);
    }

    if (action === "migrate") {
      const success = await initDatabaseSchema();
      return NextResponse.json({
        success,
        message: success ? "Skema database MySQL berhasil diperbarui." : "Gagal memperbarui skema.",
      });
    }

    // Default: test connection
    const status = await testConnection();
    return NextResponse.json(status);
  } catch (error: unknown) {
    const errorMsg = error instanceof Error ? error.message : "Error executing DB action";
    return NextResponse.json(
      { success: false, message: errorMsg },
      { status: 500 }
    );
  }
}
