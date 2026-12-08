# Oo Yin — Offline Digital Story Library

**Oo Yin** (`ဥယျာဉ်`) is a free, offline-first, bilingual (English & Burmese) Progressive Web App (PWA) designed to give children joyful access to illustrated stories, poems, audio narration, comprehension quizzes, and guided story writing—without requiring an internet connection, an account, or a subscription.

Built for children in underserved and rural communities, community learning centers, and low-cost devices, Oo Yin works completely offline after a single visit and keeps all data private on the device.

---

## Features

### Offline-First & Child-Safe
- **100% Offline Capable**: A custom Vite-generated Service Worker (`sw.js`) precaches the app shell, bundled fonts, illustrations, timing files, and audio recordings (including HTTP `Range` request support for offline audio seeking).
- **Zero External Dependencies at Runtime**: All fonts (`Fredoka`, `Nunito`, `Noto Sans Myanmar`, `Lora`, `Noto Serif Myanmar`) and artwork are bundled locally.
- **Privacy by Design**: No accounts required, no ads, no tracking, and user-authored stories are rendered safely as plain text. All reading progress, favorites, written stories, and garden progress are stored locally in **IndexedDB** and `localStorage`.

### Bilingual Library (English & Burmese)
- Instant **English / Burmese (`မြန်မာ`)** language switching across the interface, stories, quizzes, and writing prompts.
- Organized into **3 main sections** and **11 bilingual subcategories**:
  - **Stories**: Life Lessons, Adventure, Nature & Environment, Jataka Tales, Traditions & Customs
  - **Knowledge Corner**: Historical Journeys, World of Science, World of Space, Natural World
  - **Poem**: Myanmar Poetry Corner, English Poetry Corner
- Includes **11 full bilingual stories** (with **11 matching comprehension quizzes**), **7 readable English & Burmese poems**, plus instant search, filtering (`Readable now`, `With audio`), and sorting (`Default`, `Most popular`, `Recently added`, `A–Z`, `Z–A`).

### Open-Book Story Reader & Read Along
- **Responsive Open-Book Spread**: Two-page book flip (`react-pageflip`) on landscape tablets and desktops, single-page mode on phones and portrait tablets, plus a flat **Continuous Scroll** layout.
- **Smart Pagination & Themes**: Continuous DOM-measured pagination that adapts to text size, reading font (`Friendly Sans` / `Book Serif`), and script shaping across **Warm** (default), **Light**, and **Dark** themes.
- **Read and Listen Along**: Bundled offline human narration (no browser TTS) with synchronized word/phrase highlighting via language-specific JSON timing files (supporting Myanmar script boundaries without whitespace splitting). Click any timed word/phrase to jump and play, adjust playback speed (`0.75×`–`1.5×`), or use keyboard shortcuts (`Space`/`Enter` to play/pause, `Shift + ←/→` to seek ±5s).
  - Bundled audio currently includes *The Hare and the Tortoise* (EN & MY), *Ma Pu Kyewl and the Little Snail* (EN & MY), and *The Prince Who Stole Sesame Seeds* (EN).

### Comprehension Quizzes & Pip the Fox
- Bilingual quizzes for all 11 built-in stories with auto-saved progress, retry-missed-only rounds, gentle Web Audio API sound effects (mutable), and full keyboard support (`1`–`3` / `A`–`C`, `↑`/`↓`, `Enter`).
- Guided by **Pip the Fox** (`မြေခွေးလေး ပစ်ပ်`), an illustrated learning companion who gives encouraging feedback and non-spoiler story clues on missed questions.

### Oo Yin Learning Garden
- An animated 2D storybook garden where a single tree grows through **10 botanical stages** (*Little Seed* → *Special Wonder Tree*) as children complete stories, pass quizzes, and write their own stories (up to 3 written stories).

### Guided Story Writing (`My Stories`) & `My Shelf`
- **Create Your Own Story**: Guided Beginning, Middle, and Ending prompts, category selection, 8 bundled offline animal covers, or local device photo upload (validated, EXIF-stripped, and compressed locally into IndexedDB).
- **My Shelf**: Track unfinished and completed stories, resume right where you left off, and bookmark favorite stories.
- **Local Profile**: Editable device-local nickname, 8 animal avatars, language, theme, and font preferences.

