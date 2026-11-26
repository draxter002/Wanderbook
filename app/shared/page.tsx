"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { useApp } from "@/lib/context";
import { Share2, Trash2, ExternalLink, ShieldCheck, Clock, Eye, Copy, Check } from "lucide-react";

export default function SharedManagerPage() {
  const { shareLinks, revokeShareLink, showToast } = useApp();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyLink = (id: string, url?: string) => {
    navigator.clipboard.writeText(window.location.origin + (url || `/share/${id}`));
    setCopiedId(id);
    showToast("Share link copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="min-h-screen pb-24 font-sans text-ink">
      <Header />

      <main className="max-w-5xl mx-auto px-6 pt-6 text-left">
        <p className="font-handwriting text-accent text-2xl font-medium">
          shared links & guest access
        </p>
        <h1 className="font-serif font-semibold text-4xl text-ink tracking-tight mt-1">
          Shared Manager
        </h1>
        <p className="text-muted text-sm mt-1 mb-8">
          Manage standalone guest links for diary pages, vacation places, groups, and individual polaroids.
        </p>

        {shareLinks.length === 0 ? (
          <div className="py-20 text-center bg-card rounded-3xl border border-dashed border-border p-8">
            <Share2 className="w-8 h-8 text-muted mx-auto mb-3" />
            <p className="font-handwriting text-2xl text-muted">No active share links</p>
            <p className="text-xs text-muted/70 mt-1">
              Click "Share" on any diary page or destination to generate a secure guest link.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {shareLinks.map((link) => (
              <div
                key={link.id}
                className="bg-card border border-border/80 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-serif font-bold text-lg text-ink">
                      {link.targetTitle}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] uppercase font-semibold tracking-wider bg-highlight text-ink">
                      {link.scope}
                    </span>
                    {link.access === "passkey" && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-accent/10 text-accent flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" />
                        Passkey Protected
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-xs text-muted font-sans pt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      Expires: {link.expiresIn || "In 7 days"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      {link.viewCount} views
                    </span>
                    <span>
                      Downloads: {link.allowDownload ? "Allowed" : "View only"}
                    </span>
                    <span>
                      Notes: {link.showNotes ? "Visible" : "Hidden"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <button
                    onClick={() => handleCopyLink(link.id, link.url)}
                    className="p-2 border border-border rounded-xl text-ink hover:bg-chip-hover transition-colors flex items-center gap-1 text-xs font-medium"
                    title="Copy share link"
                  >
                    {copiedId === link.id ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Copy className="w-4 h-4 text-muted" />
                    )}
                    <span>Copy</span>
                  </button>

                  <Link
                    href={link.url || `/share/${link.id}`}
                    target="_blank"
                    className="p-2 border border-border rounded-xl text-ink hover:bg-chip-hover transition-colors flex items-center gap-1 text-xs font-medium"
                    title="Preview shared guest page"
                  >
                    <ExternalLink className="w-4 h-4 text-muted" />
                    <span>View</span>
                  </Link>

                  <button
                    onClick={() => revokeShareLink(link.id)}
                    className="p-2 border border-red-200 text-red-600 rounded-xl hover:bg-red-50 transition-colors"
                    title="Revoke link"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

