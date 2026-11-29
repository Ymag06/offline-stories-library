# Project progress

Last updated: 2026-11-30

## Current status

The prototype includes a bilingual reader for the two supplied stories, presented as a responsive 3D open book, guided on-device story writing, recommended categories, recently opened stories, bilingual prerecorded Hare and Tortoise audio, and English narration for Ma Pu Kyewl and the Little Snail. Fictional placeholder stories have been removed. Read Along supports local language-specific timing files, clickable segments, and synchronized highlighting. Hare and Tortoise has supplied exact English word timings for all 169 displayed story words; its Burmese timing boundaries are provisional and need listening review. Ma Pu Kyewl has English word timings for its 709 displayed story words. Playback checks the active word on animation frames, with memoized word spans and smooth color transitions. Burmese highlight spans now follow Myanmar word boundaries and avoid horizontal padding that could overlap adjacent characters. Story choice now offers Read and Read and listen along only; there is no separate listen-only option. Responsive behavior and offline playback still need manual verification. The Home screen uses a blue-sky scrapbook layout with direct Read/Create actions, three main library sections, and a featured book-cover shelf. The Library displays all 11 subcategories, including empty categories waiting for content. Vercel is selected for production hosting, but deployment is deferred until the agreed MVP features are complete.

## Decisions

- **Mobile version:** use the responsive, installable PWA at the same website URL on phones; no Play Store release is planned. A separate Android package remains optional and undecided.
- **Languages:** English and Burmese UI; default to English with an instant switch. Save the selected language on this device.
- **Reader content:** the two supplied stories are bilingual and follow the selected app language.
- **Layout:** responsive across phone, tablet, and desktop.
- **Initial content:** use the two supplied stories, The Hare and the Tortoise and Ma Pu Kyewl and the Little Snail. Do not include fictional placeholder stories. Review supplied content rights and Burmese copy before public distribution.
- **Skills:** keep the four project skills in `.agents/skills/`.
- **GitHub:** `origin` points to `https://github.com/Ymag06/offline-stories-library.git`; local `main` tracks `origin/main`.
- **Deployment:** Vercel for the static PWA; no backend is planned for the core product.
- **Offline first visit:** a device needs an online visit to download and cache the app; after the service worker finishes installing, it should reopen the last cached version offline. User-written stories and progress remain local to that device.
- **User-written stories:** story writing replaces arbitrary PDF imports in v1. Stories are saved locally and include guided beginning, middle, and ending sections. PDF layout choices and the 25 MB file limit are no longer applicable.
- **User story placement:** user-written stories appear only in My Stories; they are not included in the built-in Library.
- **Home recents:** show only unfinished built-in stories in the recently opened section.
- **Built-in Library categories:** use Stories, Knowledge Corner, and Poem as the three main groups, with 5/4/2 bilingual subcategories. Keep empty categories visible with an empty state until content is supplied. Place Hare and Tortoise and Ma Pu Kyewl under Stories > Life Lessons; leave other categories empty until matching content is supplied.
- **Story audio:** opening a story offers Read or Read and listen along, with Read recommended. Read and listen along requires a bundled recording in the selected story language. Save page and recording progress.
- **Read Along timing:** use manually authored, language-specific JSON timestamps for word or phrase highlighting. Burmese phrases are mapped literally without whitespace segmentation. Missing or invalid timings keep recording playback available but show no guessed highlight. Missing selected-language narration disables Read and listen along.
- **Audio controls:** recorded playback supports play/pause/resume, seeking, playback speed, current time, and total duration, with no separate Stop button.
- **Audio availability labels:** story cards indicate whether a recording is bundled for the selected language.
- **Audio fallback:** disable Read and listen along when a recording is unavailable; keep Read available. Determine availability from each story's bundled tracks; Ma Pu Kyewl currently has English narration only.
- **Bundled narration:** keep recordings and linked timing files local and precache them for offline use. Read Along uses the selected language's recording and timing file.
- **Hare and Tortoise timings:** keep separate English and Burmese timing files linked to their matching recordings. Use the supplied exact English word timings for the displayed story body. Burmese segments are pre-segmented and matched literally to the displayed Burmese story; review the provisional word boundaries against the audio.
- **Read Along highlighting:** highlight only the current timed word in English and Burmese. Keep a phrase as one active segment when word-level timing is unavailable; never invent word timestamps.
- **Reader controls:** place text sizing, page navigation, and page/scroll layout selection in a collapsible reader sidebar on wide screens; adapt the toolbar above the reading area on small screens. Continuous-scroll mode uses one connected reading surface with internal page landmarks and saves the visible page.
- **Story challenges:** add comprehension challenges story by story. Launch them from the story-choice dialog, show English or Burmese questions based on the selected app language, and keep quiz results in the current session only. The first pilots are Hare and Tortoise and Ma Pu Kyewl and the Little Snail.
- **Reader presentation:** use a CSS 3D open-book spread. Unless a story has a custom illustrated-spread layout, page mode shows two consecutive story pages and its arrows advance by one spread; continuous-scroll mode uses one connected surface. On wide screens, controls float at the right and expand to the right without reserving book width; on small screens, keep them above the book.
- **Ma Pu Kyewl reader layout:** in page mode, show its scene image on the left page and vertically centered story text only on the right; leave the left page blank when no image is available. This layout is limited to this story for the first pass.
- **Styling ownership:** migrate visual rules into Tailwind utilities in the owning page/component. Keep the global stylesheet for the Tailwind entry, reset, and shared theme tokens; remove old selectors incrementally after each migration step.
- **UI direction:** keep screens calm and uncluttered, use clear child-friendly labels and generous touch targets, and reserve playful color/illustration for story artwork and key calls to action.
- **Visual reference:** use StoryWeaver's clear reading/creating pathways, illustrated banners, and book-cover discovery as inspiration while keeping this product's own layout, offline behavior, and content.
- **Display preferences:** keep language selection in Settings only. Provide light and dark themes, default to light, and save both preferences on this device.
- **Settings presentation:** show language and theme preferences in a compact side drawer rather than a full-page settings screen.
- **Settings audio behavior:** pause any active narration while the settings drawer is open; the reader remains in place behind it.
- **Product constraints:** offline-first core use, no account, ads, or tracking; local story and progress storage, following `spec.md`.

