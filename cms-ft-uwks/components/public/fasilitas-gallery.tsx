"use client";

import * as React from "react";
import { Expand, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export interface PublicFasilitasItem {
  id: number;
  namaRuangan: string;
  fotoUrl: string;
}

interface FasilitasGalleryProps {
  items: PublicFasilitasItem[];
  emptyText: string;
  closeLabel: string;
}

export function FasilitasGallery({
  items,
  emptyText,
  closeLabel,
}: FasilitasGalleryProps) {
  const [selected, setSelected] = React.useState<PublicFasilitasItem | null>(
    null
  );

  if (items.length === 0) {
    return (
      <div className="text-center py-12 px-4 bg-slate-50 rounded-xl border border-slate-200 text-sm text-slate-500">
        {emptyText}
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelected(item)}
            className="group text-left bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-[#002347]/30 hover:-translate-y-0.5 transition-all duration-200 flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E5B80B]"
          >
            {/* Gambar 4:3 */}
            <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.fotoUrl}
                alt={item.namaRuangan}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-[#002347]/0 group-hover:bg-[#002347]/20 transition-colors flex items-center justify-center">
                <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-[#002347]/85 text-[#E5B80B] p-2 rounded-full shadow-sm">
                  <Expand className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* Nama Ruangan */}
            <div className="p-4 flex-1 flex items-center justify-between gap-2 border-t border-slate-100">
              <h3 className="font-bold text-sm text-[#002347] leading-snug line-clamp-2">
                {item.namaRuangan}
              </h3>
              <span className="h-1.5 w-1.5 rounded-full bg-[#E5B80B] shrink-0" />
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Dialog */}
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="sm:max-w-3xl w-[95vw] p-0 overflow-hidden bg-white"
        >
          <DialogHeader className="px-5 py-4 border-b border-slate-100 flex flex-row items-center justify-between gap-3">
            <DialogTitle className="text-base sm:text-lg font-bold text-[#002347] text-left">
              {selected?.namaRuangan}
            </DialogTitle>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setSelected(null)}
              aria-label={closeLabel}
              className="text-slate-500 hover:text-[#002347] shrink-0"
            >
              <X className="w-4 h-4" />
            </Button>
          </DialogHeader>

          <div className="bg-slate-950 flex items-center justify-center p-2 sm:p-4 max-h-[75vh]">
            {selected && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selected.fotoUrl}
                alt={selected.namaRuangan}
                className="max-h-[70vh] w-auto max-w-full object-contain rounded-md"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
