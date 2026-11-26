"use client";

import React, { useState } from "react";
import { Header } from "@/components/Header";
import { useApp } from "@/lib/context";
import { Users, UserMinus, ShieldBan, UserCheck, Search } from "lucide-react";

export default function FollowersPage() {
  const { followers, toggleFollow, blockUser, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<"followers" | "following">("followers");
  const [searchWord, setSearchWord] = useState("");

  const filtered = followers.filter((f) =>
    f.name.toLowerCase().includes(searchWord.toLowerCase()) ||
    f.handle.toLowerCase().includes(searchWord.toLowerCase())
  );

  return (
    <div className="min-h-screen pb-24 font-sans text-ink">
      <Header />

      <main className="max-w-3xl mx-auto px-6 pt-6 text-left">
        <p className="font-handwriting text-accent text-2xl font-medium">community & followers</p>
        <h1 className="font-serif font-semibold text-4xl text-ink tracking-tight mt-1">
          Followers & Following
        </h1>
        <p className="text-muted text-sm mt-1 mb-6">
          Followers can receive notifications and be added to custom audience groups.
        </p>

        {/* Tab Buttons */}
        <div className="flex items-center gap-3 border-b border-border/60 pb-3 mb-6">
          <button
            onClick={() => setActiveTab("followers")}
            className={`font-serif text-lg font-bold pb-1 transition-colors ${
              activeTab === "followers"
                ? "text-ink border-b-2 border-accent"
                : "text-muted hover:text-ink"
            }`}
          >
            Followers ({followers.filter(f => f.isFollower).length})
          </button>
          <button
            onClick={() => setActiveTab("following")}
            className={`font-serif text-lg font-bold pb-1 transition-colors ${
              activeTab === "following"
                ? "text-ink border-b-2 border-accent"
                : "text-muted hover:text-ink"
            }`}
          >
            Following (2)
          </button>
        </div>

        {/* Search Input */}
        <div className="relative mb-4">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="text"
            placeholder="Search by name or handle..."
            value={searchWord}
            onChange={(e) => setSearchWord(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-card border border-border rounded-xl text-xs focus:border-accent outline-none"
          />
        </div>

        {/* List of Users */}
        <div className="space-y-3">
          {filtered.map((user) => (
            <div
              key={user.id}
              className="bg-card border border-border/80 rounded-2xl p-4 shadow-xs flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-highlight border border-border flex items-center justify-center font-serif font-bold text-accent">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-semibold text-sm text-ink">{user.name}</h4>
                  <p className="text-xs text-muted">@{user.handle}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleFollow(user.id)}
                  className="px-3 py-1.5 border border-border rounded-lg text-xs font-medium text-ink hover:bg-chip-hover transition-colors"
                >
                  {user.isFollower ? "Remove" : "Follow"}
                </button>
                <button
                  onClick={() => blockUser(user.id)}
                  className="p-1.5 border border-border rounded-lg text-muted hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Block user"
                >
                  <ShieldBan className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

