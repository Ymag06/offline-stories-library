import { useEffect, useRef, useState } from 'react'
import { primaryButtonClasses, secondaryButtonClasses } from './buttonClasses.js'
import { ArrowRightIcon, CheckCircleIcon, ChevronLeftIcon, CloseIcon, SparklesIcon, UserIcon } from './Icons.jsx'
import { signInWithEmail, signInWithGoogle, signUpWithEmail } from '../lib/cloudSync.js'
import { isSupabaseConfigured } from '../lib/supabaseClient.js'

export default function AccountDialog({
  text,
  isFirstVisitPrompt = false,
  authUser = null,
  onClose,
  onSkipLocal,
  onAuthSuccess,
}) {
  const [step, setStep] = useState(isFirstVisitPrompt && !authUser ? 'choice' : 'auth')
  const [mode, setMode] = useState(isFirstVisitPrompt ? 'signUp' : 'signIn')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const emailInputRef = useRef(null)
  const signInChoiceRef = useRef(null)
  const skipButtonRef = useRef(null)

  const handleSkip = () => {
    onSkipLocal?.()
    onClose()
  }

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        if (isFirstVisitPrompt) onSkipLocal?.()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    if (step === 'choice') {
      signInChoiceRef.current?.focus()
    } else if (isSupabaseConfigured) {
      emailInputRef.current?.focus()
    } else {
      skipButtonRef.current?.focus()
    }
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isFirstVisitPrompt, onClose, onSkipLocal, step, submitting])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setInfoMessage('')

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError(text.accountErrorEmailRequired)
      emailInputRef.current?.focus()
      return
    }
    if (password.length < 6) {
      setError(text.accountErrorPasswordMin)
      return
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setError(text.accountErrorOffline)
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'signUp') {
        const result = await signUpWithEmail(trimmedEmail, password)
        if (result.alreadyRegistered) {
          setMode('signIn')
          setInfoMessage(text.accountAlreadyExists)
        } else if (result.needsEmailConfirmation) {
          setInfoMessage(text.accountCheckEmail)
          setPassword('')
        } else if (result.session) {
          onAuthSuccess?.(result.session)
          onClose()
        }
      } else {
        const result = await signInWithEmail(trimmedEmail, password)
        if (result.session) {
          onAuthSuccess?.(result.session)
          onClose()
        }
      }
    } catch (authError) {
      setError(authError?.message || text.accountErrorGeneric)
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoogleSignIn = async () => {
    setError('')
    setInfoMessage('')
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setError(text.accountErrorOffline)
      return
    }
    setSubmitting(true)
    try {
      await signInWithGoogle()
    } catch (authError) {
      setError(authError?.message || text.accountErrorGeneric)
      setSubmitting(false)
    }
  }

  const isChoiceStep = step === 'choice'
  const title = isChoiceStep
    ? text.accountFirstVisitTitle
    : authUser
      ? text.switchAccountTitle
      : mode === 'signIn'
        ? text.accountDialogTitleSignIn
        : text.accountDialogTitleSignUp

  return (
    <div
      className="dialog-backdrop-in fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[rgba(17,31,58,0.55)] p-5 backdrop-blur-[5px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) handleSkip()
      }}
    >
      <section
        className="dialog-panel-in w-full max-w-[470px] rounded-[24px] border border-[#d6e0f0] bg-card p-[clamp(20px,5vw,28px)] text-ink shadow-[0_24px_70px_rgba(17,31,58,0.28)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:shadow-[0_26px_72px_rgba(0,0,0,0.55)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-dialog-title"
      >
        <div className="flex items-start justify-between gap-3">
          {isFirstVisitPrompt && !isChoiceStep ? (
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setStep('choice')
                setError('')
                setInfoMessage('')
              }}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-[#d6e0f0] bg-white px-3 py-1 text-xs font-extrabold text-[#354c73] transition-colors hover:bg-[#edf2fb] disabled:opacity-50 warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F3ECE1] dark:hover:bg-[#37312A]"
            >
              <ChevronLeftIcon className="size-3.5" />
              <span>{text.back}</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf1ff] px-3 py-1 text-[11px] font-extrabold text-[#264b9e] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#332A1B] dark:text-[#F6D78F]">
              <SparklesIcon className="size-3.5" />
              <span>{isChoiceStep ? text.accountWelcomeBadge : text.accountComingSoonBadge}</span>
            </span>
          )}
          <button
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-[#d6e0f0] bg-white text-[#4a5a75] shadow-[0_2px_0_rgba(35,51,77,0.08)] transition-[transform,background] hover:bg-[#edf2fb] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] disabled:opacity-50 warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F3ECE1] dark:hover:bg-[#37312A]"
            type="button"
            disabled={submitting}
            onClick={handleSkip}
            aria-label={text.cancel}
          >
            <CloseIcon className="size-4" />
          </button>
        </div>

        <div className="mt-3.5 flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#eaf1ff] text-[#315fce] warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:bg-[#332A1B] dark:text-[#EAB952]" aria-hidden="true">
            <UserIcon className="size-5" />
          </span>
          <h2 id="account-dialog-title" className="m-0 font-story text-[21px] font-bold leading-tight text-green-dark my:leading-[1.55] max-compact:text-[18px]">
            {title}
          </h2>
        </div>

        {isChoiceStep ? (
          <>
            <p className="mt-2.5 mb-0 text-[13.5px] leading-[1.6] text-muted dark:text-[#C7BEB1]">
              {text.accountFirstVisitBody}
            </p>

            <div className="mt-4 rounded-2xl border border-[#dfe8f5] bg-[#f5f8fe] p-3.5 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723]">
              <p className="m-0 text-[11px] font-extrabold uppercase tracking-[0.06em] text-[#4e6180] warm:text-[#5B4631] dark:text-[#B9AEA0]">
                {text.accountGuestUnlocksTitle}
              </p>
              <ul className="mt-2 mb-0 grid list-none gap-1.5 p-0 text-xs font-bold text-[#23334d] warm:text-[#3E3226] dark:text-[#F3ECE1]">
                <li className="flex items-start gap-2">
                  <CheckCircleIcon className="mt-0.5 size-4 shrink-0 text-[#2a9d5c] warm:text-[#557B4C] dark:text-[#86C99E]" />
                  <span>{text.accountGuestUnlocksProfile}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircleIcon className="mt-0.5 size-4 shrink-0 text-[#2a9d5c] warm:text-[#557B4C] dark:text-[#86C99E]" />
                  <span>{text.accountGuestUnlocksSync}</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircleIcon className="mt-0.5 size-4 shrink-0 text-[#2a9d5c] warm:text-[#557B4C] dark:text-[#86C99E]" />
                  <span>{text.accountGuestUnlocksChildren}</span>
                </li>
              </ul>
            </div>

            <div className="mt-4 grid gap-2.5">
              <button
                ref={signInChoiceRef}
                type="button"
                onClick={() => {
                  setMode('signIn')
                  setStep('auth')
                }}
                className={`${primaryButtonClasses} w-full justify-between px-4`}
              >
                <span className="inline-flex items-center gap-2">
                  <UserIcon className="size-4 shrink-0" />
                  <span>{text.accountSignInOrCreateCta}</span>
                </span>
                <ArrowRightIcon className="size-4 shrink-0" />
              </button>

              <button
                ref={skipButtonRef}
                type="button"
                onClick={handleSkip}
                className={`${secondaryButtonClasses} w-full`}
              >
                <span>{text.accountContinueAsGuest}</span>
              </button>
            </div>

            <p className="mt-3.5 mb-0 text-[11.5px] leading-[1.55] text-muted dark:text-[#B9AEA0]">
              {text.accountWelcomeGuestNote}
            </p>
          </>
        ) : (
          <>
            <p className="mt-2.5 mb-0 text-[13px] leading-[1.55] text-muted dark:text-[#C7BEB1]">
              {text.accountDialogBody}
            </p>

            {authUser?.email && (
              <p className="mt-2.5 mb-0 rounded-xl border border-[#cde0d3] bg-[#edf8f1] px-3 py-2 text-xs font-bold text-[#1f5c39] warm:border-[#95B185] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#1F2E24] dark:text-[#A9DFBA]">
                {text.switchAccountCurrentLabel}: <span className="font-extrabold">{authUser.email}</span>
              </p>
            )}

            {isSupabaseConfigured ? (
              <>
                <div
                  className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-[#dfe8f5] bg-[#f3f7fc] p-1 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#1A1815]"
                  role="tablist"
                  aria-label={text.accountSignInPill}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signIn'}
                    onClick={() => {
                      setMode('signIn')
                      setError('')
                      setInfoMessage('')
                    }}
                    className={`min-h-10 cursor-pointer rounded-xl border-0 px-3 text-xs font-extrabold transition-[background,color,box-shadow] ${
                      mode === 'signIn'
                        ? 'bg-white text-[#1e355e] shadow-[0_2px_8px_rgba(30,53,94,0.1)] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:bg-[#2B2620] dark:text-[#F6D78F]'
                        : 'bg-transparent text-[#586a87] hover:text-[#1e355e] warm:text-[#73624E] warm:hover:text-[#3E3226] dark:text-[#B9AEA0] dark:hover:text-[#F3ECE1]'
                    }`}
                  >
                    {text.accountSignInPill}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signUp'}
                    onClick={() => {
                      setMode('signUp')
                      setError('')
                      setInfoMessage('')
                    }}
                    className={`min-h-10 cursor-pointer rounded-xl border-0 px-3 text-xs font-extrabold transition-[background,color,box-shadow] ${
                      mode === 'signUp'
                        ? 'bg-white text-[#1e355e] shadow-[0_2px_8px_rgba(30,53,94,0.1)] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:bg-[#2B2620] dark:text-[#F6D78F]'
                        : 'bg-transparent text-[#586a87] hover:text-[#1e355e] warm:text-[#73624E] warm:hover:text-[#3E3226] dark:text-[#B9AEA0] dark:hover:text-[#F3ECE1]'
                    }`}
                  >
                    {text.accountSignUpTab}
                  </button>
                </div>

                <form className="mt-4 grid gap-3" onSubmit={handleSubmit} noValidate>
                  <label className="grid gap-1 text-xs font-extrabold text-ink">
                    <span>{text.accountEmailLabel}</span>
                    <input
                      ref={emailInputRef}
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder={text.accountEmailPlaceholder}
                      disabled={submitting}
                      className="min-h-11 w-full rounded-xl border border-[#cdd7ea] bg-white px-3.5 text-sm font-medium text-[#23334d] outline-none focus:border-[#315fce] focus:ring-2 focus:ring-[#315fce]/20 warm:border-[#C6A76E] warm:bg-[#FAF3E4] warm:text-[#3E3226] warm:focus:border-[#B3934E] warm:focus:ring-[#DBC282]/50 dark:border-line dark:bg-[#1A1816] dark:text-[#F3ECE1] dark:focus:border-[#EAB952] dark:focus:ring-[#EAB952]/25"
                    />
                  </label>

                  <label className="grid gap-1 text-xs font-extrabold text-ink">
                    <span>{text.accountPasswordLabel}</span>
                    <input
                      type="password"
                      autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder={text.accountPasswordPlaceholder}
                      disabled={submitting}
                      className="min-h-11 w-full rounded-xl border border-[#cdd7ea] bg-white px-3.5 text-sm font-medium text-[#23334d] outline-none focus:border-[#315fce] focus:ring-2 focus:ring-[#315fce]/20 warm:border-[#C6A76E] warm:bg-[#FAF3E4] warm:text-[#3E3226] warm:focus:border-[#B3934E] warm:focus:ring-[#DBC282]/50 dark:border-line dark:bg-[#1A1816] dark:text-[#F3ECE1] dark:focus:border-[#EAB952] dark:focus:ring-[#EAB952]/25"
                    />
                  </label>

                  {error && (
                    <p className="m-0 rounded-xl bg-[#f9e8e2] px-3 py-2 text-xs font-bold leading-[1.45] text-[#934b3d] dark:bg-[#3A2322] dark:text-[#ffd9cc]" role="alert">
                      {error}
                    </p>
                  )}

                  {infoMessage && (
                    <p className="m-0 flex items-start gap-2 rounded-xl border border-[#b8d8bd] bg-[#e9f4ea] px-3 py-2 text-xs font-bold leading-[1.45] text-[#2f6440] warm:border-[#9AB589] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#23372A] dark:text-[#d6ebd8]" role="status">
                      <CheckCircleIcon className="mt-0.5 size-4 shrink-0" />
                      <span>{infoMessage}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className={`${primaryButtonClasses} mt-1 w-full`}
                  >
                    {submitting
                      ? text.accountWorking
                      : mode === 'signUp'
                        ? text.accountSignUpAction
                        : text.accountSignInAction}
                  </button>
                </form>

                <div className="my-3.5 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
                  <span className="h-px flex-1 bg-ink/12 dark:bg-line" />
                  <span>{text.accountOrDivider}</span>
                  <span className="h-px flex-1 bg-ink/12 dark:bg-line" />
                </div>

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleGoogleSignIn}
                  className={`${secondaryButtonClasses} w-full`}
                >
                  <svg className="size-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.65Z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.88-3c-1.07.72-2.44 1.15-4.05 1.15-3.12 0-5.76-2.1-6.7-4.93H1.3v3.09A12 12 0 0 0 12 24Z" />
                    <path fill="#FBBC05" d="M5.3 14.32a7.2 7.2 0 0 1 0-4.64V6.59H1.3a12 12 0 0 0 0 10.82l4-3.09Z" />
                    <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.3 6.59l4 3.09c.94-2.83 3.58-4.93 6.7-4.93Z" />
                  </svg>
                  <span>{text.accountContinueGoogle}</span>
                </button>
              </>
            ) : (
              <div className="mt-4 rounded-2xl border border-[#e2eaf7] bg-[#f7faff] p-3.5 text-xs leading-[1.55] text-[#264178] warm:border-[#C6A76E] warm:bg-[#E7D5B4]/80 warm:text-[#3E3226] dark:border-line dark:bg-[#2B2723] dark:text-[#E5DAC9]">
                {text.accountNotConfiguredNote}
              </div>
            )}

            <p className="mt-3.5 mb-0 text-[11px] leading-[1.5] text-muted dark:text-[#B9AEA0]">
              {text.accountDialogComingSoonNote}
            </p>

            {!authUser && (
              <button
                ref={skipButtonRef}
                type="button"
                disabled={submitting}
                onClick={handleSkip}
                className="mt-3 inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-2xl border-0 bg-transparent px-4 py-2 text-xs font-extrabold text-[#495f82] transition-colors hover:bg-[#eef4ff] hover:text-[#1e355e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus warm:text-[#5B4631] warm:hover:bg-[#E7D5B4] dark:text-[#C7BEB1] dark:hover:bg-[#2B2723] dark:hover:text-[#F6D78F]"
              >
                {text.accountContinueAsGuest}
              </button>
            )}
          </>
        )}
      </section>
    </div>
  )
}
