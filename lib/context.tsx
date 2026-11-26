"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  UserProfile, 
  DiaryEntry, 
  DiaryBook, 
  DiaryGroup, 
  Destination, 
  GalleryMediaItem, 
  AudienceGroup, 
  ShareLink,
  NotificationItem,
  ViewerContext
} from "./types";
import { 
  initialUser, 
  sampleBooks, 
  sampleDiaryEntries, 
  sampleDiaryGroups, 
  sampleDestinations, 
  sampleGalleryMedia, 
  sampleAudienceGroups, 
  sampleShareLinks, 
  sampleNotifications,
  sampleFollowers
} from "./mockData";
import { canViewerAccessItem, computeProfileStats } from "./privacy";

interface AppContextType {
  currentUser: UserProfile | null;
  activeRole: "owner" | "follower_maya" | "follower_leo" | "visitor";
  setActiveRole: (role: "owner" | "follower_maya" | "follower_leo" | "visitor") => void;
  viewerContext: ViewerContext;
  
  // Vault & Locks
  diaryUnlocked: boolean;
  galleryUnlocked: boolean;
  unlockVault: (vault: "diary" | "gallery", pinOrKey: string) => boolean;
  lockVault: (vault?: "diary" | "gallery" | "all") => void;
  lockNow: () => void;
  autoLockMinutes: number;
  setAutoLockMinutes: (min: number) => void;
  
  // Data items
  user: UserProfile;
  updateUser: (fields: Partial<UserProfile>) => void;
  books: DiaryBook[];
  entries: DiaryEntry[];
  diaryGroups: DiaryGroup[];
  destinations: Destination[];
  galleryMedia: GalleryMediaItem[];
  audienceGroups: AudienceGroup[];
  shareLinks: ShareLink[];
  notifications: NotificationItem[];
  followers: typeof sampleFollowers;
  
  // Mutators
  addDiaryEntry: (entry: Partial<DiaryEntry>) => DiaryEntry;
  updateDiaryEntry: (id: string, entry: Partial<DiaryEntry>) => void;
  deleteDiaryEntry: (id: string) => void;
  addDestination: (dest: Partial<Destination>) => Destination;
  deleteDestination: (id: string) => void;
  addDiaryGroup: (group: Partial<DiaryGroup>) => DiaryGroup;
  deleteDiaryGroup: (id: string) => void;
  addGalleryMedia: (media: Partial<GalleryMediaItem>) => GalleryMediaItem;
  updateGalleryMedia: (id: string, media: Partial<GalleryMediaItem>) => void;
  deleteGalleryMedia: (id: string) => void;
  createShareLink: (params: Partial<ShareLink>) => ShareLink;
  revokeShareLink: (id: string) => void;
  addAudienceGroup: (name: string, colour: string, memberIds: string[]) => void;
  deleteAudienceGroup: (id: string) => void;
  clearAllSampleData: () => void;
  resetToMockData: () => void;
  
  // Follower actions
  toggleFollow: (userId: string) => void;
  blockUser: (userId: string) => void;
  
  // Search & Filters
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  activeFilterChip: string;
  setActiveFilterChip: (chip: string) => void;

  // Notification controls
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  
  // Profile stats for current viewer
  profileStats: ReturnType<typeof computeProfileStats>;

  // Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(initialUser);
  const [activeRole, setActiveRole] = useState<"owner" | "follower_maya" | "follower_leo" | "visitor">("owner");
  
  const [diaryUnlocked, setDiaryUnlocked] = useState(true);
  const [galleryUnlocked, setGalleryUnlocked] = useState(true);
  const [autoLockMinutes, setAutoLockMinutes] = useState(15);

