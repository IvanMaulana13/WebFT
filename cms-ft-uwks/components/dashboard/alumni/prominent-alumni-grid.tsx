"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Loader2,
  Upload,
  X,
  GraduationCap,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Award,
} from "lucide-react";

import { prominentAlumniSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ProminentAlumniRecord {
  id: number;
  nama: string;
  fotoUrl: string | null;
  caption: string | null;
  tahunLulus: number | null;
  tempatBekerja: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ProminentAlumniResponse {
  data: ProminentAlumniRecord[];
  availableYears: number[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

type AlumniFormValues = z.input<typeof prominentAlumniSchema>;

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function ProminentAlumniGrid() {
  const queryClient = useQueryClient();

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [page, setPage] = useState(1);
  const limit = 12;

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ProminentAlumniRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProminentAlumniRecord | null>(null);

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError } = useQuery<ProminentAlumniResponse>({
    queryKey: ["prominent-alumni", debouncedSearch, selectedYear, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", String(limit));
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (selectedYear !== "all") params.set("tahun_lulus", selectedYear);

      const res = await fetch(`/api/alumni/prominent?${params.toString()}`);
      if (!res.ok) throw new Error("Gagal memuat data alumni");
      return res.json();
    },
  });

  const form = useForm<AlumniFormValues>({
    resolver: zodResolver(prominentAlumniSchema),
    defaultValues: {
      nama: "",
      fotoUrl: "",
      caption: "",
      tahunLulus: "",
      tempatBekerja: "",
    },
  });

  const currentFotoUrl = form.watch("fotoUrl");

  const openCreateDialog = () => {
    setEditingItem(null);
    form.reset({
      nama: "",
      fotoUrl: "",
      caption: "",
      tahunLulus: "",
      tempatBekerja: "",
    });
    setDialogOpen(true);
  };

  const openEditDialog = (item: ProminentAlumniRecord) => {
    setEditingItem(item);
    form.reset({
      nama: item.nama,
      fotoUrl: item.fotoUrl ?? "",
      caption: item.caption ?? "",
      tahunLulus: item.tahunLulus !== null ? String(item.tahunLulus) : "",
      tempatBekerja: item.tempatBekerja ?? "",
    });
    setDialogOpen(true);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(file.type)) {
      toast.error("Format file harus JPG, PNG, atau WebP");
      e.target.value = "";
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error("Ukuran foto maksimal 3MB");
      e.target.value = "";
      return;
    }

    setUploadingPhoto(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload?type=prominent-alumni", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal mengunggah foto");
      }
      form.setValue("fotoUrl", json.url, { shouldValidate: true, shouldDirty: true });
      toast.success("Foto berhasil diunggah");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal mengunggah foto");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  const saveMutation = useMutation({
    mutationFn: async (values: AlumniFormValues) => {
      const parsed = prominentAlumniSchema.parse(values);
      const url = editingItem
        ? `/api/alumni/prominent/${editingItem.id}`
        : "/api/alumni/prominent";
      const method = editingItem ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: parsed.nama,
          fotoUrl: parsed.fotoUrl || null,
          caption: parsed.caption,
          tahunLulus: parsed.tahunLulus,
          tempatBekerja: parsed.tempatBekerja,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal menyimpan data alumni");
      }
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prominent-alumni"] });
      toast.success(
        editingItem
          ? "Data alumni berhasil diperbarui"
          : "Data alumni berhasil ditambahkan"
      );
      setDialogOpen(false);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Terjadi kesalahan");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/alumni/prominent/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal menghapus data alumni");
      }
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["prominent-alumni"] });
      toast.success("Data alumni berhasil dihapus");
      setDeleteTarget(null);
    },
    onError: (err: Error) => {
      toast.error(err.message || "Gagal menghapus data alumni");
    },
  });

  const items = data?.data ?? [];
  const availableYears = data?.availableYears ?? [];
  const meta = data?.meta ?? { total: 0, page: 1, limit, totalPages: 1 };
  const isFiltered = Boolean(debouncedSearch) || selectedYear !== "all";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Prominent Alumni</h1>
          <p className="text-sm text-gray-500 mt-1">
            Kelola daftar alumni terkemuka Fakultas Teknik
          </p>
        </div>
        <Button onClick={openCreateDialog} className="gap-2">
          <Plus className="w-4 h-4" />
          Tambah Alumni
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Cari nama alumni..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="pl-9 bg-white"
          />
        </div>
        <div className="w-full sm:w-52">
          <Select
            value={selectedYear}
            onValueChange={(val) => {
              setSelectedYear(val ?? "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="bg-white">
              <SelectValue>
                {selectedYear === "all"
                  ? "Semua Tahun"
                  : `Lulusan ${selectedYear}`}
              </SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} className="p-1">
              <SelectItem value="all" className="pr-9">
                Semua Tahun
              </SelectItem>
              {availableYears.map((yr) => (
                <SelectItem key={yr} value={String(yr)} className="pr-9">
                  Lulusan {yr}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-gray-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Memuat data alumni...</span>
        </div>
      ) : isError ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center text-red-700">
          Gagal memuat data alumni. Silakan muat ulang halaman.
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-xl p-12 text-center">
          <Award className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          {isFiltered ? (
            <>
              <p className="text-gray-600 font-medium">
                Tidak ada alumni yang sesuai dengan pencarian atau filter.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  setSelectedYear("all");
                  setPage(1);
                }}
              >
                Reset Filter
              </Button>
            </>
          ) : (
            <p className="text-gray-600">
              Belum ada data alumni. Klik &apos;Tambah Alumni&apos; untuk menambahkan.
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
              >
                {/* Avatar / Foto */}
                <div className="aspect-[4/3] bg-gray-100 relative overflow-hidden flex items-center justify-center">
                  {item.fotoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.fotoUrl}
                      alt={item.nama}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-blue-600 text-white flex items-center justify-center text-2xl font-bold shadow-sm">
                      {getInitials(item.nama)}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-semibold text-gray-900 text-base line-clamp-2">
                    {item.nama}
                  </h3>
                  <div className="mt-2 space-y-1.5 text-sm text-gray-600 flex-1">
                    {item.caption && (
                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-4 [overflow-wrap:anywhere]">
                        {item.caption}
                      </p>
                    )}
                    {item.tahunLulus !== null && (
                      <div className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-blue-600 flex-shrink-0" />
                        <span>Lulusan {item.tahunLulus}</span>
                      </div>
                    )}
                    {item.tempatBekerja && (
                      <div className="flex items-start gap-2">
                        <Briefcase className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                        <span className="line-clamp-2">
                          Bekerja di: {item.tempatBekerja}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditDialog(item)}
                      className="gap-1.5"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDeleteTarget(item)}
                      className="gap-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {meta.totalPages > 1 && (
            <div className="flex items-center justify-between pt-2">
              <p className="text-sm text-gray-500">
                Menampilkan halaman {meta.page} dari {meta.totalPages} ({meta.total} alumni)
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Sebelumnya
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
                >
                  Berikutnya
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto overflow-x-hidden">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Edit Prominent Alumni" : "Tambah Prominent Alumni"}
            </DialogTitle>
            <DialogDescription>
              Lengkapi informasi alumni terkemuka Fakultas Teknik.
            </DialogDescription>
          </DialogHeader>

          <form
            onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}
            className="space-y-4 py-2 min-w-0"
          >
            {/* Foto Upload */}
            <div className="space-y-2">
              <Label>Foto Alumni (Opsional)</Label>
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 rounded-xl border border-gray-200 bg-gray-50 overflow-hidden flex items-center justify-center flex-shrink-0">
                  {currentFotoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentFotoUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <GraduationCap className="w-8 h-8 text-gray-300" />
                  )}
                </div>
                <div className="space-y-2 flex-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploadingPhoto}
                      onClick={() => fileInputRef.current?.click()}
                      className="gap-1.5"
                    >
                      {uploadingPhoto ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4" />
                      )}
                      {currentFotoUrl ? "Ganti Foto" : "Unggah Foto"}
                    </Button>
                    {currentFotoUrl && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          form.setValue("fotoUrl", "", {
                            shouldValidate: true,
                            shouldDirty: true,
                          })
                        }
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 gap-1"
                      >
                        <X className="w-4 h-4" />
                        Hapus Foto
                      </Button>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">
                    JPG, PNG, atau WebP. Maksimal 3MB. Jika kosong, akan tampil inisial nama.
                  </p>
                </div>
              </div>
              {form.formState.errors.fotoUrl && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.fotoUrl.message}
                </p>
              )}
            </div>

            {/* Nama */}
            <div className="space-y-1.5">
              <Label htmlFor="nama">
                Nama Lengkap <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nama"
                placeholder="Contoh: Dr. Ir. Adies Kadir, S.H., M.Hum."
                {...form.register("nama")}
              />
              {form.formState.errors.nama && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.nama.message}
                </p>
              )}
            </div>

            {/* Caption */}
            <div className="space-y-1.5 min-w-0">
              <Label htmlFor="caption">Caption / Deskripsi (Opsional)</Label>
              <Textarea
                id="caption"
                rows={4}
                className="[field-sizing:fixed] min-h-24 w-full resize-y [overflow-wrap:anywhere]"
                placeholder="Contoh: Salah satu tokoh alumni Fakultas Teknik UWKS yang..."
                {...form.register("caption")}
              />
              {form.formState.errors.caption && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.caption.message}
                </p>
              )}
            </div>

            {/* Tahun Lulus & Tempat Bekerja (Opsional) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="tahunLulus">Tahun Lulus (Opsional)</Label>
                <Input
                  id="tahunLulus"
                  type="number"
                  min={1981}
                  max={new Date().getFullYear()}
                  placeholder="Contoh: 2010"
                  {...form.register("tahunLulus")}
                />
                {form.formState.errors.tahunLulus && (
                  <p className="text-xs text-red-600">
                    {form.formState.errors.tahunLulus.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tempatBekerja">Tempat Bekerja (Opsional)</Label>
                <Input
                  id="tempatBekerja"
                  placeholder="Contoh: DPR RI / PT Wijaya Karya"
                  {...form.register("tempatBekerja")}
                />
                {form.formState.errors.tempatBekerja && (
                  <p className="text-xs text-red-600">
                    {form.formState.errors.tempatBekerja.message}
                  </p>
                )}
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={saveMutation.isPending}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={saveMutation.isPending || uploadingPhoto}
                className="gap-2"
              >
                {saveMutation.isPending && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                {editingItem ? "Simpan Perubahan" : "Simpan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Data Alumni?</AlertDialogTitle>
            <AlertDialogDescription>
              Data alumni <strong>{deleteTarget?.nama}</strong> akan dihapus dari
              daftar Prominent Alumni.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteTarget) deleteMutation.mutate(deleteTarget.id);
              }}
              disabled={deleteMutation.isPending}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleteMutation.isPending ? "Menghapus..." : "Hapus"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
