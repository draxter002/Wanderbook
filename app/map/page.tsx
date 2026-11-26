"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Polaroid } from "@/components/Polaroid";
import { useApp } from "@/lib/context";
import { canViewerAccessItem } from "@/lib/privacy";
import { MapPin, Navigation, Compass, Layers, X } from "lucide-react";
import { Destination } from "@/lib/types";

export default function MapPage() {
  const { destinations, galleryMedia, viewerContext } = useApp();
  const [selectedDest, setSelectedDest] = useState<Destination | null>(destinations[0] || null);

  const visibleDestinations = destinations.filter((d) =>
    canViewerAccessItem({
      itemPrivacy: d.privacy,
      viewer: viewerContext,
      vaultKind: "gallery",
    })
  );

  return (
    <div className="min-h-screen pb-24 font-sans text-ink">
      <Header />

      <main className="max-w-7xl mx-auto px-6 pt-4">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2 text-left">
          <div>
            <p className="font-handwriting text-accent text-2xl font-medium">places explored</p>
            <h1 className="font-serif font-semibold text-4xl text-ink">World Travel Map</h1>
          </div>
          <div className="text-xs font-sans text-muted bg-card px-4 py-2 rounded-full border border-border shadow-xs">
            {visibleDestinations.length} destinations pinned · 6 countries visited
          </div>
        </div>

        {/* Tactile Kraft-and-Cream Styled World Map Canvas */}
        <div className="relative w-full h-[520px] bg-[#eadbc8] rounded-3xl border border-[#dccdb2] shadow-inner overflow-hidden flex items-center justify-center p-6">
          {/* Subtle grid and decorative compass */}
          <div className="absolute inset-0 bg-[radial-gradient(#cbb497_1.2px,transparent_1.2px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

          {/* Compass rose */}
          <div className="absolute top-6 right-8 opacity-25 pointer-events-none">
            <Compass className="w-24 h-24 text-ink" />
          </div>

          {/* Simulated Tactile World Map Shapes & Pins */}
          <div className="relative w-full max-w-4xl h-full flex items-center justify-center">
            {/* Destination Pins matching Mockup places */}
            {[
              { id: "dest_palolem", name: "Palolem Beach, Goa", left: "68%", top: "54%", country: "India" },
              { id: "dest_manali", name: "Manali, Himalayas", left: "65%", top: "42%", country: "India" },
              { id: "dest_jaipur", name: "Jaipur, Rajasthan", left: "64%", top: "48%", country: "India" },
              { id: "dest_kyoto", name: "Kyoto", left: "82%", top: "46%", country: "Japan" },
              { id: "dest_bali", name: "Bali", left: "78%", top: "68%", country: "Indonesia" },
            ].map((pin) => {
              const isSelected = selectedDest?.id === pin.id;
              return (
                <div
                  key={pin.id}
                  className="absolute cursor-pointer group transition-transform"
                  style={{ left: pin.left, top: pin.top }}
                  onClick={() => {
                    const found = destinations.find((d) => d.id === pin.id);
                    if (found) setSelectedDest(found);
                  }}
                >
                  {/* Pin marker */}
                  <div className={`p-2 rounded-full shadow-lg transition-all ${
                    isSelected
                      ? "bg-accent text-card scale-125 ring-4 ring-accent/30"
                      : "bg-ink text-card group-hover:scale-110 group-hover:bg-accent"
                  }`}>
                    <MapPin className="w-4 h-4" />
                  </div>

                  {/* Pin label */}
                  <div className="mt-1 bg-card/95 border border-border px-2.5 py-1 rounded shadow text-[11px] font-sans font-semibold whitespace-nowrap text-ink -translate-x-1/2 left-1/2 absolute">
                    {pin.name}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Selected Destination Polaroid Stack Card Overlay */}
          {selectedDest && (
            <div className="absolute bottom-6 left-6 max-w-sm bg-card border border-border rounded-2xl p-4 shadow-xl z-20 text-left animate-in slide-in-from-bottom-4">
              <div className="flex items-center justify-between pb-2 border-b border-border/50">
                <div>
                  <h4 className="font-serif font-bold text-lg text-ink">{selectedDest.name}</h4>
                  <p className="text-xs text-muted">{selectedDest.city}, {selectedDest.country}</p>
                </div>
                <button
                  onClick={() => setSelectedDest(null)}
                  className="p-1 text-muted hover:text-ink rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="text-xs text-muted mt-2">
                {selectedDest.visits?.length || 1} visits recorded with photos & video memories.
              </p>

              <div className="mt-3 flex items-center justify-between">
                <Link
                  href={`/destinations/${selectedDest.id}`}
                  className="px-4 py-1.5 bg-ink text-card rounded-full text-xs font-medium hover:bg-ink/90 transition-colors"
                >
                  Open Destination Page
                </Link>
                <span className="text-[11px] font-semibold text-accent">
                  {selectedDest.visits?.[0]?.photoCount || 38} photos
                </span>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

