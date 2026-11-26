"use client";

import React, { useState, useMemo, useRef } from "react";
import Link from "next/link";
import { Header } from "./Header";
import { Polaroid } from "./Polaroid";
import { useApp } from "@/lib/context";
import { canViewerAccessItem } from "@/lib/privacy";
import { 
  Plus, 
  SlidersHorizontal, 
  Sparkles, 
  X, 
  Upload, 
  Trash2, 
  MapPin, 
  Lock, 
  Globe, 
  Users, 
  Folder, 
  Grid, 
  Layers,
  ArrowRight
} from "lucide-react";
import { GalleryMediaItem, Destination } from "@/lib/types";

export function GalleryWall() {
  const { 
    galleryMedia, 
    destinations, 
    viewerContext, 
    galleryUnlocked, 
    activeFilterChip, 
    setActiveFilterChip,
    searchQuery,
    addGalleryMedia,
    updateGalleryMedia,
    deleteGalleryMedia,
    addDestination,
    clearAllSampleData,
    toastMessage,
    showToast
  } = useApp();

  const [lightboxItem, setLightboxItem] = useState<GalleryMediaItem | null>(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showAddDestModal, setShowAddDestModal] = useState(false);
  const [showClearModal, setShowClearModal] = useState(false);
  const [viewMode, setViewMode] = useState<"all" | "grouped">("grouped");

  // File upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadNote, setUploadNote] = useState("");
  const [selectedDestId, setSelectedDestId] = useState<string>("dest_palolem");
  const [customPlaceName, setCustomPlaceName] = useState("");
  const [uploadKind, setUploadKind] = useState<"photo" | "video">("photo");
  const [uploadPrivacy, setUploadPrivacy] = useState<"public" | "private" | "groups">("public");
  const [uploadedImageSrc, setUploadedImageSrc] = useState<string>("");

  // Destination form state
  const [destName, setDestName] = useState("");
  const [destCity, setDestCity] = useState("");
  const [destCountry, setDestCountry] = useState("");
  const [destContinent, setDestContinent] = useState("Asia");

  // Filter chips derived from actual destinations + default tags
  const destinationNames = useMemo(() => {
    return Array.from(new Set(destinations.map(d => d.name)));
  }, [destinations]);

  const filterChips = useMemo(() => {
    const list = ["All places", ...destinationNames, "Beaches", "Food", "2025"];
    if (viewerContext.isOwner && galleryUnlocked) {
      list.push("Private only");
    }
    return list;
  }, [destinationNames, viewerContext.isOwner, galleryUnlocked]);

  // Filter media based on viewer permissions and active chip
  const visibleItems = useMemo(() => {
    return galleryMedia.filter((item) => {
      const canAccess = canViewerAccessItem({
        itemPrivacy: item.privacy,
        itemAudienceGroupIds: item.audienceGroupIds,
        viewer: viewerContext,
        vaultKind: "gallery",
      });

      if (!canAccess) return false;

      if (activeFilterChip === "Private only") {
        return item.privacy === "private";
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          item.title.toLowerCase().includes(q) ||
          (item.note && item.note.toLowerCase().includes(q)) ||
          (item.placeName && item.placeName.toLowerCase().includes(q));
        if (!matches) return false;
      }

      if (activeFilterChip === "All places") return true;
      if (activeFilterChip === "2025") return item.dateLabel?.includes("2025");
      if (activeFilterChip === "Beaches") {
        return (
          item.placeName?.toLowerCase().includes("goa") ||
          item.title.toLowerCase().includes("beach") ||
          item.title.toLowerCase().includes("palolem")
        );
      }
      if (activeFilterChip === "Food") {
        return (
          item.title.toLowerCase().includes("ramen") ||
          item.title.toLowerCase().includes("chai") ||
          item.title.toLowerCase().includes("thali")
        );
      }

      // Check match by destination name or placeName
      return (
        item.placeName?.toLowerCase().includes(activeFilterChip.toLowerCase()) ||
        destinations.some(d => d.id === item.placeId && d.name.toLowerCase().includes(activeFilterChip.toLowerCase()))
      );
    });
  }, [galleryMedia, viewerContext, activeFilterChip, searchQuery, destinations]);

  // Group visible items by destination for the "Grouped by Destination" view
  const groupedDestinations = useMemo(() => {
    return destinations.map((dest) => {
      const items = visibleItems.filter((item) =>
        item.placeId === dest.id ||
        (item.placeName && dest.name && item.placeName.toLowerCase().includes(dest.name.toLowerCase())) ||
        (item.placeName && dest.city && item.placeName.toLowerCase().includes(dest.city.toLowerCase()))
      );
      return {
        destination: dest,
        items,
      };
    });
  }, [destinations, visibleItems]);

  // Handle local image/video file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setUploadedImageSrc(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadTitle.trim()) return;

    // Resolve placeName and placeId from selected destination
    const chosenDest = destinations.find((d) => d.id === selectedDestId);
    const placeTag = chosenDest ? chosenDest.city.toUpperCase() : (customPlaceName || "TRAVEL").toUpperCase();

    addGalleryMedia({
      title: uploadTitle,
      note: uploadNote,
      placeName: placeTag,
      placeId: chosenDest ? chosenDest.id : undefined,
      dateLabel: "NOV 2026",
      kind: uploadKind,
      privacy: uploadPrivacy,
      storageKey: uploadedImageSrc || (
        uploadKind === "photo" 
          ? "linear-gradient(180deg, #e8a2bb 0%, #db7b9a 50%, #823e59 100%)"
          : "linear-gradient(180deg, #5fb4db 0%, #357ca6 50%, #204b6b 100%)"
      ),
    });

    setUploadTitle("");
    setUploadNote("");
    setUploadedImageSrc("");
    setShowUploadModal(false);
    showToast(`Polaroid added to ${chosenDest ? chosenDest.name : placeTag}!`);
  };

  const handleAddDestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!destName.trim()) return;

    const newDest = addDestination({
      name: destName,
      city: destCity || destName,
      country: destCountry || "India",
      continent: destContinent || "Asia",
      privacy: "public",
    });

    setDestName("");
    setDestCity("");
    setDestCountry("");
    setShowAddDestModal(false);
    showToast(`Destination group "${newDest.name}" created!`);
  };

  // Toggle item privacy (Private <-> Public)
  const handleTogglePrivacy = (item: GalleryMediaItem) => {
    const newPrivacy = item.privacy === "private" ? "public" : "private";
    updateGalleryMedia(item.id, { privacy: newPrivacy });
    if (lightboxItem && lightboxItem.id === item.id) {
      setLightboxItem({ ...lightboxItem, privacy: newPrivacy });
    }
    showToast(`Privacy changed to ${newPrivacy.toUpperCase()}`);
  };

  return (
    <div className="min-h-screen pb-24 font-sans text-ink">
      <Header />

      <main className="max-w-7xl mx-auto px-6 sm:px-8 pt-6 text-left">
        {/* Top bar with Title, Stats, and Action Buttons */}
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <p className="font-handwriting text-accent text-2xl font-medium tracking-wide">
              your travel memories
            </p>
            <h1 className="font-serif font-semibold text-[40px] md:text-[56px] text-ink leading-tight mt-1 tracking-tight">
              Places I have been
            </h1>
            <p className="text-muted text-[15px] font-sans font-medium mt-1">
              {destinations.length} destinations · {visibleItems.length} polaroids
            </p>
          </div>

          {viewerContext.isOwner && (
            <div className="flex items-center gap-2 pt-2 flex-wrap">
              {/* Primary Upload Button */}
              <button
                onClick={() => setShowUploadModal(true)}
                className="px-5 py-2.5 bg-ink text-card rounded-full text-xs font-semibold hover:bg-ink/90 transition-all flex items-center gap-2 shadow-md hover:scale-105"
              >
                <Upload className="w-4 h-4 text-accent" />
                <span>Upload Photo / Video</span>
              </button>

              {/* Add Destination Group Button */}
              <button
                onClick={() => setShowAddDestModal(true)}
                className="px-4 py-2.5 bg-card border border-border rounded-full text-xs font-semibold text-ink hover:bg-chip-hover transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <MapPin className="w-4 h-4 text-accent" />
                <span>+ New Destination Group</span>
              </button>

              {/* Clear sample data option */}
              {galleryMedia.length > 0 && (
                <button
                  onClick={() => setShowClearModal(true)}
                  className="px-3.5 py-2 border border-red-200 text-red-600 rounded-full text-xs font-medium hover:bg-red-50 transition-colors"
                  title="Clear preloaded mock data"
                >
                  Clear Sample Data
                </button>
              )}
            </div>
          )}
        </div>

        {/* View Mode Switcher: "Grouped by Destination" vs "All Polaroids Wall" */}
        <div className="mt-6 flex items-center justify-between border-b border-border/60 pb-3 flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">
              Browse Mode:
            </span>
            <button
              onClick={() => setViewMode("grouped")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                viewMode === "grouped"
                  ? "bg-highlight text-ink font-bold shadow-xs"
                  : "bg-card border border-border text-muted hover:text-ink"
              }`}
            >
              <Folder className="w-3.5 h-3.5 text-accent" />
              <span>Destination Groups</span>
            </button>
            <button
              onClick={() => setViewMode("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
                viewMode === "all"
                  ? "bg-highlight text-ink font-bold shadow-xs"
                  : "bg-card border border-border text-muted hover:text-ink"
              }`}
            >
              <Grid className="w-3.5 h-3.5 text-accent" />
              <span>All Polaroids Wall</span>
            </button>
          </div>

          {/* Filter chips row (All places, Goa, Manali, Jaipur, etc.) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {filterChips.map((chip) => {
              const isSelected = activeFilterChip === chip;
              return (
                <button
                  key={chip}
                  onClick={() => {
                    setActiveFilterChip(chip);
                    if (chip !== "All places") setViewMode("grouped");
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-sans font-medium transition-all whitespace-nowrap shadow-xs ${
                    isSelected
                      ? "bg-ink text-card shadow"
                      : "bg-card border border-border text-ink hover:bg-chip-hover"
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        {/* MODE 1: GROUPED BY DESTINATION (Goa group, Manali group, etc.) */}
        {viewMode === "grouped" && (
          <div className="space-y-12 mt-8">
            {groupedDestinations
              .filter(g => activeFilterChip === "All places" || g.destination.name.toLowerCase() === activeFilterChip.toLowerCase() || g.destination.city.toLowerCase() === activeFilterChip.toLowerCase())
              .map(({ destination, items }) => (
                <div 
                  key={destination.id}
                  className="bg-card/50 border border-border/80 rounded-3xl p-6 sm:p-8 shadow-sm"
                >
                  {/* Destination Group Header */}
                  <div className="flex items-center justify-between pb-4 border-b border-border/60 flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-highlight flex items-center justify-center text-accent shadow-xs">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="font-serif font-bold text-2xl sm:text-3xl text-ink">
                            {destination.name}
                          </h2>
                          <span className="text-xs text-muted font-sans">
                            ({items.length} polaroids)
                          </span>
                        </div>
                        <p className="text-xs text-muted font-sans">
                          {destination.city}, {destination.country} · {destination.continent}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {viewerContext.isOwner && (
                        <button
                          onClick={() => {
                            setSelectedDestId(destination.id);
                            setShowUploadModal(true);
                          }}
                          className="px-3.5 py-1.5 bg-paper border border-border rounded-full text-xs font-semibold text-ink hover:bg-chip-hover transition-colors flex items-center gap-1 shadow-xs"
                        >
                          <Plus className="w-3.5 h-3.5 text-accent" />
                          <span>+ Upload to {destination.name}</span>
                        </button>
                      )}

                      <Link
                        href={`/destinations/${destination.id}`}
                        className="px-3.5 py-1.5 bg-ink text-card rounded-full text-xs font-semibold hover:bg-ink/90 transition-colors flex items-center gap-1 shadow-xs"
                      >
                        <span>View Page</span>
                        <ArrowRight className="w-3 h-3 text-accent" />
                      </Link>
                    </div>
                  </div>

                  {/* Destination Polaroids Grid */}
                  {items.length === 0 ? (
                    <div className="py-12 text-center text-muted">
                      <p className="font-handwriting text-2xl">No polaroids in {destination.name} yet</p>
                      {viewerContext.isOwner && (
                        <button
                          onClick={() => {
                            setSelectedDestId(destination.id);
                            setShowUploadModal(true);
                          }}
                          className="mt-3 px-4 py-1.5 bg-ink text-card rounded-full text-xs font-semibold hover:bg-ink/90"
                        >
                          + Upload First Polaroid
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-6">
                      {items.map((item) => (
                        <div key={item.id} className="flex justify-center relative group">
                          <Polaroid
                            item={item}
                            isPrivate={item.privacy === "private"}
                            onClick={() => setLightboxItem(item)}
                            onDelete={viewerContext.isOwner ? () => deleteGalleryMedia(item.id) : undefined}
                          />

                          {/* Quick Privacy Toggle Pill on hover */}
                          {viewerContext.isOwner && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleTogglePrivacy(item);
                              }}
                              className="absolute bottom-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-20 px-2.5 py-1 rounded-full text-[10px] font-sans font-bold shadow bg-card border border-border text-ink hover:bg-chip-hover flex items-center gap-1"
                              title="Toggle between Private and Public"
                            >
                              {item.privacy === "private" ? (
                                <>
                                  <Lock className="w-2.5 h-2.5 text-accent" />
                                  <span>Private (Click to make Public)</span>
                                </>
                              ) : (
                                <>
                                  <Globe className="w-2.5 h-2.5 text-emerald-600" />
                                  <span>Public (Click to make Private)</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
          </div>
        )}

        {/* MODE 2: ALL POLAROIDS WALL (Masonry Grid matching mockup) */}
        {viewMode === "all" && (
          <div className="mt-8">
            {visibleItems.length === 0 ? (
              <div className="py-20 text-center bg-card/60 rounded-3xl border border-dashed border-border mt-8 p-8">
                <p className="font-handwriting text-3xl text-muted">No vacation polaroids yet</p>
                <p className="text-sm text-muted/70 mt-2 font-sans">
                  {viewerContext.isOwner
                    ? "Click 'Upload Photo / Video' above to pin your vacation memories!"
                    : "No public vacation polaroids match this filter."}
                </p>
                {viewerContext.isOwner && (
                  <button
                    onClick={() => setShowUploadModal(true)}
                    className="mt-5 px-6 py-2.5 bg-ink text-card rounded-full text-xs font-semibold hover:bg-ink/90 shadow transition-transform hover:scale-105"
                  >
                    + Upload First Polaroid
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 md:gap-9">
                {visibleItems.map((item) => (
                  <div key={item.id} className="flex justify-center relative group">
                    <Polaroid
                      item={item}
                      isPrivate={item.privacy === "private"}
                      onClick={() => setLightboxItem(item)}
                      onDelete={viewerContext.isOwner ? () => deleteGalleryMedia(item.id) : undefined}
                    />

                    {/* Quick Privacy Toggle Pill on hover */}
                    {viewerContext.isOwner && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTogglePrivacy(item);
                        }}
                        className="absolute bottom-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-20 px-2.5 py-1 rounded-full text-[10px] font-sans font-bold shadow bg-card border border-border text-ink hover:bg-chip-hover flex items-center gap-1"
                      >
                        {item.privacy === "private" ? (
                          <>
                            <Lock className="w-2.5 h-2.5 text-accent" />
                            <span>Private (Click to make Public)</span>
                          </>
                        ) : (
                          <>
                            <Globe className="w-2.5 h-2.5 text-emerald-600" />
                            <span>Public (Click to make Private)</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Lightbox / Polaroid Detail View with Privacy Toggle */}
      {lightboxItem && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative bg-card p-6 md:p-8 rounded-lg shadow-2xl max-w-lg w-full text-ink animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between absolute top-4 right-4 gap-2">
              {viewerContext.isOwner && (
                <>
                  <button
                    onClick={() => handleTogglePrivacy(lightboxItem)}
                    className="px-2.5 py-1 rounded-lg border border-border text-xs font-semibold hover:bg-chip-hover flex items-center gap-1"
                  >
                    {lightboxItem.privacy === "private" ? (
                      <>
                        <Lock className="w-3.5 h-3.5 text-accent" />
                        <span>Private</span>
                      </>
                    ) : (
                      <>
                        <Globe className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Public</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      deleteGalleryMedia(lightboxItem.id);
                      setLightboxItem(null);
                    }}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-1 text-xs font-medium"
                    title="Delete polaroid"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
              <button
                onClick={() => setLightboxItem(null)}
                className="p-1 text-muted hover:text-ink rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tape at top */}
            <div className="w-24 h-6 bg-tape mx-auto -mt-10 mb-4 shadow-sm" />

            {/* Image / Video preview */}
            <div className="w-full aspect-[4/3.5] rounded overflow-hidden bg-[#e8dece]">
              {lightboxItem.storageKey.startsWith("linear-gradient") ? (
                <div
                  className="w-full h-full"
                  style={{ background: lightboxItem.storageKey }}
                />
              ) : (
                <img
                  src={lightboxItem.storageKey}
                  alt={lightboxItem.title}
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <div className="mt-4">
              <h2 className="font-handwriting font-bold text-3xl text-ink">
                {lightboxItem.title}
              </h2>
              {lightboxItem.note && (
                <p className="font-handwriting font-medium text-2xl text-muted mt-1">
                  {lightboxItem.note}
                </p>
              )}
              <div className="mt-3 flex items-center justify-between text-xs font-sans text-muted uppercase tracking-wider">
                <span>
                  {lightboxItem.placeName} · {lightboxItem.dateLabel}
                </span>
                <span className="font-semibold text-accent">
                  {lightboxItem.kind === "video" ? "Video Memo" : "Instant Photo"}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Media Modal (File Picker + Destination Group + Privacy Setting) */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl shadow-2xl p-6 max-w-md w-full animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <h3 className="font-serif font-semibold text-xl text-ink">Add Vacation Polaroid</h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-muted hover:text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4 mt-4 text-xs font-sans">
              {/* File upload input */}
              <div>
                <label className="block font-medium text-ink mb-1">Upload Photo or Video File</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-border rounded-xl p-4 text-center cursor-pointer hover:bg-paper transition-colors"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {uploadedImageSrc ? (
                    <div className="w-24 h-24 mx-auto rounded overflow-hidden shadow">
                      <img src={uploadedImageSrc} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-muted">
                      <Upload className="w-6 h-6 text-accent" />
                      <span className="font-semibold text-ink text-xs">Click to browse your photos/videos</span>
                      <span className="text-[10px]">JPG, PNG, WebP, MP4, MOV</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Destination Group Selection */}
              <div>
                <label className="block font-medium text-ink mb-1">Destination Group</label>
                <select
                  value={selectedDestId}
                  onChange={(e) => setSelectedDestId(e.target.value)}
                  className="w-full px-3 py-2 bg-paper border border-border rounded-lg text-xs font-medium focus:border-accent outline-none"
                >
                  {destinations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.city}, {d.country})
                    </option>
                  ))}
                  <option value="custom">Other / Custom Place</option>
                </select>
              </div>

              {selectedDestId === "custom" && (
                <div>
                  <label className="block font-medium text-ink mb-1">Custom Place Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Paris, Tokyo"
                    value={customPlaceName}
                    onChange={(e) => setCustomPlaceName(e.target.value)}
                    className="w-full px-3 py-2 bg-paper border border-border rounded-lg text-xs font-semibold focus:border-accent outline-none"
                  />
                </div>
              )}

              {/* Title & Note */}
              <div>
                <label className="block font-medium text-ink mb-1">Title</label>
                <input
                  type="text"
                  placeholder="e.g. Sunset at Palolem"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-paper border border-border rounded-lg text-ink font-handwriting text-xl focus:border-accent outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-medium text-ink mb-1">Written Note (White strip)</label>
                <input
                  type="text"
                  placeholder="e.g. We stayed until the sky went orange."
                  value={uploadNote}
                  onChange={(e) => setUploadNote(e.target.value)}
                  className="w-full px-3 py-2 bg-paper border border-border rounded-lg text-muted font-handwriting text-xl focus:border-accent outline-none"
                />
              </div>

              {/* Privacy Setting Selector */}
              <div className="bg-paper p-3 rounded-xl border border-border/70">
                <label className="block font-semibold text-ink mb-1.5 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-accent" />
                  <span>Privacy Level (Who can see this?)</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setUploadPrivacy("public")}
                    className={`py-2 px-2 rounded-lg border text-center transition-all ${
                      uploadPrivacy === "public"
                        ? "bg-ink text-card border-ink font-bold shadow-xs"
                        : "bg-card border-border hover:bg-chip-hover text-ink"
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5 mx-auto mb-1 text-emerald-600" />
                    <span>Public</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUploadPrivacy("private")}
                    className={`py-2 px-2 rounded-lg border text-center transition-all ${
                      uploadPrivacy === "private"
                        ? "bg-ink text-card border-ink font-bold shadow-xs"
                        : "bg-card border-border hover:bg-chip-hover text-ink"
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5 mx-auto mb-1 text-accent" />
                    <span>Private</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUploadPrivacy("groups")}
                    className={`py-2 px-2 rounded-lg border text-center transition-all ${
                      uploadPrivacy === "groups"
                        ? "bg-ink text-card border-ink font-bold shadow-xs"
                        : "bg-card border-border hover:bg-chip-hover text-ink"
                    }`}
                  >
                    <Users className="w-3.5 h-3.5 mx-auto mb-1 text-blue-600" />
                    <span>Close Friends</span>
                  </button>
                </div>
                <p className="text-[10px] text-muted mt-2">
                  {uploadPrivacy === "private" && "Only you can see this (requires vault passkey)."}
                  {uploadPrivacy === "public" && "Visible to all visitors of your scrapbook."}
                  {uploadPrivacy === "groups" && "Visible only to followers in your audience groups."}
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-4 py-2 border border-border rounded-lg text-xs text-muted hover:bg-chip-hover"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-ink text-card rounded-lg text-xs font-semibold hover:bg-ink/90 shadow"
                >
                  Pin to Gallery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Destination Group Modal */}
      {showAddDestModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl shadow-2xl p-6 max-w-md w-full animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <h3 className="font-serif font-semibold text-xl text-ink">New Destination Group</h3>
              <button onClick={() => setShowAddDestModal(false)} className="text-muted hover:text-ink">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddDestSubmit} className="space-y-4 mt-4 text-xs font-sans">
              <div>
                <label className="block font-medium text-ink mb-1">Destination Group Name</label>
                <input
                  type="text"
                  placeholder="e.g. Goa, Kyoto, Amalfi Coast"
                  value={destName}
                  onChange={(e) => setDestName(e.target.value)}
                  className="w-full px-3 py-2 bg-paper border border-border rounded-lg text-sm text-ink focus:border-accent outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-ink mb-1">City / Region</label>
                  <input
                    type="text"
                    placeholder="e.g. Goa, Paris"
                    value={destCity}
                    onChange={(e) => setDestCity(e.target.value)}
                    className="w-full px-3 py-2 bg-paper border border-border rounded-lg text-xs focus:border-accent outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-ink mb-1">Country</label>
                  <input
                    type="text"
                    placeholder="e.g. India, France"
                    value={destCountry}
                    onChange={(e) => setDestCountry(e.target.value)}
                    className="w-full px-3 py-2 bg-paper border border-border rounded-lg text-xs focus:border-accent outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-ink mb-1">Continent</label>
                <select
                  value={destContinent}
                  onChange={(e) => setDestContinent(e.target.value)}
                  className="w-full px-3 py-2 bg-paper border border-border rounded-lg text-xs font-medium focus:border-accent outline-none"
                >
                  <option value="Asia">Asia</option>
                  <option value="Europe">Europe</option>
                  <option value="North America">North America</option>
                  <option value="South America">South America</option>
                  <option value="Africa">Africa</option>
                  <option value="Oceania">Oceania</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddDestModal(false)}
                  className="px-3 py-1.5 border border-border rounded-lg text-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-ink text-card rounded-lg font-semibold hover:bg-ink/90"
                >
                  Create Destination Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Clear All Data Modal */}
      {showClearModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card text-ink border border-border rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in zoom-in-95">
            <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-3">
              <Trash2 className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg mb-1">Clear all sample data?</h3>
            <p className="text-xs text-muted mb-5 leading-relaxed">
              This will wipe all sample diary pages, destinations, and vacation polaroids so you can start with a completely fresh, empty scrapbook.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowClearModal(false)}
                className="flex-1 py-2 border border-border rounded-xl text-xs font-semibold text-muted hover:bg-chip-hover"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  clearAllSampleData();
                  setShowClearModal(false);
                }}
                className="flex-1 py-2 bg-red-600 text-white rounded-xl text-xs font-semibold hover:bg-red-700 shadow"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-ink text-card text-xs font-sans px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 animate-in fade-in slide-in-from-bottom-3">
          <Sparkles className="w-3.5 h-3.5 text-accent" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
