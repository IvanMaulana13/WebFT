"use client";

import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { toast } from "sonner";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Film,
  ImageIcon,
  Link2,
  Loader2,
  Pencil,
  Play,
  Plus,
  Trash2,
  Upload,
  Video,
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
  pengabdianMediaSchema,
  type PengabdianMediaInput,
} from "@/lib/validations";
import { getYouTubeThumbnailUrl } from "@/lib/constants/penelitian";

interface PengabdianRecord {
  id: number;
  mediaType: "foto" | "video";
  fileUrl: string | null;
  videoLink: string | null;
  caption: string;
  tanggalKegiatan: string | null;
  createdAt: string;
  updatedAt: string;
}

interface ApiListResponse {
  data: PengabdianRecord[];
  meta: { total: number; page: number; limit: number; totalPages: number };
}

export function PengabdianGrid() {
  const queryClient = useQueryClient();
  const [mediaFilter, setMediaFilter] = React.useState<"all" | "foto" | "video">(
    "all"
  );
  const [page, setPage] = React.useState(1);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<PengabdianRecord | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] =
    React.useState<PengabdianRecord | null>(null);
  const [videoSourceMode, setVideoSourceMode] = React.useState<"upload" | "link">(
    "upload"
  );
  const [uploading, setUploading] = React.useState(false);

  const { data, isLoading } = useQuery<ApiListResponse>({
    queryKey: ["penelitian", "pengabdian", mediaFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: "12",
      });
      if (mediaFilter !== "all") params.set("media_type", mediaFilter);
      const res = await fetch(`/api/penelitian/pengabdian?${params}`);
      if (!res.ok) throw new Error("Gagal mengambil data pengabdian");
      return res.json();
    },
  });

  const rows = data?.data ?? [];
  const meta = data?.meta ?? { total: 0, page: 1, limit: 12, totalPages: 1 };

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PengabdianMediaInput>({
    resolver: zodResolver(pengabdianMediaSchema),
    defaultValues: {
      mediaType: "foto",
      fileUrl: "",
      videoLink: "",
      caption: "",
      tanggalKegiatan: "",
    },
  });

  const watchMediaType = watch("mediaType");
  const watchFileUrl = watch("fileUrl");
  const watchVideoLink = watch("videoLink");
  const watchCaption = watch("caption") ?? "";

  const openCreateDialog = () => {
    setEditTarget(null);
    setVideoSourceMode("upload");
    reset({
      mediaType: "foto",
      fileUrl: "",
      videoLink: "",
      caption: "",
      tanggalKegiatan: "",
    });
    setDialogOpen(true);
  };

  const openEditDialog = (item: PengabdianRecord) => {
    setEditTarget(item);
    const hasLink = Boolean(item.videoLink && item.videoLink.trim() !== "");
    setVideoSourceMode(item.mediaType === "video" && hasLink ? "link" : "upload");
    reset({
      mediaType: item.mediaType,
      fileUrl: item.fileUrl ?? "",
      videoLink: item.videoLink ?? "",
      caption: item.caption,
      tanggalKegiatan: item.tanggalKegiatan
        ? String(item.tanggalKegiatan).slice(0, 10)
        : "",
    });
    setDialogOpen(true);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (watchMediaType === "foto") {
      const allowed = ["image/jpeg", "image/png", "image/webp"];
      if (!allowed.includes(file.type)) {
        toast.error("Tipe foto tidak didukung. Gunakan JPG, PNG, atau WebP.");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Ukuran foto melebihi batas 5MB.");
        return;
      }
    } else {
      const allowed = ["video/mp4", "video/webm"];
      if (!allowed.includes(file.type)) {
        toast.error("Tipe video tidak didukung. Gunakan MP4 atau WebM.");
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        toast.error("Ukuran video melebihi batas 50MB.");
        return;
      }
    }

    try {
      setUploading(true);
      const uploadType =
        watchMediaType === "foto" ? "pengabdian-foto" : "pengabdian-video";
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/upload?type=${uploadType}`, {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal mengunggah file");

      setValue("fileUrl", json.url, { shouldDirty: true, shouldValidate: true });
      if (watchMediaType === "video") {
        setValue("videoLink", "", { shouldDirty: true });
      }
      toast.success(
        watchMediaType === "foto"
          ? "Foto berhasil diunggah"
          : "Video berhasil diunggah"
      );
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async (values: PengabdianMediaInput) => {
      const payload = {
        ...values,
        fileUrl:
          values.mediaType === "video" && videoSourceMode === "link"
            ? ""
            : values.fileUrl ?? "",
        videoLink:
          values.mediaType === "video" && videoSourceMode === "link"
            ? values.videoLink ?? ""
            : "",
      };
      const url = editTarget
        ? `/api/penelitian/pengabdian/${editTarget.id}`
        : "/api/penelitian/pengabdian";
      const method = editTarget ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal menyimpan media");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["penelitian", "pengabdian"] });
      setDialogOpen(false);
      toast.success(
        editTarget
          ? "Media pengabdian berhasil diperbarui"
          : "Media pengabdian berhasil ditambahkan"
      );
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/penelitian/pengabdian/${id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Gagal menghapus media");
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["penelitian", "pengabdian"] });
      setDeleteTarget(null);
      toast.success("Media pengabdian berhasil dihapus");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const youtubePreview = getYouTubeThumbnailUrl(watchVideoLink);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Select
          value={mediaFilter}
          onValueChange={(val) => {
            setMediaFilter((val as "all" | "foto" | "video") ?? "all");
            setPage(1);
          }}
        >
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue>
              {mediaFilter === "all"
                ? "Semua Media"
                : mediaFilter === "foto"
                  ? "Foto"
                  : "Video"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} className="p-1">
            <SelectItem value="all" className="pr-9">
              Semua Media
            </SelectItem>
            <SelectItem value="foto" className="pr-9">
              Foto
            </SelectItem>
            <SelectItem value="video" className="pr-9">
              Video
            </SelectItem>
          </SelectContent>
        </Select>

        <Button onClick={openCreateDialog} className="w-full sm:w-auto">
          <Plus className="w-4 h-4 mr-2" />
          Tambah Media
        </Button>
      </div>

      {/* Grid Cards */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20 text-gray-400 bg-white rounded-xl border border-gray-200">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          Memuat media pengabdian...
        </div>
      ) : rows.length === 0 ? (
        <div className="text-center py-20 px-4 bg-white rounded-xl border border-gray-200">
          <ImageIcon className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-500 font-medium text-sm">
            Belum ada dokumentasi pengabdian masyarakat.
          </p>
          <p className="text-gray-400 text-xs mt-1">
            Klik &quot;Tambah Media&quot; untuk menambahkan foto atau video.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {rows.map((item) => {
            const ytThumb =
              item.mediaType === "video"
                ? getYouTubeThumbnailUrl(item.videoLink)
                : null;

            return (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
              >
                {/* Thumbnail */}
                <div className="relative aspect-video w-full bg-gray-900 overflow-hidden flex items-center justify-center">
                  {item.mediaType === "foto" && item.fileUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.fileUrl}
                      alt={item.caption}
                      className="w-full h-full object-cover"
                    />
                  ) : ytThumb ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ytThumb}
                        alt={item.caption}
                        className="w-full h-full object-cover opacity-90"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                        <span className="w-11 h-11 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow">
                          <Play className="w-5 h-5 ml-0.5" />
                        </span>
                      </span>
                    </>
                  ) : item.fileUrl ? (
                    <>
                      <video
                        src={`${item.fileUrl}#t=0.5`}
                        preload="metadata"
                        muted
                        className="w-full h-full object-cover opacity-80"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <span className="w-11 h-11 rounded-full bg-white/90 text-gray-900 flex items-center justify-center shadow">
                          <Play className="w-5 h-5 ml-0.5" />
                        </span>
                      </span>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-gray-400">
                      <Video className="w-8 h-8" />
                      <span className="text-xs">Video</span>
                    </div>
                  )}

                  {/* Badge Jenis */}
                  <Badge
                    className={`absolute top-2 right-2 text-[10px] ${
                      item.mediaType === "foto"
                        ? "bg-blue-600 text-white hover:bg-blue-600"
                        : "bg-purple-600 text-white hover:bg-purple-600"
                    }`}
                  >
                    {item.mediaType === "foto" ? "Foto" : "Video"}
                  </Badge>
                </div>

                {/* Body */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1.5">
                    <p className="text-sm text-gray-800 font-medium line-clamp-2">
                      {item.caption}
                    </p>
                    {item.tanggalKegiatan && (
                      <div className="flex items-center gap-1.5 text-xs text-gray-400">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>
                          {format(new Date(item.tanggalKegiatan), "d MMM yyyy", {
                            locale: idLocale,
                          })}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => openEditDialog(item)}
                    >
                      <Pencil className="w-3.5 h-3.5 mr-1.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-gray-500">
            Halaman {meta.page} dari {meta.totalPages} ({meta.total} media)
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Dialog Tambah / Edit Media */}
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
              {editTarget ? "Edit Media Pengabdian" : "Tambah Media Pengabdian"}
            </DialogTitle>
          </DialogHeader>

          <form
            onSubmit={handleSubmit(
              (values) => saveMutation.mutate(values),
              () => toast.error("Periksa kembali isian form yang belum valid")
            )}
            className="space-y-4 py-2"
          >
            <input type="hidden" {...register("fileUrl")} />

            {/* Jenis Media */}
            <div className="space-y-1.5">
              <Label>Jenis Media</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={watchMediaType === "foto" ? "default" : "outline"}
                  onClick={() => {
                    setValue("mediaType", "foto", { shouldValidate: true });
                    setValue("videoLink", "");
                    setValue("fileUrl", "");
                  }}
                >
                  <ImageIcon className="w-4 h-4 mr-1.5" />
                  Foto
                </Button>
                <Button
                  type="button"
                  variant={watchMediaType === "video" ? "default" : "outline"}
                  onClick={() => {
                    setValue("mediaType", "video", { shouldValidate: true });
                    setValue("fileUrl", "");
                  }}
                >
                  <Film className="w-4 h-4 mr-1.5" />
                  Video
                </Button>
              </div>
            </div>

            {/* Konten Foto */}
            {watchMediaType === "foto" ? (
              <div className="space-y-2">
                <Label>
                  Unggah Foto (JPG / PNG / WebP • Maks 5MB){" "}
                  <span className="text-red-500">*</span>
                </Label>
                <div className="relative aspect-video w-full rounded-lg border border-dashed border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden">
                  {watchFileUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={watchFileUrl}
                      alt="Preview foto"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-gray-400">
                      <ImageIcon className="w-8 h-8" />
                      <span className="text-xs">Belum ada foto</span>
                    </div>
                  )}
                  {uploading && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                    </div>
                  )}
                </div>

                <Label
                  htmlFor="pengabdian-file-upload"
                  className="inline-flex items-center justify-center gap-2 w-full px-4 py-2 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 cursor-pointer text-sm font-medium text-gray-700"
                >
                  <Upload className="w-4 h-4 text-blue-600" />
                  <span>{watchFileUrl ? "Ganti Foto" : "Pilih Foto"}</span>
                </Label>
                <input
                  id="pengabdian-file-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={uploading}
                />
                {errors.fileUrl && (
                  <p className="text-xs text-red-500">{errors.fileUrl.message}</p>
                )}
              </div>
            ) : (
              /* Konten Video: Pilihan Upload File atau Link YouTube/Vimeo */
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={videoSourceMode === "upload" ? "default" : "outline"}
                    onClick={() => {
                      setVideoSourceMode("upload");
                      setValue("videoLink", "");
                    }}
                    className="flex-1"
                  >
                    <Upload className="w-3.5 h-3.5 mr-1.5" />
                    Upload File
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={videoSourceMode === "link" ? "default" : "outline"}
                    onClick={() => {
                      setVideoSourceMode("link");
                      setValue("fileUrl", "");
                    }}
                    className="flex-1"
                  >
                    <Link2 className="w-3.5 h-3.5 mr-1.5" />
                    Link YouTube / Vimeo
                  </Button>
                </div>

                {videoSourceMode === "upload" ? (
                  <div className="space-y-2">
                    <Label>Upload Video (MP4 / WebM • Maks 50MB)</Label>
                    <Label
                      htmlFor="pengabdian-video-upload"
                      className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 border-dashed border-gray-300 hover:border-blue-400 bg-gray-50 cursor-pointer text-sm text-gray-600"
                    >
                      {uploading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                          <span>Mengunggah video...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 text-blue-600" />
                          <span>
                            {watchFileUrl ? "Ganti File Video" : "Pilih File Video"}
                          </span>
                        </>
                      )}
                    </Label>
                    <input
                      id="pengabdian-video-upload"
                      type="file"
                      accept="video/mp4,video/webm"
                      className="hidden"
                      onChange={handleFileChange}
                      disabled={uploading}
                    />
                    {watchFileUrl && (
                      <video
                        src={watchFileUrl}
                        controls
                        className="w-full rounded-lg max-h-44 bg-black"
                      />
                    )}
                    {(errors.fileUrl || errors.videoLink) && (
                      <p className="text-xs text-red-500">
                        {errors.fileUrl?.message ?? errors.videoLink?.message}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="pengabdian-video-link">
                      Link YouTube / Vimeo
                    </Label>
                    <Input
                      id="pengabdian-video-link"
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=..."
                      {...register("videoLink")}
                      className={errors.videoLink ? "border-red-400" : ""}
                    />
                    {youtubePreview && (
                      <div className="relative w-full h-36 rounded-lg overflow-hidden border border-gray-200 bg-gray-900">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={youtubePreview}
                          alt="YouTube preview"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    {errors.videoLink && (
                      <p className="text-xs text-red-500">
                        {errors.videoLink.message}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Caption */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="pengabdian-caption">
                  Caption <span className="text-red-500">*</span>
                </Label>
                <span className="text-xs text-gray-400 tabular-nums">
                  {watchCaption.length} / 500
                </span>
              </div>
              <Textarea
                id="pengabdian-caption"
                rows={3}
                maxLength={500}
                placeholder="Tuliskan deskripsi singkat kegiatan pengabdian..."
                {...register("caption")}
                className={errors.caption ? "border-red-400" : ""}
              />
              {errors.caption && (
                <p className="text-xs text-red-500">{errors.caption.message}</p>
              )}
            </div>

            {/* Tanggal Kegiatan */}
            <div className="space-y-1.5">
              <Label htmlFor="pengabdian-tanggal">
                Tanggal Kegiatan (Opsional)
              </Label>
              <Input
                id="pengabdian-tanggal"
                type="date"
                {...register("tanggalKegiatan")}
              />
              {errors.tanggalKegiatan && (
                <p className="text-xs text-red-500">
                  {errors.tanggalKegiatan.message}
                </p>
              )}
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
                {editTarget ? "Simpan Perubahan" : "Tambah Media"}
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
            <AlertDialogTitle>Hapus Media Pengabdian?</AlertDialogTitle>
            <AlertDialogDescription>
              Media &quot;{deleteTarget?.caption.slice(0, 60)}&quot; akan
              dihapus dari daftar aktif.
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
