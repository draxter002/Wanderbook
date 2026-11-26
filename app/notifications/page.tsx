"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { useApp } from "@/lib/context";
import { Bell, CheckCheck, Compass, BookOpen, Clock } from "lucide-react";

export default function NotificationsPage() {
  const { 
    notifications, 
    markNotificationAsRead, 
    markAllNotificationsAsRead 
  } = useApp();

  const [filterType, setFilterType] = useState<"all" | "post" | "follow">("all");

  const filteredNotifs = notifications.filter((n) => {
    if (filterType === "all") return true;
    if (filterType === "post") return n.type === "post";
    if (filterType === "follow") return n.type.startsWith("follow");
    return true;
  });

  return (
    <div className="min-h-screen pb-24 font-sans text-ink">
      <Header />

      <main className="max-w-3xl mx-auto px-6 pt-6 text-left">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="font-handwriting text-accent text-2xl font-medium">updates & alerts</p>
            <h1 className="font-serif font-semibold text-4xl text-ink tracking-tight">
              Notifications
            </h1>
          </div>
          <button
            onClick={markAllNotificationsAsRead}
            className="flex items-center gap-1.5 px-4 py-2 border border-border bg-card rounded-full text-xs font-semibold hover:bg-chip-hover transition-colors text-ink shadow-xs"
          >
            <CheckCheck className="w-3.5 h-3.5 text-accent" />
            <span>Mark all read</span>
          </button>
        </div>

        <p className="text-muted text-sm mb-6">
          Notifications for public or audience group posts from travelers you follow.
        </p>

        {/* Filter pills */}
        <div className="flex items-center gap-2 mb-6 text-xs font-sans">
          <button
            onClick={() => setFilterType("all")}
            className={`px-4 py-1.5 rounded-full font-medium transition-colors ${
              filterType === "all"
                ? "bg-ink text-card"
                : "bg-card border border-border text-ink hover:bg-chip-hover"
            }`}
          >
            All Updates
          </button>
          <button
            onClick={() => setFilterType("post")}
            className={`px-4 py-1.5 rounded-full font-medium transition-colors ${
              filterType === "post"
                ? "bg-ink text-card"
                : "bg-card border border-border text-ink hover:bg-chip-hover"
            }`}
          >
            Posts & Trips
          </button>
          <button
            onClick={() => setFilterType("follow")}
            className={`px-4 py-1.5 rounded-full font-medium transition-colors ${
              filterType === "follow"
                ? "bg-ink text-card"
                : "bg-card border border-border text-ink hover:bg-chip-hover"
            }`}
          >
            Followers
          </button>
        </div>

        {/* Notifications list */}
        {filteredNotifs.length === 0 ? (
          <div className="py-20 text-center bg-card rounded-3xl border border-dashed border-border p-8">
            <Bell className="w-8 h-8 text-muted mx-auto mb-3" />
            <p className="font-handwriting text-2xl text-muted">No notifications right now</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredNotifs.map((n) => (
              <div
                key={n.id}
                onClick={() => markNotificationAsRead(n.id)}
                className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                  n.readAt
                    ? "bg-card/70 border-border/60 text-ink/80"
                    : "bg-card border-accent/40 shadow-sm text-ink ring-1 ring-accent/20"
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-highlight border border-border flex items-center justify-center shrink-0">
                  {n.itemType === "entry" ? (
                    <BookOpen className="w-5 h-5 text-accent" />
                  ) : (
                    <Compass className="w-5 h-5 text-accent" />
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-sm text-ink">{n.title}</h4>
                    <span className="text-[11px] text-muted flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {n.createdAt}
                    </span>
                  </div>
                  <p className="text-xs text-muted mt-1 leading-relaxed">{n.body}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

