# Project guidance

## Project

Build the Offline Digital Story Library described in [spec.md](spec.md). It is an offline-first library for children to browse and read stories, write their own stories, and resume reading without accounts or network access.

The initial app shell is scaffolded and implementation is proceeding in small steps. Treat `spec.md` as the product requirements and `progress.md` as the record of agreed decisions and work completed. Update `progress.md` when a decision changes or an implementation milestone is completed.

## Confirmed decisions

- The responsive, installable PWA at the same website URL is the mobile version. Play Store distribution is not planned; a separate Android package is optional and undecided.
- Support English and Burmese, with layouts responsive across phone, tablet, and desktop screen sizes. Default to English and provide an immediate language switch; keep the choice in small local settings.
- Include the supplied built-in stories: The Hare and the Tortoise, Ma Pu Kyewl and the Little Snail, The Lion and the Mouse, The Grasshopper and the Ant, The Goose That Laid Golden Eggs, The Golden Rabbit and the Golden Tiger, The Story of Suvaṇṇa Sāma, and The Prince Who Stole Sesame Seeds. Do not add fictional placeholder stories to fill empty categories. Burmese copy needs fluent review before distribution.
- A story and narration package explicitly supplied by the user may be added as bundled local content. Preserve its source files and verify redistribution rights before public release.
- Built-in story pages should be bilingual and follow the selected app language.
- Organize the built-in Library into three main sections: Stories, Knowledge Corner, and Poem, with 5, 4, and 2 bilingual subcategories respectively. Keep empty subcategories visible until matching content is supplied. Place The Hare and the Tortoise, Ma Pu Kyewl and the Little Snail, The Lion and the Mouse, The Grasshopper and the Ant, and The Goose That Laid Golden Eggs under Stories > Life Lessons; The Golden Rabbit and the Golden Tiger under Stories > Adventure; and The Story of Suvaṇṇa Sāma and The Prince Who Stole Sesame Seeds under Stories > Jataka Tales. Leave the other subcategories empty until matching content is supplied.
- Store supplied story assets under English slug folders and file names (`public/stories/<story-id>/cover.jpg`, `page-N.jpg`; `src/data/storySources/<story-id>/<story-id>-en.txt`, `-my.txt`). When a story has no supplied cover, use its first illustration. Omit Burmese-only section headings so both languages read the same way.
- Keep project skills in `.agents/skills/` so they can be shared with collaborators.
- GitHub origin is `https://github.com/Ymag06/offline-stories-library.git`, with `main` as the collaboration branch. Vercel is the selected production host for the static PWA, but deployment is deferred until the agreed MVP features are complete. Do not change the remote or deployment provider without the user's direction.

## Product and technical constraints

