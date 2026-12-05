import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { stories } from './src/data/stories.js'
import { suppliedStoryCards } from './src/data/suppliedStoryCards.js'
import { PRESET_STORY_COVERS } from './src/lib/storyCovers.js'

const ROOT_DIR = path.dirname(fileURLToPath(import.meta.url))
const PUBLIC_GARDEN_DIR = path.join(ROOT_DIR, 'public', 'garden')
const GARDEN_ASSET_EXTS = new Set(['.webp', '.png', '.jpg', '.jpeg', '.svg'])

function listGardenAssets() {
  if (!fs.existsSync(PUBLIC_GARDEN_DIR)) return []
  const discovered = []
  const walk = (dirPath) => {
    for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
      const fullPath = path.join(dirPath, entry.name)
      if (entry.isDirectory()) {
        walk(fullPath)
      } else if (entry.isFile() && GARDEN_ASSET_EXTS.has(path.extname(entry.name).toLowerCase())) {
        const rel = path.relative(path.join(ROOT_DIR, 'public'), fullPath).split(path.sep).join('/')
        discovered.push(`/${rel}`)
      }
    }
  }
  walk(PUBLIC_GARDEN_DIR)
  return discovered.sort()
}

function gardenAssetsPlugin() {
  const virtualId = 'virtual:garden-assets'
  const resolvedId = `\0${virtualId}`

  return {
    name: 'garden-assets-manifest',
    resolveId(id) {
      if (id === virtualId) return resolvedId
      return null
    },
    load(id) {
      if (id !== resolvedId) return null
      const assets = listGardenAssets()
      return `export const GARDEN_PUBLIC_ASSETS = ${JSON.stringify(assets)};\nexport const GARDEN_PUBLIC_ASSET_SET = new Set(GARDEN_PUBLIC_ASSETS);\n`
    },
    configureServer(server) {
      const triggerReload = (filePath) => {
        if (!filePath) return
        const normalized = path.resolve(filePath)
        if (!normalized.startsWith(PUBLIC_GARDEN_DIR)) return
        const mod = server.moduleGraph.getModuleById(resolvedId)
        if (mod) {
          server.moduleGraph.invalidateModule(mod)
        }
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.add(PUBLIC_GARDEN_DIR)
      server.watcher.on('add', triggerReload)
      server.watcher.on('unlink', triggerReload)
    },
  }
}

function offlineAppShell() {
  return {
    name: 'offline-app-shell',
    apply: 'build',
    generateBundle(_options, bundle) {
      const builtFiles = Object.keys(bundle)
        .filter((fileName) => !fileName.endsWith('.map'))
        .map((fileName) => `/${fileName}`)
      const storyImageAssets = stories.flatMap((story) => [
        story.coverImage,
        ...(story.pageImages || []),
        ...Object.values(story.pageImagesByLanguage || {}).flat(),
      ]).filter((asset) => typeof asset === 'string' && asset.startsWith('/'))
      const storyTimingAssets = [
        ...stories.flatMap((story) => Object.values(story.timingFiles || {})),
        ...suppliedStoryCards.flatMap((story) => Object.values(story.timingFiles || {})),
      ].filter((asset) => typeof asset === 'string' && asset.startsWith('/'))
      const storyAudioAssets = [
        ...stories.flatMap((story) => Object.values(story.audioFiles || {})),
        ...suppliedStoryCards.flatMap((story) => Object.values(story.audioFiles || {})),
      ].filter((asset) => typeof asset === 'string' && asset.startsWith('/'))
      const mascotAssets = [
        '/mascot/fox-reading.svg',
        '/mascot/fox-writing.svg',
        '/mascot/fox-celebrating.svg',
        '/mascot/fox-thinking.svg',
        '/mascot/fox-searching.svg',
        '/mascot/fox-pointing.svg',
        '/mascot/fox-curious.svg',
        '/mascot/fox-encouraging.svg',
        '/mascot/fox-gardening.svg',
      ]
      const shellUrls = [...new Set([
        '/',
        '/index.html',
        '/manifest.webmanifest',
        '/ooyin-logo.png',
        '/ooyin-icon-192.png',
        '/ooyin-icon-512.png',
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
      const gardenAssets = listGardenAssets()
      // Prioritize small, visible images first and large MP3 narrations last so images cache quickly.
      const contentUrls = [...new Set([
        ...homeAssets,
        ...presetCoverAssets,
        ...gardenAssets,
        ...storyImageAssets,
        ...coverAssets,
        ...storyTimingAssets,
        ...storyAudioAssets,
      ])]
      const shellCacheName = `story-library-shell-${Date.now()}`
      const mediaCacheName = 'story-library-media-v1'
      const source = `
const SHELL_CACHE = ${JSON.stringify(shellCacheName)};
const MEDIA_CACHE = ${JSON.stringify(mediaCacheName)};
const SHELL_URLS = ${JSON.stringify(shellUrls)};
const CONTENT_URLS = ${JSON.stringify(contentUrls)};
const CONTENT_URL_SET = new Set(CONTENT_URLS.map((url) => new URL(url, self.location.origin).pathname));
const CACHE_BATCH_CONCURRENCY = 6;
let activeCachePromise = null;

function isMediaPathname(pathname) {
  return (
    CONTENT_URL_SET.has(pathname) ||
    pathname.startsWith('/stories/') ||
    pathname.startsWith('/home/') ||
    pathname.startsWith('/covers/') ||
    pathname.startsWith('/garden/')
  );
}

async function broadcastCacheStatus(ready, failed) {
  const clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  for (const client of clients) {
    client.postMessage({
      type: 'STORY_CONTENT_CACHE_STATUS',
      ready,
      failed,
    });
  }
}

async function cacheStoryContent() {
  if (activeCachePromise) return activeCachePromise;
  activeCachePromise = (async () => {
    const cache = await caches.open(MEDIA_CACHE);
    let nextIndex = 0;
    let failed = 0;

    async function worker() {
      while (nextIndex < CONTENT_URLS.length) {
        const url = CONTENT_URLS[nextIndex++];
        try {
          if (await cache.match(url, { ignoreVary: true })) continue;
          const response = await fetch(url);
          if (!response.ok) throw new Error('Could not cache ' + url);
          await cache.put(url, response);
        } catch {
          failed += 1;
        }
      }
    }

    const workers = Array.from(
      { length: Math.min(CACHE_BATCH_CONCURRENCY, CONTENT_URLS.length) },
      () => worker()
    );
    await Promise.all(workers);
    await broadcastCacheStatus(failed === 0, failed);
    return { ready: failed === 0, failed };
  })().finally(() => {
    activeCachePromise = null;
  });

  return activeCachePromise;
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(SHELL_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith('story-library-') && key !== SHELL_CACHE && key !== MEDIA_CACHE)
        .map((key) => caches.delete(key))
    );
    const mediaCache = await caches.open(MEDIA_CACHE);
    const cachedRequests = await mediaCache.keys();
    await Promise.all(
      cachedRequests
        .filter((req) => {
          const pathname = new URL(req.url).pathname;
          return !CONTENT_URL_SET.has(pathname);
        })
        .map((req) => mediaCache.delete(req))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type !== 'CACHE_STORY_CONTENT') return;
  event.waitUntil(cacheStoryContent());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.headers.has('range')) {
    event.respondWith((async () => {
      const cached = await caches.match(request.url, { ignoreVary: true });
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
          caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(async () => (await caches.match(request, { ignoreVary: true })) || (await caches.match('/index.html')) || (await caches.match('/')))
    );
    return;
  }

  const targetCacheName = isMediaPathname(url.pathname) ? MEDIA_CACHE : SHELL_CACHE;
  event.respondWith(
    caches.match(request, { ignoreVary: true }).then((cached) => cached || fetch(request).then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(targetCacheName).then((cache) => cache.put(request, copy));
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
  plugins: [react(), tailwindcss(), gardenAssetsPlugin(), offlineAppShell()],
})

