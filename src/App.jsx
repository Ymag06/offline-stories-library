import { useCallback, useEffect, useRef, useState } from 'react'
import Header from './components/Header.jsx'
import BackToTopButton from './components/BackToTopButton.jsx'
import { SparklesIcon } from './components/Icons.jsx'
import PageFooter from './components/PageFooter.jsx'
import PageLoader from './components/PageLoader.jsx'
import WelcomePage, { clearSavedWelcomeStep, hasSeenWelcome } from './pages/WelcomePage.jsx'
import HomePage from './pages/HomePage.jsx'
import LibraryPage from './pages/LibraryPage.jsx'
import MyStoriesPage from './pages/MyStoriesPage.jsx'
import ProgressPage from './pages/ProgressPage.jsx'
import GardenPage from './pages/GardenPage.jsx'
import ReaderPage from './pages/ReaderPage.jsx'
import ChallengePage from './pages/ChallengePage.jsx'
import QuizPage from './pages/QuizPage.jsx'
import AboutPage from './pages/AboutPage.jsx'
import AccountDialog from './components/AccountDialog.jsx'
import StoryModeDialog from './components/StoryModeDialog.jsx'
import { mainCategories, stories } from './data/stories.js'
import { readableSuppliedStories } from './data/suppliedPoemContent.js'
import { getStoryChallenge } from './data/storyChallenges/index.js'
import {
  LOCAL_DATA_CHANGED_EVENT,
  readAccountPromptDismissed,
  readLocalProfileId,
  readProfileAvatar,
  readProfileNickname,
  saveAccountPromptDismissed,
  saveProfileAvatar,
  saveProfileNickname,
} from './lib/localProfile.js'
import {
  createChildProfile,
  deleteChildProfile,
  getCurrentSession,
  pullChildProfileIntoLocal,
  resetLocalStateToFreshGuest,
  signOutAccount,
  subscribeAuthChanges,
  syncActiveProfileWithCloud,
} from './lib/cloudSync.js'
import { isSupabaseConfigured } from './lib/supabaseClient.js'
import { getAllUserStories } from './lib/userStories.js'
import {
  FAVORITES_STORAGE_KEY,
  FAVORITES_UPDATED_EVENT,
  getAllFavorites,
  readCachedFavorites,
  toggleFavorite,
} from './lib/favorites.js'
import { messages } from './i18n.js'

const THEME_CHOICE_KEY = 'story-library-theme-choice'
const LEGACY_THEME_KEY = 'story-library-theme'
const FONT_CHOICE_KEY = 'story-library-reader-font'
const ROUTE_SESSION_KEY = 'story-library-route'
const HISTORY_SESSION_KEY = 'story-library-history'
const MAX_HISTORY_ENTRIES = 50
const PAGE_TRANSITION_MS = 250
const HOME_ROUTE = { section: 'home', libraryMainCategory: 'stories', storyId: null, readerMode: 'read' }
const VALID_MAIN_CATEGORIES = new Set(mainCategories.map((category) => category.id))
const BUILT_IN_STORY_MAP = new Map([...stories, ...readableSuppliedStories].map((story) => [story.id, story]))
const THEME_META_COLORS = {
  warm: '#e7d5b4',
  light: '#f4f7fc',
  dark: '#171513',
}

function readSavedLanguage() {
  try {
    return window.localStorage.getItem('story-library-language') === 'my' ? 'my' : 'en'
  } catch {
    return 'en'
  }
}

function readSavedFont() {
  try {
    return window.localStorage.getItem(FONT_CHOICE_KEY) === 'serif' ? 'serif' : 'sans'
  } catch {
    return 'sans'
  }
}

function readSavedTheme() {
  try {
    const explicit = window.localStorage.getItem(THEME_CHOICE_KEY)
    if (explicit === 'light' || explicit === 'dark' || explicit === 'warm') return explicit
    // Preserve dark theme for users who previously opted into it, while upgrading
    // older auto-saved 'light' defaults to the new 'warm' default.
    if (window.localStorage.getItem(LEGACY_THEME_KEY) === 'dark') return 'dark'
    return 'warm'
  } catch {
    return 'warm'
  }
}

function isSupabaseAuthHash(hashValue) {
  return /(^#|&)(access_token|refresh_token|error_description)=|(^#|&)type=(signup|recovery|magiclink|invite)(&|$)/i.test(
    String(hashValue || ''),
  )
}

