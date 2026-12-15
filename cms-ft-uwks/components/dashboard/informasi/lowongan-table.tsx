"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Edit2,
  Loader2,
  Trash2,
  Plus,
  ExternalLink,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "sonner";
import { format, isAfter, isSameDay } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { LowonganPekerjaan } from "@/lib/db/schema";
import { LowonganFormDialog } from "./lowongan-form-dialog";

export function LowonganTable() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [selectedLowongan, setSelectedLowongan] = useState<
    LowonganPekerjaan | undefined
  >();
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const { data, isLoading, error } = useQuery<{ data: LowonganPekerjaan[] }>({
    queryKey: ["lowonganPekerjaan"],
    queryFn: async () => {
      const res = await fetch("/api/informasi/lowongan");
      if (!res.ok) throw new Error("Gagal mengambil data");
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/informasi/lowongan/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Lowongan pekerjaan berhasil dihapus");
      queryClient.invalidateQueries({ queryKey: ["lowonganPekerjaan"] });
      setDeleteId(null);
    },
    onError: () => {
      toast.error("Gagal menghapus lowongan pekerjaan");
    },
  });

  const formatDateStr = (dateVal: string | Date) => {
    const d = new Date(dateVal);
    return format(d, "dd MMM yyyy", { locale: idLocale });
  };

  const calculateStatus = (deadlineVal: string | Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(deadlineVal);
    end.setHours(0, 0, 0, 0);

    if (isAfter(end, today) || isSameDay(end, today)) {
      return { label: "Dibuka", active: true };
    }
    return { label: "Ditutup", active: false };
  };

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-500 p-4">
        Gagal memuat data lowongan pekerjaan.
      </div>
    );
  }

  const list = data?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Lowongan Pekerjaan
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Kelola daftar informasi lowongan kerja, deskripsi, tautan pengajuan, dan deadline.
          </p>
        </div>
        <Button
          onClick={() => {
            setSelectedLowongan(undefined);
            setFormOpen(true);
          }}
          className="gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Tambah Lowongan
        </Button>
      </div>

      <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Gambar</TableHead>
              <TableHead>Judul Lowongan</TableHead>
              <TableHead>Deadline</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Link</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {list.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center py-10 text-gray-500"
                >
                  Belum ada data lowongan pekerjaan. Klik &apos;Tambah Lowongan&apos; untuk menambahkan.
                </TableCell>
              </TableRow>
            ) : (
              list.map((item) => {
                const status = calculateStatus(item.deadline);
                return (
                  <TableRow key={item.id}>
                    <TableCell>
                      {item.gambarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.gambarUrl}
                          alt={item.judul}
                          className="w-14 h-14 object-cover rounded-lg border"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-lg bg-gray-100 border flex items-center justify-center text-gray-400">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-gray-900 line-clamp-1">
                        {item.judul}
                      </div>
                      {item.perusahaan && (
                        <div className="text-xs text-gray-500">
                          {item.perusahaan}
                        </div>
                      )}
                      <div className="text-xs text-gray-500 line-clamp-1 mt-0.5 max-w-md">
                        {item.deskripsi}
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm">
                      {formatDateStr(item.deadline)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={status.active ? "default" : "secondary"}
                        className={cn(
                          status.active
                            ? "bg-emerald-600 text-white"
                            : "bg-gray-200 text-gray-700"
                        )}
                      >
                        {status.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <a
                        href={item.linkPengajuan}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                      >
                        Buka <ExternalLink className="w-3 h-3" />
                      </a>
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedLowongan(item);
                          setFormOpen(true);
                        }}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteId(item.id)}
                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <LowonganFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        lowongan={selectedLowongan}
      />

      <AlertDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Lowongan Pekerjaan?</AlertDialogTitle>
            <AlertDialogDescription>
              Data lowongan yang dihapus tidak dapat dipulihkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
