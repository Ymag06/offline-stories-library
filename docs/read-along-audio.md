# Adding prerecorded Read Along content

Story text stays in `src/data/storyPages.js` and the story source files it imports. Each story's `audioFiles` and `timingFiles` maps use the same language keys (`en` and `my`). The reader uses the selected app language for the text, recording, and timings.

Hare and Tortoise has prerecorded English and Burmese audio. Its English file, `public/stories/hare-and-tortoise/hare-and-tortoise-timing-en.json`, now uses the supplied exact timings for all 169 displayed story words. The spoken title and `Lesson` label are omitted because they are not part of the reader's story body. Burmese Read Along uses manually segmented timings from `public/stories/hare-and-tortoise/hareandtortoise_myaudio.mp3.json`; its provisional word boundaries still need audio review.

Ma Pu Kyewl and the Little Snail has English word timings in `public/stories/ma-pu-choi-and-the-little-snail/ma-pu-choi-and-the-little-snail-timing-en.json`, sourced from the provided nested file `ma-pu-choi-and-the-little-snail-timing.json`. The reader file omits the spoken title and uses the story's displayed spellings. Its two `Da Ni Ta` pronunciations are grouped to match `Dhani Taw`; the source timing for `Dhani` combines `Da` and `Ni`. Burmese Read Along is unavailable for this story because it has no Burmese recording or timing file.

## Add a language recording and timing file

1. Put the licensed, offline-ready recording under `public/stories/<story-id>/`, for example `audio-en.mp3` and `audio-my.mp3`.
2. Listen to each recording and note the start and end time for every word or phrase. A local alignment tool can create a first pass from the actual recording, but review its text and times against the audio. Prepare a separate JSON file for each language, such as `timing-en.json` and `timing-my.json`.
3. In `src/data/stories.js`, add both paths under the matching language keys:

   ```js
   audioFiles: {
     en: '/stories/example-story/audio-en.mp3',
     my: '/stories/example-story/audio-my.mp3',
   },
   timingFiles: {
     en: '/stories/example-story/timing-en.json',
     my: '/stories/example-story/timing-my.json',
   },
   ```

4. Keep each language's timing file aligned to that language's own recording and displayed story text. Never reuse English timings for Burmese.

## Timing JSON format

The following is a format-only example. These sample times do not correspond to any bundled story or recording:

```json
[
  { "text": "Once upon a time,", "start_time": 0, "end_time": 1.5 },
  { "text": "there was a little rabbit.", "start_time": 1.5, "end_time": 3.8 }
]
```

Each `text` value must appear exactly, in order, in the displayed story text. The reader joins page text with two newline characters when matching segments. Include punctuation in the segment text where it belongs. Use one word per entry for one-word highlighting. If only phrase timing is available, the whole phrase remains one active segment; the app never invents word timestamps. Burmese segments must be pre-segmented in the JSON; the app does not use whitespace to infer their timing boundaries.

Hare and Tortoise's Burmese file is a flat array with pre-segmented text and timing entries. It has no transcript-line field or title segments; the reader highlights the story body and matches each entry literally in order. The supplied word boundaries were estimated inside the previous phrase intervals by grapheme length, so review them against the recording. For display, the reader groups adjacent timed pieces into Myanmar word spans; this does not change their timing values or infer new timings.

`start_time` and `end_time` are seconds from the beginning of the matching recording. Keep entries ordered by `start_time`, with no overlapping audio intervals. Only the current timed entry is highlighted (one word when word timings are supplied). In a timing gap, it stays highlighted until the next entry begins; its background clears immediately when that entry becomes active. During playback the active entry is checked on animation frames, while seeks and pause/end events update it immediately. Before the first segment, no text is highlighted. A segment can be clicked or focused and activated with Enter/Space to seek to its start and play.

The reader checks the data shape, time ordering, and exact text matches. If a timing file is missing or invalid, recorded playback stays available and the reader shows a clear message without guessing a highlight.

## Offline behavior

The Vite build includes the local cover images, page art, recordings, and any non-empty `timingFiles` paths from `src/data/stories.js` in the service worker's story-asset list. The app shell is cached first, then those story assets are saved individually so a single failed image or recording cannot prevent offline startup. Open the deployed site over HTTPS while online and wait for the header to say **Offline reading is ready** before going offline. If the header asks for another connection, keep the page online and reload to retry missing assets. After an update, open the site online again so the new app shell and story assets can be cached.
