"use client";

import * as React from "react";
import Image from "next/image";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Building2,
  GripVertical,
  ImageIcon,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { fasilitasSchema, type FasilitasInput } from "@/lib/validations";

interface FasilitasRecord {
  id: number;
  namaRuangan: string;
  fotoUrl: string;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
}

function SortableFasilitasCard({
  item,
  dragEnabled,
  onEdit,
  onDelete,
}: {
  item: FasilitasRecord;
  dragEnabled: boolean;
  onEdit: (item: FasilitasRecord) => void;
  onDelete: (item: FasilitasRecord) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled: !dragEnabled });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : 0,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
    >
      {/* Gambar Ruangan */}
      <div className="relative aspect-video w-full bg-gray-100 overflow-hidden">
        <Image
          src={item.fotoUrl}
          alt={item.namaRuangan}
          fill
          className="object-cover"
          unoptimized
        />
        {dragEnabled && (
          <button
            type="button"
            {...attributes}
            {...listeners}
            className="absolute top-2 left-2 p-1.5 rounded-lg bg-black/50 hover:bg-black/70 text-white cursor-grab active:cursor-grabbing transition-colors"
            title="Drag untuk mengubah urutan"
          >
            <GripVertical className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Nama Ruangan & Aksi */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <h3 className="font-semibold text-gray-900 text-sm line-clamp-2">
          {item.namaRuangan}
        </h3>

        <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => onEdit(item)}
          >
            <Pencil className="w-3.5 h-3.5 mr-1.5" />
            Edit
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
            onClick={() => onDelete(item)}
            title="Hapus Fasilitas"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export function FasilitasGrid() {
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<FasilitasRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<FasilitasRecord | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [previewUrl, setPreviewUrl] = React.useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading } = useQuery<{ data: FasilitasRecord[] }>({
    queryKey: ["informasi", "fasilitas", debouncedSearch],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
      const res = await fetch(`/api/informasi/fasilitas?${params}`);
      if (!res.ok) throw new Error("Gagal mengambil data fasilitas");
      return res.json();
    },
  });

  const rows = React.useMemo(() => data?.data ?? [], [data?.data]);
  const [orderedRows, setOrderedRows] = React.useState<FasilitasRecord[]>([]);

  React.useEffect(() => {
    setOrderedRows(rows);
  }, [rows]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<FasilitasInput>({
    resolver: zodResolver(fasilitasSchema),
    defaultValues: {
      namaRuangan: "",
      fotoUrl: "",
    },
  });

  const openCreateDialog = () => {
    setEditTarget(null);
    setPreviewUrl("");
    reset({ namaRuangan: "", fotoUrl: "" });
    setDialogOpen(true);
  };

  const openEditDialog = (item: FasilitasRecord) => {
    setEditTarget(item);
    setPreviewUrl(item.fotoUrl);
    reset({
      namaRuangan: item.namaRuangan,
      fotoUrl: item.fotoUrl,
    });
    setDialogOpen(true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Tipe file tidak didukung. Gunakan JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran file melebihi batas 5MB.");
      return;
    }

    const localPreview = URL.createObjectURL(file);
    setPreviewUrl(localPreview);

    try {
      setUploading(true);
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload?type=fasilitas", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal mengunggah gambar");

      setValue("fotoUrl", json.url, { shouldDirty: true, shouldValidate: true });
      setPreviewUrl(json.url);
      toast.success("Gambar ruangan berhasil diunggah");
    } catch (err) {
      toast.error((err as Error).message);
      setPreviewUrl(editTarget?.fotoUrl ?? "");
    } finally {
      setUploading(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async (values: FasilitasInput) => {
      const url = editTarget
        ? `/api/informasi/fasilitas/${editTarget.id}`
        : "/api/informasi/fasilitas";
      const method = editTarget ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal menyimpan fasilitas");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["informasi", "fasilitas"] });
      setDialogOpen(false);
      toast.success(
        editTarget
          ? "Fasilitas berhasil diperbarui"
          : "Fasilitas berhasil ditambahkan"
      );
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/informasi/fasilitas/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal menghapus fasilitas");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["informasi", "fasilitas"] });
      setDeleteTarget(null);
      toast.success("Fasilitas berhasil dihapus");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const reorderMutation = useMutation({
    mutationFn: async (items: Array<{ id: number; order_index: number }>) => {
      const res = await fetch("/api/informasi/fasilitas/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error ?? "Gagal mengubah urutan fasilitas");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["informasi", "fasilitas"] });
      toast.success("Urutan fasilitas diperbarui");
    },
    onError: (err: Error) => {
      setOrderedRows(rows);
      toast.error(err.message);
    },
  });

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = orderedRows.findIndex((r) => r.id === active.id);
    const newIndex = orderedRows.findIndex((r) => r.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(orderedRows, oldIndex, newIndex);
    setOrderedRows(reordered);

    reorderMutation.mutate(
      reordered.map((item, idx) => ({ id: item.id, order_index: idx }))
    );
  };

  const dragEnabled = debouncedSearch.trim() === "";

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            id="fasilitas-search"
            placeholder="Cari nama ruangan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        <Button onClick={openCreateDialog} className="w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          Tambah Fasilitas
        </Button>
      </div>

      {/* Grid Cards */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-gray-400 bg-white rounded-xl border border-gray-200">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          Memuat data fasilitas...
        </div>
      ) : orderedRows.length === 0 ? (
        <div className="text-center py-20 px-4 bg-white rounded-xl border border-gray-200">
          <Building2 className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 font-medium text-sm">
            Belum ada data fasilitas. Klik &apos;Tambah Fasilitas&apos; untuk menambahkan.
          </p>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={orderedRows.map((r) => r.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {orderedRows.map((item) => (
                <SortableFasilitasCard
                  key={item.id}
                  item={item}
                  dragEnabled={dragEnabled}
                  onEdit={openEditDialog}
                  onDelete={setDeleteTarget}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      {/* Dialog Tambah / Edit Fasilitas */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editTarget ? "Edit Fasilitas" : "Tambah Fasilitas"}
            </DialogTitle>
          </DialogHeader>

          <form
            onSubmit={handleSubmit(
              (values) => saveMutation.mutate(values),
              () => toast.error("Periksa kembali isian form yang belum valid")
            )}
            className="space-y-4 py-2"
          >
            <input type="hidden" {...register("fotoUrl")} />

            <div className="space-y-1.5">
              <Label htmlFor="fasilitas-nama">
                Nama Ruangan <span className="text-red-500">*</span>
              </Label>
              <Input
                id="fasilitas-nama"
                placeholder="cth. Laboratorium Rekayasa Perangkat Lunak"
                {...register("namaRuangan")}
                className={errors.namaRuangan ? "border-red-400" : ""}
              />
              {errors.namaRuangan && (
                <p className="text-xs text-red-500">
                  {errors.namaRuangan.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>
                Foto Ruangan (JPG / PNG / WebP • Maks 5MB){" "}
                <span className="text-red-500">*</span>
              </Label>
              <div className="space-y-2">
                <div className="relative aspect-video w-full rounded-lg border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden">
                  {previewUrl ? (
                    <Image
                      src={previewUrl}
                      alt="Preview ruangan"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-gray-400">
                      <ImageIcon className="w-8 h-8" />
                      <span className="text-xs">Belum ada gambar</span>
                    </div>
                  )}
                  {uploading && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                    </div>
                  )}
                </div>

                <Label
                  htmlFor="fasilitas-foto-upload"
                  className="inline-flex items-center justify-center gap-2 w-full px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 cursor-pointer text-sm font-medium text-gray-700 transition-colors"
                >
                  <Upload className="w-4 h-4 text-blue-600" />
                  <span>{previewUrl ? "Ganti Gambar" : "Unggah Gambar"}</span>
                </Label>
                <input
                  id="fasilitas-foto-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={uploading}
                />

                {errors.fotoUrl && (
                  <p className="text-xs text-red-500">{errors.fotoUrl.message}</p>
                )}
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={saveMutation.isPending || uploading}
              >
                Batal
              </Button>
              <Button type="submit" disabled={saveMutation.isPending || uploading}>
                {saveMutation.isPending && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                {editTarget ? "Simpan Perubahan" : "Tambah Fasilitas"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Fasilitas?</AlertDialogTitle>
            <AlertDialogDescription>
              Fasilitas &quot;{deleteTarget?.namaRuangan}&quot; akan dihapus dari
              daftar aktif.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
