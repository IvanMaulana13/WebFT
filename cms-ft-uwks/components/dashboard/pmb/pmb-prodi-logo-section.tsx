"use client";

import * as React from "react";
import Image from "next/image";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Check,
  GraduationCap,
  ImageIcon,
  Loader2,
  Trash2,
  Upload,
  X,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ProdiLogoItem {
  id: number;
  nama: string;
  kode: string;
  logo_url: string | null;
}

function ProdiLogoCard({ prodi }: { prodi: ProdiLogoItem }) {
  const queryClient = useQueryClient();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [pendingLogoUrl, setPendingLogoUrl] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);

  const displayedLogo = pendingLogoUrl ?? prodi.logo_url;

  const saveLogoMutation = useMutation({
    mutationFn: async (logoUrl: string) => {
      const res = await fetch(`/api/pmb/prodi-logo/${prodi.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logoUrl }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal menyimpan logo prodi");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pmb", "prodi-logo"] });
      setPendingLogoUrl(null);
      toast.success(`Logo ${prodi.nama} berhasil disimpan`);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteLogoMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/pmb/prodi-logo/${prodi.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal menghapus logo prodi");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pmb", "prodi-logo"] });
      setPendingLogoUrl(null);
      toast.success(`Logo ${prodi.nama} berhasil dihapus`);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const allowedTypes = [
      "image/png",
      "image/webp",
      "image/jpeg",
      "image/svg+xml",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Tipe file logo tidak didukung. Gunakan PNG, WebP, JPG, atau SVG.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Ukuran file logo melebihi batas 2MB.");
      return;
    }

    try {
      setUploading(true);
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload?type=prodi-logo", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal mengunggah logo");

      setPendingLogoUrl(json.url);
      toast.info("Preview logo siap. Klik Simpan Logo untuk menerapkan.");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const isBusy =
    uploading || saveLogoMutation.isPending || deleteLogoMutation.isPending;

  return (
    <div
      className={`rounded-xl border p-5 flex flex-col gap-4 shadow-xs transition-colors ${
        pendingLogoUrl
          ? "border-blue-400 bg-blue-50/40 ring-2 ring-blue-100"
          : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="font-semibold text-gray-900 text-sm truncate">
            {prodi.nama}
          </h4>
          <div className="flex items-center gap-1.5 mt-1">
            <Badge variant="outline" className="text-xs font-mono">
              {prodi.kode}
            </Badge>
            {pendingLogoUrl && (
              <Badge className="text-[10px] bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-100">
                Belum disimpan
              </Badge>
            )}
          </div>
        </div>
      </div>

      {/* Preview Logo */}
      <div className="relative h-32 w-full rounded-lg border border-dashed border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden p-3">
        {displayedLogo ? (
          <Image
            src={displayedLogo}
            alt={`Logo ${prodi.nama}`}
            fill
            className="object-contain p-3"
            unoptimized
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-gray-400">
            <ImageIcon className="w-8 h-8" />
            <span className="text-xs">Belum ada logo</span>
          </div>
        )}
        {uploading && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <Loader2 className="w-6 h-6 text-white animate-spin" />
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/webp,image/jpeg,image/svg+xml"
        className="hidden"
        onChange={handleFileChange}
        disabled={isBusy}
      />

      {/* Actions */}
      {pendingLogoUrl ? (
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            className="flex-1"
            onClick={() => saveLogoMutation.mutate(pendingLogoUrl)}
            disabled={isBusy}
          >
            {saveLogoMutation.isPending ? (
              <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5 mr-1.5" />
            )}
            Simpan Logo
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setPendingLogoUrl(null)}
            disabled={isBusy}
          >
            <X className="w-3.5 h-3.5" />
          </Button>
        </div>
      ) : (
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={() => fileInputRef.current?.click()}
            disabled={isBusy}
          >
            <Upload className="w-3.5 h-3.5 mr-1.5" />
            Ganti Logo
          </Button>
          {prodi.logo_url && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
              onClick={() => deleteLogoMutation.mutate()}
              disabled={isBusy}
              title="Hapus Logo"
            >
              {deleteLogoMutation.isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export function PmbProdiLogoSection() {
  const { data, isLoading } = useQuery<{ data: ProdiLogoItem[] }>({
    queryKey: ["pmb", "prodi-logo"],
    queryFn: async () => {
      const res = await fetch("/api/pmb/prodi-logo");
      if (!res.ok) throw new Error("Gagal mengambil daftar logo program studi");
      return res.json();
    },
  });

  const prodiList = data?.data ?? [];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-blue-600" />
          <div>
            <CardTitle className="text-lg">Logo Program Studi</CardTitle>
            <CardDescription>
              Kelola logo tiap program studi (PNG, WebP, JPG, atau SVG • Maks 2MB).
            </CardDescription>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-gray-500 py-6">
            <Loader2 className="w-4 h-4 animate-spin" />
            Memuat daftar program studi...
          </div>
        ) : prodiList.length === 0 ? (
          <p className="text-sm text-gray-400 py-6 text-center">
            Belum ada data program studi.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {prodiList.map((prodi) => (
              <ProdiLogoCard key={prodi.id} prodi={prodi} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
