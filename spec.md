# Offline Digital Story Library

## 1. Project Overview

### Project Name

Offline Digital Story Library

### Description

An offline-first digital library designed to provide children with free access to educational stories and reading materials, particularly children who have limited access to formal education, libraries, or the internet. Children can also write and save their own stories in the app.

The application allows children to explore, read, and learn from a collection of digital stories without requiring an internet connection, an account, or a paid subscription.

The platform should be simple, accessible, child-friendly, and capable of operating on low-cost devices.

### Main Objective

To make reading and basic educational resources accessible to children regardless of their geographical location, financial circumstances, or internet availability.

### Target Audience

- Children with limited access to formal education.
- Children living in rural and underserved communities.
- Children who do not have access to physical libraries.
- Community learning centres and educational volunteers.

---

## 2. Problem Statement

Many children, particularly those in underserved communities, face barriers to accessing educational resources.

Some of these barriers include:

- Limited access to physical libraries and books.
- Unreliable or unavailable internet connectivity.
- Financial difficulties that prevent families from purchasing books.
- Limited access to formal education.
- Lack of engaging reading materials suitable for children.

Traditional online educational platforms often depend on stable internet connections, making them inaccessible to children who need these resources the most.

### Proposed Solution

Develop a completely offline-capable digital library that provides free reading materials and educational stories.

The application should allow users to:

- Browse available stories.
- Read stories without internet access.
- Write original stories in the app and save them in a local collection.
- Organise stories into categories.
- Continue reading from where they stopped.

---

## 3. Core Requirements

### 3.1 Offline Accessibility

**Priority: Critical**

The application must function without an internet connection.

Requirements:

- The application must launch without internet access.
- All previously installed application resources must remain accessible offline.
- Users must be able to browse the local library offline.
- Stories stored locally must be readable without internet access.
- Reading progress must be saved locally.
- The application must not depend on external APIs or online services for its core functionality.

### 3.2 Digital Story Library

**Priority: Critical**

The application must provide a collection of digital stories.

Requirements:

- Display available stories in a visual library.
- Each story should have a title, cover image, description, and category.
- Organize the built-in Library into three top-level groups: Stories, Knowledge Corner, and Poem. Stories has Life Lessons, Adventure, Nature & Environment, Jataka Tales, and Traditions & Customs. Knowledge Corner has Historical Journeys, World of Science, World of Space, and Natural World. Poem has Myanmar Poetry Corner and English Poetry Corner. Display these labels in English and Burmese.
- Include the two supplied stories, The Hare and the Tortoise and Ma Pu Kyewl and the Little Snail, under Stories > Life Lessons. Do not include fictional placeholder stories; leave other categories empty until matching content is supplied.
- Keep categories visible when they have no content and show an empty state. Do not add placeholder stories or poems to fill them.
- Users should be able to search for stories.
- Users should be able to browse and filter content by main group and subcategory.
- Users should be able to open and read stories.
- The Library should contain built-in stories; user-written stories belong in My Stories.
- Story cards should show whether a bundled recording is available for the selected story language. Show plain “Audio available/unavailable” labels.
- If a recording is unavailable, disable Read and listen along in the story choice and explain that reading remains available.

### 3.3 Story Reader

**Priority: Critical**

Provide a simple and comfortable reading experience.

Requirements:

