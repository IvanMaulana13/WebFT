"use client";

import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  useReactTable,
  getCoreRowModel,
  createColumnHelper,
  flexRender,
} from "@tanstack/react-table";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { toast } from "sonner";
import {
  BookMarked,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import {
  JURNAL_SEMINAR_JENIS,
  JURNAL_SEMINAR_LABELS,
  type JurnalSeminarJenis,
} from "@/lib/constants/penelitian";
import {
  jurnalSeminarSchema,
  type JurnalSeminarInput,
} from "@/lib/validations";

interface JurnalSeminarRow {
  id: number;
  jenis: JurnalSeminarJenis;
  nama: string;
  tanggalSubmit: string;
  penanggungJawab: string | null;
  linkUrl: string | null;
  deskripsi: string | null;
  createdAt: string;
  updatedAt: string;
}

const JENIS_BADGE_CLASSES: Record<JurnalSeminarJenis, string> = {
  axial: "bg-blue-100 text-blue-800 border-blue-200 hover:bg-blue-100",
  melek_it: "bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-100",
  peniti_bangsa: "bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100",
  seminar: "bg-purple-100 text-purple-800 border-purple-200 hover:bg-purple-100",
};

const columnHelper = createColumnHelper<JurnalSeminarRow>();

export function JurnalSeminarTable() {
  const queryClient = useQueryClient();
  const [jenisFilter, setJenisFilter] = React.useState<"all" | JurnalSeminarJenis>("all");
  const [search, setSearch] = React.useState("");
  const [debouncedSearch, setDebouncedSearch] = React.useState("");
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<JurnalSeminarRow | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<JurnalSeminarRow | null>(null);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading } = useQuery<{ data: JurnalSeminarRow[] }>({
    queryKey: ["penelitian", "jurnal-seminar", jenisFilter, debouncedSearch],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (jenisFilter !== "all") params.set("jenis", jenisFilter);
      if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
      const res = await fetch(`/api/penelitian/jurnal-seminar?${params}`);
      if (!res.ok) throw new Error("Gagal mengambil data jurnal & seminar");
      return res.json();
    },
  });

  const rows = data?.data ?? [];

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<JurnalSeminarInput>({
    resolver: zodResolver(jurnalSeminarSchema),
    defaultValues: {
      jenis: "axial",
      nama: "",
      tanggalSubmit: "",
      penanggungJawab: "",
      linkUrl: "",
      deskripsi: "",
    },
  });

  const openCreateDialog = () => {
    setEditTarget(null);
    reset({
      jenis: "axial",
      nama: "",
      tanggalSubmit: "",
      penanggungJawab: "",
      linkUrl: "",
      deskripsi: "",
    });
    setDialogOpen(true);
  };

  const openEditDialog = (row: JurnalSeminarRow) => {
    setEditTarget(row);
    reset({
      jenis: row.jenis,
      nama: row.nama,
      tanggalSubmit: row.tanggalSubmit ? String(row.tanggalSubmit).slice(0, 10) : "",
      penanggungJawab: row.penanggungJawab ?? "",
      linkUrl: row.linkUrl ?? "",
      deskripsi: row.deskripsi ?? "",
    });
    setDialogOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async (values: JurnalSeminarInput) => {
      const url = editTarget
        ? `/api/penelitian/jurnal-seminar/${editTarget.id}`
        : "/api/penelitian/jurnal-seminar";
      const method = editTarget ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal menyimpan data");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["penelitian", "jurnal-seminar"],
      });
      setDialogOpen(false);
      toast.success(
        editTarget
          ? "Data jurnal/seminar berhasil diperbarui"
          : "Data jurnal/seminar berhasil ditambahkan"
      );
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/penelitian/jurnal-seminar/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal menghapus data");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["penelitian", "jurnal-seminar"],
      });
      setDeleteTarget(null);
      toast.success("Data jurnal/seminar berhasil dihapus");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const columns = [
    columnHelper.accessor("jenis", {
      header: "Jenis",
      cell: (info) => {
        const jenis = info.getValue();
        return (
          <Badge className={JENIS_BADGE_CLASSES[jenis]}>
            {JURNAL_SEMINAR_LABELS[jenis]}
          </Badge>
        );
      },
    }),
    columnHelper.accessor("nama", {
      header: "Nama Edisi / Penerbitan",
      cell: (info) => (
        <span className="font-medium text-gray-900">{info.getValue()}</span>
      ),
    }),
    columnHelper.accessor("tanggalSubmit", {
      header: "Tanggal Submit",
      cell: (info) => {
        const v = info.getValue();
        if (!v) return <span className="text-gray-300">—</span>;
        return (
          <span className="text-sm text-gray-700 whitespace-nowrap">
            {format(new Date(v), "d MMMM yyyy", { locale: idLocale })}
          </span>
        );
      },
    }),
    columnHelper.accessor("penanggungJawab", {
      header: "Penanggung Jawab",
      cell: (info) => (
        <span className="text-sm text-gray-600">{info.getValue() || "—"}</span>
      ),
    }),
    columnHelper.accessor("linkUrl", {
      header: "Link",
      cell: (info) => {
        const url = info.getValue();
        if (!url) return <span className="text-gray-300 text-xs">—</span>;
        return (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline"
          >
            <span>Buka</span>
            <ExternalLink className="w-3.5 h-3.5" />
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
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-2 flex-1">
          <Select
            value={jenisFilter}
            onValueChange={(v) =>
              setJenisFilter((v as "all" | JurnalSeminarJenis) ?? "all")
            }
          >
            <SelectTrigger className="w-full sm:w-52">
              <SelectValue>
                {jenisFilter === "all"
                  ? "Semua Jenis"
                  : JURNAL_SEMINAR_LABELS[jenisFilter]}
              </SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} className="p-1">
              <SelectItem value="all" className="pr-9">
                Semua Jenis
              </SelectItem>
              {JURNAL_SEMINAR_JENIS.map((j) => (
                <SelectItem key={j} value={j} className="pr-9">
                  {JURNAL_SEMINAR_LABELS[j]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Cari nama edisi/penerbitan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <Button onClick={openCreateDialog} className="w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          Tambah Data
        </Button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-gray-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            Memuat data...
          </div>
        ) : rows.length === 0 ? (
          <div className="text-center py-20 px-4">
            <BookMarked className="w-12 h-12 text-gray-200 mx-auto mb-3" />
            <p className="text-gray-500 font-medium text-sm">
              Belum ada data jurnal atau seminar ilmiah
            </p>
            <p className="text-gray-400 text-xs mt-1">
              Klik &quot;Tambah Data&quot; untuk menambahkan edisi baru.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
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
              <tbody>
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3 text-sm text-gray-700">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Form Dialog */}
      <Dialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditTarget(null);
        }}
      >
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editTarget
                ? "Edit Jurnal / Seminar Ilmiah"
                : "Tambah Jurnal / Seminar Ilmiah"}
            </DialogTitle>
          </DialogHeader>

          <form
            onSubmit={handleSubmit(
              (values) => saveMutation.mutate(values),
              () => toast.error("Periksa kembali isian form yang belum valid")
            )}
            className="space-y-4 py-2"
          >
            <div className="space-y-1.5">
              <Label>
                Jenis <span className="text-red-500">*</span>
              </Label>
              <Controller
                control={control}
                name="jenis"
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(val) =>
                      field.onChange((val as JurnalSeminarJenis) ?? "axial")
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {JURNAL_SEMINAR_LABELS[field.value]}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent alignItemWithTrigger={false} className="p-1">
                      {JURNAL_SEMINAR_JENIS.map((j) => (
                        <SelectItem key={j} value={j} className="pr-9">
                          {JURNAL_SEMINAR_LABELS[j]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.jenis && (
                <p className="text-xs text-red-500">{errors.jenis.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="jurnal-nama">
                Nama Edisi / Penerbitan <span className="text-red-500">*</span>
              </Label>
              <Input
                id="jurnal-nama"
                placeholder="cth. Volume 5 Nomor 2 Tahun 2026"
                {...register("nama")}
                className={errors.nama ? "border-red-400" : ""}
              />
              {errors.nama && (
                <p className="text-xs text-red-500">{errors.nama.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="jurnal-tanggal">
                Tanggal Submit <span className="text-red-500">*</span>
              </Label>
              <Input
                id="jurnal-tanggal"
                type="date"
                {...register("tanggalSubmit")}
                className={errors.tanggalSubmit ? "border-red-400" : ""}
              />
              {errors.tanggalSubmit && (
                <p className="text-xs text-red-500">
                  {errors.tanggalSubmit.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="jurnal-pj">Penanggung Jawab</Label>
              <Input
                id="jurnal-pj"
                placeholder="Nama pengelola / editor"
                {...register("penanggungJawab")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="jurnal-link">Link Website / OJS</Label>
              <Input
                id="jurnal-link"
                type="url"
                placeholder="https://journal.uwks.ac.id/..."
                {...register("linkUrl")}
                className={errors.linkUrl ? "border-red-400" : ""}
              />
              {errors.linkUrl && (
                <p className="text-xs text-red-500">{errors.linkUrl.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="jurnal-deskripsi">Deskripsi</Label>
              <Textarea
                id="jurnal-deskripsi"
                rows={3}
                placeholder="Keterangan tambahan (opsional)..."
                {...register("deskripsi")}
              />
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
              <Button type="submit" disabled={saveMutation.isPending}>
                {saveMutation.isPending && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                {editTarget ? "Simpan Perubahan" : "Tambah Data"}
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
            <AlertDialogTitle>Hapus Data Jurnal / Seminar?</AlertDialogTitle>
            <AlertDialogDescription>
              &quot;{deleteTarget?.nama}&quot; (
              {deleteTarget ? JURNAL_SEMINAR_LABELS[deleteTarget.jenis] : ""})
              akan dihapus dari daftar aktif.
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
