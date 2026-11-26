"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Header } from "./Header";
import { useApp } from "@/lib/context";
import { canViewerAccessItem } from "@/lib/privacy";
import { Search, MapPin, ChevronLeft, ChevronRight, BookOpen } from "lucide-react";
import { DiaryEntry } from "@/lib/types";

export function CalendarSearch() {
  const { 
    entries, 
    viewerContext, 
    searchQuery: globalSearch, 
    setSearchQuery: setGlobalSearch 
  } = useApp();

  const [searchWord, setSearchWord] = useState("beach");
  const [selectedDay, setSelectedDay] = useState(14);
  const [selectedMoodFilter, setSelectedMoodFilter] = useState("Any");
  const [selectedGroupFilter, setSelectedGroupFilter] = useState("Goa Days");
  const [tripEntriesOnly, setTripEntriesOnly] = useState(true);

  // Filter visible entries according to viewer permissions
  const visibleEntries = useMemo(() => {
    return entries.filter((e) =>
      canViewerAccessItem({
        itemPrivacy: e.privacy,
        viewer: viewerContext,
        vaultKind: "diary",
      })
    );
  }, [entries, viewerContext]);

  // Search filtered results matching mockup
  const filteredResults = useMemo(() => {
    return visibleEntries.filter((entry) => {
      // 1. Text match
      if (searchWord.trim()) {
        const q = searchWord.toLowerCase();
        const matches =
          (entry.title && entry.title.toLowerCase().includes(q)) ||
          entry.body.toLowerCase().includes(q) ||
          entry.tags.some((t) => t.toLowerCase().includes(q));
        if (!matches) return false;
      }

      // 2. Group match
      if (selectedGroupFilter !== "Any") {
        const hasGroup = entry.tags.includes(selectedGroupFilter);
        if (!hasGroup) return false;
      }

      // 3. Trip entries only
      if (tripEntriesOnly) {
        if (!entry.travelStamp) return false;
      }

      return true;
    });
  }, [visibleEntries, searchWord, selectedGroupFilter, tripEntriesOnly]);

  // Calendar dates for December 2025 (matches mockup)
  // Dec 1, 2025 is a Monday
  const calendarDays = Array.from({ length: 31 }, (_, i) => i + 1);

  // Days with trips: 11, 12, 13, 14, 15
  const tripDays = [11, 12, 13, 14, 15];

  // Days with entries and their mood
  const entryDayMoodMap: Record<number, "joyful" | "calm" | "low"> = {
    2: "calm",
    4: "calm",
    7: "joyful",
    8: "calm",
    10: "joyful",
    11: "joyful",
    12: "calm",
    13: "calm",
    14: "joyful",
    17: "calm",
    18: "calm",
    20: "calm",
  };

  return (
    <div className="min-h-screen pb-24">
      {/* Top Header with "23-day writing streak" on the right */}
      <Header />

      <main className="max-w-6xl mx-auto px-6 pt-4">
        {/* Top streak banner on right for owner */}
        <div className="flex justify-end mb-4">
          <span className="text-xs font-sans font-medium text-muted">
            23-day writing streak
          </span>
        </div>

        {/* Two-Column Layout (Calendar on Left, Search & Results on Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Calendar Card (matches Mockup Page 2) */}
          <div className="lg:col-span-5 bg-card border border-border/80 rounded-2xl p-6 shadow-card">
            {/* Calendar Header */}
            <div className="flex items-center justify-between pb-4 border-b border-border/40">
              <h2 className="font-serif font-semibold text-2xl text-ink">
                December 2025
              </h2>
              <span className="text-xs text-muted font-sans font-medium">
                14 entries
              </span>
            </div>

            {/* Days of week */}
            <div className="grid grid-cols-7 gap-1 text-center py-3 text-xs font-sans font-semibold text-muted/80">
              <span>M</span>
              <span>T</span>
              <span>W</span>
              <span>T</span>
              <span>F</span>
              <span>S</span>
              <span>S</span>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 text-center font-sans text-sm">
              {calendarDays.map((day) => {
                const isSelected = selectedDay === day;
                const hasTrip = tripDays.includes(day);
                const mood = entryDayMoodMap[day];

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDay(day)}
                    className={`relative h-11 flex flex-col items-center justify-center rounded-lg transition-all ${
                      isSelected
                        ? "bg-highlight border border-accent text-ink font-bold shadow-sm"
                        : "hover:bg-chip-hover text-ink"
                    }`}
                  >
                    {/* Day number */}
                    <span className="text-xs leading-none">{day}</span>

                    {/* Trip pin icon */}
                    {hasTrip && (
                      <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-accent" />
                    )}

                    {/* Mood dot */}
                    {mood && (
                      <span
                        className="w-1.5 h-1.5 rounded-full mt-1"
                        style={{
                          backgroundColor:
                            mood === "joyful"
                              ? "#f2b84b"
                              : mood === "calm"
                              ? "#7fb7a4"
                              : "#8fa3c8",
                        }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Mood legend */}
            <div className="mt-6 pt-4 border-t border-border/40 flex items-center justify-between text-[11px] font-sans text-muted">
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#f2b84b]" />
                  Joyful
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#7fb7a4]" />
                  Calm
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#8fa3c8]" />
                  Low
                </span>
              </div>
              <div className="flex items-center gap-1 text-accent font-medium">
                <span className="w-2 h-2 rounded-full bg-accent" />
                Pin = trip day
              </div>
            </div>
          </div>

          {/* RIGHT: Search, Filter Chips, 2-Col Results & Stats Card */}
          <div className="lg:col-span-7 space-y-5">
            {/* Pill Search Bar */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={searchWord}
                onChange={(e) => setSearchWord(e.target.value)}
                placeholder="Search entries..."
                className="w-full pl-11 pr-4 py-3 bg-card border border-border rounded-full text-sm font-sans text-ink placeholder:text-muted/60 shadow-sm focus:border-accent outline-none"
              />
            </div>

            {/* Filter Chips (matches Mockup: Mood: Any, Tag: Any, Group: Goa Days, Trip entries only, Date: 2025, Sort: Newest) */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar text-xs font-sans">
              <button className="px-3.5 py-1.5 rounded-full bg-card border border-border text-ink whitespace-nowrap hover:bg-chip-hover">
                Mood: {selectedMoodFilter}
              </button>
              <button className="px-3.5 py-1.5 rounded-full bg-card border border-border text-ink whitespace-nowrap hover:bg-chip-hover">
                Tag: Any
              </button>
              <button
                onClick={() => setSelectedGroupFilter(selectedGroupFilter === "Goa Days" ? "Any" : "Goa Days")}
                className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                  selectedGroupFilter === "Goa Days"
                    ? "bg-ink text-card"
                    : "bg-card border border-border text-ink hover:bg-chip-hover"
                }`}
              >
                Group: Goa Days
              </button>
              <button
                onClick={() => setTripEntriesOnly(!tripEntriesOnly)}
                className={`px-3.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                  tripEntriesOnly
                    ? "bg-ink text-card"
                    : "bg-card border border-border text-ink hover:bg-chip-hover"
                }`}
              >
                Trip entries only
              </button>
              <button className="px-3.5 py-1.5 rounded-full bg-card border border-border text-ink whitespace-nowrap hover:bg-chip-hover">
                Date: 2025
              </button>
              <button className="px-3.5 py-1.5 rounded-full bg-card border border-border text-ink whitespace-nowrap hover:bg-chip-hover">
                Sort: Newest
              </button>
            </div>

            {/* Result count line */}
            <p className="text-xs font-sans text-muted font-medium pt-1">
              {filteredResults.length} entries match "{searchWord}"
            </p>

            {/* 2-Column Grid of Ruled Notebook-Page Cards (matches Mockup Page 2) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredResults.map((entry) => (
                <Link
                  key={entry.id}
                  href="/diary"
                  className="bg-card ruled-paper border border-border/80 rounded-xl p-4 shadow-sm hover:shadow-md transition-all group block text-left"
                >
                  <h3 className="font-handwriting font-bold text-2xl text-ink">
                    {entry.date ? entry.date.split("-")[2] + " " + (entry.date.includes("-12-") ? "Dec" : "Aug") : "14 Dec"}
                  </h3>

                  <p className="font-handwriting font-medium text-[19px] leading-snug text-[#2f3a52] line-clamp-2 mt-1">
                    {entry.body}
                  </p>

                  {/* Tags */}
                  <div className="flex items-center gap-2 mt-3 pt-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-sans font-medium bg-[#cfe3b5] text-[#2d3d1f]">
                      Goa Days
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-sans font-medium bg-[#f6d9b8] text-ink capitalize">
                      {entry.mood || "Joyful"}
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Stats Card underneath (Mockup: 187 entries written, 23 day streak, 9,420 words this year, On this day last year) */}
            {viewerContext.isOwner && (
              <div className="bg-card border border-border/80 rounded-2xl p-6 shadow-sm">
                <div className="grid grid-cols-3 gap-4 pb-5 border-b border-border/40 text-left">
                  <div>
                    <p className="font-serif font-bold text-3xl text-ink">187</p>
                    <p className="text-xs text-muted font-sans mt-0.5">entries written</p>
                  </div>
                  <div>
                    <p className="font-serif font-bold text-3xl text-ink">23</p>
                    <p className="text-xs text-muted font-sans mt-0.5">day streak</p>
                  </div>
                  <div>
                    <p className="font-serif font-bold text-3xl text-ink">9,420</p>
                    <p className="text-xs text-muted font-sans mt-0.5">words this year</p>
                  </div>
                </div>

                <div className="pt-4 flex items-center justify-between text-xs font-sans">
                  <div>
                    <p className="font-semibold text-ink">On this day, last year</p>
                    <p className="text-muted italic mt-0.5">
                      "The rain did not stop but nobody cared."
                    </p>
                  </div>
                  <Link
                    href="/diary"
                    className="font-semibold text-accent hover:underline"
                  >
                    Open
                  </Link>
                </div>
              </div>
            )}

          </div>
        </div>
      </main>
    </div>
  );
}

