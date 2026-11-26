"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "./Header";
import { useApp } from "@/lib/context";
import { canViewerAccessItem } from "@/lib/privacy";
import { 
  Plus, 
  Share2, 
  Calendar, 
  MapPin, 
  BookOpen, 
  Check, 
  ChevronRight, 
  Sparkles,
  X,
  Upload,
  Trash2
} from "lucide-react";
import { GalleryMediaItem } from "@/lib/types";

interface DestinationPageProps {
  destinationId?: string;
}

export function DestinationPage({ destinationId = "dest_palolem" }: DestinationPageProps) {
  const router = useRouter();
  const { 
    destinations, 
    galleryMedia, 
    entries, 
    viewerContext, 
    addGalleryMedia, 
    deleteGalleryMedia,
    addDiaryEntry,
    deleteDestination,
    createShareLink, 
    showToast 
  } = useApp();

  const [activeVisit, setActiveVisit] = useState("Dec 2025 visit");
  const [showAddMediaModal, setShowAddMediaModal] = useState(false);
  const [showAddEntryModal, setShowAddEntryModal] = useState(false);
  const [newMediaTitle, setNewMediaTitle] = useState("");
  const [newMediaNote, setNewMediaNote] = useState("");
  const [newEntrySnippet, setNewEntrySnippet] = useState("");

  // Share Panel Settings (Mockup Page 1 & 2)
  const [shareScope, setShareScope] = useState("Whole place");
  const [shareAccess, setShareAccess] = useState("Passkey link");
  const [shareExpires, setShareExpires] = useState("In 7 days");
  const [shareDownloads, setShareDownloads] = useState("View only");
  const [shareShowNotes, setShareShowNotes] = useState("On");
  const [shareIncludeDiary, setShareIncludeDiary] = useState("Off");

  const destination = destinations.find((d) => d.id === destinationId) || destinations[0];

  // Dynamic polaroids for this place
  const destinationMedia = galleryMedia.filter(
    (m) => m.placeId === destination?.id || (m.placeName && destination?.name && m.placeName.toLowerCase().includes(destination.name.toLowerCase()))
  );

  const fallbackPolaroids: GalleryMediaItem[] = [
    {
      id: "palolem_pol_1",
      userId: "user_owner",
      title: "Last light",
      note: "We stayed till dark.",
      storageKey: "linear-gradient(180deg, #f78d65 0%, #f4625b 45%, #4a4060 100%)",
      kind: "photo",
      polaroidStyle: "classic",
      privacy: "public",
      width: 400,
      height: 420,
      favourite: true,
      tilt: -1.2,
    },
    {
      id: "palolem_pol_2",
      userId: "user_owner",
      title: "Dolphin hour",
      note: "Three of them!",
      storageKey: "linear-gradient(180deg, #5fb4db 0%, #357ca6 50%, #204b6b 100%)",
      kind: "video",
      polaroidStyle: "classic",
      privacy: "public",
      width: 400,
      height: 420,
      favourite: true,
      tilt: 1.4,
    },
    {
      id: "palolem_pol_3",
      userId: "user_owner",
      title: "Dawn walk",
      note: "Cold sand, warm sky.",
      storageKey: "linear-gradient(180deg, #fcd3b6 0%, #e8a2bb 50%, #768ebf 100%)",
      kind: "photo",
      polaroidStyle: "classic",
      privacy: "public",
      width: 400,
      height: 420,
      favourite: false,
      tilt: -0.8,
    },
    {
      id: "palolem_pol_4",
      userId: "user_owner",
      title: "Fish thali",
      note: "Order it twice.",
      storageKey: "linear-gradient(180deg, #de975b 0%, #aa5f2d 60%, #683615 100%)",
      kind: "photo",
      polaroidStyle: "classic",
      privacy: "public",
      width: 400,
      height: 420,
      favourite: false,
      tilt: 1.8,
    },
  ];

  const currentPolaroids = destinationMedia.length > 0 ? destinationMedia : fallbackPolaroids;

  // Linked diary entries
  const linkedEntries = entries.filter((e) =>
    e.travelStamp?.destinationId === destination?.id || (e.travelStamp && destination?.name && e.travelStamp.placeName.toLowerCase().includes(destination.name.toLowerCase()))
  );

  const handleCreateShareLink = () => {
    if (!destination) return;
    createShareLink({
      scope: "place",
      targetId: destination.id,
      targetTitle: destination.name,
      access: shareAccess === "Passkey link" ? "passkey" : "link",
      expiresIn: shareExpires,
      allowDownload: shareDownloads === "Allow saving",
      showNotes: shareShowNotes === "On",
      includeLinkedEntries: shareIncludeDiary === "On",
    });
  };

  const handleDeleteDestination = () => {
    if (!destination) return;
    if (confirm(`Delete destination "${destination.name}"?`)) {
      deleteDestination(destination.id);
      router.push("/gallery");
      showToast(`Destination ${destination.name} deleted.`);
    }
  };

  if (!destination) {
    return (
      <div className="min-h-screen pb-24 font-sans text-ink">
        <Header />
        <main className="max-w-4xl mx-auto px-6 pt-16 text-center">
          <p className="font-serif text-3xl font-bold">Destination Not Found</p>
          <Link href="/gallery" className="mt-4 inline-block px-5 py-2 bg-ink text-card rounded-full text-xs font-semibold">
            Back to Gallery
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Header with Breadcrumbs on Right (Mockup: Asia / India / Goa / Palolem Beach) */}
      <Header />

      <main className="max-w-7xl mx-auto px-6 pt-2">
        {/* Breadcrumb banner on right (matches mockup) */}
        <div className="flex justify-end mb-4 text-xs font-sans text-muted">
          <span>{destination.continent || "Asia"}</span>
          <span className="mx-1.5">/</span>
          <span>{destination.country || "India"}</span>
          <span className="mx-1.5">/</span>
          <span>{destination.city || "Goa"}</span>
          <span className="mx-1.5">/</span>
          <span className="font-semibold text-ink">{destination.name}</span>
        </div>

        {/* 3-Column Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT: Index Tree Card (matches Mockup Page 1) */}
          <div className="lg:col-span-2 bg-card border border-border/80 rounded-2xl p-5 shadow-sm text-sm font-sans">
            <h3 className="font-serif font-bold text-lg text-ink mb-3">Index</h3>
            
            <div className="space-y-1 text-xs">
              <div className="font-semibold text-ink">Asia</div>
              <div className="pl-3 space-y-1 border-l border-border/60 ml-1 mt-1">
                <div className="font-medium text-ink">India</div>
                <div className="pl-3 space-y-1 border-l border-border/60 ml-1">
                  <div className="text-muted hover:text-ink cursor-pointer">Jaipur</div>
                  <div className="text-muted hover:text-ink cursor-pointer">Goa</div>
                  <div className="pl-2 space-y-1">
                    <div className="bg-highlight text-ink font-semibold px-2 py-1 rounded shadow-sm">
                      {destination.name}
                    </div>
                    <div className="text-muted hover:text-ink cursor-pointer px-2 py-0.5">
                      Anjuna
                    </div>
                  </div>
                  <div className="text-muted hover:text-ink cursor-pointer">Manali</div>
                </div>

                <div className="font-medium text-ink pt-1">Japan</div>
                <div className="pl-3 space-y-1 border-l border-border/60 ml-1">
                  <div className="text-muted hover:text-ink cursor-pointer">Kyoto</div>
                </div>
              </div>
            </div>
          </div>

          {/* CENTER: Banner, Visits, Actions, Polaroids, Linked Diary Strip */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* 220px Cover Banner (Sunset gradient with glowing sun circle) */}
            <div
              className="w-full h-56 rounded-2xl relative overflow-hidden shadow-md p-8 flex flex-col justify-end"
              style={{
                background: destination.coverGradient || "linear-gradient(135deg, #f78d65 0%, #f4625b 45%, #605175 100%)",
              }}
            >
              {/* Glowing Sun circle (matches mockup) */}
              <div className="absolute top-6 right-16 w-16 h-16 rounded-full bg-[#fde8a0]/90 shadow-[0_0_40px_rgba(253,232,160,0.8)]" />

              {/* Subtitle in Caveat */}
              <p className="font-handwriting font-medium text-2xl text-white/90 drop-shadow">
                {destination.city}, {destination.country}
              </p>

              {/* Title in Fraunces 56px */}
              <h1 className="font-serif font-semibold text-4xl sm:text-[50px] text-white leading-tight drop-shadow tracking-tight">
                {destination.name}
              </h1>
            </div>

            {/* Visit Chips & Action Buttons Row (matches Mockup Page 1) */}
            <div className="flex items-center justify-between flex-wrap gap-3">
              {/* Visit chips */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveVisit("Dec 2025 visit")}
                  className={`px-4 py-2 rounded-full text-xs font-sans font-medium transition-colors ${
                    activeVisit === "Dec 2025 visit"
                      ? "bg-ink text-card font-semibold"
                      : "bg-card border border-border text-ink hover:bg-chip-hover"
                  }`}
                >
                  Dec 2025 visit
                </button>
                <button
                  onClick={() => setActiveVisit("Mar 2023 visit")}
                  className={`px-4 py-2 rounded-full text-xs font-sans font-medium transition-colors ${
                    activeVisit === "Mar 2023 visit"
                      ? "bg-ink text-card font-semibold"
                      : "bg-card border border-border text-ink hover:bg-chip-hover"
                  }`}
                >
                  Mar 2023 visit
                </button>
              </div>

              {/* Action buttons (Add media, Add diary entry, Share this place) */}
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setShowAddMediaModal(true)}
                  className="px-4 py-2 rounded-full text-xs font-sans font-medium bg-card border border-border text-ink hover:bg-chip-hover transition-colors shadow-sm"
                >
                  Add media
                </button>

                <button
                  onClick={() => setShowAddEntryModal(true)}
                  className="px-4 py-2 rounded-full text-xs font-sans font-medium bg-card border border-border text-ink hover:bg-chip-hover transition-colors shadow-sm"
                >
                  Add diary entry
                </button>

                <button
                  onClick={() => {
                    const el = document.getElementById("share-panel");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="px-4 py-2 rounded-full text-xs font-sans font-medium bg-[#f6d9b8] border border-accent/40 text-ink hover:bg-highlight transition-colors shadow-sm"
                >
                  Share this place
                </button>

                {viewerContext.isOwner && (
                  <button
                    onClick={handleDeleteDestination}
                    className="p-2 border border-red-200 text-red-600 rounded-full hover:bg-red-50 transition-colors"
                    title="Delete destination"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Row of Polaroids */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              {currentPolaroids.map((item) => (
                <div
                  key={item.id}
                  className="bg-card p-2.5 pb-3.5 rounded shadow-polaroid border border-border/60 transition-all hover:scale-105 select-none text-left relative group"
                  style={{ transform: `rotate(${item.tilt || 0}deg)` }}
                >
                  {/* Tape */}
                  <div className="w-14 h-4 bg-tape mx-auto -mt-4 mb-2 shadow-sm rounded-sm" />

                  {/* Owner delete button on hover */}
                  {viewerContext.isOwner && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteGalleryMedia(item.id);
                      }}
                      className="absolute -top-1.5 -right-1.5 z-20 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow"
                      title="Delete polaroid"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}

                  {/* Media */}
                  <div
                    className="w-full aspect-square rounded-sm overflow-hidden relative"
                    style={{ background: item.storageKey }}
                  />

                  {/* Caption */}
                  <div className="pt-2 px-0.5">
                    <h4 className="font-handwriting font-bold text-[20px] text-ink leading-tight">
                      {item.title}
                    </h4>
                    <p className="font-handwriting font-medium text-[16px] text-muted leading-tight mt-0.5">
                      {item.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* "Diary from this trip" Section */}
            <div className="pt-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif font-semibold text-xl text-ink">
                    Diary from this trip
                  </h3>
                  <p className="text-xs text-muted font-sans mt-0.5">
                    Pages linked to this visit. Open one to see its travel tag.
                  </p>
                </div>
                <button
                  onClick={() => setShowAddEntryModal(true)}
                  className="text-xs font-semibold text-accent hover:underline"
                >
                  + Link new page
                </button>
              </div>

              {/* Strip of Notebook Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-3">
                {linkedEntries.length > 0 ? (
                  linkedEntries.map((e) => (
                    <Link
                      key={e.id}
                      href="/diary"
                      className="bg-card ruled-paper border border-border/80 rounded-xl p-3.5 shadow-sm hover:shadow-md transition-all group block text-left"
                    >
                      <h4 className="font-handwriting font-bold text-xl text-ink">
                        {e.formattedDate ? e.formattedDate.split(",")[0] : e.date}
                      </h4>
                      <p className="font-handwriting font-medium text-[17px] text-[#2f3a52] leading-snug mt-1 line-clamp-2">
                        {e.body}
                      </p>
                    </Link>
                  ))
                ) : (
                  <>
                    <Link
                      href="/diary"
                      className="bg-card ruled-paper border border-border/80 rounded-xl p-3.5 shadow-sm hover:shadow-md transition-all group block text-left"
                    >
                      <h4 className="font-handwriting font-bold text-xl text-ink">
                        11 Dec
                      </h4>
                      <p className="font-handwriting font-medium text-[17px] text-[#2f3a52] leading-snug mt-1">
                        Arrived late. First look at the beach...
                      </p>
                    </Link>

                    <Link
                      href="/diary"
                      className="bg-card ruled-paper border border-border/80 rounded-xl p-3.5 shadow-sm hover:shadow-md transition-all group block text-left"
                    >
                      <h4 className="font-handwriting font-bold text-xl text-ink">
                        13 Dec
                      </h4>
                      <p className="font-handwriting font-medium text-[17px] text-[#2f3a52] leading-snug mt-1">
                        Beach cafe all afternoon, wrote postcards...
                      </p>
                    </Link>

                    <Link
                      href="/diary"
                      className="bg-card ruled-paper border border-border/80 rounded-xl p-3.5 shadow-sm hover:shadow-md transition-all group block text-left"
                    >
                      <h4 className="font-handwriting font-bold text-xl text-ink">
                        14 Dec
                      </h4>
                      <p className="font-handwriting font-medium text-[17px] text-[#2f3a52] leading-snug mt-1">
                        Walked in the dark. Three dolphins!
                      </p>
                    </Link>
                  </>
                )}
              </div>
            </div>

          </div>

          {/* RIGHT: "Share Palolem Beach" Panel */}
          <div
            id="share-panel"
            className="lg:col-span-3 bg-card border border-border/80 rounded-2xl p-5 shadow-sm font-sans text-xs text-ink space-y-4"
          >
            <div>
              <h3 className="font-serif font-bold text-lg text-ink">
                Share {destination.name}
              </h3>
              <p className="text-muted text-[11px] mt-0.5">
                {currentPolaroids.length} photos and videos · Dec 2025
              </p>
            </div>

            {/* Form settings rows */}
            <div className="space-y-3 divide-y divide-border/40">
              <div className="pt-2 flex items-center justify-between">
                <span className="text-muted">Share</span>
                <span className="font-medium text-ink">{shareScope}</span>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-muted">Access</span>
                <span className="font-medium text-accent cursor-pointer hover:underline">
                  {shareAccess}
                </span>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-muted">Expires</span>
                <span className="font-medium text-accent cursor-pointer hover:underline">
                  {shareExpires}
                </span>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-muted">Downloads</span>
                <span className="font-medium text-accent cursor-pointer hover:underline">
                  {shareDownloads}
                </span>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-muted">Show my notes</span>
                <button
                  onClick={() => setShareShowNotes(shareShowNotes === "On" ? "Off" : "On")}
                  className={`font-semibold ${shareShowNotes === "On" ? "text-accent" : "text-muted"}`}
                >
                  {shareShowNotes}
                </button>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-muted">Include linked diary entries</span>
                <button
                  onClick={() => setShareIncludeDiary(shareIncludeDiary === "On" ? "Off" : "On")}
                  className={`font-semibold ${shareIncludeDiary === "On" ? "text-accent" : "text-muted"}`}
                >
                  {shareIncludeDiary}
                </button>
              </div>
            </div>

            {/* Create share link button */}
            <button
              onClick={handleCreateShareLink}
              className="w-full py-3 bg-ink text-card rounded-xl font-medium text-xs hover:bg-ink/90 transition-all shadow mt-2"
            >
              Create share link
            </button>

            <p className="text-[11px] text-muted leading-relaxed pt-1 border-t border-border/40">
              Sharing this place does not share your diary pages unless you switch on "Include linked diary entries".
            </p>
          </div>

        </div>
      </main>

      {/* Add Media Modal */}
      {showAddMediaModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in zoom-in-95">
            <h3 className="font-serif font-semibold text-lg text-ink mb-1">Add Media to {destination.name}</h3>
            <p className="text-xs text-muted mb-4">Upload or create a new polaroid photo for this visit.</p>

            <div className="space-y-3 text-xs font-sans">
              <div>
                <label className="block text-muted mb-1">Title</label>
                <input
                  type="text"
                  placeholder="e.g. Sunset drink"
                  value={newMediaTitle}
                  onChange={(e) => setNewMediaTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-paper border border-border rounded-lg text-ink font-handwriting text-xl focus:border-accent outline-none"
                />
              </div>

              <div>
                <label className="block text-muted mb-1">Written Note</label>
                <input
                  type="text"
                  placeholder="e.g. Listening to acoustic guitar."
                  value={newMediaNote}
                  onChange={(e) => setNewMediaNote(e.target.value)}
                  className="w-full px-3 py-2 bg-paper border border-border rounded-lg text-muted font-handwriting text-xl focus:border-accent outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowAddMediaModal(false)}
                  className="px-3 py-1.5 border border-border rounded-lg text-muted"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    addGalleryMedia({
                      title: newMediaTitle || "Beach Moment",
                      note: newMediaNote || "",
                      placeName: destination.name.toUpperCase(),
                      dateLabel: "DEC 2025",
                      visitId: "visit_dec_2025",
                      placeId: destination.id,
                      storageKey: "linear-gradient(180deg, #f78d65 0%, #f4625b 45%, #4a4060 100%)",
                    });
                    setShowAddMediaModal(false);
                    showToast("Polaroid added to destination!");
                  }}
                  className="px-4 py-1.5 bg-ink text-card rounded-lg font-medium"
                >
                  Add Polaroid
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Diary Entry Modal */}
      {showAddEntryModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in zoom-in-95">
            <h3 className="font-serif font-semibold text-lg text-ink mb-1">Add Diary Entry for this Visit</h3>
            <p className="text-xs text-muted mb-4">Write a page linked to {destination.name} with a travel stamp.</p>

            <div className="space-y-3 text-xs font-sans">
              <div>
                <label className="block text-muted mb-1">Diary Entry Snippet</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Morning swim in the warm Arabian sea..."
                  value={newEntrySnippet}
                  onChange={(e) => setNewEntrySnippet(e.target.value)}
                  className="w-full px-3 py-2 bg-paper border border-border rounded-lg text-ink font-handwriting text-xl focus:border-accent outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowAddEntryModal(false)}
                  className="px-3 py-1.5 border border-border rounded-lg text-muted"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    addDiaryEntry({
                      title: `${destination.name} Journal`,
                      body: newEntrySnippet || "Morning walk along the shore...",
                      travelStamp: {
                        placeName: destination.name.toUpperCase(),
                        region: `${destination.city.toUpperCase()} · DEC 2025`,
                        dateLabel: "DEC 2025",
                        destinationId: destination.id,
                      },
                    });
                    setShowAddEntryModal(false);
                    showToast("New diary entry linked to this trip!");
                  }}
                  className="px-4 py-1.5 bg-ink text-card rounded-lg font-medium"
                >
                  Save & Link
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
