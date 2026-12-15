"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { format } from "date-fns";
import {
  lowonganPekerjaanSchema,
  type LowonganPekerjaanInput,
} from "@/lib/validations";
import type { LowonganPekerjaan } from "@/lib/db/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { LogoUpload } from "@/components/dashboard/kemitraan/logo-upload";

interface LowonganFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lowongan?: LowonganPekerjaan;
}

export function LowonganFormDialog({
  open,
  onOpenChange,
  lowongan,
}: LowonganFormDialogProps) {
  const isEdit = !!lowongan;
  const queryClient = useQueryClient();

  const form = useForm<LowonganPekerjaanInput>({
    resolver: zodResolver(lowonganPekerjaanSchema),
    defaultValues: {
      judul: "",
      perusahaan: "",
      deskripsi: "",
      linkPengajuan: "",
      deadline: "",
      gambarUrl: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (isEdit && lowongan) {
        const deadlineStr = lowongan.deadline
          ? format(new Date(lowongan.deadline), "yyyy-MM-dd")
          : "";
        form.reset({
          judul: lowongan.judul,
          perusahaan: lowongan.perusahaan ?? "",
          deskripsi: lowongan.deskripsi,
          linkPengajuan: lowongan.linkPengajuan,
          deadline: deadlineStr,
          gambarUrl: lowongan.gambarUrl ?? "",
        });
      } else {
        form.reset({
          judul: "",
          perusahaan: "",
          deskripsi: "",
          linkPengajuan: "",
          deadline: "",
          gambarUrl: "",
        });
      }
    }
  }, [open, isEdit, lowongan, form]);

  const mutation = useMutation({
    mutationFn: async (data: LowonganPekerjaanInput) => {
      const url = isEdit
        ? `/api/informasi/lowongan/${lowongan!.id}`
        : "/api/informasi/lowongan";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Terjadi kesalahan");
      return json;
    },
    onSuccess: () => {
      toast.success(
        isEdit
          ? "Lowongan pekerjaan berhasil diperbarui"
          : "Lowongan pekerjaan berhasil ditambahkan"
      );
      queryClient.invalidateQueries({ queryKey: ["lowonganPekerjaan"] });
      onOpenChange(false);
    },
    onError: (err: Error) => {
      toast.error(err.message ?? "Gagal menyimpan lowongan pekerjaan");
    },
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto overflow-x-hidden">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Lowongan Pekerjaan" : "Tambah Lowongan Pekerjaan"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((data) => mutation.mutate(data))}
            className="space-y-4 py-1 min-w-0"
          >
            <FormField
              control={form.control}
              name="gambarUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Gambar / Poster Lowongan (Opsional)</FormLabel>
                  <FormControl>
                    <LogoUpload
                      value={field.value || ""}
                      onChange={field.onChange}
                      disabled={mutation.isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="judul"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Judul / Posisi Lowongan{" "}
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Contoh: Junior Software Engineer"
                      disabled={mutation.isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="perusahaan"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Perusahaan / Instansi (Opsional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Contoh: PT Wijaya Karya"
                        disabled={mutation.isPending}
                        {...field}
                        value={field.value ?? ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="deadline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Deadline Pengajuan <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        disabled={mutation.isPending}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="linkPengajuan"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Link Pengajuan Lowongan{" "}
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="url"
                      placeholder="https://..."
                      disabled={mutation.isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="deskripsi"
              render={({ field }) => (
                <FormItem className="min-w-0">
                  <FormLabel>
                    Penjelasan Singkat Lowongan{" "}
                    <span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Kualifikasi, lokasi penempatan, dan deskripsi singkat pekerjaan..."
                      rows={4}
                      className="[field-sizing:fixed] min-h-24 w-full resize-y [overflow-wrap:anywhere]"
                      disabled={mutation.isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={mutation.isPending}
              >
                Batal
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                {isEdit ? "Simpan Perubahan" : "Tambah Lowongan"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
