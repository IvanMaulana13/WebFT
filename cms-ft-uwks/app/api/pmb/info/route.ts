import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { pmbInfo } from "@/lib/db/schema";
import { pmbInfoSchema } from "@/lib/validations";
import { eq } from "drizzle-orm";
import { logActivity } from "@/lib/activity-log";

const DEFAULT_PMB_LINK = "https://daftar.uwks.ac.id";

function isAdminRole(role?: string): boolean {
  return role === "admin" || role === "super_admin";
}

// ─────────────────────────────────────────────
// GET /api/pmb/info (PUBLIK, read-only)
// ─────────────────────────────────────────────
export async function GET() {
  try {
    const [row] = await db.select().from(pmbInfo).limit(1);

    return NextResponse.json({
      data: row ?? {
        id: 1,
        linkPendaftaran: DEFAULT_PMB_LINK,
        updatedBy: null,
        updatedAt: null,
      },
      link_pendaftaran: row?.linkPendaftaran ?? DEFAULT_PMB_LINK,
    });
  } catch (error) {
    console.error("[GET /api/pmb/info]", error);
    return NextResponse.json(
      { error: "Gagal mengambil info pendaftaran PMB" },
      { status: 500 }
    );
  }
}

// ─────────────────────────────────────────────
// PUT /api/pmb/info (Auth: admin | super_admin)
// ─────────────────────────────────────────────
export async function PUT(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isAdminRole(session.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = pmbInfoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validasi gagal", details: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const { linkPendaftaran } = parsed.data;
    const userId = Number(session.user.id);

    const [existing] = await db.select().from(pmbInfo).limit(1);

    let updatedId: number;
    if (existing) {
      await db
        .update(pmbInfo)
        .set({ linkPendaftaran, updatedBy: userId })
        .where(eq(pmbInfo.id, existing.id));
      updatedId = existing.id;
    } else {
      const [inserted] = await db
        .insert(pmbInfo)
        .values({ linkPendaftaran, updatedBy: userId })
        .$returningId();
      updatedId = inserted.id;
    }

    await logActivity({
      userId,
      action: "update",
      module: "pmb",
      recordId: updatedId,
      detail: JSON.stringify({ type: "pmb_info", linkPendaftaran }),
    });

    const [updated] = await db
      .select()
      .from(pmbInfo)
      .where(eq(pmbInfo.id, updatedId))
      .limit(1);

    revalidatePath("/id/informasi/pmb");
    revalidatePath("/en/informasi/pmb");

    return NextResponse.json({
      data: updated,
      link_pendaftaran: updated.linkPendaftaran,
    });
  } catch (error) {
    console.error("[PUT /api/pmb/info]", error);
    return NextResponse.json(
      { error: "Gagal memperbarui link pendaftaran" },
      { status: 500 }
    );
  }
}
