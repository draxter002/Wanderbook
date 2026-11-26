import { PrivacyLevel, ViewerContext } from "./types";

/**
 * Evaluates whether a viewer can see an item with a given privacy level and audience group IDs.
 * Also checks container privacy if applicable (overlap rule).
 */
export function canViewerAccessItem({
  itemPrivacy,
  itemAudienceGroupIds = [],
  containerPrivacy = "public",
  containerAudienceGroupIds = [],
  viewer,
  vaultKind,
}: {
  itemPrivacy: PrivacyLevel;
  itemAudienceGroupIds?: string[];
  containerPrivacy?: PrivacyLevel;
  containerAudienceGroupIds?: string[];
  viewer: ViewerContext;
  vaultKind: "diary" | "gallery";
}): boolean {
  // If owner is unlocked for this vault, owner sees everything
  if (viewer.isOwner && viewer.isUnlocked[vaultKind]) {
    return true;
  }

  // 1. Check container access first (if container is inaccessible, item is inaccessible)
  if (containerPrivacy === "private") {
    // If container is private and owner is not unlocked, nobody else can ever see it
    return false;
  }

  if (containerPrivacy === "groups") {
    if (!viewer.isFollower) return false;
    const hasContainerGroup = containerAudienceGroupIds.some((gid) =>
      viewer.audienceGroupIds.includes(gid)
    );
    if (!hasContainerGroup) return false;
  }

  // 2. Check item access
  if (itemPrivacy === "private") {
    // Only accessible if owner is unlocked
    return viewer.isOwner && viewer.isUnlocked[vaultKind];
  }

  if (itemPrivacy === "public") {
    return true;
  }

  if (itemPrivacy === "groups") {
    if (viewer.isOwner) return true; // Owner can view their own groups-shared items even when locked
    if (!viewer.isFollower) return false;
    return itemAudienceGroupIds.some((gid) =>
      viewer.audienceGroupIds.includes(gid)
    );
  }

  return false;
}

/**
 * Computes profile statistics for a specific viewer class based on what they can actually see.
 * Matches Worked Example in section 9B:
 * 100 Private, 15 Public, 5 'Close friends'
 * - Owner (unlocked): 120
 * - Member of 'Close friends': 20
 * - Visitor / Non-follower: 15
 */
export function computeProfileStats({
  entries,
  destinations,
  mediaItems,
  viewer,
}: {
  entries: Array<{
    id: string;
    privacy: PrivacyLevel;
    audienceGroupIds?: string[];
    date: string;
    body: string;
    mood?: string;
  }>;
  destinations: Array<{
    id: string;
    privacy: PrivacyLevel;
    audienceGroupIds?: string[];
    country: string;
    city: string;
    visits: Array<{
      id: string;
      privacy: PrivacyLevel;
      audienceGroupIds?: string[];
      startDate: string;
      endDate?: string;
    }>;
  }>;
  mediaItems: Array<{
    id: string;
    privacy: PrivacyLevel;
    audienceGroupIds?: string[];
    kind: "photo" | "video";
    visitId?: string;
  }>;
  viewer: ViewerContext;
}) {
  // Filter entries
  const visibleEntries = entries.filter((e) =>
    canViewerAccessItem({
      itemPrivacy: e.privacy,
      itemAudienceGroupIds: e.audienceGroupIds,
      viewer,
      vaultKind: "diary",
    })
  );

  // Filter destinations
  const visibleDestinations = destinations.filter((d) =>
    canViewerAccessItem({
      itemPrivacy: d.privacy,
      itemAudienceGroupIds: d.audienceGroupIds,
      viewer,
      vaultKind: "gallery",
    })
  );

  // Filter visits inside visible destinations
  const visibleVisits: Array<{
    id: string;
    destinationId: string;
    startDate: string;
    endDate?: string;
  }> = [];

  const visibleCountriesSet = new Set<string>();
  const visibleCitiesSet = new Set<string>();
  const travelDaysSet = new Set<string>();

  for (const dest of visibleDestinations) {
    if (dest.country && dest.country.trim()) visibleCountriesSet.add(dest.country.trim());
    if (dest.city && dest.city.trim()) visibleCitiesSet.add(dest.city.trim());

    for (const v of dest.visits) {
      const canAccessVisit = canViewerAccessItem({
        itemPrivacy: v.privacy,
        itemAudienceGroupIds: v.audienceGroupIds,
        containerPrivacy: dest.privacy,
        containerAudienceGroupIds: dest.audienceGroupIds,
        viewer,
        vaultKind: "gallery",
      });

      if (canAccessVisit) {
        visibleVisits.push({
          id: v.id,
          destinationId: dest.id,
          startDate: v.startDate,
          endDate: v.endDate,
        });

        // Compute distinct days travelled
        if (v.startDate) {
          travelDaysSet.add(v.startDate);
          if (v.endDate && v.endDate >= v.startDate) {
            const start = new Date(v.startDate);
            const end = new Date(v.endDate);
            const cur = new Date(start);
            while (cur <= end) {
              travelDaysSet.add(cur.toISOString().split("T")[0]);
              cur.setDate(cur.getDate() + 1);
            }
          }
        }
      }
    }
  }

  // Filter media items
  const visibleMedia = mediaItems.filter((m) =>
    canViewerAccessItem({
      itemPrivacy: m.privacy,
      itemAudienceGroupIds: m.audienceGroupIds,
      viewer,
      vaultKind: "gallery",
    })
  );

  const photoCount = visibleMedia.filter((m) => m.kind === "photo").length;
  const videoCount = visibleMedia.filter((m) => m.kind === "video").length;

  // Streak, word count and mood are OWNER ONLY
  let writingStreak = 0;
  let wordCountYear = 0;
  let entriesWritten = visibleEntries.length;

  if (viewer.isOwner) {
    // Calculate word count for owner
    for (const entry of visibleEntries) {
      const words = (entry.body || "").replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;
      wordCountYear += words;
    }
    // Writing streak
    writingStreak = calculateStreak(visibleEntries.map((e) => e.date));
  }

  return {
    entriesCount: visibleEntries.length,
    destinationsCount: visibleDestinations.length,
    tripsCount: visibleVisits.length,
    countriesCount: visibleCountriesSet.size,
    citiesCount: visibleCitiesSet.size,
    photosCount: photoCount,
    videosCount: videoCount,
    daysTravelled: travelDaysSet.size,
    // Owner only metrics:
    isOwner: viewer.isOwner,
    writingStreak: viewer.isOwner ? writingStreak : null,
    wordCountThisYear: viewer.isOwner ? wordCountYear : null,
  };
}

function calculateStreak(dates: string[]): number {
  if (!dates.length) return 0;
  const uniqueDates = Array.from(new Set(dates)).sort().reverse();
  const today = new Date().toISOString().split("T")[0];
  
  let streak = 0;
  let checkDate = new Date();
  
  // If no entry today, check if entry was yesterday
  const checkStr = checkDate.toISOString().split("T")[0];
  let idx = 0;
  if (!uniqueDates.includes(checkStr)) {
    checkDate.setDate(checkDate.getDate() - 1);
    const yestStr = checkDate.toISOString().split("T")[0];
    if (!uniqueDates.includes(yestStr)) {
      return 0;
    }
  }

  while (idx < uniqueDates.length) {
    const curStr = checkDate.toISOString().split("T")[0];
    if (uniqueDates.includes(curStr)) {
      streak++;
      checkDate.setDate(checkDate.getDate() - 1);
      idx++;
    } else {
      break;
    }
  }

  return streak;
}

