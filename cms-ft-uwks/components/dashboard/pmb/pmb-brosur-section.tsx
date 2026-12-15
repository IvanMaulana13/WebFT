"use client";

import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  useReactTable,
  getCoreRowModel,
  createColumnHelper,
  flexRender,
  type Row,
} from "@tanstack/react-table";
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
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  FileText,
  GripVertical,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  ExternalLink,
  BookOpen,
} from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { pmbBrosurSchema, type PmbBrosurInput } from "@/lib/validations";

interface ProdiOption {
  id: number;
  nama: string;
  kode: string;
}

interface BrosurRow {
  id: number;
  judul: string;
  prodiId: number | null;
  prodiNama: string | null;
  fileUrl: string;
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
}

const columnHelper = createColumnHelper<BrosurRow>();

function SortableBrosurRow({
  row,
  dragEnabled,
}: {
  row: Row<BrosurRow>;
  dragEnabled: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: row.original.id, disabled: !dragEnabled });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 1 : 0,
    position: isDragging ? "relative" : "static",
  };

  return (
    <tr
      ref={setNodeRef}
      style={style}
      className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
    >
      <td className="px-3 py-3 w-10">
        <button
          type="button"
          {...attributes}
          {...listeners}
          disabled={!dragEnabled}
          className={`p-1 rounded transition-colors ${
            dragEnabled
              ? "cursor-grab active:cursor-grabbing hover:bg-gray-200 text-gray-400 hover:text-gray-600"
              : "cursor-not-allowed text-gray-200"
          }`}
          title={
            dragEnabled
              ? "Drag untuk mengubah urutan"
              : "Pilih 'Semua Prodi' untuk mengubah urutan"
          }
        >
          <GripVertical className="w-4 h-4" />
        </button>
      </td>
      {row.getVisibleCells().map((cell) => (
        <td key={cell.id} className="px-4 py-3 text-sm text-gray-700">
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </td>
      ))}
    </tr>
  );
}