## Completed

- Reviewed `spec.md` and clarified the target platforms, languages, responsive layout, content approach, skill location, and deployment deferral.
- Added `AGENTS.md` with project decisions and implementation constraints.
- Added the `continue`, `askmefirst`, `push`, and `pull` project skills.
- Scaffolded a React + JavaScript + Vite + Tailwind app with a responsive home/library shell, sample stories, instant English/Burmese switching, category filtering, and search.
- Added a PWA manifest and build-generated service worker that precaches the production app shell and same-origin assets.
- Organized the UI into reusable components under `src/components/` and screen-level pages under `src/pages/`.
- Connected the local `main` branch to the GitHub repository and confirmed it is synchronized.
- Added a bilingual reader for the bundled sample stories with page navigation, text-size controls, completion state, and saved reading position.
- Added IndexedDB reading-progress records and a Progress page with last-opened details and a continue-reading action.
- Added a bilingual guided story editor with beginning, middle, and ending prompts; stories can be saved, edited, read, and removed locally.
- Added an IndexedDB user-stories store while preserving existing reading progress through a database version upgrade.
- Added bilingual recommended-category cards on Home that open the built-in Library with the chosen category selected.
- Added a Home section for up to three recently opened, unfinished built-in stories with saved progress and a continue-reading action.
- Ran `npm.cmd run build` successfully after the recent-stories update; no type-check script is configured.
- Ran `npm.cmd run build` successfully during the push workflow. No type-check script is configured.
- Pushed commit `fe47bd0` (`Add bilingual reader and local progress`) to `origin/main`.
- Ran `npm.cmd run build` successfully for the guided story-writing and home-category update; no type-check script is configured.
- Pushed commit `3fedcf6` (`Add guided story writing and home recommendations`) to `origin/main`.
- Deferred Vercel production deployment as requested until the agreed MVP features are complete.
- Selected Vercel as the production host for the public PWA because Cloudflare requires a VPN for the user.
- Added a story mode choice with Read recommended and Listen as an option across Home, Library, My Stories, and saved progress.
- Added local-only speech synthesis controls with voice availability fallback, pause/resume, approximate seek slider, and five-second skip buttons. Listening advances page by page and uses the story's language for user-authored content.
- Updated `spec.md` and `AGENTS.md` with the local voice, fallback, approximate seeking, and saved-page requirements.
- `npm.cmd run build` passed after the listening feature was added. Device-specific speech voice behavior still needs verification.
- Added a voice-availability badge to sample, user-written, and saved-progress story cards; it reflects a matching offline device voice for the story's language.
- Moved the language switcher out of the header and added a locally persisted light/dark theme choice in Settings.
- Enlarged the reader back button and moved text size, page navigation, and page/scroll layout selection into a collapsible responsive toolbar beside the story on wide screens.
- Added continuous-scroll reading with visible-page progress tracking and dark-theme text/surface contrast overrides.
- `npm.cmd run build` passed after these card, reader, and theme updates; visual and device-specific behavior still need manual verification.
- Simplified audio labels and disabled Listen when a matching audio path is unavailable; the Paper Boat sample is the intentional unavailable-audio example and uses a red status treatment.
- Merged continuous-scroll pages into one connected story surface while retaining internal page landmarks for saved reading progress.
- Lengthened all four bilingual placeholder stories to exercise continuous scrolling.
- Changed Settings into a compact slide-in side drawer and updated selected-state colors for layout/category controls.
- Simplified visible audio messages to plain language and pause narration while the Settings drawer is open.
- Increased selected-state contrast in dark mode for the reader layout buttons and category chips using white text on dark green.
- Redesigned the reader as a responsive 3D open book with story content on both pages, spread navigation, a connected scroll surface, and a right-side floating control panel that does not resize the book; preserved narration and saved progress.
- `npm.cmd run build` passed after the story-only spread and right-opening floating controls update.
- Added Tailwind v4 theme mappings for shared colors, fonts, responsive breakpoints, and the `data-theme="dark"` variant; existing component styles remain in place for incremental migration. `npm.cmd run build` passed.
- Moved app-shell, header/navigation, and footer styling into their owning JSX files with Tailwind utilities; removed their legacy selectors and responsive/dark overrides. `npm.cmd run build` passed.
- Moved EmptyPage, LanguageSwitcher, and AudioAvailabilityBadge styling into their owning JSX files and removed their legacy selectors, including dark-theme and responsive overrides. `npm.cmd run build` and `git diff --check` passed.
- Migrated ReaderPage's book spread, right-floating controls, responsive layout, progress states, and dark-theme treatment to Tailwind utilities in `ReaderPage.jsx`; removed its page-specific selectors from `styles.css`. `npm.cmd run build` and `git diff --check` passed.
- Migrated the narration controls and Read/Listen dialog, including their responsive, dark-theme, and voice-unavailable states, to Tailwind utilities in their components; removed their legacy selectors. `npm.cmd run build` and `git diff --check` passed.
- Migrated Home, Library, Progress, My Stories, Settings, and the reusable story/progress/recommendation cards to component-owned Tailwind utilities. The shared stylesheet now holds only the Tailwind entry, shared tokens, base reset, reduced-motion rule, and light/dark theme variables. `npm.cmd run build` and `git diff --check` passed.
- `npm.cmd run build` passed after the latest audio, content, reader-scroll, and Settings drawer updates.
- Added the user-supplied bilingual Hare and Tortoise story, its cover and five page illustrations, and English/Burmese MP3 narrations. Story cards and the story choice now recognize bundled tracks, the reader displays the page art and uses a real seekable audio timeline, and audio position is saved with reading progress. The service worker precaches the story assets and supports byte-range audio requests for offline playback and seeking. Build and offline playback still need verification.
- Stabilized and enlarged the page-turn book so page text and illustrations do not resize the spread. The reader keeps the same larger book frame while pages turn, with the leaves stacked vertically on narrow screens and no inner page scrolling. `npm.cmd run build` passed.
- Moved page-layout previous/next buttons onto the left and right edges of the book, centered vertically on desktop and aligned with each stacked page on narrow screens. The page count remains centered below the book; scroll-layout navigation remains below its reading surface. Updated the spec and project guidance. Build still needs to be run for this adjustment.
- Recorded narration plays inside the reader. To avoid IDM treating the MP3 as a direct media download, the app now fetches it in the background and plays it through a temporary in-memory object URL; the production service worker still pre-caches the MP3 for offline playback. No user-initiated file download is part of the app flow.
- Added Read, Read and listen along, and Listen choices. Read and listen along uses local browser speech with word-boundary highlighting; Listen retains bundled narration. The first recording-based highlight was approximate and did not track backward seeking reliably, so it was removed in favor of true speech word boundaries. Updated the bilingual choice labels and product guidance. `npm.cmd run build` passed.
- Pushed commit `004d9be` (`Add local story audio and reader controls`) to `origin/main`; the production build passed and no type-check script is configured. Vercel deployment remains deferred pending MVP manual review.
- Added current-word highlighting during local narration, with English/Burmese word segmentation and a theme-aware marker. Browsers without word-boundary events leave the story text unmarked.
- `npm.cmd run build` passed after the current-word highlighting update; manual voice-boundary behavior still needs device verification.
- Pushed commit `89f9dcf` (`Highlight spoken words during story audio`) to `origin/main`. No type-check script is configured; Vercel deployment remains deferred until MVP review.
- Refined the shared UI with larger touch targets and type, clearer active navigation, more readable story cards and category choices, and a simpler home overview. This is a visual polish milestone; responsive and dark-theme behavior still needs manual review.
- Reworked the Home hero with a locally rendered storybook landscape illustration and clear Explore/Write actions, removed the redundant stat strip, and restyled built-in story cards with stronger cover art and full-width Read actions. `npm.cmd run build` passed; responsive and dark-theme visuals remain for manual review.
- Redesigned the visual language toward a bright blue, yellow, and coral picture-book library: updated light/dark tokens, header surfaces, book-cover art palettes, category tiles, hero, and section labels. Inspired by StoryWeaver's read/create pathways and illustrated story discovery without copying its assets. `npm.cmd run build` passed; responsive and dark-theme visuals remain for manual review.
- Simplified primary navigation to Read, Create, and My reading, with Home on the brand mark and Settings as a separate accessible button. On narrow screens, primary choices become three equal-width, full-height touch targets; the hero actions expand to full width. `npm.cmd run build` passed.
- Replaced the split illustrated Home banner and multi-panel landing layout with a discovery page structured around a prominent search entry, featured book grid, optional resume list, and compact category links. On mobile, the create and search actions use full-width touch targets. `npm.cmd run build` passed.
- Reworked Home again to follow the provided StoryWeaver screenshot's scrapbook composition: blue sky scene, a paper-cut yellow headline ribbon, direct Read/Create buttons, a warm paper panel, category tabs, and slightly layered story-cover cards. Expanded the Home canvas full-width and preserved responsive layouts. `npm.cmd run build` passed.
- Added a continuously left-moving featured story shelf on Home, with pause/play control, pause-on-hover/focus, hidden inert duplicate cards for seamless looping, and reduced-motion support. `npm.cmd run build` passed.
- Improved button press, hover, and focus feedback; changed the small-screen primary navigation to stacked icon/label touch targets and shortened its Burmese reading label. Added consistent global press feedback for custom buttons. `npm.cmd run build` passed; physical device layout review remains.
- Added a 3D page-turn animation to page/spread navigation and narration page advances, with a vertical responsive book stack on small screens preserved; scroll mode remains smooth scrolling. Increased reading-control labels, button size, and focus feedback for easier use. `npm.cmd run build` passed.
- Fixed completed-story page counts: completed cards now display the final page as the saved count, and completed reader records persist the final page index even when the last two-page spread opened from its first page. `npm.cmd run build` passed.
- Corrected premature completion: entering the final two-page spread no longer marks a story finished. In page mode, the reader now offers an explicit finish action on the final spread; legacy records flagged complete before reaching the final page are shown as in progress and are corrected when reopened. `npm.cmd run build` passed.
- Explicitly cancel browser speech synthesis when navigating from the reader to another section or returning to stories, in addition to the reader component's cleanup. Opening Settings still pauses narration. `npm.cmd run build` passed.
- Added lightweight, one-time fade-and-rise scroll reveals to Home sections and Library/Progress cards, with short staggered timing, IntersectionObserver cleanup, and reduced-motion handling. `npm.cmd run build` passed.
- Tuned scroll reveals to pop into place with a gentle scale-up and spring-like easing, while retaining reduced-motion behavior. `npm.cmd run build` passed.
- Applied the scroll pop specifically to each reading-progress card, with a small tilt/wobble and stagger when cards enter view; the Progress page uses the same card treatment. `npm.cmd run build` passed.
- Updated the Home sky for dark mode: deep navy sky and wave colors, a crescent moon replacing the sun, and a 700 ms color/opacity transition across the sky and header. `npm.cmd run build` passed.
- Shifted the moon left on the dark-mode sky with a smooth transform transition; the light-mode sun remains in its original position. `npm.cmd run build` passed.
- Refined the sun-to-moon transition to glide farther from the edge with a slight rotation and a one-second crescent reveal. `npm.cmd run build` passed.
- Moved the dark-mode moon back toward the center and lengthened the glide/fade to 1.5 seconds with a gentle easing curve. `npm.cmd run build` passed.
- Made the sun-to-moon change more visible with a 2.2-second glide, a full gentle crescent rotation, and a soft glow that fades in; final placement mirrors the inset sun position. `npm.cmd run build` passed.
- Fixed the Tailwind base-layer button reset so component text color/font utilities are no longer overridden by global button defaults; strengthened Home category labels to dark navy in both themes. `npm.cmd run build` passed.
- Added recording-only Read Along controls with exact language-specific timing validation, phrase/word highlight rendering, segment-to-seek behavior, play/pause, seeking, playback speed, and real duration display. Created a first-pass English word timing file for Hare and Tortoise from the bundled English recording, aligned across all 169 displayed words; it still needs an audio review. Burmese timings remain unprepared and language-specific. The service worker precaches story audio and any timing paths declared in story data. Added bilingual status labels and `docs/read-along-audio.md` content-authoring guidance.
- Lengthened the moving three-word highlight transition to 800 ms and removed the separate Stop button from the recorded Listen and Read Along panel.
- Kept the most recent timed word active through gaps in the timing file so the three-word highlight remains visible between word transitions.
- Extended the three-word highlight backgrounds into inter-word spaces so consecutive highlighted words read as one connected highlight.
- Squared internal word edges and rounded only the outer corners of the three-word highlight block.
- Updated `AGENTS.md` and `spec.md` to require prerecorded audio for Read Along while retaining local TTS only as the separate Listen fallback. Build and device/offline behavior still need verification.
- Removed the separate Listen-only choice as requested. Story choice now offers Read and Read and listen along; the latter uses only the bundled recording and its exact timing data. Updated audio availability badges to report bundled recordings. `npm.cmd run build` passed.
- Refined the page-turn animation: the turning leaf now shows the outgoing page on its front and the incoming spread's facing page on its back, with a multi-stage arc, lift and curl shadow, and mobile vertical equivalent. `npm.cmd run build` passed; visual review on device remains.
- Fixed the featured story shelf pause toggle so the carousel animation remains mounted while paused and resumes from its current position instead of restarting at the beginning. `npm.cmd run build` passed.
- Pushed commit `6240c75` (`Streamline story choices and polish reading animations`) to `origin/idk`. Build passed; no type-check script is configured. Production deployment remains deferred under the MVP plan.
- Set the page's light theme to `color-scheme: only light` to opt out of Chromium Auto Dark Theme recoloring while retaining the app-controlled dark theme. `npm.cmd run build` passed. The browser-specific appearance issue should be rechecked in the affected browser; extensions that force colors may ignore this opt-out.
- Improved offline startup for mobile and desktop browsers: the service worker caches the small app shell first, then caches story artwork/audio individually so one failed large asset cannot block the shell from activating. Added an in-app status in the header, retries on reconnection, and guidance to wait for “Offline reading is ready” during the first online visit. `npm.cmd run build` passed; phone verification still needs to be done on the deployed HTTPS site.
- Pushed commit `c609c41` (`Improve offline startup across browsers`) to `origin/idk`. Production deployment remains deferred; verify the updated site on the affected phone after the branch is deployed by its maintainer.
- Added the supplied bilingual “Ma Pu Kyewl and the Little Snail” built-in learning story, linked its cover, scene illustrations, and English narration. Its page mode now uses eleven English spreads and eight Burmese spreads, with scene art on the left and centered story text on the right; spreads without art use a blank left page. Read Along timing data has not been added; Burmese narration is not yet available.
- Added a story-choice option and five-question comprehension challenge for Hare and Tortoise, using the supplied Burmese questions and English versions. The challenge follows the selected app language, gives answer feedback, and shows a final score.
- Added a five-question bilingual comprehension challenge for Ma Pu Kyewl and the Little Snail, using the supplied Burmese questions and English versions. The shared challenge screen now selects question data by story ID; other stories remain without a challenge.
- Connected Hare and Tortoise's renamed English timing file and the supplied Burmese timing file, fixed a split Burmese phrase so timing matches the displayed story, and documented the file format. Burmese copy and both timing tracks still need fluent and audio review.
- Split Hare and Tortoise's Burmese timing JSON from 79 phrase chunks into 190 pre-segmented word entries, removed transcript-line and title data, and named the file `hareandtortoise_myaudio.mp3.json` to match the supplied English source naming style. The existing exact-text mapper handles the flat file directly. Within-phrase word boundaries are provisional estimates based on grapheme length; review them against the recording. Burmese copy and timings still need fluent and audio review.
- Replaced Hare and Tortoise's English first-pass timing data with the supplied exact word timings. Imported 169 body-word timings, matched their text to the displayed story, and excluded the spoken title and `Lesson` label, which the reader does not display.
- Changed Hare and Tortoise timing files to `start_time`/`end_time` fields and made the reader map those fields. Read Along polls playback with `requestAnimationFrame`, updates immediately after seeking, pausing, and ending, and only does page lookup when the active segment changes. Timed word spans are memoized; highlights now fade in over 120 ms and out over 280 ms. The spread-turn handler now uses its local spread index.
- Restored the renamed Hare and Tortoise English timing asset at the path declared by the story data after the old filename was removed. Confirmed that all 169 English and 190 Burmese segments map to their displayed story text.
- Updated Burmese Read Along rendering to group estimated timing chunks into whole Myanmar words and remove extra horizontal marker padding that could overlap nearby text. Underlying timestamps remain provisional and need listening review.
- Connected Ma Pu Kyewl and the Little Snail's supplied English word timings to its English narration. Created a flat reader file for all 709 displayed body words, skipped the spoken title, and matched the supplied name and number pronunciations to the displayed spellings.
- Reorganized the Library into Stories, Knowledge Corner, and Poem, added all 11 bilingual subcategories with empty states, and moved the six existing sample stories into the user-confirmed Stories subcategories. Kept legacy category labels readable for existing user-written stories.
- Changed Read Along to highlight only the current timed word in English and Burmese, with the previous highlight clearing as the next word begins. Updated the product specification and timing documentation.
- Removed the four fictional placeholder stories and their page text, keeping the two supplied stories in Life Lessons and preserving the empty category states.