- Display story content clearly.
- In reading mode, use a compact open-book spread with a local uncropped (`object-contain`) illustration in the upper frame (`46%`) of every page and story text in the lower frame (`54%`) paginated continuously using real DOM measurement (`scrollHeight` binary search against the live `<p>` box dimensions) for the active font size, reading font, and language so every page fills cleanly without premature empty space or overflow. Reuse the matching scene illustration for each page's passage, and use the story cover or local storybook art when no scene image exists.
- Use the supplied open-book image as the reader design reference on every screen: warm paper pages, a pale binding with a narrow center crease, sans-serif story text, and a centered page-number badge between fine rules. Keep the book style on phones and adapt it to one page.
- In page mode, show one page at a time on phones, portrait tablets, and short landscape touch screens; advance one page per arrow. Show a two-page spread on landscape tablets such as iPad and on laptop screens; advance one spread per arrow.
- At every viewport size and in both page and continuous-scroll layouts, fill the upper page half with the illustration; on single-page phone/tablet layouts, fit the entire image inside that area, and on wider spreads crop to fill. Keep the image/text frame and page height the same in page and continuous-scroll layouts; make the continuous surface one page wide on wide screens while keeping its page sections connected. Inset the text below it and give it extra top spacing.
- Provide four reader text sizes in every layout: two below the default size and one above it. Paginate for the largest available size so the page text still fits.
- Provide basic reading controls.
- Allow users to navigate between pages.
- Let readers switch between page-by-page and continuous-scroll layouts.
- Show a compact collapsible in-reader control menu, opened by one small round settings icon anchored to the book's right edge in page and scroll layouts, with text size, reading font, and (in Read mode) page/scroll layout choices; keep language and theme switching in the Profile menu (story language follows the global app language). In page layout, keep previous/next arrows on the book's left and right edges, keep the page count below the book, and add a numeric page jump there. In scroll layout, keep compact page navigation below the reading surface without the numeric jump.
- In continuous-scroll mode, show the story in one connected reading surface, not separate page cards. Preserve internal page landmarks for progress tracking.
- Remember the last reading position.
- Allow users to resume reading.
- When a story is opened, let the reader choose Read or Read and listen along; recommend Read because recordings depend on selected-language content availability. Do not offer a separate listen-only option.
- Read and listen along requires prerecorded narration bundled for the selected story language. Do not use browser text-to-speech for this mode. If no recording is available for that language, disable Read and listen along and keep normal reading available.
- Read and listen along uses a bundled local recording for the selected story language. Do not send story text to a service or require a network connection.
- Playback controls must support play/pause/resume, seeking, and playback speed, without a separate Stop button. Show actual current time and duration and save the playback position locally.
- In Read and listen along mode, highlight only the currently timed word from the matching recording; do not highlight following words in advance. Use word-level segments for one-word highlighting, and preserve a phrase as one active segment when only phrase timing is available. Keep separate timing data for English and Burmese. Burmese phrases must not rely on whitespace-based word segmentation. Seeking updates the active highlight; activating a segment seeks to its start and plays. If timings are missing or invalid, keep recorded playback available but clearly explain that text highlighting is not prepared, and never invent timestamps for a real story.
- Match timing segments against the exact displayed story text, preserving punctuation. Store timing JSON beside the local story assets and precache it with the matching recording.
- Advance through story pages during listening and save page-level reading progress so the user can resume at the saved page.
- Provide a simple interface suitable for children.

### 3.4 Story Writing and Local Collection

**Priority: High**

Users should be able to create and manage their own stories in the app.

Requirements:

- Provide a guided writing form with prompts for the beginning, middle, and ending.
- Allow the author to set a title, follow the active app language (English or Burmese from the Profile menu) for writing prompts and newly saved stories, optionally select a category, and optionally choose a cover image from a bundled offline gallery or a locally resized image from the device.
- Store story text, optional compressed cover image, and metadata locally in IndexedDB.
- User-written stories must remain available after restarting the application and must work offline.
- Display user-written stories in My Stories.
- Allow users to read, edit, and remove their own stories.
- Treat story text as plain text when displaying it.
- Do not accept arbitrary document/PDF file imports in the v1 prototype; optional local cover image uploads must be validated raster images resized and stored only on this device.

### 3.5 Reading Progress

**Priority: High**

The application should help children keep track of their reading activities.

Requirements:

- Save the last page or reading position.
- Track completed stories.
- Display reading progress.
- Allow children to continue previously opened stories.
- Store progress locally.
- Save the current visible page when reading in continuous-scroll mode.

### Points and Challenges

Points are a small, device-local reward for reading and answering comprehension questions.

Requirements:

- Award 10 points the first time a story is completed on this device.
- Award 2 points the first time each challenge question is answered correctly. A question answered incorrectly can still earn points when answered correctly later; repeating a question already rewarded does not earn points again.
- Persist the total and unique award records in IndexedDB so points work offline and cannot be farmed by replaying a story or challenge.
- Show the point total on Home and show award feedback when points are earned.
- Keep challenge scores session-only; points persist separately from quiz scores and reading-progress records.

### 3.6 Child-Friendly Interface

**Priority: Critical**

The interface must be easy for children to understand and navigate.

Requirements:

- Simple navigation.
- Clear labels and icons.
- Large, readable text.
- Attractive story covers.
- Minimal complicated interactions.
- Responsive layout for different screen sizes.
- Avoid unnecessary advertisements and distracting elements.

---

## 4. Technical Requirements

### Frontend

- React
- JavaScript
- Tailwind CSS

### Build Tool

