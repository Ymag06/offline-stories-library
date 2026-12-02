import { useCallback, useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import PageFooter from './components/PageFooter.jsx'
import HomePage from './pages/HomePage.jsx'
import LibraryPage from './pages/LibraryPage.jsx'
import MyStoriesPage from './pages/MyStoriesPage.jsx'
import ProgressPage from './pages/ProgressPage.jsx'
import ReaderPage from './pages/ReaderPage.jsx'
import ChallengePage from './pages/ChallengePage.jsx'
import QuizPage from './pages/QuizPage.jsx'
import StoryModeDialog from './components/StoryModeDialog.jsx'
import { readProfileNickname, saveProfileNickname } from './lib/localProfile.js'
import { messages } from './i18n.js'

function readSavedLanguage() {
  try {
    return window.localStorage.getItem('story-library-language') === 'my' ? 'my' : 'en'
  } catch {
    return 'en'
  }
}

function readSavedTheme() {
  try {
    const saved = window.localStorage.getItem('story-library-theme')
    if (saved === 'light' || saved === 'dark' || saved === 'warm') return saved
    return 'warm'
  } catch {
    return 'warm'
  }
}

export default function App() {
  const [language, setLanguage] = useState(readSavedLanguage)
  const [theme, setTheme] = useState(readSavedTheme)
  const [profileName, setProfileName] = useState(readProfileNickname)
  const [profileOpen, setProfileOpen] = useState(false)
  const [section, setSection] = useState('home')
  const [libraryMainCategory, setLibraryMainCategory] = useState('stories')
  const [selectedStory, setSelectedStory] = useState(null)
  const [pendingStory, setPendingStory] = useState(null)
  const [readerMode, setReaderMode] = useState('read')
  const [offlineStatus, setOfflineStatus] = useState(null)
  const text = messages[language]
  const closeProfileMenu = useCallback(() => setProfileOpen(false), [])
  const toggleProfileMenu = useCallback(() => setProfileOpen((open) => !open), [])
  const handleSaveNickname = useCallback((nickname) => {
    const result = saveProfileNickname(nickname)
    setProfileName(result.nickname)
    return result.saved
  }, [])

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
    const prepareOfflineContent = async () => {
      const currentController = navigator.serviceWorker.controller
      currentController?.postMessage({ type: 'CACHE_STORY_CONTENT' })
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
        await navigator.serviceWorker.ready
        const activeWorker = registration.active || navigator.serviceWorker.controller
        if (!disposed && activeWorker && activeWorker !== currentController) activeWorker.postMessage({ type: 'CACHE_STORY_CONTENT' })
      } catch {
        if (!disposed && !currentController) setOfflineStatus('unsupported')
      }
    }

    navigator.serviceWorker.addEventListener('message', onMessage)
    window.addEventListener('online', prepareOfflineContent)
    prepareOfflineContent()
    return () => {
      disposed = true
      navigator.serviceWorker.removeEventListener('message', onMessage)
      window.removeEventListener('online', prepareOfflineContent)
    }
  }, [])

  useEffect(() => {
    document.documentElement.lang = language === 'my' ? 'my' : 'en'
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
    try {
      window.localStorage.setItem('story-library-theme', theme)
    } catch {
      // The selected theme still applies for the current session if storage is unavailable.
    }
  }, [theme])

  const navigate = (nextSection) => {
    closeProfileMenu()
    window.speechSynthesis?.cancel()
    setSection(nextSection)
    setSelectedStory(null)
    setPendingStory(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openStoryChoice = (story) => {
    closeProfileMenu()
    setPendingStory(story)
  }

  const chooseStoryMode = (mode) => {
    closeProfileMenu()
    setReaderMode(mode)
    setSelectedStory(pendingStory)
    setPendingStory(null)
  }

  const chooseMainCategory = (categoryId) => {
    setLibraryMainCategory(categoryId)
    navigate('library')
  }

  const startStoryQuiz = (story) => {
    closeProfileMenu()
    window.speechSynthesis?.cancel()
    setReaderMode('challenge')
    setSelectedStory(story)
    setPendingStory(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const contentSection = section

  return (
    <>
      <div className="min-h-screen overflow-hidden bg-cream text-ink">
        <Header
          text={text}
          offlineStatus={offlineStatus}
          section={section}
          isStoryOpen={Boolean(selectedStory || pendingStory)}
          profileOpen={profileOpen}
          profileName={profileName}
          language={language}
          onLanguageChange={setLanguage}
          theme={theme}
          onThemeChange={setTheme}
          onSaveNickname={handleSaveNickname}
          onCloseProfile={closeProfileMenu}
          onToggleProfile={toggleProfileMenu}
          onNavigate={navigate}
        />

        <main className={`${contentSection === 'home' && !selectedStory ? 'min-h-[calc(100vh-82px)] w-full bg-[#56a4e8] pb-10 transition-colors duration-700 ease-in-out warm:bg-[#F5E6C8] dark:bg-[#142653]' : 'mx-auto min-h-[calc(100vh-82px)] w-full max-w-[1240px] px-8 pt-8 pb-10 max-wide:px-6 max-tablet:min-h-[calc(100vh-112px)] max-tablet:px-5 max-tablet:py-6 max-compact:px-4 max-compact:pt-5 max-compact:pb-8'}`}>
          {selectedStory ? (
            readerMode === 'challenge' ? (
              <ChallengePage key={selectedStory.id} story={selectedStory} language={language} text={text} onBack={() => setSelectedStory(null)} />
            ) : (
              <ReaderPage key={selectedStory.id} story={selectedStory} mode={readerMode} language={language} text={text} theme={theme} onLanguageChange={setLanguage} onThemeChange={setTheme} suspendAudio={profileOpen} onBack={() => { closeProfileMenu(); window.speechSynthesis?.cancel(); setSelectedStory(null) }} />
            )
          ) : contentSection === 'home' ? (
            <HomePage text={text} language={language} onNavigate={navigate} onChooseStory={openStoryChoice} onChooseMainCategory={chooseMainCategory} />
          ) : contentSection === 'library' ? (
            <LibraryPage text={text} language={language} initialMainCategory={libraryMainCategory} onChooseStory={openStoryChoice} />
          ) : contentSection === 'quiz' ? (
            <QuizPage text={text} language={language} onStartQuiz={startStoryQuiz} />
          ) : contentSection === 'myStories' ? (
            <MyStoriesPage text={text} language={language} onChooseStory={openStoryChoice} />
          ) : contentSection === 'progress' ? (
            <ProgressPage text={text} language={language} onContinueStory={openStoryChoice} onExplore={() => navigate('library')} />
          ) : null}

          <PageFooter text={text} onBlue={contentSection === 'home' && !selectedStory} />
        </main>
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