function parseHashRoute(hashValue) {
  if (isSupabaseAuthHash(hashValue)) {
    return { section: 'home', libraryMainCategory: 'stories', storyId: null, readerMode: 'read' }
  }
  const cleaned = String(hashValue || '')
    .replace(/^#/, '')
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')

  if (!cleaned) {
    return { section: 'home', libraryMainCategory: 'stories', storyId: null, readerMode: 'read' }
  }

  const [first, second] = cleaned.split('/').map((part) => {
    try {
      return decodeURIComponent(part)
    } catch {
      return part
    }
  })

  if (first === 'library') {
    const category = second && VALID_MAIN_CATEGORIES.has(second) ? second : 'stories'
    return { section: 'library', libraryMainCategory: category, storyId: null, readerMode: 'read' }
  }
  if (first === 'my-stories') {
    return { section: 'myStories', libraryMainCategory: 'stories', storyId: null, readerMode: 'read' }
  }
  if (first === 'progress') {
    return { section: 'progress', libraryMainCategory: 'stories', storyId: null, readerMode: 'read' }
  }
  if (first === 'garden') {
    return { section: 'garden', libraryMainCategory: 'stories', storyId: null, readerMode: 'read' }
  }
  if (first === 'about') {
    return { section: 'about', libraryMainCategory: 'stories', storyId: null, readerMode: 'read' }
  }
  if (first === 'welcome') {
    return { section: 'welcome', libraryMainCategory: 'stories', storyId: null, readerMode: 'read' }
  }
  if (first === 'quiz') {
    if (second) {
      return { section: 'quiz', libraryMainCategory: 'stories', storyId: second, readerMode: 'challenge' }
    }
    return { section: 'quiz', libraryMainCategory: 'stories', storyId: null, readerMode: 'read' }
  }
  if (first === 'read' && second) {
    return {
      section: second.startsWith('written-') ? 'myStories' : 'library',
      libraryMainCategory: 'stories',
      storyId: second,
      readerMode: 'read',
    }
  }
  if (first === 'read-along' && second) {
    return {
      section: second.startsWith('written-') ? 'myStories' : 'library',
      libraryMainCategory: 'stories',
      storyId: second,
      readerMode: 'readAlong',
    }
  }

  return { section: 'home', libraryMainCategory: 'stories', storyId: null, readerMode: 'read' }
}

function buildHashRoute({ section, libraryMainCategory, storyId, readerMode }) {
  if (storyId) {
    const encodedId = encodeURIComponent(storyId)
    if (readerMode === 'challenge') return `#/quiz/${encodedId}`
    if (readerMode === 'readAlong') return `#/read-along/${encodedId}`
    return `#/read/${encodedId}`
  }
  if (section === 'library') {
    return libraryMainCategory && libraryMainCategory !== 'stories'
      ? `#/library/${encodeURIComponent(libraryMainCategory)}`
      : '#/library'
  }
  if (section === 'quiz') return '#/quiz'
  if (section === 'myStories') return '#/my-stories'
  if (section === 'progress') return '#/progress'
  if (section === 'garden') return '#/garden'
  if (section === 'about') return '#/about'
  if (section === 'welcome') return '#/welcome'
  return '#/'
}

function readInitialHash() {
  if (typeof window === 'undefined') return ''
  if (window.location.hash) return window.location.hash
  try {
    return window.sessionStorage.getItem(ROUTE_SESSION_KEY) || ''
  } catch {
    return ''
  }
}

function saveSessionRoute(nextHash) {
  try {
    window.sessionStorage.setItem(ROUTE_SESSION_KEY, nextHash)
  } catch {
    // Route persistence still works via URL hash when sessionStorage is unavailable.
  }
}

function readSavedHistory() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.sessionStorage.getItem(HISTORY_SESSION_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((entry) => typeof entry === 'string')
      .slice(-MAX_HISTORY_ENTRIES)
      .map((hash) => parseHashRoute(hash))
  } catch {
    return []
  }
}

function saveSessionHistory(stack) {
  try {
    const hashes = stack.slice(-MAX_HISTORY_ENTRIES).map((route) => buildHashRoute(route))
    window.sessionStorage.setItem(HISTORY_SESSION_KEY, JSON.stringify(hashes))
  } catch {
    // In-memory history still works when sessionStorage is unavailable.
  }
}

const BROWSE_STATE_SESSION_KEY = 'story-library-browse-state-v1'
const VALID_SORT_ORDERS = new Set(['default', 'popular', 'recent', 'az', 'za'])
const VALID_PROGRESS_TABS = new Set(['continue', 'favorites'])

function readSavedBrowseState() {
  const fallback = {
    mainCategory: 'stories',
    subcategory: 'all',
    searchQuery: '',
    sortOrder: 'default',
    readableOnly: false,
    audioOnly: false,
    progressTab: 'continue',
  }
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.sessionStorage.getItem(BROWSE_STATE_SESSION_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return fallback
    return {
      mainCategory: VALID_MAIN_CATEGORIES.has(parsed.mainCategory) ? parsed.mainCategory : 'stories',
      subcategory: typeof parsed.subcategory === 'string' && parsed.subcategory ? parsed.subcategory : 'all',
      searchQuery: typeof parsed.searchQuery === 'string' ? parsed.searchQuery : '',
      sortOrder: VALID_SORT_ORDERS.has(parsed.sortOrder) ? parsed.sortOrder : 'default',
      readableOnly: Boolean(parsed.readableOnly),
      audioOnly: Boolean(parsed.audioOnly),
      progressTab: VALID_PROGRESS_TABS.has(parsed.progressTab) ? parsed.progressTab : 'continue',
    }
  } catch {
    return fallback
  }
}

function saveSessionBrowseState(state) {
  try {
    window.sessionStorage.setItem(BROWSE_STATE_SESSION_KEY, JSON.stringify(state))
  } catch {
    // Browse selections still stay preserved in memory if sessionStorage is unavailable.
  }
}

