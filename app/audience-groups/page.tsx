"use client";

import React, { useState } from "react";
import { Header } from "@/components/Header";
import { useApp } from "@/lib/context";
import { Users, Plus, Trash2, Shield, Check, X, Sparkles } from "lucide-react";

export default function AudienceGroupsPage() {
  const { 
    audienceGroups, 
    followers, 
    addAudienceGroup, 
    deleteAudienceGroup, 
    showToast 
  } = useApp();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [selectedColour, setSelectedColour] = useState("#cfe3b5");
  const [selectedFollowerIds, setSelectedFollowerIds] = useState<string[]>([]);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const colours = ["#cfe3b5", "#f7c9a5", "#c9d6f2", "#fde68a", "#dccdb2"];

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    addAudienceGroup(newGroupName, selectedColour, selectedFollowerIds);
    setNewGroupName("");
    setSelectedFollowerIds([]);
    setShowCreateModal(false);
  };

  const toggleMemberSelection = (id: string) => {
    setSelectedFollowerIds((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen pb-24 font-sans text-ink">
      <Header />

      <main className="max-w-4xl mx-auto px-6 pt-6 text-left">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="font-handwriting text-accent text-2xl font-medium">privacy audiences</p>
            <h1 className="font-serif font-semibold text-4xl text-ink tracking-tight">
              Audience Groups
            </h1>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-ink text-card rounded-full text-xs font-semibold hover:bg-ink/90 transition-all shadow"
          >
            <Plus className="w-4 h-4 text-accent" />
            <span>New Audience Group</span>
          </button>
        </div>

        <p className="text-muted text-sm mb-8">
          Audience groups decide who can see your shared memories. Members are chosen only from your followers.
          Members never see the group name or other members.
        </p>

        {/* Audience Groups List */}
        <div className="space-y-4">
          {audienceGroups.map((group) => (
            <div
              key={group.id}
              className="bg-card border border-border/80 rounded-2xl p-6 shadow-sm flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg text-ink shadow-xs"
                  style={{ backgroundColor: group.colour }}
                >
                  <Users className="w-5 h-5 text-ink/80" />
                </div>

                <div>
                  <h3 className="font-serif font-bold text-xl text-ink">
                    {group.name}
                  </h3>
                  <p className="text-xs text-muted mt-0.5">
                    {group.memberCount} members selected from your followers
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setDeleteTargetId(group.id)}
                  className="p-2 border border-border rounded-xl text-muted hover:text-red-600 hover:bg-red-50 transition-colors"
                  title="Delete audience group"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Delete Confirmation Modal */}
        {deleteTargetId && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-in zoom-in-95">
              <h3 className="font-serif font-bold text-lg text-ink mb-2">Delete Audience Group?</h3>
              <p className="text-xs text-muted mb-4 leading-relaxed">
                Deleting this audience group removes this audience from every item. Items with no other audience will become <strong>Private</strong>.
              </p>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setDeleteTargetId(null)}
                  className="px-3 py-1.5 border border-border rounded-lg text-xs text-muted"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    deleteAudienceGroup(deleteTargetId);
                    setDeleteTargetId(null);
                  }}
                  className="px-4 py-1.5 bg-red-600 text-white rounded-lg text-xs font-semibold hover:bg-red-700"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Create Audience Group Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-2xl shadow-2xl p-6 max-w-md w-full animate-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-border/60">
                <h3 className="font-serif font-semibold text-xl text-ink">New Audience Group</h3>
                <button onClick={() => setShowCreateModal(false)} className="text-muted hover:text-ink">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateSubmit} className="space-y-4 mt-4 text-xs font-sans">
                <div>
                  <label className="block font-medium text-ink mb-1">Group Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Close Friends, Road Trip Buddies"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="w-full px-3 py-2 bg-paper border border-border rounded-lg text-sm text-ink focus:border-accent outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block font-medium text-ink mb-1.5">Group Colour Tab</label>
                  <div className="flex items-center gap-2">
                    {colours.map((c) => (
                      <button
                        type="button"
                        key={c}
                        onClick={() => setSelectedColour(c)}
                        className={`w-7 h-7 rounded-full border transition-all ${
                          selectedColour === c ? "ring-2 ring-accent scale-110" : ""
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-ink mb-1.5">
                    Select Members from Followers ({selectedFollowerIds.length} chosen)
                  </label>
                  <div className="border border-border rounded-xl max-h-48 overflow-y-auto divide-y divide-border/40 bg-paper">
                    {followers.map((f) => {
                      const isChosen = selectedFollowerIds.includes(f.id);
                      return (
                        <div
                          key={f.id}
                          onClick={() => toggleMemberSelection(f.id)}
                          className="p-2.5 flex items-center justify-between cursor-pointer hover:bg-chip-hover transition-colors"
                        >
                          <div>
                            <p className="font-semibold text-ink text-xs">{f.name}</p>
                            <p className="text-[10px] text-muted">@{f.handle}</p>
                          </div>
                          <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                            isChosen ? "bg-accent border-accent text-white" : "border-border bg-card"
                          }`}>
                            {isChosen && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-3 py-1.5 border border-border rounded-lg text-muted"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-ink text-card rounded-lg font-semibold hover:bg-ink/90"
                  >
                    Create Audience
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

