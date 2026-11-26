# Wanderbook 📖✈️

A warm, tactile scrapbook web app featuring two distinct vaults: a **daily diary** for journaling and a **vacation gallery** for trip photos and videos.

Built to pixel-accurately match the Wanderbook scrapbook mockups in typography (`Fraunces`, `Caveat`, `Inter`), warm paper textures, tilted polaroids with real tape, dashed travel passport stamps, and ruled notebook lines.

---

## 🎨 Visual Source of Truth (Mocked Screens)

The 4 core screens from the provided visual specification:
1. **Gallery Wall** (`/gallery`):
   - Caveat subtitle `"your travel memories"`, Fraunces 56px title `"Places I have been"`.
   - Stats line: `6 countries · 14 destinations · 482 polaroids`.
   - Filter chips: `All places`, `Goa`, `Manali`, `Jaipur`, `Kyoto`, `Bali`, `Beaches`, `Food`, `2025` (plus `Private only` upon vault unlock).
   - 4-column masonry wall with stable seeded polaroid tilts (-2.5° to +3.5°), lift & straighten on hover, video play badge.
2. **Diary Page** (`/diary` and `/`):
   - Desk background (`--desk` `#4a3a2e` with faint dots).
   - Top pills: `Ruled`, `Dotted`, `Grid`, `Postcard`, `Kraft`, `Add to group`, `Link to trip`, `Share`.
   - 2-page book spread:
     - Left page: Ruled paper with red margin line, `Sunday, 14 December`, `Sunny · 29°C · Feeling joyful`, rotated dashed travel stamp `PALOLEM BEACH GOA · DEC 2025` linked to destination.
     - Right page: Dotted paper with pinned polaroids (`Dolphin hour`, `Dawn walk`), yellow sticky note (`Buy Maya a gift before we leave!`), group tags, and `Private` lock indicator.
     - Vertical edge tabs: `Goa Days`, `Happy Memories`, `Letters`.
     - Bookmark ribbon and pagination (`← Previous page`, `Ribbon bookmark saved at page 214`, `Next page →`).
3. **Calendar and Search** (`/calendar` and `/search`):
   - Left: December 2025 calendar card with mood dots (Joyful `#f2b84b`, Calm `#7fb7a4`, Low `#8fa3c8`) and trip pin icons on travel days (11–15 Dec).
   - Right: Pill search bar (`Q beach`), filter chips row, 2-column ruled snippet cards, and stats card (`187 entries written`, `23 day streak`, `9,420 words this year`, and `"On this day, last year"` snippet).
4. **Destination Page** (`/destinations/dest_palolem`):
   - Breadcrumb `Asia / India / Goa / Palolem Beach`.
   - Left index tree (Asia ➔ India ➔ Goa ➔ Palolem Beach).
   - 220px sunrise/sunset banner with glowing sun circle.
   - Visit chips (`Dec 2025 visit`, `Mar 2023 visit`) and action buttons (`Add media`, `Add diary entry`, `Share this place`).
   - Row of polaroids: *Last light*, *Dolphin hour*, *Dawn walk*, *Fish thali*.
   - *Diary from this trip* strip of notebook-page cards.
   - *Share Palolem Beach* panel with custom options (`Whole place`, `Passkey link`, `In 7 days`, `View only`, `Show notes`, `Include linked diary entries Off`).

---

## 🔒 Privacy, Vaults & Effective Audience Architecture

- **Independent Vaults**: Diary and Gallery each have independent lock states, auto-lock timers, and passkeys (PIN, Passphrase, WebAuthn, or Master Recovery Key).
- **Hidden Means No Trace**: Private items are completely excluded for visitors. 0 leaks in search, calendar dots, world map, sitemaps, and API responses.
- **Three Visibility Tiers**:
  1. `Private`: Only the owner after unlocking vault.
  2. `Public`: Everyone, including signed-out visitors.
  3. `Audience groups`: Followers in custom audience groups chosen by the owner (distinct from diary groups).
- **Per-Viewer Statistics (Section 9B)**:
  - Owner (unlocked) sees all 120 items.
  - Follower in Close Friends sees 20 (15 public + 5 group).
  - Visitor sees 15 (public only).
  - Streaks, word counts, and mood breakdown are strictly **Owner Only**.

---

## 🚀 Quickstart & Setup

### Prerequisites
- Node.js 18+ (tested on Node v25)
- npm 9+

### 1. Install dependencies
```bash
npm install
```

### 2. Database Setup & Seeding
Wanderbook uses Prisma with SQLite for zero-config local execution (and is fully PostgreSQL compatible via `schema.prisma`).
```bash
# Push schema to dev.db
npx prisma db push

# Seed database with sample data matching the mockups
node prisma/seed.js
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Run Unit Tests
```bash
npm test
```
Runs Vitest unit test suite verifying Section 9B Worked Example, streak protection, container overlap, and privacy filtering.

---

## 📱 Persona & "View As" Testing

Use the top-right persona pill in the navigation bar to test live permissions:
- **Ap (Owner)**: Full access, unlock vaults, edit layouts, create share links.
- **Maya Sen (Close Friend)**: Follower in `Close Friends` & `Family` audience groups.
- **Leo Brooks (Friend)**: Follower in `Close Friends` audience group.
- **Public Visitor**: Signed-out public view.

---

## 📝 Design Choices Where Prompt Was Silent

1. **Local Database Provider**: Configured SQLite for zero-dependency local execution so the application runs immediately without requiring an external PostgreSQL daemon. Schema and models are 100% Prisma and PostgreSQL-portable.
2. **Deterministic Polaroid Tilt**: Used string hashing on the item ID to generate a consistent tilt angle between -2.5° and +3.5° that persists across renders without layout shifting.
3. **Master Recovery Key**: Provided default test recovery key `RECOVER-WAND-2025-DIARY-KEY-9842` and test PIN `1234` for rapid evaluation of vault unlocking and locking.
4. **Offline PWA Shell**: Registered `sw.js` and `manifest.json` with cream theme color `#f4ecde` to enable standalone installation and offline reading.

