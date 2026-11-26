export type PrivacyLevel = "private" | "public" | "groups";

export type PageType = 
  | "ruled" 
  | "dotted" 
  | "grid" 
  | "postcard" 
  | "kraft" 
  | "letter" 
  | "sticky" 
  | "bujo" 
  | "vintage" 
  | "blank";

export type PolaroidStyle = 
  | "classic" 
  | "cream" 
  | "black" 
  | "instax" 
  | "film";

export type MoodType = "joyful" | "calm" | "low" | string;

export interface UserProfile {
  id: string;
  googleSub: string;
  email: string;
  handle: string;
  name: string;
  avatar?: string;
  publicSiteEnabled: boolean;
  approveFollowers: boolean;
  discoverable: boolean;
  ownerOnlyMode: boolean;
  showStatsOnProfile: boolean;
  showFollowerCounts: boolean;
  defaultDiaryPrivacy: PrivacyLevel;
  defaultGalleryPrivacy: PrivacyLevel;
}

export interface DiaryEntry {
  id: string;
  userId: string;
  bookId?: string;
  date: string; // YYYY-MM-DD
  formattedDate?: string; // Sunday, 14 December
  title?: string;
  body: string;
  pageType: PageType;
  paper: string;
  font: string;
  mood?: MoodType;
  weather?: string;
  temperature?: string;
  tags: string[];
  privacy: PrivacyLevel;
  pageLayout?: any;
  isDraft?: boolean;
  travelStamp?: {
    placeName: string;
    region: string;
    dateLabel: string;
    destinationId?: string;
  };
  polaroids?: EntryPolaroid[];
  stickyNotes?: StickyNoteItem[];
  groups?: string[]; // group IDs
  createdAt: string;
}

export interface StickyNoteItem {
  id: string;
  text: string;
  x: number;
  y: number;
  rotation: number;
  color?: string;
}

export interface EntryPolaroid {
  id: string;
  mediaId: string;
  title: string;
  note?: string;
  place?: string;
  date?: string;
  src: string;
  kind: "photo" | "video";
  videoUrl?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  zIndex: number;
  locked?: boolean;
  placedOnPage: boolean;
  polaroidStyle?: PolaroidStyle;
}

export interface GalleryMediaItem {
  id: string;
  userId: string;
  visitId?: string;
  placeId?: string;
  placeName?: string;
  dateLabel?: string;
  kind: "photo" | "video";
  storageKey: string;
  thumbKey?: string;
  posterKey?: string;
  width: number;
  height: number;
  duration?: number;
  takenAt?: string;
  title: string;
  note?: string;
  polaroidStyle: PolaroidStyle;
  privacy: PrivacyLevel;
  favourite: boolean;
  tilt?: number;
  videoUrl?: string;
  audienceGroupIds?: string[];
}

export interface Destination {
  id: string;
  userId: string;
  name: string; // "Palolem Beach"
  country: string; // "India"
  city: string; // "Goa"
  continent: string; // "Asia"
  level: "continent" | "country" | "city" | "spot";
  lat?: number;
  lng?: number;
  privacy: PrivacyLevel;
  coverGradient?: string;
  visits: DestinationVisit[];
  media?: GalleryMediaItem[];
  linkedEntries?: DiaryEntry[];
}

export interface DestinationVisit {
  id: string;
  destinationId: string;
  name: string; // "Dec 2025 visit"
  startDate: string;
  endDate?: string;
  coverMediaId?: string;
  privacy: PrivacyLevel;
  photoCount?: number;
}

export interface DiaryBook {
  id: string;
  userId: string;
  title: string; // "2025 Journal"
  coverStyle: "leather" | "floral" | "minimal" | "plain";
  privacy: PrivacyLevel;
  currentPage?: number;
  totalEntries?: number;
}

export interface DiaryGroup {
  id: string;
  userId: string;
  name: string; // "Goa Days", "Happy Memories", "Letters"
  colour: string; // #cfe3b5, #f7c9a5, #c9d6f2
  icon: string;
  cover?: string;
  privacy: PrivacyLevel;
  entryCount?: number;
}

export interface AudienceGroup {
  id: string;
  ownerId: string;
  name: string;
  colour: string;
  memberCount?: number;
  memberIds?: string[];
}

export interface ShareLink {
  id: string;
  userId: string;
  scope: "group" | "entry" | "place" | "album" | "media";
  targetId: string;
  targetTitle?: string;
  access: "link" | "passkey";
  passkeyHash?: string;
  expiresIn?: string; // "In 7 days"
  expiresAt?: string;
  maxViews?: number;
  viewCount: number;
  allowDownload: boolean;
  showNotes: boolean;
  includeLinkedEntries: boolean;
  includeFutureItems: boolean;
  revokedAt?: string;
  url?: string;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  actorId: string;
  actorName: string;
  actorAvatar?: string;
  type: "post" | "follow_request" | "follow_accept";
  itemType?: "entry" | "trip" | "media";
  itemId?: string;
  title: string;
  body: string;
  createdAt: string;
  readAt?: string;
}

export interface ViewerContext {
  userId?: string;
  isOwner: boolean;
  isUnlocked: {
    diary: boolean;
    gallery: boolean;
  };
  isFollower: boolean;
  audienceGroupIds: string[];
}

