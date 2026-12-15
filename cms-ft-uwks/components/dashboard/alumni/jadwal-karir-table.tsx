"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Plus, Trash2, CalendarClock } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { JadwalKarir } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

export function JadwalKarirTable() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const [formData, setFormData] = useState({
    tanggal: "",
    jam: "",
    status: "tersedia",
  });

  const { data, isLoading } = useQuery<{ data: JadwalKarir[] }>({
    queryKey: ["jadwalKarir", filterStatus],
    queryFn: async () => {
      const url =
        filterStatus === "all"
          ? "/api/alumni/jadwal-karir"
          : `/api/alumni/jadwal-karir?status=${filterStatus}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Gagal mengambil jadwal");
      return res.json();
    },
  });

  const createMutation = useMutation({
    mutationFn: async (payload: typeof formData) => {
      const res = await fetch("/api/alumni/jadwal-karir", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Gagal menyimpan");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Jadwal konsultasi karir berhasil ditambahkan");
      queryClient.invalidateQueries({ queryKey: ["jadwalKarir"] });
      setFormOpen(false);
      setFormData({ tanggal: "", jam: "", status: "tersedia" });
    },
    onError: () => toast.error("Gagal menambahkan jadwal"),
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({
      id,
      status,
      tanggal,
      jam,
    }: {
      id: number;
      status: string;
      tanggal: string;
      jam: string;
    }) => {
      const res = await fetch(`/api/alumni/jadwal-karir/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tanggal:
            typeof tanggal === "string"
              ? tanggal.slice(0, 10)
              : new Date(tanggal).toISOString().slice(0, 10),
          jam,
          status,
        }),
      });
      if (!res.ok) throw new Error("Gagal update");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Status jadwal diperbarui");
      queryClient.invalidateQueries({ queryKey: ["jadwalKarir"] });
    },
    onError: () => toast.error("Gagal update status jadwal"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/alumni/jadwal-karir/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal hapus");
      return res.json();
    },
    onSuccess: () => {
      toast.success("Jadwal dihapus");
      queryClient.invalidateQueries({ queryKey: ["jadwalKarir"] });
      setDeleteId(null);
    },
    onError: () => toast.error("Gagal hapus jadwal"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.tanggal || !formData.jam) {
      toast.error("Tanggal dan jam wajib diisi");
      return;
    }
    createMutation.mutate(formData);
  };

  const toggleStatus = (item: JadwalKarir) => {
    const newStatus = item.status === "tersedia" ? "terisi" : "tersedia";
    updateStatusMutation.mutate({
      id: item.id,
      status: newStatus,
      tanggal: item.tanggal as unknown as string,
      jam: item.jam,
    });
  };

  const jadwalList = data?.data ?? [];

  return (
    <div className="bg-white border rounded-xl shadow-sm overflow-hidden mt-6">
      <div className="p-6 border-b flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg font-semibold flex items-center gap-2">
            <CalendarClock className="w-5 h-5 text-gray-500" /> Slot Jadwal
            Konsultasi Karir Online
          </h2>
          <p className="text-sm text-gray-500">
            Kelola slot waktu yang bisa dipilih mahasiswa dan alumni.
          </p>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <Select
            value={filterStatus}
            onValueChange={(val) => setFilterStatus(val || "all")}
          >
            <SelectTrigger className="w-[140px]">
              <SelectValue>
                {filterStatus === "all"
                  ? "Semua"
                  : filterStatus === "tersedia"
                    ? "Tersedia"
                    : "Terisi"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false} className="p-1">
              <SelectItem value="all" className="pr-9">
                Semua
              </SelectItem>
              <SelectItem value="tersedia" className="pr-9">
                Tersedia
              </SelectItem>
              <SelectItem value="terisi" className="pr-9">
                Terisi
              </SelectItem>
            </SelectContent>
          </Select>
          <Button
            onClick={() => setFormOpen(true)}
            className="whitespace-nowrap"
          >
            <Plus className="w-4 h-4 mr-2" /> Tambah Slot
          </Button>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Tanggal</TableHead>
            <TableHead>Jam / Sesi</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" /> Memuat
                jadwal...
              </TableCell>
            </TableRow>
          ) : jadwalList.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                Belum ada slot jadwal yang ditambahkan.
              </TableCell>
            </TableRow>
          ) : (
            jadwalList.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">
                  {format(new Date(item.tanggal), "EEEE, d MMMM yyyy", {
                    locale: idLocale,
                  })}
                </TableCell>
                <TableCell>{item.jam}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      item.status === "tersedia" ? "default" : "secondary"
                    }
                    className={cn(
                      "cursor-pointer select-none",
                      item.status === "tersedia"
                        ? "bg-green-600 hover:bg-green-700 text-white"
                        : "bg-gray-200 hover:bg-gray-300 text-gray-700"
                    )}
                    onClick={() => toggleStatus(item)}
                  >
                    {item.status === "tersedia" ? "Tersedia" : "Terisi"} (Klik
                    untuk ubah)
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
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
            ))
          )}
        </TableBody>
      </Table>

      {/* Dialog Tambah Slot */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Slot Jadwal Konsultasi Karir</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Tanggal</Label>
              <Input
                type="date"
                required
                value={formData.tanggal}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, tanggal: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Jam (e.g., 09:00 - 10:00 WIB)</Label>
              <Input
                placeholder="09:00 - 10:00 WIB"
                required
                value={formData.jam}
                onChange={(e) =>
                  setFormData((f) => ({ ...f, jam: e.target.value }))
                }
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Simpan Slot
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* AlertDialog Hapus */}
      <AlertDialog
        open={!!deleteId}
        onOpenChange={(o) => !o && setDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Slot Jadwal?</AlertDialogTitle>
            <AlertDialogDescription>
              Slot jadwal konsultasi karir yang dihapus tidak dapat dipulihkan.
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
