"use client";

import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { toast } from "sonner";
import {
  ExternalLink,
  FileText,
  Loader2,
  Save,
  ShieldCheck,
  Trash2,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { DocumentUpload } from "@/components/dashboard/akademik/document-upload";
import {
  PENJAMINAN_MUTU_MAP,
  type PenjaminanMutuSlug,
} from "@/lib/constants/penjaminan-mutu";
import {
  penjaminanMutuUpdateSchema,
  type PenjaminanMutuUpdateInput,
} from "@/lib/validations";

interface PenjaminanMutuRecord {
  id: number;
  slug: PenjaminanMutuSlug;
  narasi: string;
  fileUrl: string | null;
  keteranganBerkas: string | null;
  updatedAt: string | null;
  updatedByName: string | null;
}

export function PenjaminanMutuForm({ slug }: { slug: PenjaminanMutuSlug }) {
  const queryClient = useQueryClient();
  const meta = PENJAMINAN_MUTU_MAP[slug];
  const [deleteDialogOpen, setDeleteDialogOpen] = React.useState(false);

  const { data, isLoading } = useQuery<{ data: PenjaminanMutuRecord }>({
    queryKey: ["penjaminan-mutu", slug],
    queryFn: async () => {
      const res = await fetch(`/api/penjaminan-mutu/${slug}`);
      if (!res.ok) throw new Error("Gagal mengambil dokumen penjaminan mutu");
      return res.json();
    },
  });

  const record = data?.data;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PenjaminanMutuUpdateInput>({
    resolver: zodResolver(penjaminanMutuUpdateSchema),
    defaultValues: {
      narasi: meta.defaultNarasi,
      keteranganBerkas: "",
      fileUrl: "",
    },
  });

  React.useEffect(() => {
    if (record) {
      reset({
        narasi: record.narasi,
        keteranganBerkas: record.keteranganBerkas ?? "",
        fileUrl: record.fileUrl ?? "",
      });
    }
  }, [record, reset]);

  const watchNarasi = watch("narasi") ?? "";
  const watchFileUrl = watch("fileUrl") ?? "";

  const saveMutation = useMutation({
    mutationFn: async (values: PenjaminanMutuUpdateInput) => {
      const res = await fetch(`/api/penjaminan-mutu/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal menyimpan dokumen");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["penjaminan-mutu", slug] });
      toast.success(`${meta.title} berhasil disimpan`);
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteFileMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/penjaminan-mutu/${slug}/file`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal menghapus berkas");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["penjaminan-mutu", slug] });
      setDeleteDialogOpen(false);
      toast.success("Berkas berhasil dihapus");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400 bg-white rounded-xl border border-gray-200">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        <span>Memuat data {meta.title}...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
          {meta.title}
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Kelola penjelasan singkat dan berkas dokumen resmi {meta.title}.
        </p>
      </div>

      {/* Preview Berkas Saat Ini */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue-600" />
            <div>
              <CardTitle className="text-base">Berkas Saat Ini</CardTitle>
              <CardDescription>
                Status dokumen PDF yang sedang terpasang di halaman publik.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {record?.fileUrl ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border border-gray-200 bg-gray-50">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {record.fileUrl.split("/").pop()}
                  </p>
                  {record.keteranganBerkas && (
                    <p className="text-xs text-gray-600">
                      Keterangan: {record.keteranganBerkas}
                    </p>
                  )}
                  {record.updatedAt && (
                    <p className="text-xs text-gray-400">
                      Terakhir diubah:{" "}
                      {format(new Date(record.updatedAt), "d MMMM yyyy, HH:mm", {
                        locale: idLocale,
                      })}
                      {record.updatedByName ? ` oleh ${record.updatedByName}` : ""}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={record.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100 text-xs font-medium text-gray-700"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Lihat / Unduh
                </a>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                  onClick={() => setDeleteDialogOpen(true)}
                  disabled={deleteFileMutation.isPending}
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                  Hapus Berkas
                </Button>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl border border-dashed border-gray-200 bg-gray-50 text-sm text-gray-500">
              Belum ada berkas
            </div>
          )}
        </CardContent>
      </Card>

      {/* Form Edit Penjelasan & Upload/Ganti Berkas */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Edit Penjelasan &amp; Berkas</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit(
              (values) => saveMutation.mutate(values),
              () => toast.error("Periksa kembali isian form yang belum valid")
            )}
            className="space-y-5"
          >
            <input type="hidden" {...register("fileUrl")} />

            {/* Penjelasan Singkat */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="pm-narasi">
                  Penjelasan Singkat <span className="text-red-500">*</span>
                </Label>
                <span className="text-xs text-gray-400 tabular-nums">
                  {watchNarasi.length} / 1500
                </span>
              </div>
              <Textarea
                id="pm-narasi"
                rows={5}
                maxLength={1500}
                placeholder="Tuliskan penjelasan singkat..."
                {...register("narasi")}
                className={errors.narasi ? "border-red-400" : ""}
              />
              {errors.narasi && (
                <p className="text-xs text-red-500">{errors.narasi.message}</p>
              )}
            </div>

            {/* Keterangan Berkas */}
            <div className="space-y-1.5">
              <Label htmlFor="pm-keterangan">Keterangan Berkas (Opsional)</Label>
              <Input
                id="pm-keterangan"
                maxLength={150}
                placeholder='cth. "Periode 2025/2026"'
                {...register("keteranganBerkas")}
                className={errors.keteranganBerkas ? "border-red-400" : ""}
              />
              {errors.keteranganBerkas && (
                <p className="text-xs text-red-500">
                  {errors.keteranganBerkas.message}
                </p>
              )}
            </div>

            {/* Upload / Ganti Berkas (Reuse DocumentUpload dari Pedoman Akademik) */}
            <div className="space-y-1.5">
              <Label>Unggah / Ganti Berkas (PDF • Maks 10MB)</Label>
              <DocumentUpload
                value={watchFileUrl || undefined}
                onChange={(url) =>
                  setValue("fileUrl", url, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
                onClear={() =>
                  setValue("fileUrl", "", {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
                accept=".pdf,application/pdf"
                endpoint="/api/upload?type=penjaminan-mutu"
                label={watchFileUrl ? "Ganti Berkas PDF" : "Unggah Berkas PDF"}
              />
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                Simpan
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Konfirmasi Hapus Berkas */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Berkas {meta.title}?</AlertDialogTitle>
            <AlertDialogDescription>
              Berkas PDF dan keterangannya akan dikosongkan. Penjelasan singkat
              akan tetap dipertahankan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteFileMutation.mutate()}
              disabled={deleteFileMutation.isPending}
            >
              {deleteFileMutation.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Hapus Berkas
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
