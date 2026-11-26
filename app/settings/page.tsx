"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Header } from "@/components/Header";
import { useApp } from "@/lib/context";
import { 
  Shield, 
  Key, 
  Download, 
  Trash2, 
  Clock, 
  Smartphone, 
  Check, 
  AlertTriangle,
  LogOut,
  ExternalLink
} from "lucide-react";
import JSZip from "jszip";

export default function SettingsPage() {
  const { 
    user, 
    updateUser, 
    autoLockMinutes, 
    setAutoLockMinutes, 
    entries, 
    destinations, 
    galleryMedia,
    clearAllSampleData,
    resetToMockData,
    showToast 
  } = useApp();

  const [handleInput, setHandleInput] = useState(user.handle);
  const [showRecoveryKey, setShowRecoveryKey] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleExportData = async () => {
    setIsExporting(true);
    showToast("Preparing data export zip...");

    try {
      const zip = new JSZip();
      
      const exportJson = {
        exportedAt: new Date().toISOString(),
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          handle: user.handle,
        },
        entries,
        destinations,
        galleryMedia,
      };

      zip.file("wanderbook-export.json", JSON.stringify(exportJson, null, 2));
      zip.file("README.txt", "Wanderbook Personal Archive\nContains your full diary entries and vacation memories.");

      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wanderbook-backup-${new Date().toISOString().split("T")[0]}.zip`;
      a.click();
      URL.revokeObjectURL(url);

      showToast("Data export downloaded successfully!");
    } catch (err) {
      showToast("Failed to export data.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen pb-24 font-sans text-ink">
      <Header />

      <main className="max-w-4xl mx-auto px-6 pt-6 text-left">
        <p className="font-handwriting text-accent text-2xl font-medium">account & security</p>
        <h1 className="font-serif font-semibold text-4xl text-ink tracking-tight mt-1">
          Account Settings
        </h1>
        <p className="text-muted text-sm mt-1 mb-8">
          Manage your Google-linked account, vault passkeys, data recovery, and exports.
        </p>

        <div className="space-y-6">
          {/* Google Account Card (Section 2A) */}
          <div className="bg-card border border-border/80 rounded-2xl p-6 shadow-sm">
            <h2 className="font-serif font-bold text-xl text-ink mb-1">Google Identity</h2>
            <p className="text-xs text-muted mb-4">
              Identified by Google's permanent sub ID. No separate password is ever stored.
            </p>

            <div className="space-y-3 max-w-md text-xs font-sans">
              <div className="flex items-center justify-between p-3 bg-paper rounded-xl border border-border/60">
                <span className="text-muted">Connected Account</span>
                <span className="font-medium text-ink">{user.email}</span>
              </div>

              <div>
                <label className="block text-ink font-medium mb-1">Public Handle (/u/handle)</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted font-mono">@</span>
                    <input
                      type="text"
                      value={handleInput}
                      onChange={(e) => setHandleInput(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 bg-paper border border-border rounded-lg text-xs font-mono focus:border-accent outline-none"
                    />
                  </div>
                  <button
                    onClick={() => updateUser({ handle: handleInput })}
                    className="px-4 py-2 bg-ink text-card rounded-lg font-medium hover:bg-ink/90 text-xs"
                  >
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Vault Security & Recovery Key (Section 2A & 9) */}
          <div className="bg-card border border-border/80 rounded-2xl p-6 shadow-sm">
            <h2 className="font-serif font-bold text-xl text-ink mb-1">Vault Passkey & Recovery</h2>
            <p className="text-xs text-muted mb-4">
              Private entries are protected by your vault key. Lost device passkeys can be restored via your recovery key or portable PIN.
            </p>

            <div className="space-y-4 max-w-md text-xs font-sans">
              <div className="p-3 bg-paper rounded-xl border border-border/60 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-ink">Auto-Lock Inactivity Timer</p>
                  <p className="text-[11px] text-muted">Locks private items when inactive</p>
                </div>
                <select
                  value={autoLockMinutes}
                  onChange={(e) => setAutoLockMinutes(Number(e.target.value))}
                  className="bg-card border border-border rounded-lg px-2.5 py-1 font-medium text-ink"
                >
                  <option value={5}>5 minutes</option>
                  <option value={15}>15 minutes</option>
                  <option value={30}>30 minutes</option>
                  <option value={60}>1 hour</option>
                </select>
              </div>

              <div className="p-4 bg-paper rounded-xl border border-border/60">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-ink">Master Recovery Key</p>
                    <p className="text-[11px] text-muted">Keep this in a safe place</p>
                  </div>
                  <button
                    onClick={() => setShowRecoveryKey(!showRecoveryKey)}
                    className="px-3 py-1 bg-card border border-border rounded-lg text-xs font-medium text-ink hover:bg-chip-hover"
                  >
                    {showRecoveryKey ? "Hide Key" : "Reveal Key"}
                  </button>
                </div>

                {showRecoveryKey && (
                  <div className="mt-3 p-3 bg-card rounded-lg border border-border font-mono text-xs font-bold text-accent select-all">
                    RECOVER-WAND-2025-DIARY-KEY-9842
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sample Data Management */}
          <div className="bg-card border border-border/80 rounded-2xl p-6 shadow-sm">
            <h2 className="font-serif font-bold text-xl text-ink mb-1">Scrapbook Data Management</h2>
            <p className="text-xs text-muted mb-4">
              Clear preloaded mock entries and vacation polaroids to start completely fresh with your own empty diary and gallery.
            </p>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={() => {
                  if (confirm("Delete all sample diary entries and vacation memories to start completely blank?")) {
                    clearAllSampleData();
                  }
                }}
                className="flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white rounded-full text-xs font-semibold hover:bg-red-700 transition-all shadow-sm"
              >
                <Trash2 className="w-4 h-4" />
                <span>Clear All Sample Data (Start Fresh)</span>
              </button>

              <button
                onClick={resetToMockData}
                className="flex items-center gap-2 px-5 py-2.5 border border-border bg-card rounded-full text-xs font-semibold hover:bg-chip-hover transition-colors text-ink shadow-sm"
              >
                <span>Restore Sample Data</span>
              </button>
            </div>
          </div>

          {/* Data Export & Account Deletion */}
          <div className="bg-card border border-border/80 rounded-2xl p-6 shadow-sm">
            <h2 className="font-serif font-bold text-xl text-ink mb-1">Data Ownership & Portability</h2>
            <p className="text-xs text-muted mb-4">
              Download your full scrapbook archive or manage your session.
            </p>

            <div className="flex items-center gap-3 flex-wrap">
              <button
                onClick={handleExportData}
                disabled={isExporting}
                className="flex items-center gap-2 px-5 py-2.5 bg-ink text-card rounded-full text-xs font-semibold hover:bg-ink/90 transition-all shadow-sm"
              >
                <Download className="w-4 h-4 text-accent" />
                <span>{isExporting ? "Exporting Archive..." : "Export Full Archive (ZIP)"}</span>
              </button>

              <Link
                href="/sign-in"
                className="flex items-center gap-2 px-5 py-2.5 border border-border bg-card rounded-full text-xs font-semibold hover:bg-chip-hover transition-colors text-ink shadow-sm"
              >
                <LogOut className="w-4 h-4 text-muted" />
                <span>Sign Out of All Devices</span>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