export default function App() {
  const [initialRoute] = useState(() => {
    const rawHash = readInitialHash()
    const parsed = parseHashRoute(rawHash)
    if (
      !isSupabaseAuthHash(rawHash) &&
      !hasSeenWelcome() &&
      parsed.section === 'home' &&
      !parsed.storyId
    ) {
      return { section: 'welcome', libraryMainCategory: 'stories', storyId: null, readerMode: 'read' }
    }
    return parsed
  })
  const [initialBrowseState] = useState(readSavedBrowseState)
  const [language, setLanguage] = useState(readSavedLanguage)
  const [theme, setTheme] = useState(readSavedTheme)
  const [fontStyle, setFontStyle] = useState(readSavedFont)
  const [profileName, setProfileName] = useState(readProfileNickname)
  const [profileAvatar, setProfileAvatar] = useState(readProfileAvatar)
  const [activeChildId, setActiveChildId] = useState(readLocalProfileId)
  const [accountSwitchNonce, setAccountSwitchNonce] = useState(0)
  const [authUser, setAuthUser] = useState(null)
  const [childProfiles, setChildProfiles] = useState([])
  const [syncStatus, setSyncStatus] = useState('idle')
  const [profileOpen, setProfileOpen] = useState(false)
  const [syncMenuOpen, setSyncMenuOpen] = useState(false)
  const [accountDialogOpen, setAccountDialogOpen] = useState(false)
  const [accountDialogMode, setAccountDialogMode] = useState(null)
  const [accountPromptMode, setAccountPromptMode] = useState(false)
  const [pendingFirstVisitAuthPrompt, setPendingFirstVisitAuthPrompt] = useState(false)
  const [librarySearchQuery, setLibrarySearchQuery] = useState(initialBrowseState.searchQuery)
  const [librarySubcategory, setLibrarySubcategory] = useState(initialBrowseState.subcategory)
  const [librarySortOrder, setLibrarySortOrder] = useState(initialBrowseState.sortOrder)
  const [libraryReadableOnly, setLibraryReadableOnly] = useState(initialBrowseState.readableOnly)
  const [libraryAudioOnly, setLibraryAudioOnly] = useState(initialBrowseState.audioOnly)
  const [progressTab, setProgressTab] = useState(initialBrowseState.progressTab)
  const [searchFocusNonce, setSearchFocusNonce] = useState(0)
  const [section, setSection] = useState(initialRoute.section)
  const showWelcome = section === 'welcome'
  const [libraryMainCategory, setLibraryMainCategory] = useState(
    initialRoute.section === 'library' ? initialRoute.libraryMainCategory : initialBrowseState.mainCategory,
  )
  const [activeStoryId, setActiveStoryId] = useState(initialRoute.storyId)
  const [selectedStory, setSelectedStory] = useState(
    () => (initialRoute.storyId ? BUILT_IN_STORY_MAP.get(initialRoute.storyId) || null : null),
  )
  const [pendingStory, setPendingStory] = useState(null)
  const [readerMode, setReaderMode] = useState(initialRoute.readerMode)
  const [offlineStatus, setOfflineStatus] = useState(null)
  const [favoriteEntries, setFavoriteEntries] = useState(readCachedFavorites)
  const [isPageTransitioning, setIsPageTransitioning] = useState(false)
  const favoriteIds = new Set(favoriteEntries.map((entry) => entry.storyId))
  const historyStackRef = useRef(null)
  if (historyStackRef.current === null) {
    historyStackRef.current = readSavedHistory()
  }
  const scrollPositionsRef = useRef(new Map())
  const pendingScrollRestoreRef = useRef(null)
  const expectedHashRef = useRef(null)
  const currentRouteRef = useRef(initialRoute)
  currentRouteRef.current = {
    section,
    libraryMainCategory,
    storyId: activeStoryId,
    readerMode,
  }
  const routeKey = buildHashRoute(currentRouteRef.current)
  const pageTransitionKey = section === 'library' && !activeStoryId ? '#/library' : routeKey
  const previousTransitionKeyRef = useRef(pageTransitionKey)

  useEffect(() => {
    saveSessionBrowseState({
      mainCategory: libraryMainCategory,
      subcategory: librarySubcategory,
      searchQuery: librarySearchQuery,
      sortOrder: librarySortOrder,
      readableOnly: libraryReadableOnly,
      audioOnly: libraryAudioOnly,
      progressTab,
    })
  }, [
    libraryAudioOnly,
    libraryMainCategory,
    libraryReadableOnly,
    librarySearchQuery,
    librarySortOrder,
    librarySubcategory,
    progressTab,
  ])

  useEffect(() => {
    if (previousTransitionKeyRef.current === pageTransitionKey) return undefined
    previousTransitionKeyRef.current = pageTransitionKey
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if (prefersReducedMotion) {
      setIsPageTransitioning(false)
      return undefined
    }
    setIsPageTransitioning(true)
    const timer = window.setTimeout(() => {
      setIsPageTransitioning(false)
    }, PAGE_TRANSITION_MS)
    return () => window.clearTimeout(timer)
  }, [pageTransitionKey])
  const text = messages[language]
  const closeProfileMenu = useCallback(() => setProfileOpen(false), [])
  const toggleProfileMenu = useCallback(() => setProfileOpen((open) => !open), [])
  const closeSyncMenu = useCallback(() => setSyncMenuOpen(false), [])
  const toggleSyncMenu = useCallback(() => setSyncMenuOpen((open) => !open), [])
  const lastSyncCompletedAtRef = useRef(0)
  const hasPendingLocalSyncRef = useRef(false)
  const runCloudSync = useCallback(async (targetUser, options) => {
    if (!targetUser || !isSupabaseConfigured) return null
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSyncStatus('offline')
      return null
    }
    hasPendingLocalSyncRef.current = false
    setSyncStatus('syncing')
    const previousChildId = readLocalProfileId()
    try {
      const result = await syncActiveProfileWithCloud(targetUser, options)
      if (result) {
        lastSyncCompletedAtRef.current = Date.now()
        setChildProfiles(result.childProfiles || [])
        if (result.activeProfile) {
          setActiveChildId(result.activeProfile.id)
          setProfileName(readProfileNickname())
          setProfileAvatar(readProfileAvatar())
        }
        setFavoriteEntries(readCachedFavorites())
        if (
          result.switchedLocalData ||
          (result.activeProfile?.id && result.activeProfile.id !== previousChildId)
        ) {
          setAccountSwitchNonce((current) => current + 1)
        }
        setSyncStatus('synced')
      }
      return result
    } catch (syncError) {
      if (syncError?.message === 'OFFLINE' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        setSyncStatus('offline')
      } else {
        setSyncStatus('error')
      }
      return null
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined
    let active = true

    getCurrentSession().then((session) => {
      if (!active) return
      const nextUser = session?.user || null
      setAuthUser(nextUser)
      if (nextUser) {
        runCloudSync(nextUser)
      } else if (!readAccountPromptDismissed()) {
        setPendingFirstVisitAuthPrompt(true)
      }
    })

    let authSyncTimer = null
    const scheduleAuthSync = (nextUser) => {
      if (authSyncTimer !== null) window.clearTimeout(authSyncTimer)
      // Defer outside Supabase's onAuthStateChange callback so supabase.from() never waits on the auth lock.
      authSyncTimer = window.setTimeout(() => {
        authSyncTimer = null
        if (active && nextUser) {
          runCloudSync(nextUser)
        }
      }, 0)
    }

    const unsubscribe = subscribeAuthChanges((session, event) => {
      if (!active) return
      const nextUser = session?.user || null
      setAuthUser(nextUser)
      if (event === 'PASSWORD_RECOVERY') {
        saveAccountPromptDismissed(true)
        setPendingFirstVisitAuthPrompt(false)
        setSection((current) => (current === 'welcome' ? 'home' : current))
        setAccountPromptMode(false)
        setAccountDialogMode('resetPassword')
        setAccountDialogOpen(true)
        if (nextUser) scheduleAuthSync(nextUser)
        return
      }
      if (nextUser) {
        saveAccountPromptDismissed(true)
        setPendingFirstVisitAuthPrompt(false)
        setAccountPromptMode(false)
        scheduleAuthSync(nextUser)
      } else {
        if (authSyncTimer !== null) {
          window.clearTimeout(authSyncTimer)
          authSyncTimer = null
        }
        setChildProfiles([])
        setSyncStatus('idle')
      }
    })

    return () => {
      active = false
      if (authSyncTimer !== null) window.clearTimeout(authSyncTimer)
      unsubscribe()
    }
  }, [runCloudSync])

  // Wait until the first-visit Welcome page finishes before showing the Sign in / Guest choice modal.
  useEffect(() => {
    if (!pendingFirstVisitAuthPrompt || authUser || accountDialogOpen || readAccountPromptDismissed()) {
      return undefined
    }
    if (showWelcome || isPageTransitioning || pendingStory || profileOpen) {
      return undefined
    }

    const promptTimer = window.setTimeout(() => {
      setPendingFirstVisitAuthPrompt(false)
      setAccountPromptMode(true)
      setAccountDialogOpen(true)
    }, 250)

    return () => window.clearTimeout(promptTimer)
  }, [
    accountDialogOpen,
    authUser,
    isPageTransitioning,
    pendingFirstVisitAuthPrompt,
    pendingStory,
    profileOpen,
    showWelcome,
  ])

  useEffect(() => {
    if (!authUser || !isSupabaseConfigured) return undefined
    const TAB_RETURN_SYNC_COOLDOWN_MS = 20_000
    let debounceTimer = null

    const flushPendingSync = () => {
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer)
        debounceTimer = null
      }
      if (!hasPendingLocalSyncRef.current) return
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return
      runCloudSync(authUser, { adoptExistingIfLocalEmpty: false })
    }

    const scheduleSync = () => {
      hasPendingLocalSyncRef.current = true
      if (debounceTimer !== null) window.clearTimeout(debounceTimer)
      debounceTimer = window.setTimeout(() => {
        debounceTimer = null
        runCloudSync(authUser, { adoptExistingIfLocalEmpty: false })
      }, 1400)
    }

    const handleOnline = () => {
      runCloudSync(authUser, { adoptExistingIfLocalEmpty: false })
    }
    const handleOffline = () => {
      setSyncStatus('offline')
    }
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushPendingSync()
        return
      }
      if (document.visibilityState === 'visible') {
        if (typeof navigator !== 'undefined' && navigator.onLine === false) return
        const stale = Date.now() - lastSyncCompletedAtRef.current >= TAB_RETURN_SYNC_COOLDOWN_MS
        if (hasPendingLocalSyncRef.current || stale) {
          if (debounceTimer !== null) {
            window.clearTimeout(debounceTimer)
            debounceTimer = null
          }
          runCloudSync(authUser, { adoptExistingIfLocalEmpty: false })
        }
      }
    }
    const handlePageHide = () => {
      flushPendingSync()
    }

    window.addEventListener(LOCAL_DATA_CHANGED_EVENT, scheduleSync)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('pagehide', handlePageHide)
    return () => {
      if (debounceTimer !== null) window.clearTimeout(debounceTimer)
      window.removeEventListener(LOCAL_DATA_CHANGED_EVENT, scheduleSync)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('pagehide', handlePageHide)
    }
  }, [authUser, runCloudSync])

  const handleSyncNow = useCallback(() => {
    if (!authUser) return
    runCloudSync(authUser, { adoptExistingIfLocalEmpty: false })
  }, [authUser, runCloudSync])

  const handleSwitchChild = useCallback(async (childProfile) => {
    if (!authUser || !childProfile?.id) return
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new Error('OFFLINE')
    }
    setSyncStatus('syncing')
    try {
      await syncActiveProfileWithCloud(authUser, { adoptExistingIfLocalEmpty: false })
      await pullChildProfileIntoLocal(childProfile)
      setActiveChildId(childProfile.id)
      setProfileName(readProfileNickname())
      setProfileAvatar(readProfileAvatar())
      setFavoriteEntries(readCachedFavorites())
      setAccountSwitchNonce((current) => current + 1)
      setSyncStatus('synced')
    } catch (error) {
      setSyncStatus(typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'error')
      throw error
    }
  }, [authUser])

  const handleAddChild = useCallback(async ({ nickname, avatarId }) => {
    if (!authUser) return
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new Error('OFFLINE')
    }
    setSyncStatus('syncing')
    try {
      await syncActiveProfileWithCloud(authUser, { adoptExistingIfLocalEmpty: false })
      const created = await createChildProfile(authUser.id, { nickname, avatarId })
      await pullChildProfileIntoLocal(created)
      setChildProfiles((current) => [...current, created])
      setActiveChildId(created.id)
      setProfileName(readProfileNickname())
      setProfileAvatar(readProfileAvatar())
      setFavoriteEntries(readCachedFavorites())
      setAccountSwitchNonce((current) => current + 1)
      setSyncStatus('synced')
    } catch (error) {
      setSyncStatus(typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'error')
      throw error
    }
  }, [authUser])

  const handleDeleteChild = useCallback(async (childProfile) => {
    if (!authUser || !childProfile?.id) return
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new Error('OFFLINE')
    }
    const remaining = childProfiles.filter((item) => item.id !== childProfile.id)
    if (remaining.length === 0) return

    setSyncStatus('syncing')
    try {
      const deletingActive = childProfile.id === activeChildId
      if (deletingActive) {
        const nextChild = remaining[0]
        await pullChildProfileIntoLocal(nextChild)
        setActiveChildId(nextChild.id)
        setProfileName(readProfileNickname())
        setProfileAvatar(readProfileAvatar())
        setFavoriteEntries(readCachedFavorites())
      }
      await deleteChildProfile(childProfile.id)
      setChildProfiles(remaining)
      if (deletingActive) {
        setAccountSwitchNonce((current) => current + 1)
      }
      setSyncStatus('synced')
    } catch (error) {
      setSyncStatus(typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'error')
      throw error
    }
  }, [activeChildId, authUser, childProfiles])

  const handleSignOut = useCallback(async () => {
    try {
      if (authUser && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
        await syncActiveProfileWithCloud(authUser, { adoptExistingIfLocalEmpty: false }).catch(() => {})
      }
      await signOutAccount().catch(() => {})
    } finally {
      const freshGuest = await resetLocalStateToFreshGuest().catch(() => ({
        profileId: readLocalProfileId(),
        nickname: '',
        avatarId: 'owl',
      }))
      setAuthUser(null)
      setChildProfiles([])
      setSyncStatus('idle')
      setActiveChildId(freshGuest.profileId)
      setProfileName(freshGuest.nickname)
      setProfileAvatar(freshGuest.avatarId)
      setFavoriteEntries([])
      setPendingStory(null)
      setActiveStoryId(null)
      setSelectedStory(null)
      setAccountSwitchNonce((current) => current + 1)
      closeProfileMenu()
      closeSyncMenu()
    }
  }, [authUser, closeProfileMenu, closeSyncMenu])
  const commitBrowserHash = useCallback((nextHash) => {
    if (typeof window === 'undefined') return
    saveSessionRoute(nextHash)
    if (window.location.hash !== nextHash) {
      expectedHashRef.current = nextHash
      window.location.hash = nextHash
    }
  }, [])
  const saveCurrentScrollPosition = useCallback(() => {
    if (typeof window === 'undefined') return
    const prevHash = buildHashRoute(currentRouteRef.current)
    scrollPositionsRef.current.set(prevHash, window.scrollY)
  }, [])
  const pushCurrentToHistory = useCallback((nextHash) => {
    saveCurrentScrollPosition()
    const prevRoute = currentRouteRef.current
    const prevHash = buildHashRoute(prevRoute)
    if (prevHash === nextHash) return
    const stack = historyStackRef.current
    const topRoute = stack[stack.length - 1]
    if (!topRoute || buildHashRoute(topRoute) !== prevHash) {
      stack.push(prevRoute)
      if (stack.length > MAX_HISTORY_ENTRIES) {
        stack.splice(0, stack.length - MAX_HISTORY_ENTRIES)
      }
      saveSessionHistory(stack)
    }
  }, [saveCurrentScrollPosition])
  const applyRoute = useCallback((route, { storyOverride } = {}) => {
    closeProfileMenu()
    closeSyncMenu()
    window.speechSynthesis?.cancel()
    setPendingStory(null)
    setSection(route.section)
    if (route.section === 'library' && route.libraryMainCategory) {
      setLibraryMainCategory(route.libraryMainCategory)
    }
    setReaderMode(route.readerMode)
    setActiveStoryId(route.storyId)
    if (!route.storyId) {
      setSelectedStory(null)
      return
    }
    if (storyOverride !== undefined) {
      setSelectedStory(storyOverride)
      return
    }
    const builtIn = BUILT_IN_STORY_MAP.get(route.storyId) || null
    if (route.readerMode === 'challenge') {
      setSelectedStory(builtIn && getStoryChallenge(builtIn.id)?.length ? builtIn : null)
    } else {
      setSelectedStory((current) => (current?.id === route.storyId ? current : builtIn))
    }
  }, [closeProfileMenu, closeSyncMenu])
  const handleSaveNickname = useCallback((nickname) => {
    if (!authUser) return false
    const result = saveProfileNickname(nickname)
    setProfileName(result.nickname)
    return result.saved
  }, [authUser])
  const handleSelectAvatar = useCallback((avatarId) => {
    if (!authUser) return false
    const result = saveProfileAvatar(avatarId)
    setProfileAvatar(result.avatarId)
    return result.saved
  }, [authUser])
  const handleToggleFavorite = useCallback((storyId) => {
    if (!storyId) return
    setFavoriteEntries((current) => {
      const exists = current.some((entry) => entry.storyId === storyId)
      if (exists) return current.filter((entry) => entry.storyId !== storyId)
      return [{ storyId, addedAt: new Date().toISOString() }, ...current]
    })
    toggleFavorite(storyId)
      .then((result) => {
        if (Array.isArray(result?.entries)) setFavoriteEntries(result.entries)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    let active = true
    const loadFavorites = () => {
      getAllFavorites()
        .then((items) => {
          if (active) setFavoriteEntries(items)
        })
        .catch(() => {})
    }
    const handleFavoritesUpdated = (event) => {
      if (Array.isArray(event.detail?.entries)) {
        setFavoriteEntries(event.detail.entries)
      } else {
        loadFavorites()
      }
    }
    const handleStorageChange = (event) => {
      if (event.key === FAVORITES_STORAGE_KEY) {
        setFavoriteEntries(readCachedFavorites())
      }
    }
    loadFavorites()
    window.addEventListener(FAVORITES_UPDATED_EVENT, handleFavoritesUpdated)
    window.addEventListener('storage', handleStorageChange)
    return () => {
      active = false
      window.removeEventListener(FAVORITES_UPDATED_EVENT, handleFavoritesUpdated)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])
  const handleThemeChange = useCallback((nextTheme) => {
    setTheme(nextTheme)
    try {
      window.localStorage.setItem(THEME_CHOICE_KEY, nextTheme)
      window.localStorage.setItem(LEGACY_THEME_KEY, nextTheme)
    } catch {
      // The selected theme still applies for the current session if storage is unavailable.
    }
  }, [])
  const handleFontChange = useCallback((nextFont) => {
    const normalized = nextFont === 'serif' ? 'serif' : 'sans'
    setFontStyle(normalized)
    try {
      window.localStorage.setItem(FONT_CHOICE_KEY, normalized)
    } catch {
      // The selected font still applies for the current session if storage is unavailable.
    }
  }, [])

  useEffect(() => {
    const onHashChange = () => {
      const route = parseHashRoute(window.location.hash)
      const nextHash = buildHashRoute(route)

      if (expectedHashRef.current === nextHash) {
        expectedHashRef.current = null
        return
      }

      const prevRoute = currentRouteRef.current
      const prevHash = buildHashRoute(prevRoute)
      let isReturningBack = false
      if (prevHash !== nextHash) {
        saveCurrentScrollPosition()
        const stack = historyStackRef.current
        const topRoute = stack[stack.length - 1]
        if (topRoute && buildHashRoute(topRoute) === nextHash) {
          stack.pop()
          saveSessionHistory(stack)
          isReturningBack = true
        } else if (!topRoute || buildHashRoute(topRoute) !== prevHash) {
          stack.push(prevRoute)
          if (stack.length > MAX_HISTORY_ENTRIES) {
            stack.splice(0, stack.length - MAX_HISTORY_ENTRIES)
          }
          saveSessionHistory(stack)
        }
      }

      if (isReturningBack && scrollPositionsRef.current.has(nextHash)) {
        pendingScrollRestoreRef.current = scrollPositionsRef.current.get(nextHash)
      } else {
        pendingScrollRestoreRef.current = 0
      }

      applyRoute(route)
    }

    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [applyRoute, saveCurrentScrollPosition])

  useEffect(() => {
    const currentHash = buildHashRoute({
      section,
      libraryMainCategory,
      storyId: activeStoryId,
      readerMode,
    })
    saveSessionRoute(currentHash)
    if (!isSupabaseAuthHash(window.location.hash) && window.location.hash !== currentHash) {
      window.history.replaceState(null, '', currentHash)
    }
  }, [activeStoryId, libraryMainCategory, readerMode, section])

  useEffect(() => {
    if (!activeStoryId) return undefined
    if (selectedStory?.id === activeStoryId) return undefined
    const builtIn = BUILT_IN_STORY_MAP.get(activeStoryId)
    if (builtIn) {
      if (readerMode === 'challenge' && !getStoryChallenge(builtIn.id)?.length) {
        setActiveStoryId(null)
        setSelectedStory(null)
        setSection('quiz')
        commitBrowserHash('#/quiz')
        return undefined
      }
      setSelectedStory(builtIn)
      return undefined
    }

    let active = true
    getAllUserStories()
      .then((userStories) => {
        if (!active) return
        const found = userStories.find((story) => story.id === activeStoryId)
        if (found) {
          setSelectedStory(found)
        } else {
          setActiveStoryId(null)
          setSelectedStory(null)
          setSection('myStories')
          commitBrowserHash('#/my-stories')
        }
      })
      .catch(() => {
        if (!active) return
        setActiveStoryId(null)
        setSelectedStory(null)
        setSection('home')
        commitBrowserHash('#/')
      })

    return () => { active = false }
  }, [activeStoryId, commitBrowserHash, readerMode, selectedStory])

  useEffect(() => {
    if (!import.meta.env.PROD) return undefined
    if (!('serviceWorker' in navigator)) {
      setOfflineStatus('unsupported')
      return undefined
    }

    let disposed = false
    const onMessage = (event) => {
      if (event.data?.type !== 'STORY_CONTENT_CACHE_STATUS' || disposed) return
      setOfflineStatus(event.data.ready ? 'ready' : 'partial')
    }
    const requestContentCache = (worker) => {
      if (disposed || !worker) return
      setOfflineStatus((prev) => (prev === 'ready' ? prev : 'preparing'))
      worker.postMessage({ type: 'CACHE_STORY_CONTENT' })
    }
    const onControllerChange = () => {
      requestContentCache(navigator.serviceWorker.controller)
    }
    const prepareOfflineContent = async () => {
      const currentController = navigator.serviceWorker.controller
      if (currentController) {
        requestContentCache(currentController)
      }
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
        await navigator.serviceWorker.ready
        const activeWorker = navigator.serviceWorker.controller || registration.active
        if (!disposed && activeWorker && activeWorker !== currentController) {
          requestContentCache(activeWorker)
        }
      } catch {
        if (!disposed && !currentController) setOfflineStatus('unsupported')
      }
    }

    navigator.serviceWorker.addEventListener('message', onMessage)
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange)
    window.addEventListener('online', prepareOfflineContent)
    prepareOfflineContent()
    return () => {
      disposed = true
      navigator.serviceWorker.removeEventListener('message', onMessage)
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange)
      window.removeEventListener('online', prepareOfflineContent)
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = language === 'my' ? 'my' : 'en'
    document.documentElement.translate = false
    document.documentElement.classList.add('notranslate')
    try {
      window.localStorage.setItem('story-library-language', language)
    } catch {
      // Language switching still works for this session if storage is unavailable.
    }
  }, [language])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    // `only light` opts out of browser-forced darkening while preserving our own dark theme.
    document.documentElement.style.colorScheme = theme === 'dark' ? 'dark' : 'only light'
    const themeColorMeta = document.querySelector('meta[name="theme-color"]')
    if (themeColorMeta) themeColorMeta.setAttribute('content', THEME_META_COLORS[theme] || THEME_META_COLORS.warm)
  }, [theme])

  useEffect(() => {
    document.documentElement.dataset.font = fontStyle
  }, [fontStyle])

  const navigate = (nextSection, nextCategory = null) => {
    const hasExplicitCategory = nextSection === 'library' && typeof nextCategory === 'string' && VALID_MAIN_CATEGORIES.has(nextCategory)
    if (hasExplicitCategory) {
      setLibrarySearchQuery('')
      setLibrarySubcategory('all')
    }
    const targetCategory = hasExplicitCategory ? nextCategory : libraryMainCategory
    const nextRoute = {
      section: nextSection,
      libraryMainCategory: targetCategory,
      storyId: null,
      readerMode: 'read',
    }
    const nextHash = buildHashRoute(nextRoute)
    pendingScrollRestoreRef.current = null
    pushCurrentToHistory(nextHash)
    applyRoute(nextRoute)
    commitBrowserHash(nextHash)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openStoryChoice = (story) => {
    closeProfileMenu()
    closeSyncMenu()
    setPendingStory(story)
  }

  const chooseStoryMode = (mode) => {
    if (!pendingStory) return
    const nextRoute = {
      section,
      libraryMainCategory,
      storyId: pendingStory.id,
      readerMode: mode,
    }
    const nextHash = buildHashRoute(nextRoute)
    pendingScrollRestoreRef.current = null
    pushCurrentToHistory(nextHash)
    applyRoute(nextRoute, { storyOverride: pendingStory })
    commitBrowserHash(nextHash)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const chooseMainCategory = (categoryId) => {
    navigate('library', categoryId)
  }

  const startStoryQuiz = (story) => {
    const nextRoute = {
      section: 'quiz',
      libraryMainCategory,
      storyId: story.id,
      readerMode: 'challenge',
    }
    const nextHash = buildHashRoute(nextRoute)
    pendingScrollRestoreRef.current = null
    pushCurrentToHistory(nextHash)
    applyRoute(nextRoute, { storyOverride: story })
    commitBrowserHash(nextHash)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goBack = () => {
    const currentHash = buildHashRoute(currentRouteRef.current)
    const stack = historyStackRef.current
    let targetRoute = null
    while (stack.length > 0) {
      const candidate = stack.pop()
      if (buildHashRoute(candidate) !== currentHash) {
        targetRoute = candidate
        break
      }
    }
    saveSessionHistory(stack)

    const nextRoute = targetRoute || HOME_ROUTE
    const nextHash = buildHashRoute(nextRoute)
    const savedScrollY = scrollPositionsRef.current.get(nextHash)
    pendingScrollRestoreRef.current = typeof savedScrollY === 'number' ? savedScrollY : 0
    applyRoute(nextRoute)
    commitBrowserHash(nextHash)
  }

  const openAccountDialog = (initialMode = null) => {
    const nextMode = typeof initialMode === 'string' ? initialMode : null
    closeProfileMenu()
    closeSyncMenu()
    setAccountPromptMode(false)
    setAccountDialogMode(nextMode)
    setAccountDialogOpen(true)
  }

  const openChangePasswordDialog = () => {
    closeProfileMenu()
    closeSyncMenu()
    setAccountPromptMode(false)
    setAccountDialogMode('changePassword')
    setAccountDialogOpen(true)
  }

  const openOfflineBackupDialog = () => {
    closeProfileMenu()
    closeSyncMenu()
    setAccountPromptMode(false)
    setAccountDialogMode('backup')
    setAccountDialogOpen(true)
  }

  const handleBackupRestored = async () => {
    setProfileName(readProfileNickname())
    setProfileAvatar(readProfileAvatar())
    try {
      const refreshedFavorites = await getAllFavorites()
      setFavoriteEntries(refreshedFavorites)
    } catch {
      // Ignore favorite refresh errors after restore.
    }
    setAccountSwitchNonce((current) => current + 1)
  }

  const openSearchInLibrary = (queryText = '') => {
    setAccountDialogOpen(false)
    if (section !== 'library' || activeStoryId || selectedStory) {
      navigate('library')
    } else {
      closeProfileMenu()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
    setLibrarySearchQuery(queryText)
    setSearchFocusNonce((current) => current + 1)
  }

  const handleFinishWelcome = useCallback(() => {
    setSection('home')
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const openWelcomeForTesting = useCallback(() => {
    clearSavedWelcomeStep()
    closeProfileMenu()
    setPendingStory(null)
    setSection('welcome')
    commitBrowserHash('#/welcome')
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [closeProfileMenu, commitBrowserHash])

  const contentSection = section
  const isResolvingStory = Boolean(activeStoryId && !selectedStory)

  useEffect(() => {
    if (isPageTransitioning || isResolvingStory) return undefined
    if (pendingScrollRestoreRef.current === null) return undefined
    const targetY = pendingScrollRestoreRef.current
    pendingScrollRestoreRef.current = null
    let retryTimer = null
    const frameId = window.requestAnimationFrame(() => {
      window.scrollTo({ top: targetY, behavior: 'auto' })
      if (targetY > 0 && Math.abs(window.scrollY - targetY) > 12) {
        retryTimer = window.setTimeout(() => {
          window.scrollTo({ top: targetY, behavior: 'auto' })
        }, 140)
      }
    })
    return () => {
      window.cancelAnimationFrame(frameId)
      if (retryTimer !== null) window.clearTimeout(retryTimer)
    }
  }, [isPageTransitioning, isResolvingStory, routeKey])

  if (showWelcome) {
    return (
      <WelcomePage
        text={text}
        language={language}
        onLanguageChange={setLanguage}
        onFinish={handleFinishWelcome}
      />
    )
  }

  return (
    <>
      <div className="min-h-screen overflow-x-clip bg-cream text-ink">
        <Header
          text={text}
          offlineStatus={offlineStatus}
          section={section}
          isStoryOpen={Boolean(activeStoryId || selectedStory || pendingStory)}
          profileOpen={profileOpen}
          profileName={profileName}
          profileAvatar={profileAvatar}
          language={language}
          onLanguageChange={setLanguage}
          theme={theme}
          onThemeChange={handleThemeChange}
          fontStyle={fontStyle}
          onFontChange={handleFontChange}
          onSaveNickname={handleSaveNickname}
          onSelectAvatar={handleSelectAvatar}
          onCloseProfile={closeProfileMenu}
          onToggleProfile={toggleProfileMenu}
          onSearchInLibrary={openSearchInLibrary}
          onChooseStory={openStoryChoice}
          onOpenAccount={openAccountDialog}
          authUser={authUser}
          syncStatus={syncStatus}
          onNavigate={navigate}
        />

        <main className={`${contentSection === 'home' && !activeStoryId && !selectedStory ? 'min-h-[calc(100vh-76px)] w-full bg-white transition-colors duration-500 ease-in-out warm:bg-[#F5E6C8] dark:bg-[#10192f]' : 'mx-auto min-h-[calc(100vh-76px)] w-full max-w-[1240px] px-8 pt-8 pb-10 max-wide:px-6 max-tablet:min-h-[calc(100vh-112px)] max-tablet:px-5 max-tablet:py-6 max-compact:px-4 max-compact:pt-5 max-compact:pb-8'}`}>
          {isPageTransitioning ? (
            <PageLoader label={text.loadingPage} />
          ) : isResolvingStory ? (
            <PageLoader label={text.progressLoading} />
          ) : selectedStory ? (
            readerMode === 'challenge' ? (
              <ChallengePage
                key={selectedStory.id}
                story={selectedStory}
                language={language}
                text={text}
                onOpenGarden={() => navigate('garden')}
                onReadStory={openStoryChoice}
                onBack={goBack}
              />
            ) : (
              <ReaderPage key={selectedStory.id} story={selectedStory} mode={readerMode} language={language} text={text} theme={theme} readerFont={fontStyle} onReaderFontChange={handleFontChange} onThemeChange={handleThemeChange} onStartQuiz={startStoryQuiz} onOpenGarden={() => navigate('garden')} suspendAudio={profileOpen || syncMenuOpen || accountDialogOpen} onBack={goBack} />
            )
          ) : contentSection === 'home' ? (
            <HomePage
              key={`home-${accountSwitchNonce}`}
              text={text}
              language={language}
              onNavigate={navigate}
              onChooseStory={openStoryChoice}
              onChooseMainCategory={chooseMainCategory}
              onStartQuiz={startStoryQuiz}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
            />
          ) : contentSection === 'library' ? (
            <LibraryPage
              key={`library-${accountSwitchNonce}`}
              text={text}
              language={language}
              activeMainCategory={libraryMainCategory}
              onMainCategoryChange={setLibraryMainCategory}
              activeSubcategory={librarySubcategory}
              onSubcategoryChange={setLibrarySubcategory}
              searchQuery={librarySearchQuery}
              onSearchQueryChange={setLibrarySearchQuery}
              sortOrder={librarySortOrder}
              onSortOrderChange={setLibrarySortOrder}
              readableOnly={libraryReadableOnly}
              onReadableOnlyChange={setLibraryReadableOnly}
              audioOnly={libraryAudioOnly}
              onAudioOnlyChange={setLibraryAudioOnly}
              searchFocusNonce={searchFocusNonce}
              onChooseStory={openStoryChoice}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onBack={goBack}
            />
          ) : contentSection === 'quiz' ? (
            <QuizPage key={`quiz-${accountSwitchNonce}`} text={text} language={language} onStartQuiz={startStoryQuiz} onBack={goBack} />
          ) : contentSection === 'myStories' ? (
            <MyStoriesPage
              key={`myStories-${accountSwitchNonce}`}
              text={text}
              language={language}
              onChooseStory={openStoryChoice}
              onOpenGarden={() => navigate('garden')}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onBack={goBack}
            />
          ) : contentSection === 'progress' ? (
            <ProgressPage
              key={`progress-${accountSwitchNonce}`}
              text={text}
              language={language}
              activeTab={progressTab}
              onTabChange={setProgressTab}
              onContinueStory={openStoryChoice}
              onExplore={() => navigate('library')}
              favoriteEntries={favoriteEntries}
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
              onBack={goBack}
            />
          ) : contentSection === 'garden' ? (
            <GardenPage
              key={`garden-${accountSwitchNonce}`}
              text={text}
              language={language}
              onNavigate={navigate}
              onBack={goBack}
            />
          ) : contentSection === 'about' ? (
            <AboutPage text={text} onNavigate={navigate} onBack={goBack} />
          ) : null}

          {!isPageTransitioning && (
            <PageFooter
              text={text}
              onBlue={contentSection === 'home' && !activeStoryId && !selectedStory}
              onNavigate={navigate}
            />
          )}
        </main>
        {contentSection === 'home' && !activeStoryId && !selectedStory && (
          <button
            type="button"
            onClick={openWelcomeForTesting}
            aria-label={text.welcomeTestButtonAria}
            title={text.welcomeTestButtonAria}
            className="fixed left-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-white bg-[#3978d6] px-4 py-2 text-xs font-extrabold text-white shadow-[0_5px_0_#2456a6,0_12px_24px_rgba(24,52,92,0.28)] transition-[transform,background,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[#2c66bf] active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus warm:border-[#F2E6CE] warm:bg-[#B88B36] warm:text-white warm:shadow-[0_4px_0_#8C6621,0_12px_22px_rgba(84,65,40,0.28)] warm:hover:bg-[#a3792c] dark:border-[#171513] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_4px_0_#A87B22,0_12px_26px_rgba(0,0,0,0.5)] dark:hover:bg-[#F2C666] max-tablet:left-3.5 max-tablet:min-h-10 max-tablet:gap-1.5 max-tablet:px-3 max-tablet:text-[11px]"
          >
            <SparklesIcon className="size-4 shrink-0 max-tablet:size-3.5" aria-hidden="true" />
            <span>{text.welcomeTestButton}</span>
          </button>
        )}
        {!activeStoryId && !selectedStory && (
          <BackToTopButton label={text.backToTop} />
        )}
        {accountDialogOpen && (
          <AccountDialog
            key={`${accountDialogMode || 'default'}-${accountPromptMode ? 'welcome' : 'manual'}-${authUser?.id || 'guest'}`}
            text={text}
            language={language}
            isFirstVisitPrompt={accountPromptMode}
            initialMode={accountDialogMode}
            authUser={authUser}
            syncStatus={syncStatus}
            childProfiles={childProfiles}
            activeChildId={activeChildId}
            onSyncNow={handleSyncNow}
            onSwitchChild={handleSwitchChild}
            onAddChild={handleAddChild}
            onDeleteChild={handleDeleteChild}
            onSignOut={handleSignOut}
            onClose={() => {
              setPendingFirstVisitAuthPrompt(false)
              setAccountDialogOpen(false)
              setAccountDialogMode(null)
              setAccountPromptMode(false)
              if (typeof window !== 'undefined' && isSupabaseAuthHash(window.location.hash)) {
                window.history.replaceState(null, '', '#/')
              }
            }}
            onSkipLocal={() => {
              setPendingFirstVisitAuthPrompt(false)
              saveAccountPromptDismissed(true)
            }}
            onPasswordUpdated={() => {
              if (typeof window !== 'undefined' && isSupabaseAuthHash(window.location.hash)) {
                window.history.replaceState(null, '', '#/')
              }
            }}
            onBackupRestored={handleBackupRestored}
            onAuthSuccess={(session) => {
              setPendingFirstVisitAuthPrompt(false)
              saveAccountPromptDismissed(true)
              if (session?.user) {
                setAuthUser(session.user)
              }
            }}
          />
        )}
        {pendingStory && (
          <StoryModeDialog
            story={pendingStory}
            language={language}
            text={text}
            onChoose={chooseStoryMode}
            onCancel={() => setPendingStory(null)}
          />
        )}
      </div>
    </>
  )
}
