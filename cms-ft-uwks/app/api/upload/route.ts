import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { auth } from "@/lib/auth";

const UPLOAD_PROFILES = {
  default: {
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"],
    extensions: ["jpg", "jpeg", "png", "webp", "gif", "svg"],
    maxBytes: 5 * 1024 * 1024, // 5MB
    typeError: "Tipe file tidak didukung. Gunakan JPG, PNG, WebP, GIF, atau SVG.",
    sizeError: "Ukuran file melebihi batas 5MB.",
  },
  brosur: {
    mimeTypes: ["application/pdf", "image/jpeg", "image/png", "image/webp"],
    extensions: ["pdf", "jpg", "jpeg", "png", "webp"],
    maxBytes: 10 * 1024 * 1024, // 10MB
    typeError: "Tipe file brosur tidak didukung. Gunakan PDF, JPG, PNG, atau WebP.",
    sizeError: "Ukuran file brosur melebihi batas 10MB.",
  },
  "prodi-logo": {
    mimeTypes: ["image/png", "image/webp", "image/jpeg", "image/svg+xml"],
    extensions: ["png", "webp", "jpg", "jpeg", "svg"],
    maxBytes: 2 * 1024 * 1024, // 2MB
    typeError: "Tipe file logo tidak didukung. Gunakan PNG, WebP, JPG, atau SVG.",
    sizeError: "Ukuran file logo melebihi batas 2MB.",
  },
  fasilitas: {
    mimeTypes: ["image/jpeg", "image/png", "image/webp"],
    extensions: ["jpg", "jpeg", "png", "webp"],
    maxBytes: 5 * 1024 * 1024, // 5MB
    typeError: "Tipe file fasilitas tidak didukung. Gunakan JPG, PNG, atau WebP.",
    sizeError: "Ukuran file fasilitas melebihi batas 5MB.",
  },
  "pengabdian-foto": {
    mimeTypes: ["image/jpeg", "image/png", "image/webp"],
    extensions: ["jpg", "jpeg", "png", "webp"],
    maxBytes: 5 * 1024 * 1024, // 5MB
    typeError: "Tipe foto pengabdian tidak didukung. Gunakan JPG, PNG, atau WebP.",
    sizeError: "Ukuran foto pengabdian melebihi batas 5MB.",
  },
  "pengabdian-video": {
    mimeTypes: ["video/mp4", "video/webm"],
    extensions: ["mp4", "webm"],
    maxBytes: 50 * 1024 * 1024, // 50MB
    typeError: "Tipe video pengabdian tidak didukung. Gunakan MP4 atau WebM.",
    sizeError: "Ukuran video pengabdian melebihi batas 50MB.",
  },
  "penjaminan-mutu": {
    mimeTypes: ["application/pdf"],
    extensions: ["pdf"],
    maxBytes: 10 * 1024 * 1024, // 10MB
    typeError: "Tipe berkas penjaminan mutu tidak didukung. Hanya menerima file PDF.",
    sizeError: "Ukuran berkas PDF melebihi batas 10MB.",
  },
  "prominent-alumni": {
    mimeTypes: ["image/jpeg", "image/png", "image/webp"],
    extensions: ["jpg", "jpeg", "png", "webp"],
    maxBytes: 3 * 1024 * 1024, // 3MB
    typeError: "Tipe foto alumni tidak didukung. Gunakan JPG, PNG, atau WebP.",
    sizeError: "Ukuran foto alumni melebihi batas 3MB.",
  },
} as const;

type UploadKind = keyof typeof UPLOAD_PROFILES;

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    const rawKind = (
      request.nextUrl.searchParams.get("type") ??
      (formData.get("type") as string | null) ??
      "default"
    ).toLowerCase();

    const profileKey: UploadKind =
      rawKind === "brosur" ||
      rawKind === "prodi-logo" ||
      rawKind === "fasilitas" ||
      rawKind === "pengabdian-foto" ||
      rawKind === "pengabdian-video" ||
      rawKind === "penjaminan-mutu" ||
      rawKind === "prominent-alumni"
        ? rawKind
        : "default";
    const profile = UPLOAD_PROFILES[profileKey];

    if (!file) {
      return NextResponse.json(
        { error: "Tidak ada file yang diunggah" },
        { status: 400 }
      );
    }

    const fileType = (file.type || "").toLowerCase();
    const rawExt = path.extname(file.name || "").toLowerCase().replace(/^\./, "");

    const isValid =
      (profile.mimeTypes as readonly string[]).includes(fileType) ||
      (profile.extensions as readonly string[]).includes(rawExt);

    if (!isValid) {
      return NextResponse.json(
        { error: profile.typeError },
        { status: 400 }
      );
    }

    if (file.size > profile.maxBytes) {
      return NextResponse.json(
        { error: profile.sizeError },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Buat ekstensi konsisten
    let ext = rawExt || "jpg";
    if (fileType === "application/pdf" || ext === "pdf") ext = "pdf";
    else if (fileType === "video/mp4" || ext === "mp4") ext = "mp4";
    else if (fileType === "video/webm" || ext === "webm") ext = "webm";
    else if (fileType === "image/jpeg" || ext === "jpeg") ext = "jpg";
    else if (fileType === "image/png") ext = "png";
    else if (fileType === "image/webp") ext = "webp";
    else if (fileType === "image/gif") ext = "gif";
    else if (fileType === "image/svg+xml") ext = "svg";

    const uniqueName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;

    // Pastikan folder uploads ada
    const uploadDir = path.resolve(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    const filePath = path.join(uploadDir, uniqueName);
    await writeFile(filePath, buffer);

    const url = `/uploads/${uniqueName}`;

    return NextResponse.json({ url, fileName: file.name }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/upload]", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengunggah file" },
      { status: 500 }
    );
  }
}
