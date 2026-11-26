const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Wanderbook database...");

  // 1. Create Owner User
  const owner = await prisma.user.upsert({
    where: { googleSub: "google_sub_108420942" },
    update: {},
    create: {
      id: "user_owner",
      googleSub: "google_sub_108420942",
      email: "ap@wanderbook.me",
      handle: "ap",
      name: "Ap",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      publicSiteEnabled: true,
      approveFollowers: false,
      discoverable: true,
      ownerOnlyMode: false,
      showStatsOnProfile: true,
      showFollowerCounts: true,
      defaultDiaryPrivacy: "private",
      defaultGalleryPrivacy: "public",
    },
  });

  // 2. Create Followers
  const followerMaya = await prisma.user.upsert({
    where: { googleSub: "sub_maya_123" },
    update: {},
    create: {
      id: "follower_maya",
      googleSub: "sub_maya_123",
      email: "maya@gmail.com",
      handle: "maya",
      name: "Maya Sen",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
      publicSiteEnabled: true,
    },
  });

  const followerLeo = await prisma.user.upsert({
    where: { googleSub: "sub_leo_456" },
    update: {},
    create: {
      id: "follower_leo",
      googleSub: "sub_leo_456",
      email: "leo@gmail.com",
      handle: "leo",
      name: "Leo Brooks",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      publicSiteEnabled: true,
    },
  });

  // Follow relationships
  await prisma.follow.upsert({
    where: { followerId_followeeId: { followerId: followerMaya.id, followeeId: owner.id } },
    update: {},
    create: { followerId: followerMaya.id, followeeId: owner.id, status: "active" },
  });

  await prisma.follow.upsert({
    where: { followerId_followeeId: { followerId: followerLeo.id, followeeId: owner.id } },
    update: {},
    create: { followerId: followerLeo.id, followeeId: owner.id, status: "active" },
  });

  // 3. Audience Groups
  const closeFriends = await prisma.audienceGroup.upsert({
    where: { id: "aud_close_friends" },
    update: {},
    create: {
      id: "aud_close_friends",
      ownerId: owner.id,
      name: "Close Friends",
      colour: "#cfe3b5",
    },
  });

  await prisma.audienceMember.upsert({
    where: { groupId_userId: { groupId: closeFriends.id, userId: followerMaya.id } },
    update: {},
    create: { groupId: closeFriends.id, userId: followerMaya.id },
  });

  await prisma.audienceMember.upsert({
    where: { groupId_userId: { groupId: closeFriends.id, userId: followerLeo.id } },
    update: {},
    create: { groupId: closeFriends.id, userId: followerLeo.id },
  });

  // 4. Books
  const book2025 = await prisma.book.upsert({
    where: { id: "book_2025" },
    update: {},
    create: {
      id: "book_2025",
      userId: owner.id,
      title: "2025 Journal",
      coverStyle: "leather",
      privacy: "private",
      order: 1,
    },
  });

  // 5. Diary Groups
  const groupGoa = await prisma.diaryGroup.upsert({
    where: { id: "group_goa_days" },
    update: {},
    create: {
      id: "group_goa_days",
      userId: owner.id,
      name: "Goa Days",
      colour: "#cfe3b5",
      icon: "sun",
      privacy: "private",
    },
  });

  const groupMemories = await prisma.diaryGroup.upsert({
    where: { id: "group_happy_memories" },
    update: {},
    create: {
      id: "group_happy_memories",
      userId: owner.id,
      name: "Happy Memories",
      colour: "#f7c9a5",
      icon: "heart",
      privacy: "private",
    },
  });

  const groupLetters = await prisma.diaryGroup.upsert({
    where: { id: "group_letters" },
    update: {},
    create: {
      id: "group_letters",
      userId: owner.id,
      name: "Letters",
      colour: "#c9d6f2",
      icon: "mail",
      privacy: "private",
    },
  });

  // 6. Places & Visits
  const continentAsia = await prisma.place.upsert({
    where: { id: "place_asia" },
    update: {},
    create: {
      id: "place_asia",
      userId: owner.id,
      name: "Asia",
      level: "continent",
      privacy: "public",
    },
  });

  const countryIndia = await prisma.place.upsert({
    where: { id: "place_india" },
    update: {},
    create: {
      id: "place_india",
      userId: owner.id,
      parentId: continentAsia.id,
      name: "India",
      level: "country",
      privacy: "public",
    },
  });

  const cityGoa = await prisma.place.upsert({
    where: { id: "place_goa" },
    update: {},
    create: {
      id: "place_goa",
      userId: owner.id,
      parentId: countryIndia.id,
      name: "Goa",
      level: "city",
      lat: 15.2993,
      lng: 74.124,
      privacy: "public",
    },
  });

  const spotPalolem = await prisma.place.upsert({
    where: { id: "dest_palolem" },
    update: {},
    create: {
      id: "dest_palolem",
      userId: owner.id,
      parentId: cityGoa.id,
      name: "Palolem Beach",
      level: "spot",
      lat: 15.0099,
      lng: 74.0232,
      privacy: "public",
    },
  });

  const visitDec2025 = await prisma.visit.upsert({
    where: { id: "visit_dec_2025" },
    update: {},
    create: {
      id: "visit_dec_2025",
      userId: owner.id,
      placeId: spotPalolem.id,
      name: "Dec 2025 visit",
      startDate: "2025-12-11",
      endDate: "2025-12-16",
      privacy: "public",
    },
  });

  const visitMar2023 = await prisma.visit.upsert({
    where: { id: "visit_mar_2023" },
    update: {},
    create: {
      id: "visit_mar_2023",
      userId: owner.id,
      placeId: spotPalolem.id,
      name: "Mar 2023 visit",
      startDate: "2023-03-04",
      endDate: "2023-03-10",
      privacy: "public",
    },
  });

  // Other destinations: Jaipur, Manali, Japan/Kyoto
  const spotAnjuna = await prisma.place.upsert({
    where: { id: "dest_anjuna" },
    update: {},
    create: {
      id: "dest_anjuna",
      userId: owner.id,
      parentId: cityGoa.id,
      name: "Anjuna",
      level: "spot",
      lat: 15.5833,
      lng: 73.7439,
      privacy: "public",
    },
  });

  const cityJaipur = await prisma.place.upsert({
    where: { id: "dest_jaipur" },
    update: {},
    create: {
      id: "dest_jaipur",
      userId: owner.id,
      parentId: countryIndia.id,
      name: "Jaipur",
      level: "city",
      lat: 26.9124,
      lng: 75.7873,
      privacy: "public",
    },
  });

  const cityManali = await prisma.place.upsert({
    where: { id: "dest_manali" },
    update: {},
    create: {
      id: "dest_manali",
      userId: owner.id,
      parentId: countryIndia.id,
      name: "Manali",
      level: "city",
      lat: 32.2432,
      lng: 77.1892,
      privacy: "public",
    },
  });

  const countryJapan = await prisma.place.upsert({
    where: { id: "place_japan" },
    update: {},
    create: {
      id: "place_japan",
      userId: owner.id,
      parentId: continentAsia.id,
      name: "Japan",
      level: "country",
      privacy: "public",
    },
  });

  const cityKyoto = await prisma.place.upsert({
    where: { id: "dest_kyoto" },
    update: {},
    create: {
      id: "dest_kyoto",
      userId: owner.id,
      parentId: countryJapan.id,
      name: "Kyoto",
      level: "city",
      lat: 35.0116,
      lng: 135.7681,
      privacy: "public",
    },
  });

  // 7. Media items matching the mockups
  const mediaItems = [
    {
      id: "media_palolem_sunset",
      userId: owner.id,
      visitId: visitDec2025.id,
      kind: "photo",
      storageKey: "linear-gradient(180deg, #f78d65 0%, #f4625b 45%, #4a4060 100%)",
      title: "Last light at Palolem",
      note: "We stayed until the sky went orange.",
      placeName: "GOA",
      polaroidStyle: "classic",
      privacy: "public",
      favourite: true,
    },
    {
      id: "media_palolem_boat",
      userId: owner.id,
      visitId: visitDec2025.id,
      kind: "video",
      storageKey: "linear-gradient(180deg, #5fb4db 0%, #357ca6 50%, #204b6b 100%)",
      title: "Boat ride, day 2",
      note: "Dolphins! Three of them.",
      placeName: "GOA",
      polaroidStyle: "classic",
      privacy: "public",
      favourite: true,
    },
    {
      id: "media_kyoto_ramen",
      userId: owner.id,
      kind: "photo",
      storageKey: "linear-gradient(180deg, #422d2b 0%, #281d1e 60%, #161011 100%)",
      title: "Ramen at midnight",
      note: "Hidden alley, six seats only.",
      placeName: "KYOTO",
      polaroidStyle: "classic",
      privacy: "public",
      favourite: false,
    },
    {
      id: "media_palolem_sunrise",
      userId: owner.id,
      visitId: visitDec2025.id,
      kind: "photo",
      storageKey: "linear-gradient(180deg, #fcd3b6 0%, #e8a2bb 50%, #768ebf 100%)",
      title: "Sunrise walk",
      note: "Nobody else on the beach.",
      placeName: "GOA",
      polaroidStyle: "classic",
      privacy: "public",
      favourite: true,
    },
    {
      id: "media_manali_chai",
      userId: owner.id,
      kind: "photo",
      storageKey: "linear-gradient(180deg, #9bbad3 0%, #688fa8 60%, #46687e 100%)",
      title: "Chai above the clouds",
      note: "Frozen fingers, best tea ever.",
      placeName: "MANALI",
      polaroidStyle: "classic",
      privacy: "public",
      favourite: true,
    },
    {
      id: "media_jaipur_amber",
      userId: owner.id,
      kind: "photo",
      storageKey: "linear-gradient(180deg, #db9c6d 0%, #ba7249 55%, #8c4e2e 100%)",
      title: "Amber Fort steps",
      note: "Too many stairs, worth every one.",
      placeName: "JAIPUR",
      polaroidStyle: "classic",
      privacy: "public",
      favourite: false,
    },
    {
      id: "media_fish_thali",
      userId: owner.id,
      visitId: visitDec2025.id,
      kind: "photo",
      storageKey: "linear-gradient(180deg, #de975b 0%, #aa5f2d 60%, #683615 100%)",
      title: "Fish thali",
      note: "Order it twice.",
      placeName: "GOA",
      polaroidStyle: "classic",
      privacy: "public",
      favourite: false,
    },
    {
      id: "media_dawn_walk",
      userId: owner.id,
      visitId: visitDec2025.id,
      kind: "photo",
      storageKey: "linear-gradient(180deg, #fcd3b6 0%, #e8a2bb 50%, #768ebf 100%)",
      title: "Dawn walk",
      note: "Cold sand, warm sky.",
      placeName: "GOA",
      polaroidStyle: "classic",
      privacy: "public",
      favourite: false,
    },
    {
      id: "media_dolphin_hour",
      userId: owner.id,
      visitId: visitDec2025.id,
      kind: "video",
      storageKey: "linear-gradient(180deg, #5fb4db 0%, #357ca6 50%, #204b6b 100%)",
      title: "Dolphin hour",
      note: "Three of them!",
      placeName: "GOA",
      polaroidStyle: "classic",
      privacy: "public",
      favourite: false,
    },
  ];

  for (const m of mediaItems) {
    await prisma.media.upsert({
      where: { id: m.id },
      update: {},
      create: m,
    });
  }

  // 8. Diary Entries
  const entry14 = await prisma.entry.upsert({
    where: { id: "entry_2025_12_14" },
    update: {},
    create: {
      id: "entry_2025_12_14",
      userId: owner.id,
      bookId: book2025.id,
      date: "2025-12-14",
      title: "Palolem Beach Day 4",
      body: `Woke up before the alarm and walked to the beach in the dark. The tide was far out and the sand was cold.
Fish thali for lunch, then a nap in the hammock that turned into two hours.
Evening boat ride. Three dolphins! Everybody screamed and then laughed for ten minutes.
Best day of the trip so far. Do not forget this one.`,
      pageType: "ruled",
      paper: "cream",
      font: "caveat",
      mood: "joyful",
      weather: "Sunny",
      temperature: "29°C",
      tags: JSON.stringify(["Goa Days", "Beach", "Dolphins", "Happy Memories"]),
      privacy: "private",
    },
  });

  const entry13 = await prisma.entry.upsert({
    where: { id: "entry_2025_12_13" },
    update: {},
    create: {
      id: "entry_2025_12_13",
      userId: owner.id,
      bookId: book2025.id,
      date: "2025-12-13",
      title: "Postcards from the shore",
      body: `Beach cafe all afternoon, wrote postcards that I will never post...`,
      pageType: "ruled",
      paper: "cream",
      font: "caveat",
      mood: "calm",
      weather: "Sunny",
      temperature: "30°C",
      tags: JSON.stringify(["Goa Days", "Postcards", "Calm"]),
      privacy: "private",
    },
  });

  const entry11 = await prisma.entry.upsert({
    where: { id: "entry_2025_12_11" },
    update: {},
    create: {
      id: "entry_2025_12_11",
      userId: owner.id,
      bookId: book2025.id,
      date: "2025-12-11",
      title: "First look at the beach",
      body: `Arrived late. First look at the beach made the bus ride worth it...`,
      pageType: "ruled",
      paper: "cream",
      font: "caveat",
      mood: "joyful",
      weather: "Warm breeze",
      temperature: "28°C",
      tags: JSON.stringify(["Goa Days", "Arrival"]),
      privacy: "private",
    },
  });

  const entryAug2 = await prisma.entry.upsert({
    where: { id: "entry_2025_08_02" },
    update: {},
    create: {
      id: "entry_2025_08_02",
      userId: owner.id,
      bookId: book2025.id,
      date: "2025-08-02",
      title: "Desk dreaming",
      body: `Missing the beach already. Looking at old photos instead of working...`,
      pageType: "ruled",
      paper: "cream",
      font: "caveat",
      mood: "low",
      weather: "Rainy",
      tags: JSON.stringify(["Letters", "Memories"]),
      privacy: "private",
    },
  });

  // Entry group links
  await prisma.entryGroup.createMany({
    data: [
      { entryId: entry14.id, groupId: groupGoa.id },
      { entryId: entry14.id, groupId: groupMemories.id },
      { entryId: entry13.id, groupId: groupGoa.id },
      { entryId: entry11.id, groupId: groupGoa.id },
      { entryId: entryAug2.id, groupId: groupLetters.id },
    ],
  }).catch(() => {});

  // Two-way entry visit link
  await prisma.entryVisitLink.createMany({
    data: [
      { entryId: entry14.id, visitId: visitDec2025.id, placeId: spotPalolem.id },
      { entryId: entry13.id, visitId: visitDec2025.id, placeId: spotPalolem.id },
      { entryId: entry11.id, visitId: visitDec2025.id, placeId: spotPalolem.id },
    ],
  }).catch(() => {});

  // Vaults for Owner (Diary & Gallery)
  await prisma.vault.upsert({
    where: { userId_kind: { userId: owner.id, kind: "diary" } },
    update: {},
    create: {
      userId: owner.id,
      kind: "diary",
      wrappedDataKey: "mock_wrapped_key_diary",
      recoveryWrappedKey: "RECOVER-WAND-2025-DIARY-KEY",
      pinHash: "1234", // default test PIN
    },
  });

  await prisma.vault.upsert({
    where: { userId_kind: { userId: owner.id, kind: "gallery" } },
    update: {},
    create: {
      userId: owner.id,
      kind: "gallery",
      wrappedDataKey: "mock_wrapped_key_gallery",
      recoveryWrappedKey: "RECOVER-WAND-2025-GALLERY-KEY",
      pinHash: "1234", // default test PIN
    },
  });

  // Share Palolem Beach
  await prisma.share.upsert({
    where: { id: "share_palolem_place" },
    update: {},
    create: {
      id: "share_palolem_place",
      userId: owner.id,
      scope: "place",
      targetId: spotPalolem.id,
      access: "passkey",
      passkeyHash: "palolem2025",
      expiresAt: new Date(Date.now() + 7 * 24 * 3600 * 1000),
      allowDownload: false,
      showNotes: true,
      includeLinkedEntries: false,
      includeFutureItems: true,
    },
  });

  console.log("Database seeded successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

