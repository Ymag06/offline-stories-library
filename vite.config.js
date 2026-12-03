import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { stories } from './src/data/stories.js'
import { suppliedStoryCards } from './src/data/suppliedStoryCards.js'
import { PRESET_STORY_COVERS } from './src/lib/storyCovers.js'

function offlineAppShell() {
  return {
    name: 'offline-app-shell',
    apply: 'build',
    generateBundle(_options, bundle) {
      const builtFiles = Object.keys(bundle)
        .filter((fileName) => !fileName.endsWith('.map'))
        .map((fileName) => `/${fileName}`)
      const storyAssets = stories.flatMap((story) => [
        story.coverImage,
        ...(story.pageImages || []),
        ...Object.values(story.pageImagesByLanguage || {}).flat(),
        ...Object.values(story.audioFiles || {}),
        ...Object.values(story.timingFiles || {}),
      ]).filter((asset) => typeof asset === 'string' && asset.startsWith('/'))
      const mascotAssets = [
        '/mascot/owl-reading.svg',
        '/mascot/owl-writing.svg',
        '/mascot/owl-celebrating.svg',
        '/mascot/owl-thinking.svg',
        '/mascot/owl-searching.svg',
        '/mascot/owl-pointing.svg',
      ]
      const shellUrls = [...new Set([
        '/',
        '/index.html',
        '/manifest.webmanifest',
        '/storybook.svg',
        ...mascotAssets,
        ...builtFiles,
      ])]
      const homeAssets = [
        '/home/hero-day.webp',
        '/home/hero-night.webp',
        '/home/section-stories.webp',
        '/home/section-knowledge.webp',
        '/home/section-poem.webp',
        '/home/create-story-banner.webp',
        '/home/offline-tortoise.webp',
        '/home/offline-rabbit.webp',
        '/home/mascot-bunny.webp',
      ]
      const coverAssets = suppliedStoryCards.map((item) => item.image)
      const presetCoverAssets = PRESET_STORY_COVERS.map((item) => item.src)
      const contentUrls = [...new Set([...homeAssets, ...presetCoverAssets, ...storyAssets, ...coverAssets])]
      const cacheName = `story-library-${Date.now()}`
      const source = `
const CACHE_NAME = ${JSON.stringify(cacheName)};
const SHELL_URLS = ${JSON.stringify(shellUrls)};
const CONTENT_URLS = ${JSON.stringify(contentUrls)};

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith('story-library-') && key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'CACHE_STORY_CONTENT') return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const results = await Promise.allSettled(CONTENT_URLS.map(async (url) => {
      if (await cache.match(url)) return;
      const response = await fetch(url, { cache: 'reload' });
      if (!response.ok) throw new Error('Could not cache ' + url);
      await cache.put(url, response);
    }));
    const failed = results.filter((result) => result.status === 'rejected').length;
    event.source?.postMessage({
      type: 'STORY_CONTENT_CACHE_STATUS',
      ready: failed === 0,
      failed,
    });
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.headers.has('range')) {
    event.respondWith((async () => {
      const cached = await caches.match(request.url);
      if (!cached) return fetch(request);

      const audio = await cached.blob();
      const range = request.headers.get('range') || '';
      const match = /^bytes=(\\d*)-(\\d*)$/.exec(range);
      if (!match || (!match[1] && !match[2])) {
        return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + audio.size } });
      }

      const start = match[1] ? Number(match[1]) : Math.max(0, audio.size - Number(match[2]));
      const end = match[1] && match[2] ? Math.min(Number(match[2]), audio.size - 1) : audio.size - 1;
      if (start > end || start >= audio.size) {
        return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + audio.size } });
      }

      const headers = new Headers(cached.headers);
      headers.set('Accept-Ranges', 'bytes');
      headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + audio.size);
      headers.set('Content-Length', String(end - start + 1));
      return new Response(audio.slice(start, end + 1), { status: 206, statusText: 'Partial Content', headers });
    })());
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match('/index.html')) || (await caches.match('/')))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
      }
      return response;
    }))
  );
});
`
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), offlineAppShell()],
})