### Optional Parent / Teacher Cloud Sync
- Core features work 100% offline with zero sign-in.
- Parents or teachers can optionally enable **Supabase** authentication (Email/Password or Google OAuth) to sync non-PII child progress, favorites, written stories, and garden state across devices using PostgreSQL Row Level Security.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, JavaScript (ESM), Tailwind CSS 4 |
| Build & PWA | Vite 8, custom `offlineAppShell` Service Worker plugin, Web App Manifest |
| Reader | `react-pageflip`, DOM-measured pagination, bundled `@fontsource/*` WOFF2 fonts |
| Local Persistence | IndexedDB (`src/lib/localDatabase.js`), `localStorage` |
| Optional Cloud Sync | Supabase (`@supabase/supabase-js`, PostgreSQL + RLS in `supabase/schema.sql`) |
| Hosting | Vercel (`vercel.json`) |

---

## Getting Started

### Prerequisites
- **Node.js** 18+ (20+ recommended) and **npm**

### Installation & Local Development

```bash
git clone https://github.com/Ymag06/offline-stories-library.git
cd offline-stories-library
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Production Build & Offline Preview

> **Note:** The offline Service Worker (`sw.js`) is generated during the production build. To test full offline caching and PWA installation locally, run `build` and `preview`:

```bash
npm run build
npm run preview
```

---

## Optional Cloud Sync Setup (Supabase)

To run 100% locally offline, no environment variables are needed.

To enable optional parent/teacher cloud sync:
1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in your Supabase project values in `.env.local`:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
   # Optional: set to true after enabling Google OAuth in Supabase Auth
   VITE_ENABLE_GOOGLE_AUTH=false
   # Optional: public site URL for auth redirect links
   VITE_SITE_URL=https://your-app.vercel.app
   ```
3. Apply the database schema and RLS policies from [`supabase/schema.sql`](supabase/schema.sql) in your Supabase project.

---

## Project Structure

```text
├── public/
│   ├── covers/                 # Bundled animal cover art for user-written stories
│   ├── garden/                 # Optional drop-in Learning Garden sprites & backdrop
│   ├── home/                   # Locally bundled Home portal artwork (WebP)
│   ├── mascot/                 # Pip the Fox offline SVG poses
│   ├── stories/                # Story illustrations, audio narrations, and timing JSONs
│   └── manifest.webmanifest    # PWA manifest
├── src/
│   ├── components/             # UI components (Header, StoryCard, GardenScene2D, ProfileMenu, etc.)
│   ├── data/
│   │   ├── storyChallenges/    # Bilingual comprehension quizzes for built-in stories
│   │   ├── storySources/       # Bilingual story and poem text sources (-en.txt, -my.txt)
│   │   ├── gardenCatalog.js    # 10-stage Learning Garden progression & companion messages
│   │   ├── stories.js          # Built-in bilingual story definitions
│   │   └── suppliedStoryCards.js
│   ├── lib/                    # IndexedDB, reading progress, Read Along timing, garden, cloud sync
│   ├── pages/                  # Home, Library, Reader, Quiz, Challenge, Garden, MyStories, Progress, About, Welcome
│   ├── App.jsx                 # Hash-based routing & app shell
│   ├── i18n.js                 # English & Burmese UI translations
│   └── styles.css              # Tailwind entry, theme tokens, and calm offline animations
├── supabase/
│   └── schema.sql              # Optional Supabase tables & Row Level Security policies
├── spec.md                     # Product requirements & specification
├── progress.md                 # Architectural decisions & development log
└── vite.config.js              # Vite config + custom offline Service Worker generator
```

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle and generate `dist/sw.js` |
| `npm run preview` | Preview the production build locally (with Service Worker active) |

---

## Team

Built by **Power Strangers**:
- Ye Man Aung
- Sitt Hmu Nay
- Kaung Khant Maung Maung
- Wira Lin Khant
- L Sun Jar Nue
- Shwe Yati San

---

## Documentation

- [`spec.md`](spec.md) — Full product specification, requirements, and safety guidelines
- [`progress.md`](progress.md) — Confirmed product/technical decisions and milestone log
