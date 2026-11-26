"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  Search, 
  Lock, 
  Unlock, 
  ShieldAlert, 
  User, 
  Bell, 
  Share2, 
  BookOpen, 
  Image as ImageIcon, 
  MapPin, 
  FolderTree, 
  Users, 
  SlidersHorizontal,
  ChevronDown,
  LogOut,
  Eye
} from "lucide-react";
import { useApp } from "@/lib/context";

interface HeaderProps {
  isDeskMode?: boolean;
}

export function Header({ isDeskMode = false }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { 
    activeRole, 
    setActiveRole, 
    diaryUnlocked, 
    galleryUnlocked, 
    unlockVault, 
    lockVault, 
    lockNow,
    searchQuery,
    setSearchQuery,
    notifications,
    showToast
  } = useApp();

  const [showLockModal, setShowLockModal] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [selectedVaultToUnlock, setSelectedVaultToUnlock] = useState<"diary" | "gallery">("diary");
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  const unreadNotifs = notifications.filter(n => !n.readAt).length;

  const isDiaryActive = pathname.startsWith("/diary") || pathname === "/";
  const isGalleryActive = pathname.startsWith("/gallery") || pathname.startsWith("/destinations");
  const isMapActive = pathname.startsWith("/map");
  const isIndexActive = pathname.startsWith("/index");
  const isSharedActive = pathname.startsWith("/shared");

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = unlockVault(selectedVaultToUnlock, pinInput);
    if (success) {
      setPinInput("");
      setShowLockModal(false);
    }
  };

  return (
    <>
      <header
        className={`w-full px-6 py-4 flex items-center justify-between transition-colors z-40 relative ${
          isDeskMode ? "text-desk-text" : "text-ink"
        }`}
      >
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-8">
          <Link
            href="/gallery"
            className="font-serif font-semibold text-[28px] tracking-tight hover:opacity-90 transition-opacity"
          >
            Wanderbook
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-[15px] font-sans font-medium">
            <Link
              href="/diary"
              className={`relative py-1 transition-colors hover:text-accent ${
                isDiaryActive
                  ? isDeskMode ? "text-desk-accent font-semibold" : "text-ink font-semibold"
                  : isDeskMode ? "text-desk-text/80" : "text-ink/80"
              }`}
            >
              Diary
              {isDiaryActive && (
                <span
                  className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full ${
                    isDeskMode ? "bg-desk-accent" : "bg-accent"
                  }`}
                />
              )}
            </Link>

            <Link
              href="/gallery"
              className={`relative py-1 transition-colors hover:text-accent ${
                isGalleryActive
                  ? "text-ink font-semibold"
                  : isDeskMode ? "text-desk-text/80" : "text-ink/80"
              }`}
            >
              Gallery
              {isGalleryActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent rounded-full" />
              )}
            </Link>

            <Link
              href="/map"
              className={`relative py-1 transition-colors hover:text-accent ${
                isMapActive
                  ? "text-ink font-semibold"
                  : isDeskMode ? "text-desk-text/80" : "text-ink/80"
              }`}
            >
              Map
              {isMapActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent rounded-full" />
              )}
            </Link>

            <Link
              href="/index-browser"
              className={`relative py-1 transition-colors hover:text-accent ${
                isIndexActive
                  ? "text-ink font-semibold"
                  : isDeskMode ? "text-desk-text/80" : "text-ink/80"
              }`}
            >
              Index
              {isIndexActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent rounded-full" />
              )}
            </Link>

            <Link
              href="/shared"
              className={`relative py-1 transition-colors hover:text-accent ${
                isSharedActive
                  ? "text-ink font-semibold"
                  : isDeskMode ? "text-desk-text/80" : "text-ink/80"
              }`}
            >
              Shared
              {isSharedActive && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent rounded-full" />
              )}
            </Link>
          </nav>
        </div>

        {/* Right: Search Pill, Lock Icon, Notifications & Role Switcher */}
        <div className="flex items-center gap-3">
          {/* Search Pill (matches mockups) */}
          <div className="relative hidden sm:block">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              placeholder="Search places, titles, notes"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") router.push("/search");
              }}
              className="pl-9 pr-4 py-2 bg-card/90 hover:bg-card border border-border/80 focus:border-accent rounded-full text-[13px] text-ink placeholder:text-muted/70 w-52 md:w-64 transition-all focus:w-72 shadow-sm outline-none"
            />
          </div>

          {/* Lock / Unlock Icon Button */}
          {activeRole === "owner" && (
            <div className="relative">
              {diaryUnlocked || galleryUnlocked ? (
                <button
                  onClick={() => lockNow()}
                  className="p-2 rounded-full border border-border/60 hover:bg-chip-hover transition-colors text-ink/80"
                  title="Lock now (Locks private items immediately)"
                  aria-label="Lock vaults now"
                >
                  <Unlock className="w-4 h-4 text-accent" />
                </button>
              ) : (
                <button
                  onClick={() => setShowLockModal(true)}
                  className="p-2 rounded-full border border-border/60 hover:bg-chip-hover transition-colors text-ink/80"
                  title="Unlock private vaults with passkey or PIN"
                  aria-label="Unlock vaults"
                >
                  <Lock className="w-4 h-4 text-ink" />
                </button>
              )}
            </div>
          )}

          {/* Notification Bell */}
          {activeRole !== "visitor" && (
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="p-2 rounded-full border border-border/60 hover:bg-chip-hover transition-colors text-ink relative"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadNotifs > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full animate-pulse" />
                )}
              </button>

              {/* Notification dropdown */}
              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-xl shadow-lg p-3 z-50 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between pb-2 border-b border-border/60">
                    <span className="font-serif font-semibold text-sm">Notifications</span>
                    <Link
                      href="/notifications"
                      onClick={() => setShowNotifMenu(false)}
                      className="text-[11px] text-accent font-medium hover:underline"
                    >
                      View all
                    </Link>
                  </div>
                  <div className="divide-y divide-border/40 max-h-64 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-muted py-4 text-center">No notifications</p>
                    ) : (
                      notifications.slice(0, 3).map((n) => (
                        <div key={n.id} className="py-2.5 text-xs">
                          <p className="font-semibold text-ink">{n.title}</p>
                          <p className="text-muted mt-0.5">{n.body}</p>
                          <span className="text-[10px] text-muted/60">{n.createdAt}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* User Role Switcher & Sign In Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowRoleDropdown(!showRoleDropdown)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-card border border-border rounded-full hover:bg-chip-hover transition-colors text-xs font-medium text-ink shadow-sm"
              aria-label="User account and view as mode"
            >
              <User className="w-3.5 h-3.5 text-accent" />
              <span>
                {activeRole === "owner"
                  ? "Ap (Owner)"
                  : activeRole === "follower_maya"
                  ? "Maya (Close Friend)"
                  : activeRole === "follower_leo"
                  ? "Leo (Friend)"
                  : "Visitor (Signed out)"}
              </span>
              <ChevronDown className="w-3 h-3 text-muted" />
            </button>

            {/* Role Switcher Menu */}
            {showRoleDropdown && (
              <div className="absolute right-0 mt-2 w-64 bg-card border border-border rounded-2xl shadow-xl p-3 z-50 text-xs">
                <div className="pb-2 mb-2 border-b border-border/60">
                  <p className="font-semibold text-ink">View As & Switch Persona</p>
                  <p className="text-[11px] text-muted">Test effective audience & privacy rules in real-time:</p>
                </div>

                <div className="space-y-1">
                  <button
                    onClick={() => {
                      setActiveRole("owner");
                      setShowRoleDropdown(false);
                      showToast("Switched to Owner account");
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between ${
                      activeRole === "owner" ? "bg-highlight text-ink font-semibold" : "hover:bg-chip-hover"
                    }`}
                  >
                    <span>Ap (Owner)</span>
                    <span className="text-[10px] text-muted">Full Access</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveRole("follower_maya");
                      setShowRoleDropdown(false);
                      showToast("Switched to Follower: Maya (in Close Friends)");
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between ${
                      activeRole === "follower_maya" ? "bg-highlight text-ink font-semibold" : "hover:bg-chip-hover"
                    }`}
                  >
                    <span>Maya Sen (Follower)</span>
                    <span className="text-[10px] text-muted">Audience: Close Friends</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveRole("follower_leo");
                      setShowRoleDropdown(false);
                      showToast("Switched to Follower: Leo");
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between ${
                      activeRole === "follower_leo" ? "bg-highlight text-ink font-semibold" : "hover:bg-chip-hover"
                    }`}
                  >
                    <span>Leo Brooks (Follower)</span>
                    <span className="text-[10px] text-muted">Audience: Close Friends</span>
                  </button>

                  <button
                    onClick={() => {
                      setActiveRole("visitor");
                      setShowRoleDropdown(false);
                      showToast("Switched to Signed-out Public Visitor");
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg flex items-center justify-between ${
                      activeRole === "visitor" ? "bg-highlight text-ink font-semibold" : "hover:bg-chip-hover"
                    }`}
                  >
                    <span>Public Visitor</span>
                    <span className="text-[10px] text-muted">Public only</span>
                  </button>
                </div>

                <div className="pt-2 mt-2 border-t border-border/60 space-y-1">
                  <Link
                    href="/dashboard"
                    onClick={() => setShowRoleDropdown(false)}
                    className="block px-2.5 py-1.5 rounded-lg hover:bg-chip-hover font-medium text-ink"
                  >
                    Owner Dashboard (/dashboard)
                  </Link>
                  <Link
                    href="/u/ap"
                    onClick={() => setShowRoleDropdown(false)}
                    className="block px-2.5 py-1.5 rounded-lg hover:bg-chip-hover font-medium text-ink"
                  >
                    Public Profile (/u/ap)
                  </Link>
                  <Link
                    href="/settings"
                    onClick={() => setShowRoleDropdown(false)}
                    className="block px-2.5 py-1.5 rounded-lg hover:bg-chip-hover font-medium text-ink"
                  >
                    Account Settings
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Unlock Passkey / PIN Modal */}
      {showLockModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in zoom-in-95">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-highlight flex items-center justify-center text-accent">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-semibold text-lg text-ink">Unlock Vault</h3>
                <p className="text-xs text-muted">Enter your portable PIN or Passkey</p>
              </div>
            </div>

            <p className="text-xs text-muted mb-4 bg-paper p-3 rounded-lg border border-border/60">
              Google sign-in restores your account. Your private diary and gallery still need your passkey, PIN or passphrase.
            </p>

            <form onSubmit={handleUnlockSubmit} className="space-y-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedVaultToUnlock("diary")}
                  className={`flex-1 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    selectedVaultToUnlock === "diary"
                      ? "bg-ink text-card border-ink"
                      : "bg-card border-border hover:bg-chip-hover text-ink"
                  }`}
                >
                  Diary Vault
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedVaultToUnlock("gallery")}
                  className={`flex-1 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                    selectedVaultToUnlock === "gallery"
                      ? "bg-ink text-card border-ink"
                      : "bg-card border-border hover:bg-chip-hover text-ink"
                  }`}
                >
                  Gallery Vault
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink mb-1">
                  PIN, Passphrase, or Recovery Key
                </label>
                <input
                  type="password"
                  placeholder="Enter PIN (e.g. 1234)"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  className="w-full px-3 py-2 bg-paper border border-border rounded-lg text-sm focus:border-accent outline-none font-mono"
                  autoFocus
                />
                <p className="text-[10px] text-muted/70 mt-1">Hint: Default test PIN is 1234</p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLockModal(false)}
                  className="px-3 py-1.5 rounded-lg border border-border text-xs text-muted hover:bg-chip-hover"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-ink text-card rounded-lg text-xs font-medium hover:bg-ink/90 transition-colors"
                >
                  Unlock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Bottom Tab Bar (under 700px) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border px-4 py-2 flex items-center justify-around z-40 text-xs font-medium">
        <Link
          href="/diary"
          className={`flex flex-col items-center gap-1 ${isDiaryActive ? "text-accent font-semibold" : "text-muted"}`}
        >
          <BookOpen className="w-5 h-5" />
          <span>Diary</span>
        </Link>
        <Link
          href="/gallery"
          className={`flex flex-col items-center gap-1 ${isGalleryActive ? "text-accent font-semibold" : "text-muted"}`}
        >
          <ImageIcon className="w-5 h-5" />
          <span>Gallery</span>
        </Link>
        <Link
          href="/map"
          className={`flex flex-col items-center gap-1 ${isMapActive ? "text-accent font-semibold" : "text-muted"}`}
        >
          <MapPin className="w-5 h-5" />
          <span>Map</span>
        </Link>
        <Link
          href="/index-browser"
          className={`flex flex-col items-center gap-1 ${isIndexActive ? "text-accent font-semibold" : "text-muted"}`}
        >
          <FolderTree className="w-5 h-5" />
          <span>Index</span>
        </Link>
        <Link
          href="/shared"
          className={`flex flex-col items-center gap-1 ${isSharedActive ? "text-accent font-semibold" : "text-muted"}`}
        >
          <Share2 className="w-5 h-5" />
          <span>Shared</span>
        </Link>
      </nav>
    </>
  );
}

