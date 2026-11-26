"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { useApp } from "@/lib/context";
import { FolderTree, MapPin, ChevronRight, Compass } from "lucide-react";

export default function IndexBrowserPage() {
  const { destinations } = useApp();

  return (
    <div className="min-h-screen pb-24 font-sans text-ink">
      <Header />

      <main className="max-w-5xl mx-auto px-6 pt-6 text-left">
        <p className="font-handwriting text-accent text-2xl font-medium">geographic hierarchy</p>
        <h1 className="font-serif font-semibold text-4xl text-ink tracking-tight mt-1">
          Travel Index Browser
        </h1>
        <p className="text-muted text-sm mt-1 mb-8">
          Browse destinations organized by Continent, Country, City, and Spot.
        </p>

        <div className="bg-card border border-border/80 rounded-3xl p-8 shadow-sm">
          {/* Asia Section */}
          <div className="space-y-6">
            <div>
              <h2 className="font-serif font-bold text-2xl text-ink flex items-center gap-2">
                <Compass className="w-5 h-5 text-accent" />
                <span>Asia</span>
              </h2>

              {/* India */}
              <div className="pl-6 mt-4 space-y-4 border-l-2 border-border/70 ml-2.5">
                <div>
                  <h3 className="font-sans font-semibold text-base text-ink">India</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 mt-3">
                    <Link
                      href="/destinations/dest_palolem"
                      className="bg-paper p-4 rounded-xl border border-border/70 hover:border-accent hover:shadow transition-all block text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif font-bold text-lg text-ink">Palolem Beach</span>
                        <ChevronRight className="w-4 h-4 text-accent" />
                      </div>
                      <p className="text-xs text-muted mt-0.5">Goa · Spot</p>
                      <span className="inline-block mt-2 px-2 py-0.5 bg-highlight text-ink rounded-full text-[10px] font-semibold">
                        38 photos · Dec 2025
                      </span>
                    </Link>

                    <Link
                      href="/destinations/dest_anjuna"
                      className="bg-paper p-4 rounded-xl border border-border/70 hover:border-accent hover:shadow transition-all block text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif font-bold text-lg text-ink">Anjuna</span>
                        <ChevronRight className="w-4 h-4 text-accent" />
                      </div>
                      <p className="text-xs text-muted mt-0.5">Goa · Spot</p>
                      <span className="inline-block mt-2 px-2 py-0.5 bg-highlight text-ink rounded-full text-[10px] font-semibold">
                        19 photos · Dec 2025
                      </span>
                    </Link>

                    <Link
                      href="/destinations/dest_jaipur"
                      className="bg-paper p-4 rounded-xl border border-border/70 hover:border-accent hover:shadow transition-all block text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif font-bold text-lg text-ink">Jaipur</span>
                        <ChevronRight className="w-4 h-4 text-accent" />
                      </div>
                      <p className="text-xs text-muted mt-0.5">Rajasthan · City</p>
                      <span className="inline-block mt-2 px-2 py-0.5 bg-highlight text-ink rounded-full text-[10px] font-semibold">
                        42 photos · Oct 2024
                      </span>
                    </Link>

                    <Link
                      href="/destinations/dest_manali"
                      className="bg-paper p-4 rounded-xl border border-border/70 hover:border-accent hover:shadow transition-all block text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif font-bold text-lg text-ink">Manali</span>
                        <ChevronRight className="w-4 h-4 text-accent" />
                      </div>
                      <p className="text-xs text-muted mt-0.5">Himachal · City</p>
                      <span className="inline-block mt-2 px-2 py-0.5 bg-highlight text-ink rounded-full text-[10px] font-semibold">
                        31 photos · Mar 2025
                      </span>
                    </Link>
                  </div>
                </div>

                {/* Japan */}
                <div className="pt-4 border-t border-border/50">
                  <h3 className="font-sans font-semibold text-base text-ink">Japan</h3>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 mt-3">
                    <Link
                      href="/destinations/dest_kyoto"
                      className="bg-paper p-4 rounded-xl border border-border/70 hover:border-accent hover:shadow transition-all block text-left"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif font-bold text-lg text-ink">Kyoto</span>
                        <ChevronRight className="w-4 h-4 text-accent" />
                      </div>
                      <p className="text-xs text-muted mt-0.5">Kansai · City</p>
                      <span className="inline-block mt-2 px-2 py-0.5 bg-highlight text-ink rounded-full text-[10px] font-semibold">
                        65 photos · Apr 2024
                      </span>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

