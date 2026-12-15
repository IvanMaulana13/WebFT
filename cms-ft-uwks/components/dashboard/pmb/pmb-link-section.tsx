"use client";

import * as React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ExternalLink, Link2, Loader2, Save } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pmbInfoSchema, type PmbInfoInput } from "@/lib/validations";

interface PmbInfoResponse {
  data: {
    id: number;
    linkPendaftaran: string;
    updatedAt: string | null;
  };
}

export function PmbLinkSection() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery<PmbInfoResponse>({
    queryKey: ["pmb", "info"],
    queryFn: async () => {
      const res = await fetch("/api/pmb/info");
      if (!res.ok) throw new Error("Gagal mengambil link pendaftaran PMB");
      return res.json();
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<PmbInfoInput>({
    resolver: zodResolver(pmbInfoSchema),
    defaultValues: {
      linkPendaftaran: "",
    },
  });

  React.useEffect(() => {
    if (data?.data?.linkPendaftaran) {
      reset({ linkPendaftaran: data.data.linkPendaftaran });
    }
  }, [data?.data?.linkPendaftaran, reset]);

  const currentUrl = watch("linkPendaftaran");

  const saveMutation = useMutation({
    mutationFn: async (values: PmbInfoInput) => {
      const res = await fetch("/api/pmb/info", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json();
      if (!res.ok) {
        const detailErr = json.details?.linkPendaftaran?.[0];
        throw new Error(detailErr ?? json.error ?? "Gagal menyimpan link pendaftaran");
      }
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pmb", "info"] });
      toast.success("Link pendaftaran PMB berhasil disimpan");
    },
    onError: (err: Error) => {
      toast.error(err.message);
    },
  });

  const handleTestLink = () => {
    const trimmed = (currentUrl || "").trim();
    if (!/^https?:\/\/.+/i.test(trimmed)) {
      toast.error("Masukkan URL yang valid (diawali http:// atau https://) terlebih dahulu");
      return;
    }
    window.open(trimmed, "_blank", "noopener,noreferrer");
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Link2 className="w-5 h-5 text-blue-600" />
          <div>
            <CardTitle className="text-lg">Link Pendaftaran</CardTitle>
            <CardDescription>
              Atur tautan portal resmi pendaftaran mahasiswa baru yang digunakan pada tombol Daftar Sekarang.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-gray-500 py-4">
            <Loader2 className="w-4 h-4 animate-spin" />
            Memuat link pendaftaran...
          </div>
        ) : (
          <form
            onSubmit={handleSubmit((values) => saveMutation.mutate(values))}
            className="space-y-3"
          >
            <div className="space-y-1.5">
              <Label htmlFor="pmb-link-input">URL Portal Pendaftaran</Label>
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  id="pmb-link-input"
                  type="url"
                  placeholder="https://daftar.uwks.ac.id"
                  {...register("linkPendaftaran")}
                  className={errors.linkPendaftaran ? "border-red-400 flex-1" : "flex-1"}
                />
                <div className="flex gap-2 shrink-0">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleTestLink}
                    className="flex-1 sm:flex-initial"
                  >
                    <ExternalLink className="w-4 h-4 mr-1.5" />
                    Uji Link
                  </Button>
                  <Button
                    type="submit"
                    disabled={saveMutation.isPending}
                    className="flex-1 sm:flex-initial"
                  >
                    {saveMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4 mr-1.5" />
                    )}
                    Simpan
                  </Button>
                </div>
              </div>
              {errors.linkPendaftaran && (
                <p className="text-xs text-red-500">{errors.linkPendaftaran.message}</p>
              )}
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
