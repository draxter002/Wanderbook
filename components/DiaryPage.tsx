"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Header } from "./Header";
import { useApp } from "@/lib/context";
import { canViewerAccessItem } from "@/lib/privacy";
import { 
  Lock, 
  MapPin, 
  Share2, 
  Plus, 
  Bookmark, 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Edit3, 
  Calendar,
  Sparkles,
  Link2,
  FolderPlus,
  Trash2,
  Check,
  X,
  StickyNote,
  Image as ImageIcon,
  RotateCw,
  RotateCcw,
  Maximize2,
  Upload,
  Move,
  RefreshCw,
  Globe,
  Users,
  Tag,
  Folder
} from "lucide-react";
import { PageType, DiaryEntry, EntryPolaroid, StickyNoteItem } from "@/lib/types";

export function DiaryPage() {
  const { 
    entries, 
    destinations, 
    diaryGroups,
    addDiaryGroup,
    deleteDiaryGroup,
    viewerContext, 
    diaryUnlocked, 
    addDiaryEntry, 
    updateDiaryEntry,
    deleteDiaryEntry,
    createShareLink,
    clearAllSampleData,
    showToast 
  } = useApp();

  const [activePageIndex, setActivePageIndex] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  
  // Modals
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showAddPolaroidModal, setShowAddPolaroidModal] = useState(false);
  const [showAddStickyModal, setShowAddStickyModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showClearAllModal, setShowClearAllModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  // Group / Tag management modal state
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupColor, setNewGroupColor] = useState("#cfe3b5");
  const [newTagName, setNewTagName] = useState("");

  // New Polaroid modal state
  const [newPolNote, setNewPolNote] = useState("");
  const [newPolKind, setNewPolKind] = useState<"photo" | "video">("photo");
  const [newPolImageSrc, setNewPolImageSrc] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // New Sticky modal state
  const [newStickyText, setNewStickyText] = useState("");
  const [newStickyColor, setNewStickyColor] = useState("#fde68a");

  // Selected item on the right page for moving/resizing/rotating
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  // Dragging state
  const rightPageRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const dragTargetIdRef = useRef<string | null>(null);
  const dragTypeRef = useRef<"polaroid" | "sticky">("polaroid");
  const dragStartPosRef = useRef({ x: 0, y: 0, itemX: 0, itemY: 0 });

  // Resizing state
  const isResizingRef = useRef(false);
  const resizeTargetIdRef = useRef<string | null>(null);
  const resizeStartPosRef = useRef({ x: 0, w: 0 });

  // Filter visible entries based on current viewer
  const visibleEntries = entries.filter((e) =>
    canViewerAccessItem({
      itemPrivacy: e.privacy,
      viewer: viewerContext,
      vaultKind: "diary",
    })
  );

  const currentEntry = visibleEntries[activePageIndex];

  // Local draft state for editing left page
  const [editTitle, setEditTitle] = useState("");
  const [editBody, setEditBody] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editMood, setEditMood] = useState("joyful");
  const [editWeather, setEditWeather] = useState("Sunny");
  const [editTemp, setEditTemp] = useState("29°C");
  const [editPrivacy, setEditPrivacy] = useState<"private" | "public" | "groups">("private");

  // Sync draft with currentEntry
  useEffect(() => {
    if (currentEntry) {
      setEditTitle(currentEntry.title || "");
      setEditBody(currentEntry.body || "");
      setEditDate(currentEntry.formattedDate || currentEntry.date);
      setEditMood(currentEntry.mood || "joyful");
      setEditWeather(currentEntry.weather || "Sunny");
      setEditTemp(currentEntry.temperature || "29°C");
      setEditPrivacy(currentEntry.privacy || "private");
    }
  }, [currentEntry]);

  // Adjust page index if out of bounds
  useEffect(() => {
    if (activePageIndex >= visibleEntries.length && visibleEntries.length > 0) {
      setActivePageIndex(visibleEntries.length - 1);
    }
  }, [visibleEntries.length, activePageIndex]);

  const selectedPageType: PageType = (currentEntry?.pageType as PageType) || "ruled";

  // Change paper style
  const handlePageTypeChange = (type: PageType) => {
    if (currentEntry) {
      updateDiaryEntry(currentEntry.id, { pageType: type });
      showToast(`Page style changed to ${type.charAt(0).toUpperCase() + type.slice(1)}`);
    }
  };

  const handleNextPage = () => {
    if (activePageIndex < visibleEntries.length - 1) {
      setActivePageIndex(activePageIndex + 1);
      setIsEditing(false);
      setSelectedItemId(null);
    } else {
      showToast("You've reached the end of the journal.");
    }
  };

  const handlePrevPage = () => {
    if (activePageIndex > 0) {
      setActivePageIndex(activePageIndex - 1);
      setIsEditing(false);
      setSelectedItemId(null);
    }
  };

  const handleCreateNewEntry = () => {
    const today = new Date();
    const formatted = today.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" });
    const ymd = today.toISOString().split("T")[0];

    const newEntry = addDiaryEntry({
      date: ymd,
      formattedDate: formatted,
      title: "Today's Reflections",
      body: "Write about your day here...\nWhat made you smile today?",
      pageType: "ruled",
      paper: "cream",
      mood: "calm",
      weather: "Sunny",
      temperature: "24°C",
      privacy: "private",
      polaroids: [],
      stickyNotes: [],
    });

    setActivePageIndex(0);
    setIsEditing(true);
    setSelectedItemId(null);
    showToast("New blank journal page created for today!");
  };

  const handleSaveEdit = () => {
    if (currentEntry) {
      updateDiaryEntry(currentEntry.id, {
        title: editTitle,
        body: editBody,
        formattedDate: editDate,
        mood: editMood,
        weather: editWeather,
        temperature: editTemp,
        privacy: editPrivacy,
      });
      setIsEditing(false);
      showToast("Diary page updated.");
    }
  };

  const handleDeleteCurrentPage = () => {
    if (!currentEntry) return;
    setShowDeleteModal(true);
  };

  const confirmDeletePage = () => {
    if (!currentEntry) return;
    deleteDiaryEntry(currentEntry.id);
    setShowDeleteModal(false);
    if (activePageIndex > 0) {
      setActivePageIndex(activePageIndex - 1);
    }
    showToast("Page deleted.");
  };

  const confirmClearAll = () => {
    clearAllSampleData();
    setShowClearAllModal(false);
    setActivePageIndex(0);
  };

  // Handle local image file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setNewPolImageSrc(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Add polaroid to page
  const handleAddPolaroidToPage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEntry) return;

    const newPol: EntryPolaroid = {
      id: `pol_${Date.now()}`,
      mediaId: `media_${Date.now()}`,
      title: newPolNote || "Scrapbook Memory",
      note: newPolNote || "Written note...",
      src: newPolImageSrc || "linear-gradient(180deg, #f78d65 0%, #f4625b 45%, #605175 100%)",
      kind: newPolKind,
      x: 30 + (currentEntry.polaroids?.length || 0) * 15,
      y: 40 + (currentEntry.polaroids?.length || 0) * 80,
      w: 200,
      h: 230,
      rotation: Number(((Math.random() * 6) - 3).toFixed(1)),
      zIndex: (currentEntry.polaroids?.length || 0) + 1,
      placedOnPage: true,
    };

    const updated = [...(currentEntry.polaroids || []), newPol];
    updateDiaryEntry(currentEntry.id, { polaroids: updated });

    setNewPolNote("");
    setNewPolImageSrc("");
    setShowAddPolaroidModal(false);
    showToast("Polaroid pinned to page! Drag to move, or resize and rotate.");
  };

  // Add sticky note to page
  const handleAddStickyToPage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEntry) return;

    const newSticky: StickyNoteItem = {
      id: `sticky_${Date.now()}`,
      text: newStickyText || "Important thought...",
      x: 35,
      y: 280,
      rotation: Number(((Math.random() * 5) - 2.5).toFixed(1)),
      color: newStickyColor,
    };

    const updated = [...(currentEntry.stickyNotes || []), newSticky];
    updateDiaryEntry(currentEntry.id, { stickyNotes: updated });

    setNewStickyText("");
    setShowAddStickyModal(false);
    showToast("Sticky note pinned to page!");
  };

  // Delete polaroid from entry
  const handleDeletePolaroid = (polId: string) => {
    if (!currentEntry) return;
    const updated = (currentEntry.polaroids || []).filter((p) => p.id !== polId);
    updateDiaryEntry(currentEntry.id, { polaroids: updated });
    setSelectedItemId(null);
    showToast("Polaroid removed from page.");
  };

  // Delete sticky note from entry
  const handleDeleteSticky = (stickyId: string) => {
    if (!currentEntry) return;
    const updated = (currentEntry.stickyNotes || []).filter((s) => s.id !== stickyId);
    updateDiaryEntry(currentEntry.id, { stickyNotes: updated });
    setSelectedItemId(null);
    showToast("Sticky note removed.");
  };

  // Update polaroid title or note directly on the white strip
  const handleUpdatePolaroidText = (polId: string, updates: Partial<EntryPolaroid>) => {
    if (!currentEntry) return;
    const updated = (currentEntry.polaroids || []).map((p) =>
      p.id === polId ? { ...p, ...updates } : p
    );
    updateDiaryEntry(currentEntry.id, { polaroids: updated });
  };

  // Update sticky note text directly
  const handleUpdateStickyText = (stickyId: string, text: string) => {
    if (!currentEntry) return;
    const updated = (currentEntry.stickyNotes || []).map((s) =>
      s.id === stickyId ? { ...s, text } : s
    );
    updateDiaryEntry(currentEntry.id, { stickyNotes: updated });
  };

  // Rotate item
  const handleRotateItem = (id: string, deltaDeg: number) => {
    if (!currentEntry) return;
    // check polaroid
    const isPol = (currentEntry.polaroids || []).some((p) => p.id === id);
    if (isPol) {
      const updated = (currentEntry.polaroids || []).map((p) =>
        p.id === id ? { ...p, rotation: Number((p.rotation + deltaDeg).toFixed(1)) } : p
      );
      updateDiaryEntry(currentEntry.id, { polaroids: updated });
    } else {
      const updated = (currentEntry.stickyNotes || []).map((s) =>
        s.id === id ? { ...s, rotation: Number((s.rotation + deltaDeg).toFixed(1)) } : s
      );
      updateDiaryEntry(currentEntry.id, { stickyNotes: updated });
    }
  };

  // Resize polaroid by preset
  const handleResizePolaroid = (id: string, newWidth: number) => {
    if (!currentEntry) return;
    const updated = (currentEntry.polaroids || []).map((p) =>
      p.id === id ? { ...p, w: newWidth, h: Math.round(newWidth * 1.15) } : p
    );
    updateDiaryEntry(currentEntry.id, { polaroids: updated });
  };

  // Global Mouse listeners for Dragging and Resizing
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!currentEntry) return;

      // Handle Resizing
      if (isResizingRef.current && resizeTargetIdRef.current) {
        const deltaX = e.clientX - resizeStartPosRef.current.x;
        const newW = Math.max(70, Math.min(360, resizeStartPosRef.current.w + deltaX));

        const updated = (currentEntry.polaroids || []).map((p) =>
          p.id === resizeTargetIdRef.current
            ? { ...p, w: newW, h: Math.round(newW * 1.15) }
            : p
        );
        updateDiaryEntry(currentEntry.id, { polaroids: updated });
        return;
      }

      // Handle Dragging
      if (isDraggingRef.current && dragTargetIdRef.current) {
        const deltaX = e.clientX - dragStartPosRef.current.x;
        const deltaY = e.clientY - dragStartPosRef.current.y;

        const newX = Math.max(5, Math.min(320, dragStartPosRef.current.itemX + deltaX));
        const newY = Math.max(5, Math.min(420, dragStartPosRef.current.itemY + deltaY));

        if (dragTypeRef.current === "polaroid") {
          const updated = (currentEntry.polaroids || []).map((p) =>
            p.id === dragTargetIdRef.current ? { ...p, x: newX, y: newY } : p
          );
          updateDiaryEntry(currentEntry.id, { polaroids: updated });
        } else {
          const updated = (currentEntry.stickyNotes || []).map((s) =>
            s.id === dragTargetIdRef.current ? { ...s, x: newX, y: newY } : s
          );
          updateDiaryEntry(currentEntry.id, { stickyNotes: updated });
        }
      }
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
      isResizingRef.current = false;
      dragTargetIdRef.current = null;
      resizeTargetIdRef.current = null;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [currentEntry, updateDiaryEntry]);

  // Paper styling class
  const paperClass = {
    ruled: "ruled-paper",
    dotted: "dotted-paper",
    grid: "grid-paper",
    postcard: "postcard-paper",
    kraft: "kraft-paper",
    letter: "postcard-paper",
    sticky: "bg-sticky",
    bujo: "dotted-paper",
    vintage: "kraft-paper",
    blank: "bg-paper",
  }[selectedPageType] || "ruled-paper";

  return (
    <div className="desk-mode min-h-screen pb-20 selection:bg-highlight selection:text-ink">
      <Header isDeskMode={true} />

      {/* Top Desk Indicator: Book name & Page + New Entry Shortcut */}
      <div className="max-w-6xl mx-auto px-6 pt-1 pb-3 flex items-center justify-between text-xs text-desk-text/80 font-sans">
        <div className="flex items-center gap-3">
          <Link
            href="/calendar"
            className="hover:text-desk-accent flex items-center gap-1.5 transition-colors underline-offset-4 hover:underline"
          >
            <Calendar className="w-3.5 h-3.5 text-desk-accent" />
            <span>Open Calendar & Search</span>
          </Link>

          {viewerContext.isOwner && (
            <button
              onClick={handleCreateNewEntry}
              className="px-3 py-1 bg-desk-accent text-ink font-semibold rounded-full hover:bg-desk-accent/90 transition-all flex items-center gap-1 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ New Page (Today)</span>
            </button>
          )}
        </div>

        <div className="font-medium text-desk-text/70 flex items-center gap-3">
          <span>Book: 2025 Journal · page {Math.max(1, 214 - activePageIndex * 2)}</span>
          {visibleEntries.length > 0 && (
            <span className="text-[11px] text-desk-text/50">
              ({activePageIndex + 1} of {visibleEntries.length})
            </span>
          )}
        </div>
      </div>

      {/* Pill buttons above the book (matches mockup: Ruled, Dotted, Grid, Postcard, Kraft, Add to group, Link to trip, Share) */}
      <div className="max-w-6xl mx-auto px-6 pb-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          {/* Page Types Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {(["ruled", "dotted", "grid", "postcard", "kraft"] as PageType[]).map((type) => {
              const isSelected = selectedPageType === type;
              return (
                <button
                  key={type}
                  onClick={() => handlePageTypeChange(type)}
                  className={`px-4 py-1.5 rounded-full text-xs font-sans font-medium capitalize transition-all min-h-[38px] ${
                    isSelected
                      ? "bg-highlight text-ink font-semibold shadow-sm scale-105"
                      : "bg-[#5c4a3b]/60 text-desk-text hover:bg-[#5c4a3b] border border-desk-text/20"
                  }`}
                  title={`Change paper style to ${type}`}
                >
                  {type}
                </button>
              );
            })}
          </div>

          {/* Action Pills */}
          <div className="flex items-center gap-2 flex-wrap">
            {viewerContext.isOwner && currentEntry && (
              <>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className={`px-4 py-1.5 rounded-full text-xs font-sans font-medium transition-all flex items-center gap-1.5 ${
                    isEditing
                      ? "bg-highlight text-ink font-bold shadow"
                      : "bg-[#5c4a3b]/60 text-desk-text hover:bg-[#5c4a3b] border border-desk-text/20"
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5 text-desk-accent" />
                  <span>{isEditing ? "Done Editing" : "Edit Page"}</span>
                </button>

                <button
                  onClick={handleDeleteCurrentPage}
                  className="px-3.5 py-1.5 rounded-full text-xs font-sans font-medium bg-red-950/40 text-red-200 hover:bg-red-900/60 border border-red-800/40 transition-all flex items-center gap-1"
                  title="Delete this diary page"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </>
            )}

            {viewerContext.isOwner && (
              <button
                onClick={() => setShowClearAllModal(true)}
                className="px-3.5 py-1.5 rounded-full text-xs font-sans font-medium bg-[#5c4a3b]/60 text-desk-text hover:bg-[#5c4a3b] border border-desk-text/20 transition-all flex items-center gap-1.5"
                title="Clear all sample entries to start blank"
              >
                <RefreshCw className="w-3.5 h-3.5 text-desk-accent" />
                <span>Clear Sample Data</span>
              </button>
            )}

            <button
              onClick={() => setShowGroupModal(true)}
              className="px-4 py-1.5 rounded-full text-xs font-sans font-medium bg-[#5c4a3b]/60 text-desk-text hover:bg-[#5c4a3b] border border-desk-text/20 transition-all flex items-center gap-1.5"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>Add to group</span>
            </button>

            <button
              onClick={() => setShowLinkModal(true)}
              className="px-4 py-1.5 rounded-full text-xs font-sans font-medium bg-[#5c4a3b]/60 text-desk-text hover:bg-[#5c4a3b] border border-desk-text/20 transition-all flex items-center gap-1.5"
            >
              <Link2 className="w-3.5 h-3.5 text-desk-accent" />
              <span>Link to trip</span>
            </button>

            <button
              onClick={() => setShowShareModal(true)}
              className="px-4 py-1.5 rounded-full text-xs font-sans font-medium bg-[#5c4a3b]/60 text-desk-text hover:bg-[#5c4a3b] border border-desk-text/20 transition-all flex items-center gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>

            {viewerContext.isOwner && currentEntry && (
              <button
                onClick={() => setShowPrivacyModal(true)}
                className="px-3.5 py-1.5 rounded-full text-xs font-sans font-medium bg-[#5c4a3b]/60 text-desk-text hover:bg-[#5c4a3b] border border-desk-text/20 transition-all flex items-center gap-1.5"
                title="Change page privacy (Private, Groups, Public)"
              >
                {currentEntry.privacy === "private" ? (
                  <Lock className="w-3.5 h-3.5 text-desk-accent" />
                ) : currentEntry.privacy === "groups" ? (
                  <Users className="w-3.5 h-3.5 text-amber-300" />
                ) : (
                  <Globe className="w-3.5 h-3.5 text-emerald-300" />
                )}
                <span className="capitalize">
                  {currentEntry.privacy === "groups" ? "Audience Groups" : currentEntry.privacy}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* The Open 2-Page Book */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 relative">
        {visibleEntries.length === 0 ? (
          /* Empty Book State */
          <div className="bg-[#fbf5e8] text-ink rounded-lg shadow-book p-12 text-center border border-[#dccdb2] min-h-[500px] flex flex-col items-center justify-center">
            <Bookmark className="w-12 h-12 text-accent/50 mb-3" />
            <h2 className="font-serif font-bold text-3xl text-ink">Your Diary is Blank</h2>
            <p className="font-handwriting text-2xl text-muted mt-2 max-w-md">
              Start your personal scrapbook by writing your first journal entry for today.
            </p>
            {viewerContext.isOwner ? (
              <button
                onClick={handleCreateNewEntry}
                className="mt-6 px-6 py-3 bg-ink text-card rounded-full font-sans font-semibold text-sm hover:bg-ink/90 shadow-md transition-transform hover:scale-105"
              >
                + Write Today's Entry
              </button>
            ) : (
              <p className="text-xs text-muted mt-4">No public diary pages visible.</p>
            )}
          </div>
        ) : (
          /* Real 2-Page Book Spread */
          <div className="relative flex flex-col md:flex-row bg-[#fbf5e8] text-ink rounded-lg shadow-book overflow-visible min-h-[580px] border border-[#dccdb2]/80">
            
            {/* Vertical Group Tabs on Right Edge */}
            <div className="hidden lg:flex flex-col gap-2 absolute -right-9 top-10 z-10">
              {diaryGroups.map((group) => {
                const isActive = (currentEntry.groups || []).includes(group.id);
                return (
                  <button
                    key={group.id}
                    onClick={() => {
                      if (!viewerContext.isOwner) return;
                      const cur = currentEntry.groups || [];
                      const updated = isActive
                        ? cur.filter((id) => id !== group.id)
                        : [...cur, group.id];
                      updateDiaryEntry(currentEntry.id, { groups: updated });
                      showToast(isActive ? `Removed from "${group.name}"` : `Added to "${group.name}"`);
                    }}
                    className={`px-2 py-3 rounded-r-md text-[11px] font-sans font-semibold tracking-wide uppercase shadow transition-all ${
                      isActive ? "translate-x-1 ring-1 ring-border opacity-100" : "opacity-40 hover:opacity-85"
                    }`}
                    style={{ backgroundColor: group.colour, color: "#1f1915", writingMode: "vertical-rl" }}
                    title={`Click to ${isActive ? "remove from" : "add to"} ${group.name}`}
                  >
                    {group.name}
                  </button>
                );
              })}
              {viewerContext.isOwner && (
                <button
                  onClick={() => setShowGroupModal(true)}
                  className="px-1.5 py-2.5 rounded-r-md text-[10px] bg-[#5c4a3b]/70 text-desk-text hover:bg-[#5c4a3b] shadow transition-colors"
                  style={{ writingMode: "vertical-rl" }}
                  title="Manage groups and tags"
                >
                  + Add Group
                </button>
              )}
            </div>

            {/* LEFT PAGE: Dynamic Paper Style (Ruled, Dotted, Grid, Postcard, Kraft) */}
            <div className={`flex-1 p-6 sm:p-10 ${paperClass} border-b md:border-b-0 md:border-r border-[#dccdb2] relative min-h-[540px]`}>
              
              {/* Travel Stamp at top right if linked to a destination */}
              {currentEntry.travelStamp && (
                <Link
                  href={currentEntry.travelStamp.destinationId ? `/destinations/${currentEntry.travelStamp.destinationId}` : "/destinations/dest_palolem"}
                  className="absolute top-6 right-6 border border-dashed border-accent/80 text-accent px-3 py-1.5 rounded text-center transition-transform hover:scale-105 select-none"
                  style={{ transform: "rotate(-2deg)" }}
                  title="Click to jump to linked destination"
                >
                  <div className="font-sans font-bold text-[11px] tracking-wider uppercase">
                    {currentEntry.travelStamp.placeName}
                  </div>
                  <div className="font-sans font-medium text-[9px] tracking-widest text-accent/90 uppercase">
                    {currentEntry.travelStamp.region}
                  </div>
                </Link>
              )}

              {/* Editing Form vs Display View */}
              {isEditing ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-muted tracking-wider block mb-1">
                      Date Line
                    </label>
                    <input
                      type="text"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="font-handwriting font-bold text-[30px] sm:text-[34px] text-ink bg-transparent border-b border-accent/40 w-full outline-none"
                      placeholder="e.g. Sunday, 14 December"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-muted tracking-wider block mb-1">
                        Weather
                      </label>
                      <input
                        type="text"
                        value={editWeather}
                        onChange={(e) => setEditWeather(e.target.value)}
                        className="font-handwriting text-xl text-ink bg-transparent border-b border-border w-full outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-muted tracking-wider block mb-1">
                        Temp
                      </label>
                      <input
                        type="text"
                        value={editTemp}
                        onChange={(e) => setEditTemp(e.target.value)}
                        className="font-handwriting text-xl text-ink bg-transparent border-b border-border w-full outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-muted tracking-wider block mb-1">
                        Mood
                      </label>
                      <select
                        value={editMood}
                        onChange={(e) => setEditMood(e.target.value)}
                        className="text-xs bg-paper border border-border rounded px-2 py-1 w-full"
                      >
                        <option value="joyful">Joyful</option>
                        <option value="calm">Calm</option>
                        <option value="low">Low</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-muted tracking-wider block mb-1">
                        Privacy
                      </label>
                      <select
                        value={editPrivacy}
                        onChange={(e) => setEditPrivacy(e.target.value as any)}
                        className="text-xs bg-paper border border-border rounded px-2 py-1 w-full"
                      >
                        <option value="private">🔒 Private</option>
                        <option value="groups">👥 Groups</option>
                        <option value="public">🌐 Public</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-muted tracking-wider block mb-1">
                      Journal Body (Handwritten)
                    </label>
                    <textarea
                      rows={8}
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      className="w-full font-handwriting font-medium text-[24px] sm:text-[26px] leading-[36px] text-[#2f3a52] bg-transparent border border-accent/40 rounded p-2 outline-none resize-y"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      onClick={() => setIsEditing(false)}
                      className="px-3 py-1.5 border border-border rounded-lg text-xs text-muted"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveEdit}
                      className="px-4 py-1.5 bg-ink text-card rounded-lg text-xs font-semibold hover:bg-ink/90 flex items-center gap-1 shadow"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Date in Caveat 38px */}
                  <h2 
                    onClick={() => viewerContext.isOwner && setIsEditing(true)}
                    className="font-handwriting font-bold text-[34px] sm:text-[38px] text-ink leading-tight pt-1 cursor-pointer"
                    title="Click to edit"
                  >
                    {currentEntry.formattedDate || currentEntry.date}
                  </h2>

                  {/* Weather & Mood line */}
                  <p className="font-handwriting font-medium text-[20px] text-muted -mt-1 mb-4">
                    {currentEntry.weather || "Sunny"} · {currentEntry.temperature || "29°C"} · Feeling {currentEntry.mood || "joyful"}
                  </p>

                  {/* Handwritten Diary Body Text */}
                  <div 
                    onClick={() => viewerContext.isOwner && setIsEditing(true)}
                    className="font-handwriting font-medium text-[24px] sm:text-[27px] leading-[36px] text-[#2f3a52] space-y-2 whitespace-pre-line pt-1 cursor-pointer"
                    title="Click to edit"
                  >
                    {currentEntry.body || "Click 'Edit Page' to write your thoughts..."}
                  </div>
                </>
              )}
            </div>

            {/* RIGHT PAGE: Dotted Paper - Fully Dynamic Interactive Canvas */}
            <div 
              ref={rightPageRef}
              className="flex-1 p-6 dotted-paper relative min-h-[560px] flex flex-col justify-between overflow-hidden"
              onClick={() => setSelectedItemId(null)}
            >
              
              {/* Owner add polaroid / sticky note controls */}
              {viewerContext.isOwner && (
                <div className="flex items-center justify-between mb-2 z-20">
                  <span className="text-[11px] font-sans font-medium text-muted/70">
                    Scrapbook Canvas (Drag, Rotate, Resize)
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowAddPolaroidModal(true);
                      }}
                      className="text-[11px] font-sans font-semibold px-3 py-1.5 bg-card border border-border rounded-full hover:bg-chip-hover flex items-center gap-1.5 text-ink shadow-xs transition-transform hover:scale-105"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-accent" />
                      <span>+ Pin Polaroid</span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowAddStickyModal(true);
                      }}
                      className="text-[11px] font-sans font-semibold px-3 py-1.5 bg-sticky border border-amber-300 rounded-full hover:opacity-90 flex items-center gap-1.5 text-ink shadow-xs transition-transform hover:scale-105"
                    >
                      <StickyNote className="w-3.5 h-3.5 text-amber-800" />
                      <span>+ Sticky Note</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Dynamic Interactive Canvas for Polaroids and Sticky Notes */}
              <div className="relative flex-1 w-full min-h-[460px]">
                {/* Empty canvas hint */}
                {(currentEntry.polaroids?.length || 0) === 0 && (currentEntry.stickyNotes?.length || 0) === 0 && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center border-2 border-dashed border-border/60 rounded-xl my-4 select-none">
                    <ImageIcon className="w-8 h-8 text-muted/40 mb-2" />
                    <p className="font-handwriting text-2xl text-muted/80">
                      Empty scrapbook page
                    </p>
                    <p className="font-sans text-xs text-muted/60 mt-1 max-w-xs">
                      Click "+ Pin Polaroid" to add your photos or videos, and write directly on the white strip.
                    </p>
                  </div>
                )}

                {/* 1. RENDER PINNED POLAROIDS (Dynamic, Draggable, Resizable, Editable) */}
                {(currentEntry.polaroids || []).map((pol) => {
                  const isSelected = selectedItemId === pol.id;

                  return (
                    <div
                      key={pol.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (viewerContext.isOwner) setSelectedItemId(pol.id);
                      }}
                      onMouseDown={(e) => {
                        // Start drag
                        if (viewerContext.isOwner) {
                          isDraggingRef.current = true;
                          dragTargetIdRef.current = pol.id;
                          dragTypeRef.current = "polaroid";
                          dragStartPosRef.current = {
                            x: e.clientX,
                            y: e.clientY,
                            itemX: pol.x || 30,
                            itemY: pol.y || 40,
                          };
                        }
                      }}
                      className={`absolute select-none cursor-grab active:cursor-grabbing transition-shadow ${
                        isSelected ? "ring-2 ring-accent ring-offset-2 z-30" : "z-10"
                      }`}
                      style={{
                        left: `${pol.x || 30}px`,
                        top: `${pol.y || 40}px`,
                        width: `${pol.w || 210}px`,
                        transform: `rotate(${pol.rotation || 0}deg)`,
                      }}
                    >
                      {/* Floating Action Toolbar on Selected Polaroid */}
                      {isSelected && viewerContext.isOwner && (
                        <div 
                          className="absolute -top-10 left-1/2 -translate-x-1/2 bg-card border border-border shadow-lg rounded-full px-2.5 py-1 flex items-center gap-1.5 z-40 text-xs animate-in zoom-in-95"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => handleRotateItem(pol.id, -5)}
                            className="p-1 hover:bg-chip-hover rounded-full text-muted hover:text-ink"
                            title="Rotate counter-clockwise"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleRotateItem(pol.id, 5)}
                            className="p-1 hover:bg-chip-hover rounded-full text-muted hover:text-ink"
                            title="Rotate clockwise"
                          >
                            <RotateCw className="w-3 h-3" />
                          </button>
                          <span className="w-px h-3 bg-border mx-0.5" />
                          <button
                            onClick={() => handleResizePolaroid(pol.id, 95)}
                            className="px-1.5 py-0.5 text-[9px] font-bold rounded hover:bg-chip-hover"
                            title="Mini size (95px)"
                          >
                            XS
                          </button>
                          <button
                            onClick={() => handleResizePolaroid(pol.id, 140)}
                            className="px-1.5 py-0.5 text-[9px] font-bold rounded hover:bg-chip-hover"
                            title="Small size (140px)"
                          >
                            S
                          </button>
                          <button
                            onClick={() => handleResizePolaroid(pol.id, 200)}
                            className="px-1.5 py-0.5 text-[9px] font-bold rounded hover:bg-chip-hover"
                            title="Medium size (200px)"
                          >
                            M
                          </button>
                          <button
                            onClick={() => handleResizePolaroid(pol.id, 270)}
                            className="px-1.5 py-0.5 text-[9px] font-bold rounded hover:bg-chip-hover"
                            title="Large size (270px)"
                          >
                            L
                          </button>
                          <span className="w-px h-3 bg-border mx-0.5" />
                          <button
                            onClick={() => handleDeletePolaroid(pol.id)}
                            className="p-1 hover:bg-red-50 text-red-600 rounded-full"
                            title="Remove from page"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      {/* Polaroid Frame */}
                      <div className={`bg-card ${(pol.w || 200) < 130 ? "p-1.5 pb-2" : "p-3 pb-3.5"} rounded shadow-polaroid border border-border/60 relative`}>
                        {/* Tape Strip */}
                        <div className={`${(pol.w || 200) < 130 ? "w-10 h-3.5 -mt-3.5 mb-1" : "w-16 h-5 -mt-5 mb-2"} bg-tape mx-auto shadow-sm rounded-sm`} />

                        {/* Media Area */}
                        <div 
                          className="w-full aspect-square rounded-sm overflow-hidden relative flex items-center justify-center bg-[#e8dece]"
                        >
                          {pol.src.startsWith("linear-gradient") ? (
                            <div className="w-full h-full" style={{ background: pol.src }} />
                          ) : (
                            <img src={pol.src} alt={pol.note || "Scrapbook photo"} className="w-full h-full object-cover" />
                          )}

                          {pol.kind === "video" && (
                            <div className="absolute bottom-1.5 right-1.5 w-6 h-6 rounded-full bg-white/90 backdrop-blur-sm shadow flex items-center justify-center text-ink">
                              <Play className="w-3 h-3 fill-ink ml-0.5" />
                            </div>
                          )}
                        </div>

                        {/* WHITE STRIP: Only handwritten note (Title removed per user request) */}
                        <div className="pt-2 px-0.5 text-center" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            value={pol.note || ""}
                            onChange={(e) => handleUpdatePolaroidText(pol.id, { note: e.target.value })}
                            placeholder="Write note here..."
                            className="w-full font-handwriting text-center text-ink leading-tight bg-transparent border-b border-transparent hover:border-accent/30 focus:border-accent outline-none"
                            style={{
                              fontSize: `${Math.max(11, Math.min(20, Math.round((pol.w || 200) * 0.085)))}px`,
                            }}
                          />
                        </div>

                        {/* Corner Resize Drag Handle */}
                        {isSelected && viewerContext.isOwner && (
                          <div
                            onMouseDown={(e) => {
                              e.stopPropagation();
                              isResizingRef.current = true;
                              resizeTargetIdRef.current = pol.id;
                              resizeStartPosRef.current = { x: e.clientX, w: pol.w || 210 };
                            }}
                            className="absolute -bottom-1.5 -right-1.5 w-4 h-4 rounded-full bg-accent text-white flex items-center justify-center cursor-nwse-resize shadow"
                            title="Drag to resize polaroid"
                          >
                            <Maximize2 className="w-2.5 h-2.5" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* 2. RENDER STICKY NOTES (Dynamic, Draggable, Directly Editable) */}
                {(currentEntry.stickyNotes || []).map((sticky) => {
                  const isSelected = selectedItemId === sticky.id;

                  return (
                    <div
                      key={sticky.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (viewerContext.isOwner) setSelectedItemId(sticky.id);
                      }}
                      onMouseDown={(e) => {
                        if (viewerContext.isOwner) {
                          isDraggingRef.current = true;
                          dragTargetIdRef.current = sticky.id;
                          dragTypeRef.current = "sticky";
                          dragStartPosRef.current = {
                            x: e.clientX,
                            y: e.clientY,
                            itemX: sticky.x || 35,
                            itemY: sticky.y || 280,
                          };
                        }
                      }}
                      className={`absolute select-none cursor-grab active:cursor-grabbing transition-shadow ${
                        isSelected ? "ring-2 ring-accent ring-offset-2 z-30" : "z-10"
                      }`}
                      style={{
                        left: `${sticky.x || 35}px`,
                        top: `${sticky.y || 280}px`,
                        width: "220px",
                        transform: `rotate(${sticky.rotation || 0}deg)`,
                      }}
                    >
                      {/* Floating Toolbar on Selected Sticky */}
                      {isSelected && viewerContext.isOwner && (
                        <div 
                          className="absolute -top-9 left-1/2 -translate-x-1/2 bg-card border border-border shadow-lg rounded-full px-2 py-0.5 flex items-center gap-1 z-40 text-xs animate-in zoom-in-95"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => handleRotateItem(sticky.id, -5)}
                            className="p-1 hover:bg-chip-hover rounded-full text-muted hover:text-ink"
                            title="Rotate"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleRotateItem(sticky.id, 5)}
                            className="p-1 hover:bg-chip-hover rounded-full text-muted hover:text-ink"
                            title="Rotate"
                          >
                            <RotateCw className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleDeleteSticky(sticky.id)}
                            className="p-1 hover:bg-red-50 text-red-600 rounded-full"
                            title="Delete sticky note"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      <div 
                        className="p-3.5 rounded-sm shadow-md border border-amber-300/70"
                        style={{ backgroundColor: sticky.color || "#fde68a" }}
                      >
                        <textarea
                          rows={3}
                          value={sticky.text}
                          onChange={(e) => handleUpdateStickyText(sticky.id, e.target.value)}
                          onClick={(e) => e.stopPropagation()}
                          className="w-full bg-transparent font-handwriting font-bold text-[20px] text-ink leading-snug outline-none resize-none"
                          placeholder="Type sticky note..."
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Row: Dynamic Groups, Tags & Interactive Privacy Toggle */}
              <div className="pt-4 flex items-center justify-between border-t border-rule/50 text-xs z-10 flex-wrap gap-2">
                {/* Groups & Tags list */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  {/* Groups assigned */}
                  {(currentEntry.groups || []).map((gid) => {
                    const grp = diaryGroups.find((g) => g.id === gid);
                    return (
                      <span
                        key={gid}
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-sans font-medium shadow-xs flex items-center gap-1"
                        style={{ backgroundColor: grp?.colour || "#cfe3b5", color: "#1f1915" }}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-ink/40" />
                        <span>{grp?.name || gid}</span>
                      </span>
                    );
                  })}

                  {/* Content Tags */}
                  {(currentEntry.tags || []).map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-sans font-medium bg-highlight text-ink flex items-center gap-1"
                    >
                      <Tag className="w-2.5 h-2.5 text-accent" />
                      <span>{tag}</span>
                    </span>
                  ))}

                  {viewerContext.isOwner && (
                    <button
                      onClick={() => setShowGroupModal(true)}
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-sans font-medium border border-dashed border-muted/50 text-muted hover:text-ink hover:border-ink transition-colors flex items-center gap-1"
                      title="Add or edit groups & tags"
                    >
                      <Plus className="w-3 h-3 text-accent" />
                      <span>Add Tag / Group</span>
                    </button>
                  )}
                </div>

                {/* Interactive Privacy Button */}
                <button
                  onClick={() => viewerContext.isOwner && setShowPrivacyModal(true)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-sans font-medium transition-colors cursor-pointer ${
                    currentEntry.privacy === "private"
                      ? "bg-ink/10 text-ink hover:bg-ink/20"
                      : currentEntry.privacy === "groups"
                      ? "bg-amber-100 text-amber-900 hover:bg-amber-200"
                      : "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
                  }`}
                  title="Click to change privacy setting"
                >
                  {currentEntry.privacy === "private" ? (
                    <Lock className="w-3.5 h-3.5 text-accent" />
                  ) : currentEntry.privacy === "groups" ? (
                    <Users className="w-3.5 h-3.5 text-amber-700" />
                  ) : (
                    <Globe className="w-3.5 h-3.5 text-emerald-700" />
                  )}
                  <span className="capitalize">
                    {currentEntry.privacy === "groups" ? "Audience Groups" : currentEntry.privacy}
                  </span>
                </button>
              </div>

            </div>
          </div>
        )}

        {/* Bottom Navigation Under Book */}
        {visibleEntries.length > 0 && (
          <div className="mt-6 flex items-center justify-between text-xs text-desk-text/80 font-sans">
            <button
              onClick={handlePrevPage}
              disabled={activePageIndex === 0}
              className="flex items-center gap-1.5 hover:text-desk-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous page</span>
            </button>

            <div className="flex items-center gap-2 text-desk-text/60">
              <Bookmark className="w-3.5 h-3.5 text-desk-accent fill-desk-accent" />
              <span>Ribbon bookmark saved at page {Math.max(1, 214 - activePageIndex * 2)}</span>
            </div>

            <button
              onClick={handleNextPage}
              disabled={activePageIndex >= visibleEntries.length - 1}
              className="flex items-center gap-1.5 hover:text-desk-accent transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <span>Next page</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Add Polaroid Modal */}
      {showAddPolaroidModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card text-ink border border-border rounded-2xl shadow-2xl p-6 max-w-md w-full animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <h3 className="font-serif font-semibold text-xl text-ink">Pin Polaroid to Journal Page</h3>
              <button onClick={() => setShowAddPolaroidModal(false)} className="text-muted hover:text-ink">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddPolaroidToPage} className="space-y-4 mt-4 text-xs font-sans">
              {/* Image / Video File Picker */}
              <div>
                <label className="block font-medium text-ink mb-1">Choose Photo or Video File</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-border rounded-xl p-4 text-center cursor-pointer hover:bg-paper transition-colors"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  {newPolImageSrc ? (
                    <div className="w-24 h-24 mx-auto rounded overflow-hidden shadow">
                      <img src={newPolImageSrc} alt="Preview" className="w-full h-full object-cover" />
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

              {/* Kind Selector */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-medium text-ink mb-1">Media Type</label>
                  <select
                    value={newPolKind}
                    onChange={(e) => setNewPolKind(e.target.value as "photo" | "video")}
                    className="w-full p-2 bg-paper border border-border rounded-lg text-xs"
                  >
                    <option value="photo">Photo Polaroid</option>
                    <option value="video">Video Polaroid (with Play badge)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-ink mb-1">Preset Gradient (if no photo)</label>
                  <select
                    onChange={(e) => setNewPolImageSrc(e.target.value)}
                    className="w-full p-2 bg-paper border border-border rounded-lg text-xs"
                  >
                    <option value="linear-gradient(180deg, #f78d65 0%, #f4625b 45%, #605175 100%)">Sunset Orange</option>
                    <option value="linear-gradient(180deg, #5fb4db 0%, #357ca6 50%, #204b6b 100%)">Ocean Blue</option>
                    <option value="linear-gradient(180deg, #fcd3b6 0%, #e8a2bb 50%, #768ebf 100%)">Sunrise Dawn</option>
                    <option value="linear-gradient(180deg, #7bb84f 0%, #4a802f 55%, #2c541b 100%)">Green Forest</option>
                  </select>
                </div>
              </div>

              {/* Note on the White Strip */}
              <div>
                <label className="block font-medium text-ink mb-1">Handwritten Note on White Strip (Caveat)</label>
                <input
                  type="text"
                  placeholder="e.g. Three dolphins jumped right by the boat!"
                  value={newPolNote}
                  onChange={(e) => setNewPolNote(e.target.value)}
                  className="w-full px-3 py-2 bg-paper border border-border rounded-lg font-handwriting text-2xl text-ink outline-none focus:border-accent"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setShowAddPolaroidModal(false)}
                  className="px-3 py-1.5 border border-border rounded-lg text-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-ink text-card rounded-lg font-semibold hover:bg-ink/90 shadow"
                >
                  Pin to Page
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Sticky Note Modal */}
      {showAddStickyModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card text-ink border border-border rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in zoom-in-95">
            <h3 className="font-serif font-semibold text-lg mb-1">Add Sticky Note Memo</h3>
            <p className="text-xs text-muted mb-4">Write a handwritten reminder to pin onto this page.</p>

            <form onSubmit={handleAddStickyToPage} className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-muted">Colour:</span>
                {["#fde68a", "#f7c9a5", "#cfe3b5", "#c9d6f2"].map((col) => (
                  <button
                    type="button"
                    key={col}
                    onClick={() => setNewStickyColor(col)}
                    className={`w-6 h-6 rounded-full border transition-all ${
                      newStickyColor === col ? "ring-2 ring-accent scale-110" : ""
                    }`}
                    style={{ backgroundColor: col }}
                  />
                ))}
              </div>

              <textarea
                rows={4}
                placeholder="e.g. Call hotel about checkout time..."
                value={newStickyText}
                onChange={(e) => setNewStickyText(e.target.value)}
                className="w-full p-3.5 rounded border border-amber-300 font-handwriting font-bold text-2xl text-ink outline-none"
                style={{ backgroundColor: newStickyColor }}
                required
              />

              <div className="flex justify-end gap-2 pt-2 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setShowAddStickyModal(false)}
                  className="px-3 py-1.5 border border-border rounded-lg text-xs text-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-ink text-card rounded-lg text-xs font-semibold"
                >
                  Pin Sticky Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Group & Tags Management Modal */}
      {showGroupModal && currentEntry && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card text-ink border border-border rounded-2xl shadow-2xl p-6 max-w-md w-full animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border/70 mb-4">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-accent" />
                <h3 className="font-serif font-bold text-lg text-ink">Diary Groups & Tags</h3>
              </div>
              <button
                onClick={() => setShowGroupModal(false)}
                className="p-1 hover:bg-chip-hover rounded-full text-muted"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted mb-4 leading-relaxed">
              Assign this page to scrapbook groups and tags. Assigned groups appear as tactile ribbon tabs on the book edge.
            </p>

            {/* Existing Diary Groups */}
            <div className="mb-5">
              <label className="text-[10px] uppercase font-bold text-muted tracking-wider block mb-2">
                Scrapbook Groups (Edge Ribbon Tabs)
              </label>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {diaryGroups.map((group) => {
                  const isChecked = (currentEntry.groups || []).includes(group.id);
                  return (
                    <div
                      key={group.id}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-border hover:bg-paper transition-colors"
                    >
                      <label className="flex items-center gap-3 cursor-pointer flex-1">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            const cur = currentEntry.groups || [];
                            const updated = e.target.checked
                              ? [...cur, group.id]
                              : cur.filter((id) => id !== group.id);
                            updateDiaryEntry(currentEntry.id, { groups: updated });
                          }}
                          className="w-4 h-4 rounded text-accent focus:ring-accent accent-accent cursor-pointer"
                        />
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3.5 h-3.5 rounded-full shadow-xs"
                            style={{ backgroundColor: group.colour }}
                          />
                          <span className="font-sans font-semibold text-xs text-ink">{group.name}</span>
                        </div>
                      </label>
                      <button
                        onClick={() => deleteDiaryGroup(group.id)}
                        className="p-1 text-muted hover:text-red-600 rounded"
                        title="Delete group"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Create New Group */}
            <div className="p-3 bg-paper rounded-xl border border-border/80 mb-5">
              <label className="text-[10px] uppercase font-bold text-muted tracking-wider block mb-2">
                + Create New Group / Tab
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="e.g. Good Days, Road Trip, Thoughts"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="flex-1 px-3 py-1.5 bg-card border border-border rounded-lg text-xs text-ink outline-none focus:border-accent"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newGroupName.trim()) return;
                    const created = addDiaryGroup({
                      name: newGroupName.trim(),
                      colour: newGroupColor,
                    });
                    const cur = currentEntry.groups || [];
                    updateDiaryEntry(currentEntry.id, { groups: [...cur, created.id] });
                    setNewGroupName("");
                  }}
                  className="px-3.5 py-1.5 bg-ink text-card rounded-lg text-xs font-semibold hover:bg-ink/90 whitespace-nowrap"
                >
                  Create & Add
                </button>
              </div>

              {/* Color swatches */}
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[11px] text-muted">Tab Color:</span>
                {["#cfe3b5", "#f7c9a5", "#c9d6f2", "#fde68a", "#fbcfe8", "#fed7aa"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewGroupColor(c)}
                    className={`w-5 h-5 rounded-full transition-transform ${
                      newGroupColor === c ? "scale-125 ring-2 ring-accent" : "hover:scale-110"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            {/* Custom Content Tags (e.g. Good Days, Beach, Dolphins) */}
            <div>
              <label className="text-[10px] uppercase font-bold text-muted tracking-wider block mb-2">
                Diary Tags (e.g. Good Days, Beach, Calm)
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {(currentEntry.tags || []).map((tag, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-sans font-medium bg-highlight text-ink"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = (currentEntry.tags || []).filter((_, i) => i !== idx);
                        updateDiaryEntry(currentEntry.id, { tags: updated });
                      }}
                      className="hover:text-red-600 rounded-full"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
                {(currentEntry.tags || []).length === 0 && (
                  <span className="text-xs text-muted italic">No tags added yet.</span>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add custom tag (e.g. Good Days)..."
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && newTagName.trim()) {
                      e.preventDefault();
                      const cur = currentEntry.tags || [];
                      if (!cur.includes(newTagName.trim())) {
                        updateDiaryEntry(currentEntry.id, { tags: [...cur, newTagName.trim()] });
                      }
                      setNewTagName("");
                    }
                  }}
                  className="flex-1 px-3 py-1.5 bg-paper border border-border rounded-lg text-xs text-ink outline-none focus:border-accent"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newTagName.trim()) return;
                    const cur = currentEntry.tags || [];
                    if (!cur.includes(newTagName.trim())) {
                      updateDiaryEntry(currentEntry.id, { tags: [...cur, newTagName.trim()] });
                    }
                    setNewTagName("");
                  }}
                  className="px-3.5 py-1.5 bg-paper border border-border text-ink rounded-lg text-xs font-semibold hover:bg-chip-hover"
                >
                  + Add Tag
                </button>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-border flex justify-end">
              <button
                type="button"
                onClick={() => setShowGroupModal(false)}
                className="px-5 py-2 bg-ink text-card rounded-xl text-xs font-semibold hover:bg-ink/90 shadow"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Link to Trip Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card text-ink border border-border rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in zoom-in-95">
            <h3 className="font-serif font-semibold text-lg mb-1">Link to a Vacation Trip</h3>
            <p className="text-xs text-muted mb-4">
              Connect this diary entry to a gallery destination. Creates a two-way link with a travel stamp.
            </p>

            <div className="space-y-2 max-h-60 overflow-y-auto">
              {destinations.map((d) => (
                <button
                  key={d.id}
                  onClick={() => {
                    if (currentEntry) {
                      updateDiaryEntry(currentEntry.id, {
                        travelStamp: {
                          placeName: d.name.toUpperCase(),
                          region: `${d.city.toUpperCase()} · DEC 2025`,
                          dateLabel: "DEC 2025",
                          destinationId: d.id,
                        },
                      });
                      setShowLinkModal(false);
                      showToast(`Linked entry to ${d.name}!`);
                    }
                  }}
                  className="w-full text-left p-3 rounded-lg border border-border hover:bg-chip-hover transition-colors flex items-center justify-between"
                >
                  <div>
                    <p className="font-sans font-semibold text-xs text-ink">{d.name}</p>
                    <p className="text-[11px] text-muted">{d.city}, {d.country}</p>
                  </div>
                  <span className="text-[10px] uppercase font-semibold text-accent">Link</span>
                </button>
              ))}
            </div>

            <div className="mt-4 pt-3 border-t border-border flex justify-end">
              <button
                onClick={() => setShowLinkModal(false)}
                className="px-3 py-1.5 rounded-lg border border-border text-xs text-muted"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card text-ink border border-border rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in zoom-in-95">
            <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center mb-3">
              <Trash2 className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg mb-1">Delete this diary page?</h3>
            <p className="text-xs text-muted mb-5 leading-relaxed">
              Are you sure you want to permanently delete this page? Pinned polaroids and sticky notes on this page will be removed.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-2 border border-border rounded-xl text-xs font-semibold text-muted hover:bg-chip-hover"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeletePage}
                className="flex-1 py-2 bg-red-600 text-white rounded-xl text-xs font-semibold hover:bg-red-700 shadow"
              >
                Yes, Delete Page
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clear All Data Modal */}
      {showClearAllModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card text-ink border border-border rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in zoom-in-95">
            <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mb-3">
              <RefreshCw className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg mb-1">Clear all sample data?</h3>
            <p className="text-xs text-muted mb-5 leading-relaxed">
              This will wipe all sample diary entries, destinations, and gallery polaroids, leaving you with an entirely fresh, blank scrapbook ready for your own journaling.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setShowClearAllModal(false)}
                className="flex-1 py-2 border border-border rounded-xl text-xs font-semibold text-muted hover:bg-chip-hover"
              >
                Cancel
              </button>
              <button
                onClick={confirmClearAll}
                className="flex-1 py-2 bg-ink text-card rounded-xl text-xs font-semibold hover:bg-ink/90 shadow"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Privacy Setting Modal */}
      {showPrivacyModal && currentEntry && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card text-ink border border-border rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-border/70 mb-4">
              <div className="flex items-center gap-2">
                <Lock className="w-5 h-5 text-accent" />
                <h3 className="font-serif font-bold text-lg text-ink">Page Privacy</h3>
              </div>
              <button
                onClick={() => setShowPrivacyModal(false)}
                className="p-1 hover:bg-chip-hover rounded-full text-muted"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted mb-4 leading-relaxed">
              Control who can see this diary page. Private pages are protected by your vault passkey and hidden from visitors.
            </p>

            <div className="space-y-2.5">
              <button
                onClick={() => {
                  updateDiaryEntry(currentEntry.id, { privacy: "private" });
                  setShowPrivacyModal(false);
                  showToast("Privacy set to Private (Vault passkey protected)");
                }}
                className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                  currentEntry.privacy === "private"
                    ? "bg-highlight/50 border-accent shadow-xs"
                    : "border-border hover:bg-paper"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-ink/10 flex items-center justify-center text-accent shrink-0 mt-0.5">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-sans font-bold text-xs text-ink">Private (Vault Protected)</p>
                    <p className="text-[11px] text-muted leading-tight mt-0.5">
                      Only unlocked with your owner passkey/PIN. Never returned to visitors or public search.
                    </p>
                  </div>
                </div>
                {currentEntry.privacy === "private" && (
                  <Check className="w-4 h-4 text-accent shrink-0 ml-2" />
                )}
              </button>

              <button
                onClick={() => {
                  updateDiaryEntry(currentEntry.id, { privacy: "groups" });
                  setShowPrivacyModal(false);
                  showToast("Privacy set to Audience Groups");
                }}
                className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                  currentEntry.privacy === "groups"
                    ? "bg-highlight/50 border-accent shadow-xs"
                    : "border-border hover:bg-paper"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 shrink-0 mt-0.5">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-sans font-bold text-xs text-ink">Audience Groups</p>
                    <p className="text-[11px] text-muted leading-tight mt-0.5">
                      Visible only to signed-in followers in your selected audience groups (e.g. Close Friends).
                    </p>
                  </div>
                </div>
                {currentEntry.privacy === "groups" && (
                  <Check className="w-4 h-4 text-accent shrink-0 ml-2" />
                )}
              </button>

              <button
                onClick={() => {
                  updateDiaryEntry(currentEntry.id, { privacy: "public" });
                  setShowPrivacyModal(false);
                  showToast("Privacy set to Public (Visible on profile)");
                }}
                className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                  currentEntry.privacy === "public"
                    ? "bg-highlight/50 border-accent shadow-xs"
                    : "border-border hover:bg-paper"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 shrink-0 mt-0.5">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="font-sans font-bold text-xs text-ink">Public</p>
                    <p className="text-[11px] text-muted leading-tight mt-0.5">
                      Visible to all visitors on your public profile (/u/ap) and sitemaps.
                    </p>
                  </div>
                </div>
                {currentEntry.privacy === "public" && (
                  <Check className="w-4 h-4 text-accent shrink-0 ml-2" />
                )}
              </button>
            </div>

            <div className="mt-5 pt-3 border-t border-border flex justify-end">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="px-4 py-2 bg-ink text-card rounded-xl text-xs font-semibold hover:bg-ink/90 shadow"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card text-ink border border-border rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in zoom-in-95">
            <h3 className="font-serif font-semibold text-lg mb-1">Share This Diary Page</h3>
            <p className="text-xs text-muted mb-4">
              Create a standalone share link. Opens as one book page with its pinned polaroids.
            </p>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-paper rounded-lg border border-border/70">
                <p className="font-medium text-ink">Standalone Share Link</p>
                <p className="text-muted text-[11px]">Does not expose other book pages or the main site.</p>
              </div>

              <button
                onClick={() => {
                  if (currentEntry) {
                    createShareLink({
                      scope: "entry",
                      targetId: currentEntry.id,
                      targetTitle: currentEntry.title || "Diary Page",
                    });
                    setShowShareModal(false);
                  }
                }}
                className="w-full py-2 bg-ink text-card rounded-lg font-medium hover:bg-ink/90 transition-colors"
              >
                Create Share Link
              </button>

              <button
                onClick={() => setShowShareModal(false)}
                className="w-full py-2 border border-border rounded-lg text-muted hover:bg-chip-hover"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
