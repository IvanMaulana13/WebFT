"use client";

import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  ExternalLink,
  Save,
  Loader2,
  Link2,
  Users,
  Calendar,
  AlertCircle,
} from "lucide-react";

import { tracerStudySchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface TracerStudyStatistikItem {
  prodi_id: number;
  nama: string;
  kode: string;
  jumlah_pengisi: number;
}

interface TracerStudyResponse {
  link_pengisian: string | null;
  data_per_tanggal: string | null;
  statistik: TracerStudyStatistikItem[];
  total: number;
}

const formSchema = tracerStudySchema.extend({
  statistik: z.array(
    z.object({
      prodi_id: z.number().int().positive(),
      nama: z.string(),
      kode: z.string(),
      jumlah_pengisi: z.coerce
        .number({ error: "Jumlah pengisi harus berupa angka" })
        .int("Jumlah pengisi harus bilangan bulat")
        .min(0, "Jumlah pengisi minimal 0")
        .max(100000, "Jumlah pengisi maksimal 100.000"),
    })
  ),
});

type TracerStudyFormValues = z.input<typeof formSchema>;

function getTodayDateString(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function TracerStudyForm({
  variant = "tracer-study",
}: {
  variant?: "tracer-study" | "tracer-alumni";
}) {
  const isTracerAlumni = variant === "tracer-alumni";
  const label = isTracerAlumni ? "Tracer Alumni" : "Tracer Study";
  const endpoint = isTracerAlumni
    ? "/api/alumni/tracer-alumni"
    : "/api/alumni/tracer-study";
  const queryKey = [variant];

  const queryClient = useQueryClient();

  const { data, isLoading, isError } = useQuery<TracerStudyResponse>({
    queryKey,
    queryFn: async () => {
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error(`Gagal memuat data ${label.toLowerCase()}`);
      return res.json();
    },
  });

  const form = useForm<TracerStudyFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      link_pengisian: "",
      data_per_tanggal: "",
      statistik: [],
    },
  });

  const { fields } = useFieldArray({
    control: form.control,
    name: "statistik",
  });

  useEffect(() => {
    if (data) {
      form.reset({
        link_pengisian: data.link_pengisian ?? "",
        data_per_tanggal: data.data_per_tanggal ?? "",
        statistik: data.statistik.map((item) => ({
          prodi_id: item.prodi_id,
          nama: item.nama,
          kode: item.kode,
          jumlah_pengisi: item.jumlah_pengisi,
        })),
      });
    }
  }, [data, form]);

  const watchedLink = (form.watch("link_pengisian") ?? "").trim();
  const watchedStatistik = form.watch("statistik") ?? [];
  const liveTotal = watchedStatistik.reduce((sum, item) => {
    const num = Number(item?.jumlah_pengisi);
    return sum + (Number.isFinite(num) && num >= 0 ? Math.floor(num) : 0);
  }, 0);

  const saveMutation = useMutation({
    mutationFn: async (values: TracerStudyFormValues) => {
      const parsed = formSchema.parse(values);
      const res = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          link_pengisian: parsed.link_pengisian,
          data_per_tanggal: parsed.data_per_tanggal,
          statistik: parsed.statistik.map((s) => ({
            prodi_id: s.prodi_id,
            jumlah_pengisi: s.jumlah_pengisi,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || `Gagal menyimpan data ${label.toLowerCase()}`);
      }
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      toast.success(`Data ${label} berhasil disimpan`);
    },
    onError: (err: Error) => {
      toast.error(err.message || `Gagal menyimpan data ${label.toLowerCase()}`);
    },
  });

  const handleTestLink = () => {
    if (!watchedLink) return;
    try {
      const url = new URL(watchedLink);
      if (url.protocol === "http:" || url.protocol === "https:") {
        window.open(url.toString(), "_blank", "noopener,noreferrer");
      } else {
        toast.error("URL harus diawali http:// atau https://");
      }
    } catch {
      toast.error("Format URL tidak valid");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-500 gap-2">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Memuat data {label}...</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-center gap-3 text-red-700">
        <AlertCircle className="w-5 h-5 shrink-0" />
        <span>Gagal memuat data {label}. Silakan muat ulang halaman.</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{label}</h1>
        <p className="text-sm text-gray-500 mt-1">
          Kelola link pengisian formulir dan jumlah alumni pengisi {label} per program studi.
        </p>
      </div>

      <form
        onSubmit={form.handleSubmit((values) => saveMutation.mutate(values))}
        className="space-y-6"
      >
        {/* Kartu A: Link Pengisian */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Link2 className="w-5 h-5 text-blue-600" />
              A. Link Pengisian
            </CardTitle>
            <CardDescription>
              Tautan formulir eksternal {label} Fakultas Teknik UWKS.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Label htmlFor="link_pengisian">URL Formulir {label}</Label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <Input
                id="link_pengisian"
                type="url"
                placeholder="https://..."
                className="flex-1 bg-white"
                {...form.register("link_pengisian")}
              />
              <Button
                type="button"
                variant="outline"
                onClick={handleTestLink}
                disabled={!watchedLink}
                className="gap-2 shrink-0"
              >
                <ExternalLink className="w-4 h-4" />
                Uji Link
              </Button>
            </div>
            {form.formState.errors.link_pengisian && (
              <p className="text-xs text-red-600">
                {form.formState.errors.link_pengisian.message}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Kartu B: Jumlah Alumni yang Telah Mengisi */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="w-5 h-5 text-blue-600" />
              B. Jumlah Alumni yang Telah Mengisi
            </CardTitle>
            <CardDescription>
              Angka ini diisi manual berdasarkan rekap hasil formulir tracer study.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-3">
              {fields.map((field, index) => {
                const fieldError =
                  form.formState.errors.statistik?.[index]?.jumlah_pengisi;
                return (
                  <div
                    key={field.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-lg border border-gray-200 bg-gray-50/50"
                  >
                    <div>
                      <Label
                        htmlFor={`statistik-${index}`}
                        className="font-medium text-gray-900 text-sm"
                      >
                        {field.nama}
                      </Label>
                      <p className="text-xs text-gray-500">Kode: {field.kode}</p>
                    </div>
                    <div className="w-full sm:w-44 space-y-1">
                      <Input
                        id={`statistik-${index}`}
                        type="number"
                        min={0}
                        max={100000}
                        step={1}
                        className="bg-white text-right font-mono"
                        {...form.register(`statistik.${index}.jumlah_pengisi`)}
                      />
                      {fieldError && (
                        <p className="text-xs text-red-600">
                          {fieldError.message}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Total Otomatis (Live) */}
            <div className="flex items-center justify-between px-4 py-3 rounded-lg bg-blue-50 border border-blue-200">
              <span className="font-semibold text-blue-950 text-sm">
                Total Alumni Pengisi
              </span>
              <span className="text-xl font-bold text-blue-700 font-mono">
                {liveTotal.toLocaleString("id-ID")}
              </span>
            </div>

            {/* Date Picker: Data per tanggal */}
            <div className="pt-2 border-t border-gray-100 space-y-1.5">
              <Label
                htmlFor="data_per_tanggal"
                className="flex items-center gap-2"
              >
                <Calendar className="w-4 h-4 text-gray-500" />
                Data per tanggal (Opsional)
              </Label>
              <Input
                id="data_per_tanggal"
                type="date"
                max={getTodayDateString()}
                className="w-full sm:w-60 bg-white"
                {...form.register("data_per_tanggal")}
              />
              <p className="text-xs text-gray-500">
                Tanggal terakhir rekap data pengisian diambil dari formulir.
              </p>
              {form.formState.errors.data_per_tanggal && (
                <p className="text-xs text-red-600">
                  {form.formState.errors.data_per_tanggal.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Tombol Simpan Tunggal */}
        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={saveMutation.isPending}
            className="gap-2 min-w-32"
          >
            {saveMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saveMutation.isPending ? "Menyimpan..." : "Simpan"}
          </Button>
        </div>
      </form>
    </div>
  );
}
