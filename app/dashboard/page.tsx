"use client";

import React from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { useApp } from "@/lib/context";
import { 
  BookOpen, 
  MapPin, 
  Compass, 
  Image as ImageIcon, 
  Calendar, 
  Users, 
  Share2, 
  Database, 
  TrendingUp,
  Clock,
  Globe,
  Sparkles,
  Lock,
  ArrowRight
} from "lucide-react";

export default function DashboardPage() {
  const { 
    user, 
    books, 
    entries, 
    destinations, 
    galleryMedia, 
    audienceGroups, 
    shareLinks, 
    followers, 
    notifications,
    viewerContext,
    profileStats
  } = useApp();

  return (
    <div className="min-h-screen pb-24 font-sans text-ink">
      <Header />

      <main className="max-w-7xl mx-auto px-6 sm:px-8 pt-4">
        {/* Welcome header in Caveat and Fraunces */}
        <p className="font-handwriting text-accent text-2xl font-medium">
          welcome back, {user.name}
        </p>
        <h1 className="font-serif font-semibold text-4xl sm:text-5xl text-ink tracking-tight mt-1">
          Scrapbook Dashboard
        </h1>
        <p className="text-muted text-sm mt-1">
          Your personal records of journal writing, destinations explored, and shared travel memories.
        </p>

        {/* Headline Tiles (Small tilted polaroid/stamp cards matching Section 9B) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-3.5 mt-6">
          {[
            { label: "Entries", value: profileStats.entriesCount, icon: BookOpen, tilt: -1.2 },
            { label: "Books", value: books.length, icon: BookOpen, tilt: 1.1 },
            { label: "Trips", value: profileStats.tripsCount, icon: Compass, tilt: -0.8 },
            { label: "Spots", value: profileStats.destinationsCount, icon: MapPin, tilt: 1.5 },
            { label: "Countries", value: profileStats.countriesCount, icon: Globe, tilt: -1.5 },
            { label: "Cities", value: profileStats.citiesCount, icon: MapPin, tilt: 0.9 },
            { label: "Photos", value: profileStats.photosCount, icon: ImageIcon, tilt: -2.1 },
            { label: "Videos", value: profileStats.videosCount, icon: ImageIcon, tilt: 1.3 },
            { label: "Days Away", value: profileStats.daysTravelled, icon: Calendar, tilt: -0.5 },
          ].map((tile, idx) => (
            <div
              key={idx}
              className="bg-card border border-border/80 p-3.5 rounded-lg shadow-sm hover:shadow-md transition-all hover:rotate-0 hover:-translate-y-1 select-none text-left"
              style={{ transform: `rotate(${tile.tilt}deg)` }}
            >
              {/* Tape */}
              <div className="w-10 h-3 bg-tape mx-auto -mt-4 mb-2 shadow-xs rounded-xs" />
              <p className="font-serif font-bold text-3xl sm:text-4xl text-ink leading-tight">
                {tile.value}
              </p>
              <p className="text-[11px] font-sans font-medium text-muted uppercase tracking-wider mt-1">
                {tile.label}
              </p>
            </div>
          ))}
        </div>

        {/* 2-Column Detail Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-10">
          
          {/* Writing Panel (Section 9B) */}
          <div className="lg:col-span-6 bg-card border border-border/80 rounded-2xl p-6 shadow-sm space-y-6 text-left">
            <div className="flex items-center justify-between pb-3 border-b border-border/40">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-accent" />
                <h2 className="font-serif font-semibold text-2xl text-ink">Writing</h2>
              </div>
              <span className="text-xs text-muted">Owner Only</span>
            </div>

            {/* Writing stats row */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-paper p-3.5 rounded-xl border border-border/60">
                <p className="text-xs text-muted">Current Streak</p>
                <p className="font-serif font-bold text-2xl text-ink mt-1">
                  {profileStats.writingStreak || 23} days
                </p>
              </div>
              <div className="bg-paper p-3.5 rounded-xl border border-border/60">
                <p className="text-xs text-muted">Words this year</p>
                <p className="font-serif font-bold text-2xl text-ink mt-1">
                  {profileStats.wordCountThisYear ? profileStats.wordCountThisYear.toLocaleString() : "9,420"}
                </p>
              </div>
              <div className="bg-paper p-3.5 rounded-xl border border-border/60">
                <p className="text-xs text-muted">Avg entries/wk</p>
                <p className="font-serif font-bold text-2xl text-ink mt-1">3.8</p>
              </div>
            </div>

            {/* Entries per month bar chart */}
            <div>
              <p className="text-xs font-semibold text-ink mb-2">Entries per month (2025)</p>
              <div className="flex items-end justify-between h-28 pt-4 px-2 bg-paper rounded-xl border border-border/60">
                {[
                  { m: "Jan", c: 14 },
                  { m: "Feb", c: 18 },
                  { m: "Mar", c: 12 },
                  { m: "Apr", c: 20 },
                  { m: "May", c: 16 },
                  { m: "Jun", c: 15 },
                  { m: "Jul", c: 19 },
                  { m: "Aug", c: 11 },
                  { m: "Sep", c: 17 },
                  { m: "Oct", c: 22 },
                  { m: "Nov", c: 18 },
                  { m: "Dec", c: 14 },
                ].map((item, i) => (
                  <div key={i} className="flex flex-col items-center gap-1 flex-1">
                    <div
                      className="w-4 bg-ink rounded-t-sm transition-all hover:bg-accent"
                      style={{ height: `${(item.c / 22) * 75}px` }}
                      title={`${item.m}: ${item.c} entries`}
                    />
                    <span className="text-[10px] text-muted">{item.m}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mood breakdown */}
            <div>
              <p className="text-xs font-semibold text-ink mb-2">Mood Breakdown</p>
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-paper p-3 rounded-lg border border-border/60 flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#f2b84b]" />
                  <div>
                    <p className="font-semibold text-sm">Joyful</p>
                    <p className="text-[11px] text-muted">54% (101 entries)</p>
                  </div>
                </div>
                <div className="flex-1 bg-paper p-3 rounded-lg border border-border/60 flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#7fb7a4]" />
                  <div>
                    <p className="font-semibold text-sm">Calm</p>
                    <p className="text-[11px] text-muted">36% (68 entries)</p>
                  </div>
                </div>
                <div className="flex-1 bg-paper p-3 rounded-lg border border-border/60 flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#8fa3c8]" />
                  <div>
                    <p className="font-semibold text-sm">Low</p>
                    <p className="text-[11px] text-muted">10% (18 entries)</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Travel Panel (Section 9B) */}
          <div className="lg:col-span-6 bg-card border border-border/80 rounded-2xl p-6 shadow-sm space-y-6 text-left">
            <div className="flex items-center justify-between pb-3 border-b border-border/40">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-accent" />
                <h2 className="font-serif font-semibold text-2xl text-ink">Travel Highlights</h2>
              </div>
              <Link href="/map" className="text-xs text-accent font-medium hover:underline flex items-center gap-1">
                <span>View Map</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {/* Visited places summary */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-paper p-3.5 rounded-xl border border-border/60">
                <p className="text-xs text-muted">Most Visited Place</p>
                <p className="font-serif font-bold text-xl text-ink mt-0.5">Goa, India</p>
                <p className="text-[11px] text-muted">3 visits · 62 polaroids</p>
              </div>

              <div className="bg-paper p-3.5 rounded-xl border border-border/60">
                <p className="text-xs text-muted">Latest Journey</p>
                <p className="font-serif font-bold text-xl text-ink mt-0.5">Palolem Beach</p>
                <p className="text-[11px] text-muted">Dec 2025 · 6 days</p>
              </div>
            </div>

            {/* Top Destinations by Photo Count */}
            <div>
              <p className="text-xs font-semibold text-ink mb-2">Top Destinations by Memories</p>
              <div className="space-y-2">
                {[
                  { name: "Palolem Beach, Goa", count: 38, pct: "90%" },
                  { name: "Kyoto, Japan", count: 65, pct: "100%" },
                  { name: "Bali, Indonesia", count: 54, pct: "82%" },
                  { name: "Jaipur, India", count: 42, pct: "65%" },
                ].map((dest, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink w-44 truncate">{dest.name}</span>
                    <div className="flex-1 mx-3 bg-paper rounded-full h-2.5 overflow-hidden border border-border/50">
                      <div
                        className="bg-accent h-full rounded-full"
                        style={{ width: dest.pct }}
                      />
                    </div>
                    <span className="text-muted font-mono">{dest.count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Social & Audience Groups Summary */}
            <div className="pt-2 border-t border-border/40">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-ink">Audience Groups</p>
                <Link href="/audience-groups" className="text-[11px] text-accent hover:underline">
                  Manage groups
                </Link>
              </div>
              <div className="flex items-center gap-2">
                {audienceGroups.map((g) => (
                  <span
                    key={g.id}
                    className="px-3 py-1 rounded-full text-xs font-medium border"
                    style={{ backgroundColor: g.colour, borderColor: "rgba(0,0,0,0.1)" }}
                  >
                    {g.name} ({g.memberCount} members)
                  </span>
                ))}
              </div>
            </div>

            {/* Storage Quota */}
            <div className="pt-2 border-t border-border/40">
              <div className="flex items-center justify-between text-xs text-muted mb-1.5">
                <span>Storage used</span>
                <span className="font-mono text-ink">1.2 GB / 10 GB (12%)</span>
              </div>
              <div className="w-full bg-paper rounded-full h-2 overflow-hidden border border-border/50">
                <div className="bg-ink h-full rounded-full w-[12%]" />
              </div>
            </div>

          </div>

        </div>
      </main>
    </div>
  );
}