- Vite

### Local Storage

- IndexedDB for storing user-written stories and persistent application data.
- Keep the local points total and award history in IndexedDB; do not send points to a server.
- Keep the optional profile nickname and small display settings in local storage on the current device.
- Local storage for small settings where appropriate.

### Offline Support

- Service Worker for caching application resources.
- PWA support for installation and offline launching.

### User-Written Content

- Story text written in the app and saved in IndexedDB.

### Important Technical Constraints

- The application must not require a backend server for core functionality.
- No authentication should be required.
- No internet connection should be necessary for reading locally available stories.
- Application resources must not depend on remotely hosted fonts, scripts, or images.
- The application must work with locally stored content.

---

## 5. User Experience and Navigation

### Main Navigation

The application should provide the following sections:

1. Home
   - Featured stories.
   - Recently opened unfinished built-in stories.
   - Recommended categories.

2. Library
   - Browse all available stories.
   - Search stories.
   - Filter by category.

3. My Stories
   - View user-written stories.
   - Write and edit stories using beginning, middle, and ending prompts.
   - Read or remove user-written stories.

4. Reading Progress
   - View completed stories.
   - Continue reading unfinished stories.

5. Profile menu
   - Open a compact popover from the profile icon in the navigation bar.
   - Show and edit a nickname saved only on the current device.
   - Show the locally saved total points.
   - Change the display language and light/dark theme.

The profile menu does not require an account and must not send the nickname or points to a server.

---

## 6. Data Management

All essential user data should be stored locally.

### Story Data

Each story should contain:

- ID
- Title
- Description
- Cover image
- Category
- Story pages or sections
- Story language
- Source (built-in or user-written)
- Optional local audio recordings by language and optional page illustrations

### Reading Progress Data

Each reading progress record should contain:

- Story ID
- Last reading position
- Completion status
- Last opened date
- Optional recorded-audio playback position and language

### Data Persistence

- User-written stories must remain available after restarting the application.
- Reading progress must persist between sessions.
- Removing a story should not accidentally remove unrelated reading progress or content.

---

## 7. Distribution and Deployment

The application is intended to reach children across different communities, including areas without reliable internet access.

Possible distribution methods:

- Preloaded Android devices.
- Computers in community learning centres.
- USB drives containing the application and story collection.
- Local community servers for distributing updates and stories.

### Distribution Requirements

- Users should be able to access the application without downloading it from the internet.
- The initial application package should include a collection of stories.
- Additional story collections should be distributable through offline storage.
- Updates should not require continuous internet connectivity.
- The application should support low-cost hardware.

---

## 8. Safety and Privacy

Since the application is designed for children:

- No personal account should be required.
- No unnecessary personal information should be collected.
- No advertisements should be displayed.
- No external tracking should be implemented.
- User-authored text should be rendered as plain text and remain local to the device.
- The application should not expose children to external websites without appropriate safeguards.

---

## 9. MVP (Minimum Viable Product)

The first version should focus on delivering the essential reading experience.

### Must Have

- [ ] Offline application startup.
- [x] Browse built-in stories.
- [x] Story categories.
- [x] Search functionality.
- [x] Write, edit, and remove user-created stories.
- [x] Save user-created stories persistently in local storage.
- [x] Save reading progress.
- [x] Resume reading.
- [x] Offer recorded Read and listen along with playback controls while keeping standard reading available.
- [ ] Responsive child-friendly interface.

### Future Improvements

- [ ] Add downloadable, offline narration voices if a safe, licensed, device-compatible approach is selected.
- [ ] Multiple languages.
- [ ] Interactive stories.
- [x] Story challenge prototype: bilingual comprehension quizzes for Hare and Tortoise, Ma Pu Kyewl and the Little Snail, The Lion and the Mouse, The Golden Rabbit and the Golden Tiger, and The Story of Suvaṇṇa Sāma; add challenges to other stories when their quiz content is supplied.
- [ ] Educational games.
- [ ] Reading recommendations.
- [ ] More story-writing and creative tools.
- [ ] Offline content update system.
- [ ] Learning materials beyond stories.

---

## 10. Success Criteria

The project will be considered successful when:

1. Children can access the library without an internet connection.
2. Users can read the preloaded stories completely offline.
3. Users can write, save, and access their own stories.
4. User-written content remains available after restarting the application.
5. Reading progress is saved correctly.
6. The application is usable on low-cost devices.
7. Children can navigate the application without complicated instructions.
