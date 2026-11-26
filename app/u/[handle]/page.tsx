"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Polaroid } from "@/components/Polaroid";
import { useApp } from "@/lib/context";
import { canViewerAccessItem } from "@/lib/privacy";
import { UserCheck, UserPlus, Lock, Compass, MapPin, Globe, Sparkles } from "lucide-react";

export default function PublicProfilePage({
  params,
}: {
  params: { handle: string };
}) {
  const { 
    user, 
    entries, 
    destinations, 
    galleryMedia, 
    viewerContext, 
    followers, 
    toggleFollow, 
    profileStats,
    showToast 
  } = useApp();

  const isFollowerOfOwner = viewerContext.isFollower;

  // Filter gallery items visible to this viewer
  const visibleGallery = useMemo(() => {
    return galleryMedia.filter((m) =>
      canViewerAccessItem({
        itemPrivacy: m.privacy,
        itemAudienceGroupIds: m.audienceGroupIds,
        viewer: viewerContext,
        vaultKind: "gallery",
      })
    );
  }, [galleryMedia, viewerContext]);

  // Filter diary entries visible to this viewer
  const visibleEntries = useMemo(() => {
    return entries.filter((e) =>
      canViewerAccessItem({
        itemPrivacy: e.privacy,
        viewer: viewerContext,
        vaultKind: "diary",
      })
    );
  }, [entries, viewerContext]);

  return (
    <div className="min-h-screen pb-24 font-sans text-ink">
      <Header />

      <main className="max-w-6xl mx-auto px-6 pt-6">
        {/* Profile Header Card */}
        <div className="bg-card border border-border/80 rounded-3xl p-8 shadow-sm text-left relative overflow-hidden">
          {/* Subtle tape at top */}
          <div className="w-24 h-6 bg-tape absolute top-0 left-12 -mt-3 shadow-xs" />

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-full bg-highlight border-2 border-border/80 flex items-center justify-center font-serif text-3xl font-bold text-accent shadow-inner">
                {user.name.charAt(0)}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-serif font-bold text-3xl text-ink">
                    {user.name}
                  </h1>
                  <span className="text-xs text-muted font-mono">@{user.handle}</span>
                </div>
                <p className="font-handwriting text-xl text-muted mt-0.5">
                  Traveler & Journal keeper · Scrapbook of daily memories
                </p>
                {user.showFollowerCounts && (
                  <p className="text-xs text-muted/80 mt-1 font-sans">
                    {followers.filter(f => f.isFollower).length} followers
                  </p>
                )}
              </div>
            </div>

            {/* Follow / Unfollow button for non-owners */}
            {!viewerContext.isOwner && (
              <button
                onClick={() => {
                  toggleFollow("follower_maya");
                }}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold shadow transition-all ${
                  isFollowerOfOwner
                    ? "bg-paper border border-border text-ink hover:bg-chip-hover"
                    : "bg-ink text-card hover:bg-ink/90"
                }`}
              >
                {isFollowerOfOwner ? (
                  <>
                    <UserCheck className="w-4 h-4 text-accent" />
                    <span>Following</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 text-card" />
                    <span>Follow</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Profile Statistics Row (Section 9B: STRICTLY computed per-viewer!) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 pt-6 mt-6 border-t border-border/40">
            <div className="bg-paper p-3 rounded-xl border border-border/60 text-center">
              <p className="font-serif font-bold text-2xl text-ink">
                {profileStats.destinationsCount}
              </p>
              <p className="text-[11px] text-muted uppercase tracking-wider mt-0.5">
                Destinations
              </p>
            </div>

            <div className="bg-paper p-3 rounded-xl border border-border/60 text-center">
              <p className="font-serif font-bold text-2xl text-ink">
                {profileStats.countriesCount}
              </p>
              <p className="text-[11px] text-muted uppercase tracking-wider mt-0.5">
                Countries
              </p>
            </div>

            <div className="bg-paper p-3 rounded-xl border border-border/60 text-center">
              <p className="font-serif font-bold text-2xl text-ink">
                {profileStats.tripsCount}
              </p>
              <p className="text-[11px] text-muted uppercase tracking-wider mt-0.5">
                Visits
              </p>
            </div>

            <div className="bg-paper p-3 rounded-xl border border-border/60 text-center">
              <p className="font-serif font-bold text-2xl text-ink">
                {profileStats.photosCount}
              </p>
              <p className="text-[11px] text-muted uppercase tracking-wider mt-0.5">
                Photos
              </p>
            </div>

            <div className="bg-paper p-3 rounded-xl border border-border/60 text-center">
              <p className="font-serif font-bold text-2xl text-ink">
                {profileStats.videosCount}
              </p>
              <p className="text-[11px] text-muted uppercase tracking-wider mt-0.5">
                Videos
              </p>
            </div>

            <div className="bg-paper p-3 rounded-xl border border-border/60 text-center">
              <p className="font-serif font-bold text-2xl text-ink">
                {profileStats.daysTravelled}
              </p>
              <p className="text-[11px] text-muted uppercase tracking-wider mt-0.5">
                Days Travelled
              </p>
            </div>
          </div>
        </div>

        {/* Vacation Gallery Memories Visible to This Viewer */}
        <div className="mt-10 text-left">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-handwriting text-accent text-2xl">shared memories</p>
              <h2 className="font-serif font-bold text-3xl text-ink">
                Vacation Moments
              </h2>
            </div>
            <span className="text-xs text-muted">
              {visibleGallery.length} polaroids visible
            </span>
          </div>

          {visibleGallery.length === 0 ? (
            <div className="py-16 text-center bg-card/60 rounded-3xl border border-dashed border-border p-6">
              <p className="font-handwriting text-2xl text-muted">
                No public polaroids shared yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {visibleGallery.map((item) => (
                <div key={item.id} className="flex justify-center">
                  <Polaroid item={item} isPrivate={item.privacy === "private"} />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

