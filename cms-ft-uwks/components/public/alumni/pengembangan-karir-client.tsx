"use client";

import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  MapPin,
  Clock,
  Calendar,
  Phone,
  Send,
  Loader2,
  CheckCircle2,
  CalendarDays,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { KarirLayanan, JadwalKarir } from "@/lib/db/schema";
import { useTranslations, useLocale } from "next-intl";

interface PengembanganKarirClientProps {
  layanan: KarirLayanan | null;
  initialJadwal: JadwalKarir[];
}

export default function PengembanganKarirClient({
  layanan,
  initialJadwal,
}: PengembanganKarirClientProps) {
  const [selectedJadwal, setSelectedJadwal] = useState<JadwalKarir | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const t = useTranslations("pengembanganKarir");
  const locale = useLocale();

  const [bookingForm, setBookingForm] = useState({
    nama_pemesan: "",
    nim_pemesan: "",
    keperluan: "",
  });

  const {
    data: jadwalList = initialJadwal,
    isLoading: isLoadingJadwal,
    refetch,
  } = useQuery<JadwalKarir[]>({
    queryKey: ["publicJadwalKarir"],
    queryFn: async () => {
      const res = await fetch("/api/alumni/jadwal-karir?public=true");
      if (!res.ok) throw new Error("Gagal memuat jadwal");
      const json = await res.json();
      return json.data || [];
    },
    initialData: initialJadwal,
  });

  const bookingMutation = useMutation({
    mutationFn: async ({
      jadwalId,
      data,
    }: {
      jadwalId: number;
      data: typeof bookingForm;
    }) => {
      const res = await fetch(`/api/alumni/jadwal-karir/${jadwalId}/booking`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal mengajukan janji temu");
      }
      return json;
    },
    onSuccess: (res) => {
      toast.success(
        res.message ||
          (locale === "en"
            ? "Appointment request successfully submitted."
            : "Permintaan janji temu berhasil dikirim.")
      );
      setDialogOpen(false);
      setSelectedJadwal(null);
      setBookingForm({ nama_pemesan: "", nim_pemesan: "", keperluan: "" });
      refetch();
    },
    onError: (err: Error) => {
      toast.error(err.message || "Terjadi kesalahan saat memproses booking");
      refetch();
    },
  });

  const handleOpenBooking = (jadwal: JadwalKarir) => {
    setSelectedJadwal(jadwal);
    setBookingForm({ nama_pemesan: "", nim_pemesan: "", keperluan: "" });
    setDialogOpen(true);
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJadwal) return;
    if (
      !bookingForm.nama_pemesan.trim() ||
      !bookingForm.nim_pemesan.trim() ||
      !bookingForm.keperluan.trim()
    ) {
      toast.error(
        locale === "en" ? "All fields are required" : "Semua field wajib diisi"
      );
      return;
    }

    bookingMutation.mutate({
      jadwalId: selectedJadwal.id,
      data: bookingForm,
    });
  };

  const formatDate = (dateVal: Date | string) => {
    try {
      const d = new Date(dateVal);
      return d.toLocaleDateString(locale === "en" ? "en-US" : "id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch {
      return String(dateVal);
    }
  };

  const defaultTab = layanan?.onlineAktif ? "online" : "offline";

  return (
    <div className="space-y-8">
      <Tabs defaultValue={defaultTab} className="w-full">
        {/* ── Tabs List ── */}
        <TabsList className="grid grid-cols-2 w-full max-w-md mx-auto bg-slate-100 p-1 rounded-xl mb-6">
          <TabsTrigger
            value="online"
            className="rounded-lg text-xs sm:text-sm font-bold data-[state=active]:bg-[#002C5F] data-[state=active]:text-white data-[state=active]:shadow-sm transition-all"
          >
            {t("tabOnline")}
          </TabsTrigger>
          <TabsTrigger
            value="offline"
            className="rounded-lg text-xs sm:text-sm font-bold data-[state=active]:bg-[#002C5F] data-[state=active]:text-white data-[state=active]:shadow-sm transition-all"
          >
            {t("tabOffline")}
          </TabsTrigger>
        </TabsList>

        {/* ── TAB 1: KONSULTASI ONLINE ── */}
        <TabsContent value="online" className="space-y-6 focus:outline-none">
          {!layanan?.onlineAktif ? (
            <div className="bg-[#F8F9FA] rounded-xl p-8 text-center border border-slate-200 space-y-2">
              <Info className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-slate-600 font-semibold text-sm">
                {locale === "en"
                  ? "Online career consultation is currently not active. Please use the In-Person Consultation tab."
                  : "Layanan konsultasi karir online saat ini belum diaktifkan. Silakan gunakan tab Konsultasi Offline."}
              </p>
            </div>
          ) : (
            <>
              {/* Penanggung Jawab Banner */}
              <div className="bg-gradient-to-r from-blue-50 via-slate-50 to-indigo-50 rounded-xl p-5 sm:p-6 border border-blue-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-[#002C5F] text-[#E5B80B] flex items-center justify-center shrink-0 shadow-xs">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      {t("kanalKonsultasi")}
                    </p>
                    <h4 className="text-base sm:text-lg font-bold text-[#002347]">
                      {layanan?.kontakPenanggungJawab ||
                        "Tim Pengembangan Karir FT UWKS"}
                    </h4>
                  </div>
                </div>

                <div className="text-xs text-slate-500 bg-white/80 px-3.5 py-2 rounded-lg border border-slate-200/80">
                  {t("jadwalSubtitle")}
                </div>
              </div>

              {/* Section: Jadwal Tersedia */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h3 className="text-base sm:text-lg font-bold text-[#002347] flex items-center gap-2">
                    <CalendarDays className="w-5 h-5 text-[#E5B80B]" />
                    <span>{t("jadwalTersedia")}</span>
                  </h3>
                  <span className="text-xs font-semibold text-slate-500">
                    {jadwalList.length}{" "}
                    {locale === "en" ? "Active Slots" : "Slot Aktif"}
                  </span>
                </div>

                {isLoadingJadwal ? (
                  <div className="p-12 text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#002C5F]" />
                    <p className="text-xs text-slate-500 mt-2">
                      {locale === "en"
                        ? "Loading consultation slots..."
                        : "Memuat jadwal konsultasi..."}
                    </p>
                  </div>
                ) : jadwalList.length === 0 ? (
                  <div className="bg-[#F8F9FA] rounded-xl p-10 text-center border border-slate-200">
                    <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                      <Calendar className="w-7 h-7" />
                    </div>
                    <p className="text-slate-600 font-semibold mb-1 text-sm">
                      {t("emptyJadwal")}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {jadwalList.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs hover:shadow-md hover:border-[#002347]/30 transition-all flex flex-col justify-between gap-4"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-[#002347]">
                            <Calendar className="w-4 h-4 text-[#E5B80B] shrink-0" />
                            <span>{formatDate(item.tanggal)}</span>
                          </div>

                          <div className="flex items-center gap-2 text-xs text-slate-600 pl-6">
                            <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="font-semibold text-slate-800">
                              {item.jam}
                            </span>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />{" "}
                            {locale === "en" ? "Available" : "Tersedia"}
                          </span>

                          <Button
                            size="sm"
                            onClick={() => handleOpenBooking(item)}
                            className="bg-[#002C5F] hover:bg-[#002347] text-white text-xs font-bold px-4 py-2 rounded-lg shadow-2xs"
                          >
                            {t("ajukanKonsultasi")}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </TabsContent>

        {/* ── TAB 2: KONSULTASI OFFLINE ── */}
        <TabsContent value="offline" className="space-y-6 focus:outline-none">
          <div className="bg-[#F8F9FA] rounded-xl p-6 sm:p-8 border border-slate-200 space-y-6">
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-[#002347]">
                {t("tabOffline")}
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                {locale === "en"
                  ? "Visit our campus office directly for face-to-face career consultation."
                  : "Kunjungi langsung ruangan layanan kami untuk sesi konsultasi karir tatap muka."}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Lokasi Ruangan */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#002C5F] flex items-center justify-center shrink-0 border border-blue-100">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {t("ruangKonsultasi")}
                  </h4>
                  <p className="text-sm sm:text-base font-bold text-[#002347] mt-0.5">
                    {layanan?.lokasi ||
                      "Ruangan Pengembangan Karir, Alumni dan Sertifikasi Profesi Gedung G Lantai 2"}
                  </p>
                </div>
              </div>

              {/* Jam Layanan */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-amber-50 text-[#E5B80B] flex items-center justify-center shrink-0 border border-amber-100">
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    {t("jamLayanan")}
                  </h4>
                  <p className="text-sm sm:text-base font-bold text-[#002347] mt-0.5">
                    {layanan?.jamLayananOffline ||
                      "Senin - Jumat, 09.00 - 15.00 WIB"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {/* ── Dialog Booking Janji Temu ── */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md w-full">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#002347]">
              {t("dialogTitle")}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              {selectedJadwal && (
                <span>
                  {t("dialogDesc")} (
                  <strong>{formatDate(selectedJadwal.tanggal)}</strong> pukul{" "}
                  <strong>{selectedJadwal.jam}</strong>)
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleBookingSubmit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="nama_pemesan">{t("formNama")}</Label>
              <Input
                id="nama_pemesan"
                required
                value={bookingForm.nama_pemesan}
                onChange={(e) =>
                  setBookingForm((f) => ({ ...f, nama_pemesan: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nim_pemesan">{t("formNpm")}</Label>
              <Input
                id="nim_pemesan"
                required
                value={bookingForm.nim_pemesan}
                onChange={(e) =>
                  setBookingForm((f) => ({ ...f, nim_pemesan: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="keperluan">{t("formKeperluan")}</Label>
              <Textarea
                id="keperluan"
                rows={3}
                required
                value={bookingForm.keperluan}
                onChange={(e) =>
                  setBookingForm((f) => ({ ...f, keperluan: e.target.value }))
                }
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={bookingMutation.isPending}
              >
                {t("formBatal")}
              </Button>
              <Button
                type="submit"
                disabled={bookingMutation.isPending}
                className="bg-[#002C5F] hover:bg-[#002347] text-white gap-2"
              >
                {bookingMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {t("formMengirim")}
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    {t("formKirim")}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