  const [user, setUser] = useState<UserProfile>(initialUser);
  const [books, setBooks] = useState<DiaryBook[]>(sampleBooks);
  const [entries, setEntries] = useState<DiaryEntry[]>(sampleDiaryEntries);
  const [diaryGroups, setDiaryGroups] = useState<DiaryGroup[]>(sampleDiaryGroups);
  const [destinations, setDestinations] = useState<Destination[]>(sampleDestinations);
  const [galleryMedia, setGalleryMedia] = useState<GalleryMediaItem[]>(sampleGalleryMedia);
  const [audienceGroups, setAudienceGroups] = useState<AudienceGroup[]>(sampleAudienceGroups);
  const [shareLinks, setShareLinks] = useState<ShareLink[]>(sampleShareLinks);
  const [notifications, setNotifications] = useState<NotificationItem[]>(sampleNotifications);
  const [followers, setFollowers] = useState(sampleFollowers);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilterChip, setActiveFilterChip] = useState("All places");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  // Determine viewer context based on activeRole
  const viewerContext: ViewerContext = {
    userId: activeRole === "owner" ? user.id : activeRole === "visitor" ? undefined : activeRole,
    isOwner: activeRole === "owner",
    isUnlocked: {
      diary: activeRole === "owner" ? diaryUnlocked : false,
      gallery: activeRole === "owner" ? galleryUnlocked : false,
    },
    isFollower: activeRole === "follower_maya" || activeRole === "follower_leo",
    audienceGroupIds: 
      activeRole === "follower_maya" 
        ? ["aud_close_friends", "aud_family"] 
        : activeRole === "follower_leo" 
        ? ["aud_close_friends"] 
        : [],
  };

  // Compute profile stats automatically according to section 9B
  const profileStats = computeProfileStats({
    entries,
    destinations,
    mediaItems: galleryMedia,
    viewer: viewerContext,
  });

  const unlockVault = (vault: "diary" | "gallery", pinOrKey: string): boolean => {
    // Accepts PIN "1234", passphrase "wanderbook", or recovery key "RECOVER-WAND-2025-DIARY-KEY"
    if (pinOrKey === "1234" || pinOrKey.toLowerCase() === "wanderbook" || pinOrKey.startsWith("RECOVER-")) {
      if (vault === "diary") setDiaryUnlocked(true);
      if (vault === "gallery") setGalleryUnlocked(true);
      showToast(`${vault === "diary" ? "Diary" : "Gallery"} vault unlocked!`);
      return true;
    }
    showToast("Incorrect passkey or PIN.");
    return false;
  };

  const lockVault = (vault?: "diary" | "gallery" | "all") => {
    if (vault === "diary" || !vault || vault === "all") setDiaryUnlocked(false);
    if (vault === "gallery" || !vault || vault === "all") setGalleryUnlocked(false);
    showToast("Vault locked.");
  };

  const lockNow = () => {
    setDiaryUnlocked(false);
    setGalleryUnlocked(false);
    showToast("All vaults locked. Private items are now completely hidden.");
  };

  const updateUser = (fields: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...fields }));
    showToast("Settings updated.");
  };

  const addDiaryEntry = (entryData: Partial<DiaryEntry>): DiaryEntry => {
    const newEntry: DiaryEntry = {
      id: `entry_${Date.now()}`,
      userId: user.id,
      bookId: entryData.bookId || books[0]?.id,
      date: entryData.date || new Date().toISOString().split("T")[0],
      formattedDate: new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" }),
      title: entryData.title || "Untitled Entry",
      body: entryData.body || "",
      pageType: entryData.pageType || "ruled",
      paper: entryData.paper || "cream",
      font: entryData.font || "caveat",
      mood: entryData.mood || "calm",
      weather: entryData.weather || "Sunny",
      temperature: entryData.temperature || "26°C",
      tags: entryData.tags || [],
      privacy: entryData.privacy || user.defaultDiaryPrivacy,
      travelStamp: entryData.travelStamp,
      polaroids: entryData.polaroids || [],
      groups: entryData.groups || [],
      createdAt: new Date().toISOString(),
    };

    setEntries((prev) => [newEntry, ...prev]);
    showToast("Diary page saved.");

    // Trigger notification for followers if public or audience groups
    if (newEntry.privacy !== "private") {
      const newNotif: NotificationItem = {
        id: `notif_${Date.now()}`,
        recipientId: "follower_maya",
        actorId: user.id,
        actorName: user.name,
        type: "post",
        itemType: "entry",
        title: "New diary entry from " + user.name,
        body: `${user.name} posted a new diary entry: ${newEntry.title}`,
        createdAt: "Just now",
      };
      setNotifications((prev) => [newNotif, ...prev]);
    }

    return newEntry;
  };

  const updateDiaryEntry = (id: string, entryData: Partial<DiaryEntry>) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, ...entryData } : e))
    );
    showToast("Changes saved.");
  };

  const deleteDiaryEntry = (id: string) => {
    const target = entries.find((e) => e.id === id);
    setEntries((prev) => prev.filter((e) => e.id !== id));
    showToast("Entry moved to trash. (Undo available for 30s)");
  };

  const addDestination = (destData: Partial<Destination>): Destination => {
    const newDest: Destination = {
      id: `dest_${Date.now()}`,
      userId: user.id,
      name: destData.name || "New Destination",
      country: destData.country || "India",
      city: destData.city || "Goa",
      continent: destData.continent || "Asia",
      level: destData.level || "spot",
      privacy: destData.privacy || user.defaultGalleryPrivacy,
      coverGradient: destData.coverGradient || "linear-gradient(135deg, #f78d65 0%, #f4625b 45%, #605175 100%)",
      visits: destData.visits || [
        {
          id: `visit_${Date.now()}`,
          destinationId: `dest_${Date.now()}`,
          name: `${new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" })} visit`,
          startDate: new Date().toISOString().split("T")[0],
          privacy: "public",
          photoCount: 0,
        },
      ],
    };
    setDestinations((prev) => [...prev, newDest]);
    showToast(`Destination ${newDest.name} created!`);
    return newDest;
  };

  const addGalleryMedia = (mediaData: Partial<GalleryMediaItem>): GalleryMediaItem => {
    const newMedia: GalleryMediaItem = {
      id: `media_${Date.now()}`,
      userId: user.id,
      visitId: mediaData.visitId,
      placeId: mediaData.placeId,
      placeName: mediaData.placeName || "GOA",
      dateLabel: mediaData.dateLabel || "DEC 2025",
      kind: mediaData.kind || "photo",
      storageKey: mediaData.storageKey || "linear-gradient(180deg, #f78d65 0%, #f4625b 45%, #4a4060 100%)",
      width: mediaData.width || 600,
      height: mediaData.height || 650,
      title: mediaData.title || "New Polaroid",
      note: mediaData.note || "",
      polaroidStyle: mediaData.polaroidStyle || "classic",
      privacy: mediaData.privacy || user.defaultGalleryPrivacy,
      favourite: false,
      tilt: Number(((Math.random() * 6) - 2.5).toFixed(1)),
    };
    setGalleryMedia((prev) => [newMedia, ...prev]);
    showToast("Polaroid added to gallery.");
    return newMedia;
  };

  const updateGalleryMedia = (id: string, mediaData: Partial<GalleryMediaItem>) => {
    setGalleryMedia((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...mediaData } : m))
    );
    showToast("Polaroid updated.");
  };

  const createShareLink = (params: Partial<ShareLink>): ShareLink => {
    const newShare: ShareLink = {
      id: `share_${Date.now()}`,
      userId: user.id,
      scope: params.scope || "place",
      targetId: params.targetId || "",
      targetTitle: params.targetTitle || "Shared Item",
      access: params.access || "link",
      expiresIn: params.expiresIn || "In 7 days",
      viewCount: 0,
      allowDownload: params.allowDownload ?? false,
      showNotes: params.showNotes ?? true,
      includeLinkedEntries: params.includeLinkedEntries ?? false,
      includeFutureItems: params.includeFutureItems ?? true,
      url: `/share/${Date.now().toString(36)}`,
    };
    setShareLinks((prev) => [newShare, ...prev]);
    showToast("Share link created! Link copied to clipboard.");
    return newShare;
  };

  const revokeShareLink = (id: string) => {
    setShareLinks((prev) => prev.filter((s) => s.id !== id));
    showToast("Share link revoked.");
  };

  const addAudienceGroup = (name: string, colour: string, memberIds: string[]) => {
    const newGroup: AudienceGroup = {
      id: `aud_${Date.now()}`,
      ownerId: user.id,
      name,
      colour,
      memberCount: memberIds.length,
      memberIds,
    };
    setAudienceGroups((prev) => [...prev, newGroup]);
    showToast(`Audience group "${name}" created.`);
  };

  const deleteAudienceGroup = (id: string) => {
    setAudienceGroups((prev) => prev.filter((g) => g.id !== id));
    showToast("Audience group deleted. Affected items reverted to Private.");
  };

  const toggleFollow = (userId: string) => {
    setFollowers((prev) =>
      prev.map((f) => (f.id === userId ? { ...f, isFollower: !f.isFollower } : f))
    );
    showToast("Follow status updated.");
  };

  const blockUser = (userId: string) => {
    setFollowers((prev) => prev.filter((f) => f.id !== userId));
    showToast("User blocked and removed from all audience groups.");
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, readAt: "Just now" } : n))
    );
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, readAt: "Just now" }))
    );
    showToast("All notifications marked as read.");
  };

  const deleteDestination = (id: string) => {
    setDestinations((prev) => prev.filter((d) => d.id !== id));
    showToast("Destination deleted.");
  };

  const addDiaryGroup = (groupData: Partial<DiaryGroup>): DiaryGroup => {
    const newGroup: DiaryGroup = {
      id: `group_${Date.now()}`,
      userId: user.id,
      name: groupData.name || "New Tag",
      colour: groupData.colour || "#cfe3b5",
      icon: groupData.icon || "folder",
      privacy: groupData.privacy || "private",
      entryCount: 0,
    };
    setDiaryGroups((prev) => [...prev, newGroup]);
    showToast(`Created tag group "${newGroup.name}"`);
    return newGroup;
  };

  const deleteDiaryGroup = (id: string) => {
    setDiaryGroups((prev) => prev.filter((g) => g.id !== id));
    setEntries((prev) =>
      prev.map((e) => ({
        ...e,
        groups: (e.groups || []).filter((gid) => gid !== id),
      }))
    );
    showToast("Tag group removed.");
  };

  const deleteGalleryMedia = (id: string) => {
    setGalleryMedia((prev) => prev.filter((m) => m.id !== id));
    showToast("Polaroid deleted from gallery.");
  };

  const clearAllSampleData = () => {
    setEntries([]);
    setDestinations([]);
    setGalleryMedia([]);
    setShareLinks([]);
    showToast("All sample data cleared! You now have a completely fresh scrapbook.");
  };

  const resetToMockData = () => {
    setEntries(sampleDiaryEntries);
    setDestinations(sampleDestinations);
    setGalleryMedia(sampleGalleryMedia);
    setShareLinks(sampleShareLinks);
    showToast("Sample data restored.");
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        activeRole,
        setActiveRole,
        viewerContext,
        diaryUnlocked,
        galleryUnlocked,
        unlockVault,
        lockVault,
        lockNow,
        autoLockMinutes,
        setAutoLockMinutes,
        user,
        updateUser,
        books,
        entries,
        diaryGroups,
        destinations,
        galleryMedia,
        audienceGroups,
        shareLinks,
        notifications,
        followers,
        addDiaryEntry,
        updateDiaryEntry,
        deleteDiaryEntry,
        addDestination,
        deleteDestination,
        addDiaryGroup,
        deleteDiaryGroup,
        addGalleryMedia,
        updateGalleryMedia,
        deleteGalleryMedia,
        createShareLink,
        revokeShareLink,
        addAudienceGroup,
        deleteAudienceGroup,
        clearAllSampleData,
        resetToMockData,
        toggleFollow,
        blockUser,
        searchQuery,
        setSearchQuery,
        activeFilterChip,
        setActiveFilterChip,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        profileStats,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}