- Follow the specified React, JavaScript, Vite, and Tailwind stack unless a concrete implementation constraint requires revisiting it.
- Core reading, library browsing, user-written content, and progress must work offline. Do not make core functionality depend on a backend, external API, CDN, remotely hosted font, script, or image.
- Keep user-written stories and durable reading data local in IndexedDB. Use local storage only for small settings.
- Preserve the no-account, no-advertising, no-tracking privacy model. Render user-authored stories as plain text and avoid exposing children to unguarded external destinations.
- In v1, provide guided story writing instead of arbitrary file imports, with beginning, middle, and ending prompts in English and Burmese.
- Keep user-written stories in My Stories; do not add them to the main Library unless the user changes this decision.
- Use bundled/local assets and readable, child-friendly layouts. Keep English and Burmese text support in mind in components and typography; do not rely on an internet font service.
- Removing one user-written story may remove its own progress, but must not delete unrelated stories or reading progress.
- When a story opens, offer Read or Read and listen along and recommend Read. Read and listen along requires a bundled recording for the selected story language and must not use browser text-to-speech. Do not offer a separate listen-only mode.
- Read and listen along uses language-specific manual timing data to highlight exact word or phrase segments. Burmese phrases must not rely on whitespace segmentation. Clicking a timed segment seeks to its start and plays. Missing or invalid timings keep recording playback available but show no guessed highlight. If the selected language has no recording, disable Read and listen along and keep normal reading available.
- Show simple Audio available/unavailable status on story cards based on whether a bundled narration is available for the selected language.
- When a bundled recording is unavailable, disable Read and listen along and keep Read available. If playback fails after it starts, offer a direct switch to reading.
- Determine audio availability from each story's bundled recordings. Do not add placeholder stories just to demonstrate unavailable audio; Hare and Tortoise, Ma Pu Kyewl and the Little Snail, and The Prince Who Stole Sesame Seeds have bundled bilingual narration and timing files (The Prince Who Stole Sesame Seeds uses exact word-level English timings and real-timestamp sentence/passage-level Burmese timings until a matching word-level Burmese recording/timing is supplied), while the five other supplied stories have no narration yet.
- Recorded audio supports play/pause/resume, seeking, playback speed, and its actual duration; save its position locally. Keep the playback panel focused on the play/pause control without a separate Stop button.
- Keep recordings and linked timing JSON files bundled locally and precached by the service worker for offline use. Maintain separate English and Burmese audio and timing paths for each story.
- Save page-level reading progress and resume at the saved page. User-written stories without bundled recordings remain Read-only.
- In reading mode, use a shorter open-book spread (`46%` uncropped `object-contain` local illustration on top, `54%` text frame below). Paginate story text continuously using real off-screen DOM binary-search measurement synced to the live `<p>` text box dimensions, active text size (`1.2rem` / `1.35rem` / `1.5rem`), active reading font, and language so pages fill cleanly without premature gaps or overflow while anchoring the reader's passage offset on resize or text-size changes. Pair each page with its passage's scene illustration, and use the story cover or local storybook art for user-written stories without scene art.
- When a reader finishes a story that has a supplied comprehension quiz, show a prominent "Start quiz" button beside the completion banner on the final page to jump directly into that story's quiz (and omit it for stories without a quiz).
- Use the supplied open-book image as the reader design reference on every screen: warm paper pages, a pale binding with a narrow center crease, sans-serif story text, and a centered page-number badge between fine rules. Keep the book style on phones and adapt it to one page.
- In page mode, show one page at a time on phones, portrait tablets, and short landscape touch screens; advance one page per arrow. Show a two-page spread on landscape tablets such as iPad and on laptop screens; advance one spread per arrow.
- At every viewport size and in both page and continuous-scroll layouts, fill the upper page half with the illustration; on single-page phone/tablet layouts, fit the entire image inside that area, and on wider spreads crop to fill. Keep the image/text frame and page height the same in page and continuous-scroll layouts; make the continuous surface one page wide on wide screens while keeping its page sections connected. Inset the text below it and give it extra top spacing.
- Provide three reader text sizes in every layout: one smaller than the default (`1.2rem`), a larger default (`1.35rem`), and one larger (`1.5rem`). Paginate for the largest available size and active reading font so the page text never overflows. Offer Friendly Sans (`Nunito` + `Noto Sans Myanmar`) and Book Serif (`Lora` + `Noto Serif Myanmar`) reading font options in the reader menu.
- Keep global app language and theme choices (Warm default, Light, Dark) in the profile menu. In the collapsible in-reader adjustment menu (opened by a round sliders/adjust icon anchored to the book's right edge), expose story-only language, the three text sizes, reading font style, and (in Read mode only) page/scroll layout; keep Read Along in page mode only and omit theme from the reader menu. Save the nickname and display preferences locally, show the locally saved points total in the profile menu, and keep foreground/background text readable in all themes.
- Show a compact in-reader menu in every reading mode. In page layout, keep previous/next arrows on the book edges, the page count below the book, and add a numeric page jump there. In continuous-scroll mode, keep compact page navigation below the connected reading surface without the numeric jump, while tracking internal page landmarks.
- Open a compact profile popover from the navigation bar's profile icon. Include the locally stored nickname, total points, and language/theme choices; do not require an account or send profile details to a server.
- A separate Android package may be reconsidered later, but it is outside the current MVP. Record options and tradeoffs in `progress.md` before making a project-wide commitment.

## Working approach

- Before implementing, read `spec.md`, `progress.md`, and the relevant existing code. Follow the next agreed step in `progress.md`.
- If an unresolved choice materially affects architecture, data safety, child privacy, licensing, or publishing, use the `askmefirst` skill and wait for the answer before dependent work. Make routine reversible implementation choices without interrupting the user.
- Keep changes scoped to the current step. Do not add real story content, third-party services, or unrequested product features.
- Use existing project scripts and conventions once the app scaffold exists. Never commit credentials, signing keys, or private story files.

