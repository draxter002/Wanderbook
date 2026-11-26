"use client";

import React, { useState } from "react";
import { Play, Volume2, Lock, Heart, Share2, Sparkles, Trash2 } from "lucide-react";
import { GalleryMediaItem, PolaroidStyle } from "@/lib/types";

interface PolaroidProps {
  item: GalleryMediaItem;
  className?: string;
  onClick?: () => void;
  onDelete?: () => void;
  isPrivate?: boolean;
  showTape?: boolean;
}

export function Polaroid({
  item,
  className = "",
  onClick,
  onDelete,
  isPrivate = false,
  showTape = true,
}: PolaroidProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);

  // Deterministic tilt based on item id if not already defined
  const tilt = item.tilt ?? getSeededTilt(item.id);

  // Styling variants
  const styleClasses = {
    classic: "bg-[#fffdf8] text-[#3b2f26] border border-[#dccdb2]/40",
    cream: "bg-[#fbf5e8] text-[#3b2f26] border border-[#dccdb2]/60",
    black: "bg-[#241e1a] text-[#f4ecde] border border-[#3b2f26]",
    instax: "bg-[#fffefb] text-[#3b2f26] pb-8",
    film: "bg-[#1f1915] text-[#f4ecde] px-4 py-4",
  }[item.polaroidStyle || "classic"];

  return (
    <div
      className={`relative inline-block select-none transition-all duration-250 ease-out cursor-pointer group ${className}`}
      style={{
        transform: isHovered
          ? "rotate(0deg) translateY(-6px) scale(1.02)"
          : `rotate(${tilt}deg)`,
        boxShadow: isHovered
          ? "0 18px 30px rgba(59,47,38,0.28)"
          : "0 8px 18px rgba(59,47,38,0.20)",
        transition: "transform 250ms ease, box-shadow 250ms ease",
      }}
      onMouseEnter={() => {
        setIsHovered(true);
        if (item.kind === "video") setIsPlayingVideo(true);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        if (item.kind === "video") setIsPlayingVideo(false);
      }}
      onClick={() => {
        if (onClick) {
          onClick();
        } else {
          setIsFlipped(!isFlipped);
        }
      }}
      role="article"
      aria-label={`${item.title} polaroid photo`}
    >
      {/* Tape strip at top centre */}
      {showTape && (
        <div
          className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
          style={{
            width: "80px",
            height: "22px",
            background: isPrivate ? "var(--tape-alt)" : "var(--tape)",
            transform: `translateX(-50%) rotate(${((tilt * 1.5) % 3) - 1.5}deg)`,
            backdropFilter: "blur(2px)",
            boxShadow: "0 1px 3px rgba(59,47,38,0.15)",
          }}
        />
      )}

      {/* Delete button on hover for owner */}
      {onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            if (confirm(`Delete polaroid "${item.title}"?`)) {
              onDelete();
            }
          }}
          className="absolute -top-2 -right-2 z-30 w-7 h-7 rounded-full bg-red-600 text-white shadow-md flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-700"
          title="Delete polaroid"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Private unlocked corner ribbon */}
      {isPrivate && (
        <div 
          className="absolute top-2 right-2 z-20 bg-accent text-card text-[10px] font-sans font-medium px-2 py-0.5 rounded shadow flex items-center gap-1"
          title="Private (visible only to you because vault is unlocked)"
        >
          <Lock className="w-2.5 h-2.5" />
          <span>Private</span>
        </div>
      )}

      {/* Polaroid card frame */}
      <div
        className={`p-3 pb-4 rounded-[3px] transition-colors ${styleClasses}`}
        style={{ minWidth: "220px" }}
      >
        {/* Media Container */}
        <div className="relative overflow-hidden bg-[#e8dece] rounded-[2px] aspect-[4/3.8] flex items-center justify-center">
          {/* Gradient simulated photo or real image */}
          {item.storageKey.startsWith("linear-gradient") ? (
            <div
              className="w-full h-full"
              style={{ background: item.storageKey }}
            />
          ) : (
            <img
              src={item.storageKey}
              alt={item.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
          )}

          {/* Video play badge */}
          {item.kind === "video" && (
            <div className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm shadow flex items-center justify-center text-ink group-hover:scale-110 transition-transform">
              <Play className="w-4 h-4 fill-ink ml-0.5" />
            </div>
          )}

          {/* Subtle paper grain overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none opacity-60" />
        </div>

        {/* Caption strip below */}
        <div className="pt-2.5 px-0.5">
          <h3 className="font-handwriting font-bold text-[25px] leading-tight text-ink tracking-wide">
            {item.title}
          </h3>
          {item.note && (
            <p className="font-handwriting font-medium text-[19px] leading-snug text-muted mt-0.5">
              {item.note}
            </p>
          )}

          {/* Place and Date label */}
          {(item.placeName || item.dateLabel) && (
            <div className="mt-2 text-[11px] font-sans font-semibold tracking-wider text-muted/80 uppercase">
              {item.placeName && <span>{item.placeName}</span>}
              {item.placeName && item.dateLabel && <span> · </span>}
              {item.dateLabel && <span>{item.dateLabel}</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Generates a deterministic tilt between -2.5 and +3.5 degrees based on item ID
function getSeededTilt(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash << 5) - hash + id.charCodeAt(i);
    hash |= 0;
  }
  const normalized = (Math.abs(hash) % 600) / 100 - 2.5; // -2.5 to +3.5
  return Number(normalized.toFixed(1));
}
