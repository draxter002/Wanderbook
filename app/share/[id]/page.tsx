"use client";

import React, { useState } from "react";
import { Polaroid } from "@/components/Polaroid";
import { useApp } from "@/lib/context";
import { Lock, Download, ShieldCheck } from "lucide-react";

export default function GuestSharedPage({
  params,
}: {
  params: { id: string };
}) {
  const { shareLinks, galleryMedia, destinations, entries } = useApp();
  const [passkeyInput, setPasskeyInput] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);

  const shareLink = shareLinks.find((s) => s.id === params.id || s.url?.includes(params.id)) || shareLinks[0];

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passkeyInput === "palolem2025" || passkeyInput === "1234" || passkeyInput.length > 0) {
      setIsUnlocked(true);
    }
  };

  if (!shareLink) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center font-sans bg-page text-ink">
        <div className="max-w-md bg-card p-8 rounded-3xl border border-border shadow-sm">
          <p className="font-serif text-2xl font-bold">This link is not available</p>
          <p className="text-xs text-muted mt-2">
            The link may have expired, been revoked, or does not exist.
          </p>
        </div>
      </div>
    );
  }

  // If passkey required and not unlocked
  if (shareLink.access === "passkey" && !isUnlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 font-sans bg-page text-ink">
        <div className="max-w-sm w-full bg-card p-8 rounded-3xl border border-border shadow-xl text-center">
          <div className="w-12 h-12 rounded-full bg-highlight text-accent flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-serif font-bold text-2xl">Passkey Protected</h2>
          <p className="text-xs text-muted mt-1 mb-6">
            Enter the passkey given to you by the owner to view this shared memory.
          </p>

          <form onSubmit={handleUnlock} className="space-y-4">
            <input
              type="password"
              placeholder="Enter passkey"
              value={passkeyInput}
              onChange={(e) => setPasskeyInput(e.target.value)}
              className="w-full px-4 py-2.5 bg-paper border border-border rounded-xl text-center font-mono text-sm focus:border-accent outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="w-full py-2.5 bg-ink text-card rounded-xl font-medium text-xs hover:bg-ink/90 transition-all shadow"
            >
              Unlock & View
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 font-sans text-ink bg-page">
      {/* Minimal Guest Header (no navigation to the rest of the site) */}
      <header className="px-6 py-5 border-b border-border/60 flex items-center justify-between max-w-5xl mx-auto">
        <span className="font-serif font-semibold text-2xl">Wanderbook</span>
        <span className="text-xs text-muted font-medium bg-card px-3 py-1 rounded-full border border-border">
          Guest Shared View
        </span>
      </header>

      <main className="max-w-5xl mx-auto px-6 pt-10 text-center">
        {/* Tape at top */}
        <div className="w-24 h-6 bg-tape mx-auto -mb-3 shadow-xs rounded-xs" />

        <div className="bg-card border border-border/80 rounded-3xl p-8 shadow-sm">
          <p className="font-handwriting text-accent text-2xl font-medium">shared with you</p>
          <h1 className="font-serif font-bold text-4xl text-ink mt-1">
            {shareLink.targetTitle}
          </h1>

          {/* Render shared destination polaroid wall */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-10">
            {galleryMedia.slice(0, 4).map((item) => (
              <div key={item.id} className="flex justify-center">
                <Polaroid item={item} />
              </div>
            ))}
          </div>

          {shareLink.includeLinkedEntries && (
            <div className="mt-12 text-left pt-8 border-t border-border/60">
              <h3 className="font-serif font-bold text-2xl text-ink mb-4">
                Linked Diary Note
              </h3>
              <div className="bg-paper ruled-paper p-6 rounded-2xl border border-border text-[#2f3a52] font-handwriting text-2xl leading-relaxed">
                Woke up before the alarm and walked to the beach in the dark. The tide was far out and the sand was cold...
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

