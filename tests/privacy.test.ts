import { describe, it, expect } from "vitest";
import { canViewerAccessItem, computeProfileStats } from "../lib/privacy";
import { ViewerContext } from "../lib/types";

describe("Wanderbook Privacy & Viewer Visibility Rules", () => {
  const ownerUnlocked: ViewerContext = {
    userId: "user_owner",
    isOwner: true,
    isUnlocked: { diary: true, gallery: true },
    isFollower: false,
    audienceGroupIds: [],
  };

  const ownerLocked: ViewerContext = {
    userId: "user_owner",
    isOwner: true,
    isUnlocked: { diary: false, gallery: false },
    isFollower: false,
    audienceGroupIds: [],
  };

  const followerCloseFriend: ViewerContext = {
    userId: "follower_maya",
    isOwner: false,
    isUnlocked: { diary: false, gallery: false },
    isFollower: true,
    audienceGroupIds: ["aud_close_friends"],
  };

  const visitor: ViewerContext = {
    isOwner: false,
    isUnlocked: { diary: false, gallery: false },
    isFollower: false,
    audienceGroupIds: [],
  };

  it("Section 9B Worked Example: 100 Private, 15 Public, 5 Close friends", () => {
    // Generate the exact 120 entries from the prompt
    const entries: Array<{
      id: string;
      privacy: "private" | "public" | "groups";
      audienceGroupIds?: string[];
      date: string;
      body: string;
    }> = [];

    // 100 Private
    for (let i = 0; i < 100; i++) {
      entries.push({
        id: `private_${i}`,
        privacy: "private",
        date: "2025-12-14",
        body: "Private reflection",
      });
    }

    // 15 Public
    for (let i = 0; i < 15; i++) {
      entries.push({
        id: `public_${i}`,
        privacy: "public",
        date: "2025-12-14",
        body: "Public story",
      });
    }

    // 5 shared with 'Close friends'
    for (let i = 0; i < 5; i++) {
      entries.push({
        id: `group_${i}`,
        privacy: "groups",
        audienceGroupIds: ["aud_close_friends"],
        date: "2025-12-14",
        body: "Story for close friends",
      });
    }

    // Destinations and media empty for this test
    const destinations: any[] = [];
    const mediaItems: any[] = [];

    // 1. Owner (unlocked) sees 120
    const ownerStats = computeProfileStats({
      entries,
      destinations,
      mediaItems,
      viewer: ownerUnlocked,
    });
    expect(ownerStats.entriesCount).toBe(120);

    // 2. Member of 'Close friends' sees 20 (15 public + 5 group)
    const followerStats = computeProfileStats({
      entries,
      destinations,
      mediaItems,
      viewer: followerCloseFriend,
    });
    expect(followerStats.entriesCount).toBe(20);

    // 3. Visitor sees 15 (15 public only)
    const visitorStats = computeProfileStats({
      entries,
      destinations,
      mediaItems,
      viewer: visitor,
    });
    expect(visitorStats.entriesCount).toBe(15);

    // 4. Owner (locked) sees 20 (15 public + 5 group, no hint of 100 private)
    const lockedStats = computeProfileStats({
      entries,
      destinations,
      mediaItems,
      viewer: ownerLocked,
    });
    expect(lockedStats.entriesCount).toBe(20);
  });

  it("Never reveals streak, word count, or mood statistics to non-owners", () => {
    const entries = [
      { id: "e1", privacy: "public" as const, date: "2025-12-14", body: "Hello world sample entry", mood: "joyful" },
    ];

    const visitorStats = computeProfileStats({
      entries,
      destinations: [],
      mediaItems: [],
      viewer: visitor,
    });

    expect(visitorStats.writingStreak).toBeNull();
    expect(visitorStats.wordCountThisYear).toBeNull();
    expect(visitorStats.isOwner).toBe(false);

    const ownerStats = computeProfileStats({
      entries,
      destinations: [],
      mediaItems: [],
      viewer: ownerUnlocked,
    });

    expect(ownerStats.writingStreak).toBeGreaterThanOrEqual(0);
    expect(ownerStats.wordCountThisYear).toBeGreaterThan(0);
    expect(ownerStats.isOwner).toBe(true);
  });

  it("Container overlap rule: item hidden if container is inaccessible", () => {
    // Photo in a private destination
    const canAccessPhoto = canViewerAccessItem({
      itemPrivacy: "public",
      containerPrivacy: "private",
      viewer: visitor,
      vaultKind: "gallery",
    });
    expect(canAccessPhoto).toBe(false);

    // Photo in an audience-restricted destination
    const canAccessGroupDestPhoto = canViewerAccessItem({
      itemPrivacy: "public",
      containerPrivacy: "groups",
      containerAudienceGroupIds: ["aud_family"], // Maya is not in aud_family here
      viewer: followerCloseFriend, // only in aud_close_friends
      vaultKind: "gallery",
    });
    expect(canAccessGroupDestPhoto).toBe(false);
  });
});