## Next steps

1. Manually verify light/dark contrast and responsive reader layouts, including Settings drawer fit, sidebar collapse, disabled Read and listen along states, and scroll-page progress.
2. Review the provisional Hare and Tortoise Burmese word boundaries against its recording. Verify English and Burmese segment seeking, highlighting, recording controls, language changes, and saved-audio resume.
3. Check the production PWA offline after install and review the writing flow across phone/tablet/desktop layouts.
4. Review the supplied bilingual story copy with a fluent Burmese reader before distribution.
5. After the agreed MVP features are complete, connect the GitHub repository to Vercel and deploy the production PWA; after prototype feedback, decide Android packaging/distribution.

## Open decisions and manual follow-up

- Manual UI review remains pending: the local preview started at `127.0.0.1:5174` because port 5173 was occupied, but the browser access host is unavailable and native Chrome control timed out. Resume the reader, theme, responsive layout, Settings drawer, disabled Read and listen along, and scroll-progress checks when preview control is available.
- A separate Android package is optional and undecided; Play Store distribution is not planned.
- Once the MVP is complete, import `Ymag06/offline-stories-library` into Vercel, use `main` as the production branch, confirm the Vite build command is `npm run build` with output directory `dist`, and create the first deployment.
- Verify first-visit caching and offline relaunch in a browser after the site is live.
- If a separate Android package is pursued later, choose a direct distribution route outside the Play Store. Set any required secrets through the provider or local secure storage; never place them in source control.
- Verify distribution rights for the supplied stories before publishing. Burmese copy should receive a fluent-language review before release.
- Choose a Burmese-capable font strategy that works offline and confirm the font license before bundling a font file.