export function PmbBrosurSection() {
  const queryClient = useQueryClient();
  const [prodiFilter, setProdiFilter] = React.useState("all");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<BrosurRow | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<BrosurRow | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [uploadedFileName, setUploadedFileName] = React.useState<string>("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  // List prodi untuk dropdown & filter
  const { data: prodiData } = useQuery<{ data: ProdiOption[] }>({
    queryKey: ["akademik", "program-studi"],
    queryFn: async () => {
      const res = await fetch("/api/akademik/program-studi");
      if (!res.ok) throw new Error("Gagal mengambil daftar program studi");
      return res.json();
    },
  });
  const prodiList = prodiData?.data ?? [];

  // List brosur
  const { data: brosurData, isLoading } = useQuery<{ data: BrosurRow[] }>({
    queryKey: ["pmb", "brosur", prodiFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (prodiFilter !== "all") params.set("prodi_id", prodiFilter);
      const res = await fetch(`/api/pmb/brosur?${params}`);
      if (!res.ok) throw new Error("Gagal mengambil daftar brosur");
      return res.json();
    },
  });

  const rows = React.useMemo(() => brosurData?.data ?? [], [brosurData?.data]);
  const [orderedRows, setOrderedRows] = React.useState<BrosurRow[]>([]);

  React.useEffect(() => {
    setOrderedRows(rows);
  }, [rows]);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PmbBrosurInput>({
    resolver: zodResolver(pmbBrosurSchema),
    defaultValues: {
      judul: "",
      prodiId: null,
      fileUrl: "",
    },
  });

  const fileUrlValue = watch("fileUrl");

  const openCreateDialog = () => {
    setEditTarget(null);
    setUploadedFileName("");
    reset({ judul: "", prodiId: null, fileUrl: "" });
    setDialogOpen(true);
  };

  const openEditDialog = (row: BrosurRow) => {
    setEditTarget(row);
    const nameFromUrl = row.fileUrl.split("/").pop() || row.fileUrl;
    setUploadedFileName(nameFromUrl);
    reset({
      judul: row.judul,
      prodiId: row.prodiId ?? null,
      fileUrl: row.fileUrl,
    });
    setDialogOpen(true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Tipe file tidak didukung. Gunakan PDF, JPG, PNG, atau WebP.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Ukuran file melebihi batas 10MB.");
      return;
    }

    try {
      setUploading(true);
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload?type=brosur", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal mengunggah brosur");

      setValue("fileUrl", json.url, { shouldDirty: true, shouldValidate: true });
      setUploadedFileName(file.name);
      toast.success("File brosur berhasil diunggah");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async (values: PmbBrosurInput) => {
      const url = editTarget ? `/api/pmb/brosur/${editTarget.id}` : "/api/pmb/brosur";
      const method = editTarget ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal menyimpan brosur");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pmb", "brosur"] });
      setDialogOpen(false);
      toast.success(
        editTarget ? "Brosur berhasil diperbarui" : "Brosur berhasil ditambahkan"
      );
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/pmb/brosur/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal menghapus brosur");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pmb", "brosur"] });
      setDeleteTarget(null);
      toast.success("Brosur berhasil dihapus");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const reorderMutation = useMutation({
    mutationFn: async (items: Array<{ id: number; order_index: number }>) => {
      const res = await fetch("/api/pmb/brosur/reorder", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error ?? "Gagal mengubah urutan brosur");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pmb", "brosur"] });
      toast.success("Urutan brosur diperbarui");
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

  const columns = [
    columnHelper.accessor("judul", {
      header: "Judul Brosur",
      cell: (info) => (
        <span className="font-medium text-gray-900">{info.getValue()}</span>
      ),
    }),
    columnHelper.accessor("prodiNama", {
      header: "Program Studi",
      cell: ({ row }) =>
        row.original.prodiId === null ? (
          <Badge className="bg-amber-100 text-amber-800 border-amber-300 hover:bg-amber-100">
            Umum
          </Badge>
        ) : (
          <Badge variant="outline" className="text-blue-700 border-blue-200 bg-blue-50">
            {row.original.prodiNama ?? "—"}
          </Badge>
        ),
    }),
    columnHelper.accessor("fileUrl", {
      header: "File Brosur",
      cell: (info) => {
        const url = info.getValue();
        const fileName = url.split("/").pop() || "Lihat File";
        return (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:underline max-w-[200px] truncate"
            title={fileName}
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{fileName}</span>
            <ExternalLink className="w-3 h-3 shrink-0" />
          </a>
        );
      },
    }),
    columnHelper.display({
      id: "actions",
      header: "Aksi",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-gray-500 hover:text-amber-600"
            onClick={() => openEditDialog(row.original)}
          >
            <Pencil className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 text-gray-500 hover:text-red-600"
            onClick={() => setDeleteTarget(row.original)}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      ),
    }),
  ];

  const table = useReactTable({
    data: orderedRows,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const dragEnabled = prodiFilter === "all";

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <div>
              <CardTitle className="text-lg">Brosur PMB</CardTitle>
              <CardDescription>
                Kelola file brosur pendaftaran umum fakultas maupun per program studi.
              </CardDescription>
            </div>
          </div>

          <Button onClick={openCreateDialog} className="w-full sm:w-auto">
            <Plus className="w-4 h-4 mr-2" />
            Tambah Brosur
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <Select value={prodiFilter} onValueChange={(v) => setProdiFilter(v ?? "all")}>
            <SelectTrigger className="w-full sm:w-56">
              <SelectValue>
                {prodiFilter === "all"
                  ? "Semua Prodi"
                  : prodiFilter === "umum"
                    ? "Umum (semua prodi)"
                    : prodiList.find((p) => String(p.id) === prodiFilter)?.nama ??
                      "Filter Program Studi"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} className="p-1">
              <SelectItem value="all" className="pr-9">
                Semua Prodi
              </SelectItem>
              <SelectItem value="umum" className="pr-9">
                Umum (semua prodi)
              </SelectItem>
              {prodiList.map((p) => (
                <SelectItem key={p.id} value={String(p.id)} className="pr-9">
                  {p.nama}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!dragEnabled && (
            <span className="text-xs text-gray-400">
              Pilih &quot;Semua Prodi&quot; untuk drag-and-drop urutan.
            </span>
          )}
        </div>

        {/* Table */}
        <div className="rounded-xl border border-gray-200 overflow-hidden bg-white">
          {isLoading ? (
            <div className="flex items-center justify-center py-16 text-gray-400">
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              Memuat brosur...
            </div>
          ) : orderedRows.length === 0 ? (
            <div className="text-center py-16 px-4">
              <FileText className="w-10 h-10 text-gray-200 mx-auto mb-2" />
              <p className="text-gray-500 font-medium text-sm">
                Belum ada brosur PMB
              </p>
              <p className="text-gray-400 text-xs mt-1">
                Klik &quot;Tambah Brosur&quot; untuk mengunggah brosur baru.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                modifiers={[restrictToVerticalAxis]}
                onDragEnd={handleDragEnd}
              >
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-3 py-3 w-10" />
                      {table.getFlatHeaders().map((header) => (
                        <th
                          key={header.id}
                          className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider"
                        >
                          {typeof header.column.columnDef.header === "string"
                            ? header.column.columnDef.header
                            : null}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <SortableContext
                    items={orderedRows.map((r) => r.id)}
                    strategy={verticalListSortingStrategy}
                  >
                    <tbody>
                      {table.getRowModel().rows.map((row) => (
                        <SortableBrosurRow
                          key={row.original.id}
                          row={row}
                          dragEnabled={dragEnabled}
                        />
                      ))}
                    </tbody>
                  </SortableContext>
                </table>
              </DndContext>
            </div>
          )}
        </div>
      </CardContent>

      {/* Dialog Tambah / Edit Brosur */}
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
              {editTarget ? "Edit Brosur PMB" : "Tambah Brosur PMB"}
            </DialogTitle>
          </DialogHeader>

          <form
            onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
            className="space-y-4 py-2"
          >
            <input type="hidden" {...register("fileUrl")} />

            <div className="space-y-1.5">
              <Label htmlFor="brosur-judul">
                Judul Brosur <span className="text-red-500">*</span>
              </Label>
              <Input
                id="brosur-judul"
                placeholder="cth. Brosur PMB Fakultas Teknik 2026"
                {...register("judul")}
                className={errors.judul ? "border-red-400" : ""}
              />
              {errors.judul && (
                <p className="text-xs text-red-500">{errors.judul.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Program Studi</Label>
              <Controller
                control={control}
                name="prodiId"
                render={({ field }) => {
                  const selectedValue =
                    field.value === null || field.value === undefined
                      ? "umum"
                      : String(field.value);
                  const selectedLabel =
                    selectedValue === "umum"
                      ? "Umum (semua prodi)"
                      : prodiList.find((p) => String(p.id) === selectedValue)?.nama ??
                        "Pilih sasaran brosur...";

                  return (
                    <Select
                      value={selectedValue}
                      onValueChange={(val) => {
                        field.onChange(
                          val === "umum" || !val ? null : parseInt(val, 10)
                        );
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue>{selectedLabel}</SelectValue>
                      </SelectTrigger>
                      <SelectContent alignItemWithTrigger={false} className="p-1">
                        <SelectItem value="umum" className="pr-9">
                          Umum (semua prodi)
                        </SelectItem>
                        {prodiList.map((p) => (
                          <SelectItem key={p.id} value={String(p.id)} className="pr-9">
                            {p.nama}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                }}
              />
            </div>

            <div className="space-y-1.5">
              <Label>
                File Brosur (PDF / JPG / PNG / WebP • Maks 10MB){" "}
                <span className="text-red-500">*</span>
              </Label>
              <div className="flex flex-col gap-2">
                <Label
                  htmlFor="brosur-file-upload"
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-400 bg-gray-50 hover:bg-blue-50/40 cursor-pointer text-sm text-gray-600 transition-colors"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                      <span>Mengunggah file...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 text-blue-600" />
                      <span>
                        {fileUrlValue ? "Ganti File Brosur" : "Pilih File Brosur"}
                      </span>
                    </>
                  )}
                </Label>
                <input
                  id="brosur-file-upload"
                  type="file"
                  accept=".pdf,application/pdf,image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={uploading}
                />

                {fileUrlValue && (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-blue-50 border border-blue-100 text-xs text-blue-800">
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 shrink-0" />
                      <span className="truncate font-medium">
                        {uploadedFileName || fileUrlValue}
                      </span>
                    </div>
                    <a
                      href={fileUrlValue}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 underline hover:text-blue-900"
                    >
                      Lihat
                    </a>
                  </div>
                )}

                {errors.fileUrl && (
                  <p className="text-xs text-red-500">{errors.fileUrl.message}</p>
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
                {editTarget ? "Simpan Perubahan" : "Tambah Brosur"}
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
            <AlertDialogTitle>Hapus Brosur PMB?</AlertDialogTitle>
            <AlertDialogDescription>
              Brosur &quot;{deleteTarget?.judul}&quot; akan dihapus dari daftar brosur
              aktif.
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
    </Card>
  );
}
