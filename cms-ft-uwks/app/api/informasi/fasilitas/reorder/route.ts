import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { fasilitas } from "@/lib/db/schema";
import { fasilitasReorderSchema } from "@/lib/validations";
import { eq } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// PATCH /api/informasi/fasilitas/reorder
// Body: { items: [{ id, order_index }] } atau [{ id, order_index }]
// ─────────────────────────────────────────────
export async function PATCH(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const rawBody = await request.json();
    const normalizedBody = Array.isArray(rawBody) ? { items: rawBody } : rawBody;

    const parsed = fasilitasReorderSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const items = parsed.data.items.map((item, idx) => ({
      id: item.id,
      orderIndex: item.order_index ?? item.orderIndex ?? idx,
    }));

    await Promise.all(
      items.map(({ id, orderIndex }) =>
        db
          .update(fasilitas)
          .set({ orderIndex })
          .where(eq(fasilitas.id, id))
      )
    );

    await logActivity({
      userId: Number(session.user.id),
      action: "reorder",
      module: "fasilitas",
      detail: JSON.stringify({ count: items.length }),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[PATCH /api/informasi/fasilitas/reorder]", error);
    return NextResponse.json(
      { error: "Gagal mengubah urutan fasilitas" },
      { status: 500 }
    );
  }
}
