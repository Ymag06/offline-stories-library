import { useEffect, useRef, useState } from 'react'
import { primaryButtonClasses, secondaryButtonClasses } from './buttonClasses.js'
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  CloseIcon,
  EyeIcon,
  EyeOffIcon,
  SparklesIcon,
  UserIcon,
} from './Icons.jsx'
import {
  classifyAuthError,
  requestPasswordReset,
  resendConfirmationEmail,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
  updateAccountPassword,
} from '../lib/cloudSync.js'
import { isGoogleAuthEnabled, isSupabaseConfigured } from '../lib/supabaseClient.js'

function evaluatePasswordStrength(value) {
  const str = String(value || '')
  const hasMinLength = str.length >= 8
  const hasUpper = /[A-Z]/.test(str)
  const hasLower = /[a-z]/.test(str)
  const hasNumber = /[0-9]/.test(str)
  const passedCount = [hasMinLength, hasUpper, hasLower, hasNumber].filter(Boolean).length
  const isStrong = passedCount === 4
  return {
    hasMinLength,
    hasUpper,
    hasLower,
    hasNumber,
    passedCount,
    isStrong,
  }
}

function getFriendlyAuthError(error, text) {
  const kind = classifyAuthError(error)
  if (kind === 'offline') return text.accountErrorOffline
  if (kind === 'email_not_confirmed') return text.accountErrorEmailNotConfirmed
  if (kind === 'invalid_credentials') return text.accountErrorInvalidCredentials
  if (kind === 'rate_limit') return text.accountErrorRateLimit
  if (kind === 'same_password') return text.accountErrorSamePassword
  if (kind === 'weak_password') return text.accountErrorPasswordStrong
  if (kind === 'already_registered') return text.accountAlreadyExists
  return text.accountErrorGeneric
}

export default function AccountDialog({
  text,
  isFirstVisitPrompt = false,
  initialMode = null,
  authUser = null,
  onClose,
  onSkipLocal,
  onAuthSuccess,
  onPasswordUpdated,
}) {
  const isPasswordUpdateDialog =
    initialMode === 'resetPassword' || initialMode === 'changePassword'
  const [step, setStep] = useState(
    isFirstVisitPrompt && !authUser && !isPasswordUpdateDialog ? 'choice' : 'auth',
  )
  const [mode, setMode] = useState(() => {
    if (initialMode) return initialMode
    return isFirstVisitPrompt ? 'signUp' : 'signIn'
  })
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)
  const [canResendConfirmation, setCanResendConfirmation] = useState(false)
  const [passwordUpdated, setPasswordUpdated] = useState(false)
  const [error, setError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const emailInputRef = useRef(null)
  const passwordInputRef = useRef(null)
  const confirmPasswordInputRef = useRef(null)
  const signInChoiceRef = useRef(null)
  const skipButtonRef = useRef(null)

  const requiresStrongPassword =
    mode === 'signUp' || mode === 'resetPassword' || mode === 'changePassword'
  const passwordCheck = evaluatePasswordStrength(password)
  const hasConfirmMismatch =
    requiresStrongPassword && confirmPassword.length > 0 && confirmPassword !== password

  const switchAuthMode = (nextMode) => {
    setMode(nextMode)
    setShowPassword(false)
    setShowConfirmPassword(false)
    setPassword('')
    setConfirmPassword('')
    setCanResendConfirmation(false)
    setError('')
    setInfoMessage('')
  }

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
    } else if (mode === 'resetPassword' || mode === 'changePassword') {
      passwordInputRef.current?.focus()
    } else if (isSupabaseConfigured) {
      emailInputRef.current?.focus()
    } else {
      skipButtonRef.current?.focus()
    }
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isFirstVisitPrompt, mode, onClose, onSkipLocal, step, submitting])

  const handleResendConfirmation = async () => {
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError(text.accountErrorEmailRequired)
      emailInputRef.current?.focus()
      return
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setError(text.accountErrorOffline)
      return
    }
    setError('')
    setResending(true)
    try {
      await resendConfirmationEmail(trimmedEmail)
      setInfoMessage(text.accountConfirmationResent)
    } catch (resendError) {
      setError(getFriendlyAuthError(resendError, text))
    } finally {
      setResending(false)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setInfoMessage('')
    setCanResendConfirmation(false)

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setError(text.accountErrorOffline)
      return
    }

    if (mode === 'forgot') {
      const trimmedEmail = email.trim()
      if (!trimmedEmail || !trimmedEmail.includes('@')) {
        setError(text.accountErrorEmailRequired)
        emailInputRef.current?.focus()
        return
      }
      setSubmitting(true)
      try {
        await requestPasswordReset(trimmedEmail)
        setInfoMessage(text.accountForgotPasswordSent)
      } catch (resetError) {
        setError(getFriendlyAuthError(resetError, text))
      } finally {
        setSubmitting(false)
      }
      return
    }

    if (mode === 'resetPassword' || mode === 'changePassword') {
      if (!passwordCheck.isStrong) {
        setError(text.accountErrorPasswordStrong)
        passwordInputRef.current?.focus()
        return
      }
      if (password !== confirmPassword) {
        setError(text.accountErrorPasswordMismatch)
        confirmPasswordInputRef.current?.focus()
        return
      }
      setSubmitting(true)
      try {
        await updateAccountPassword(password)
        setPassword('')
        setConfirmPassword('')
        setShowPassword(false)
        setShowConfirmPassword(false)
        setPasswordUpdated(true)
        setInfoMessage(text.accountPasswordUpdated)
        onPasswordUpdated?.()
      } catch (updateError) {
        setError(getFriendlyAuthError(updateError, text))
      } finally {
        setSubmitting(false)
      }
      return
    }

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError(text.accountErrorEmailRequired)
      emailInputRef.current?.focus()
      return
    }
    if (mode === 'signUp') {
      if (!passwordCheck.isStrong) {
        setError(text.accountErrorPasswordStrong)
        passwordInputRef.current?.focus()
        return
      }
      if (password !== confirmPassword) {
        setError(text.accountErrorPasswordMismatch)
        confirmPasswordInputRef.current?.focus()
        return
      }
    } else if (password.length < 6) {
      setError(text.accountErrorPasswordMin)
      passwordInputRef.current?.focus()
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'signUp') {
        const result = await signUpWithEmail(trimmedEmail, password)
        if (result.alreadyRegistered) {
          switchAuthMode('signIn')
          setInfoMessage(text.accountAlreadyExists)
        } else if (result.needsEmailConfirmation) {
          setInfoMessage(text.accountCheckEmail)
          setCanResendConfirmation(true)
          setPassword('')
          setConfirmPassword('')
          setShowPassword(false)
          setShowConfirmPassword(false)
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
      const kind = classifyAuthError(authError)
      if (kind === 'email_not_confirmed') {
        setCanResendConfirmation(true)
      }
      setError(getFriendlyAuthError(authError, text))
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
      setError(getFriendlyAuthError(authError, text))
      setSubmitting(false)
    }
  }

  const isChoiceStep = step === 'choice'
  const title = isChoiceStep
    ? text.accountFirstVisitTitle
    : mode === 'forgot'
      ? text.accountForgotPasswordTitle
      : mode === 'resetPassword'
        ? text.accountResetPasswordTitle
        : mode === 'changePassword'
          ? text.accountChangePasswordTitle
          : authUser
            ? text.switchAccountTitle
            : mode === 'signIn'
              ? text.accountDialogTitleSignIn
              : text.accountDialogTitleSignUp

  const bodyCopy =
    mode === 'forgot'
      ? text.accountForgotPasswordBody
      : mode === 'resetPassword'
        ? text.accountResetPasswordBody
        : mode === 'changePassword'
          ? text.accountChangePasswordBody
          : text.accountDialogBody

  const strengthLabel =
    passwordCheck.passedCount >= 4
      ? text.accountPasswordStrengthStrong
      : passwordCheck.passedCount === 3
        ? text.accountPasswordStrengthGood
        : passwordCheck.passedCount === 2
          ? text.accountPasswordStrengthFair
          : text.accountPasswordStrengthWeak

  const strengthBarActiveColor =
    passwordCheck.passedCount >= 4
      ? 'bg-[#2a9d5c] dark:bg-[#6FA684]'
      : passwordCheck.passedCount === 3
        ? 'bg-[#d99b1e] dark:bg-[#EAB952]'
        : 'bg-[#c96249] dark:bg-[#e58d74]'

  const strengthTextColor =
    passwordCheck.passedCount >= 4
      ? 'text-[#1e6a40] warm:text-[#3A6136] dark:text-[#98DFB0]'
      : passwordCheck.passedCount === 3
        ? 'text-[#9c6908] warm:text-[#7E5716] dark:text-[#F6D78F]'
        : 'text-[#a14636] dark:text-[#ffb4a2]'

  const passwordRules = [
    { key: 'length', met: passwordCheck.hasMinLength, label: text.accountPasswordRuleLength },
    { key: 'upper', met: passwordCheck.hasUpper, label: text.accountPasswordRuleUpper },
    { key: 'lower', met: passwordCheck.hasLower, label: text.accountPasswordRuleLower },
    { key: 'number', met: passwordCheck.hasNumber, label: text.accountPasswordRuleNumber },
  ]

  const renderStrengthChecklist = () => (
    <div className="mt-1.5 grid gap-1.5 rounded-xl border border-[#e2eaf7] bg-[#f7faff] p-2.5 warm:border-[#C6A76E]/80 warm:bg-[#E7D5B4]/65 dark:border-line dark:bg-[#25211D]">
      {password.length > 0 && (
        <div className="grid gap-1">
          <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
            <span className="text-muted dark:text-[#B9AEA0]">
              {text.accountPasswordStrengthLabel}
            </span>
            <span className={`font-extrabold ${strengthTextColor}`}>{strengthLabel}</span>
          </div>
          <div className="grid grid-cols-4 gap-1" aria-hidden="true">
            {[1, 2, 3, 4].map((segment) => (
              <span
                key={segment}
                className={`h-1.5 rounded-full transition-colors ${
                  passwordCheck.passedCount >= segment
                    ? strengthBarActiveColor
                    : 'bg-[#dbe4f2] warm:bg-[#D4BF95] dark:bg-[#3A342D]'
                }`}
              />
            ))}
          </div>
        </div>
      )}
      <ul className="m-0 grid list-none grid-cols-2 gap-x-2 gap-y-1 p-0 text-[11px] font-bold">
        {passwordRules.map((rule) => (
          <li
            key={rule.key}
            className={`flex items-center gap-1.5 transition-colors ${
              rule.met
                ? 'text-[#1e6a40] warm:text-[#3A6136] dark:text-[#98DFB0]'
                : 'text-[#6a7a94] warm:text-[#73624E] dark:text-[#A59A8C]'
            }`}
          >
            <CheckCircleIcon
              className={`size-3.5 shrink-0 ${rule.met ? 'opacity-100' : 'opacity-35'}`}
            />
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )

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
          {mode === 'forgot' ? (
            <button
              type="button"
              disabled={submitting}
              onClick={() => switchAuthMode('signIn')}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-[#d6e0f0] bg-white px-3 py-1 text-xs font-extrabold text-[#354c73] transition-colors hover:bg-[#edf2fb] disabled:opacity-50 warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F3ECE1] dark:hover:bg-[#37312A]"
            >
              <ChevronLeftIcon className="size-3.5" />
              <span>{text.accountBackToSignIn}</span>
            </button>
          ) : isFirstVisitPrompt && !isChoiceStep && !isPasswordUpdateDialog ? (
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setStep('choice')
                setShowPassword(false)
                setShowConfirmPassword(false)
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
                  switchAuthMode('signIn')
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
              {bodyCopy}
            </p>

            {authUser?.email && mode !== 'forgot' && (
              <p className="mt-2.5 mb-0 rounded-xl border border-[#cde0d3] bg-[#edf8f1] px-3 py-2 text-xs font-bold text-[#1f5c39] warm:border-[#95B185] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#1F2E24] dark:text-[#A9DFBA]">
                {text.switchAccountCurrentLabel}: <span className="font-extrabold">{authUser.email}</span>
              </p>
            )}

            {isSupabaseConfigured ? (
              <>
                {(mode === 'signIn' || mode === 'signUp') && (
                  <div
                    className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-[#dfe8f5] bg-[#f3f7fc] p-1 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#1A1815]"
                    role="tablist"
                    aria-label={text.accountSignInPill}
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'signIn'}
                      onClick={() => switchAuthMode('signIn')}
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
                      onClick={() => switchAuthMode('signUp')}
                      className={`min-h-10 cursor-pointer rounded-xl border-0 px-3 text-xs font-extrabold transition-[background,color,box-shadow] ${
                        mode === 'signUp'
                          ? 'bg-white text-[#1e355e] shadow-[0_2px_8px_rgba(30,53,94,0.1)] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:bg-[#2B2620] dark:text-[#F6D78F]'
                          : 'bg-transparent text-[#586a87] hover:text-[#1e355e] warm:text-[#73624E] warm:hover:text-[#3E3226] dark:text-[#B9AEA0] dark:hover:text-[#F3ECE1]'
                      }`}
                    >
                      {text.accountSignUpTab}
                    </button>
                  </div>
                )}

                {passwordUpdated ? (
                  <div className="mt-4 grid gap-3">
                    <p className="m-0 flex items-start gap-2 rounded-xl border border-[#b8d8bd] bg-[#e9f4ea] px-3 py-2.5 text-xs font-bold leading-[1.45] text-[#2f6440] warm:border-[#9AB589] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#23372A] dark:text-[#d6ebd8]" role="status">
                      <CheckCircleIcon className="mt-0.5 size-4 shrink-0" />
                      <span>{infoMessage || text.accountPasswordUpdated}</span>
                    </p>
                    <button
                      type="button"
                      onClick={onClose}
                      className={`${primaryButtonClasses} w-full`}
                    >
                      {text.accountDoneAction}
                    </button>
                  </div>
                ) : (
                  <form className="mt-4 grid gap-3" onSubmit={handleSubmit} noValidate>
                    {mode !== 'resetPassword' && mode !== 'changePassword' && (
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
                    )}

                    {mode !== 'forgot' && (
                      <div className="grid gap-1 text-xs font-extrabold text-ink">
                        <div className="flex items-center justify-between gap-2">
                          <label htmlFor="account-password-input">
                            {mode === 'resetPassword' || mode === 'changePassword'
                              ? text.accountNewPasswordLabel
                              : text.accountPasswordLabel}
                          </label>
                          {mode === 'signIn' && (
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => switchAuthMode('forgot')}
                              className="cursor-pointer border-0 bg-transparent p-0 text-[11.5px] font-extrabold text-[#315fce] underline decoration-[#315fce]/40 underline-offset-2 transition-colors hover:text-[#1f44a3] warm:text-[#6b4e24] warm:decoration-[#6b4e24]/45 warm:hover:text-[#3E3226] dark:text-[#F0C86E] dark:decoration-[#F0C86E]/45 dark:hover:text-[#FFE099]"
                            >
                              {text.accountForgotPasswordLink}
                            </button>
                          )}
                        </div>
                        <div className="relative">
                          <input
                            id="account-password-input"
                            ref={passwordInputRef}
                            type={showPassword ? 'text' : 'password'}
                            autoComplete={requiresStrongPassword ? 'new-password' : 'current-password'}
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            placeholder={
                              requiresStrongPassword
                                ? text.accountPasswordSignUpPlaceholder
                                : text.accountPasswordPlaceholder
                            }
                            disabled={submitting}
                            className="min-h-11 w-full rounded-xl border border-[#cdd7ea] bg-white py-2 pr-11 pl-3.5 text-sm font-medium text-[#23334d] outline-none focus:border-[#315fce] focus:ring-2 focus:ring-[#315fce]/20 warm:border-[#C6A76E] warm:bg-[#FAF3E4] warm:text-[#3E3226] warm:focus:border-[#B3934E] warm:focus:ring-[#DBC282]/50 dark:border-line dark:bg-[#1A1816] dark:text-[#F3ECE1] dark:focus:border-[#EAB952] dark:focus:ring-[#EAB952]/25"
                          />
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => setShowPassword((visible) => !visible)}
                            aria-pressed={showPassword}
                            aria-label={showPassword ? text.accountHidePassword : text.accountShowPassword}
                            title={showPassword ? text.accountHidePassword : text.accountShowPassword}
                            className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-[#586a87] transition-colors hover:bg-[#edf2fb] hover:text-[#1e355e] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#315fce] disabled:opacity-50 warm:text-[#73624E] warm:hover:bg-[#E7D5B4] warm:hover:text-[#3E3226] dark:text-[#B9AEA0] dark:hover:bg-[#2B2723] dark:hover:text-[#F6D78F]"
                          >
                            {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                          </button>
                        </div>

                        {requiresStrongPassword && renderStrengthChecklist()}
                      </div>
                    )}

                    {requiresStrongPassword && (
                      <div className="grid gap-1 text-xs font-extrabold text-ink">
                        <label htmlFor="account-confirm-password-input">
                          {text.accountConfirmPasswordLabel}
                        </label>
                        <div className="relative">
                          <input
                            id="account-confirm-password-input"
                            ref={confirmPasswordInputRef}
                            type={showConfirmPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(event) => setConfirmPassword(event.target.value)}
                            placeholder={text.accountConfirmPasswordPlaceholder}
                            disabled={submitting}
                            aria-invalid={hasConfirmMismatch ? 'true' : undefined}
                            className={`min-h-11 w-full rounded-xl border bg-white py-2 pr-11 pl-3.5 text-sm font-medium text-[#23334d] outline-none focus:ring-2 warm:bg-[#FAF3E4] warm:text-[#3E3226] dark:bg-[#1A1816] dark:text-[#F3ECE1] ${
                              hasConfirmMismatch
                                ? 'border-[#c96249] focus:border-[#c96249] focus:ring-[#c96249]/20 dark:border-[#e58d74] dark:focus:border-[#e58d74]'
                                : 'border-[#cdd7ea] focus:border-[#315fce] focus:ring-[#315fce]/20 warm:border-[#C6A76E] warm:focus:border-[#B3934E] warm:focus:ring-[#DBC282]/50 dark:border-line dark:focus:border-[#EAB952] dark:focus:ring-[#EAB952]/25'
                            }`}
                          />
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => setShowConfirmPassword((visible) => !visible)}
                            aria-pressed={showConfirmPassword}
                            aria-label={
                              showConfirmPassword ? text.accountHidePassword : text.accountShowPassword
                            }
                            title={
                              showConfirmPassword ? text.accountHidePassword : text.accountShowPassword
                            }
                            className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-[#586a87] transition-colors hover:bg-[#edf2fb] hover:text-[#1e355e] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#315fce] disabled:opacity-50 warm:text-[#73624E] warm:hover:bg-[#E7D5B4] warm:hover:text-[#3E3226] dark:text-[#B9AEA0] dark:hover:bg-[#2B2723] dark:hover:text-[#F6D78F]"
                          >
                            {showConfirmPassword ? (
                              <EyeOffIcon className="size-4" />
                            ) : (
                              <EyeIcon className="size-4" />
                            )}
                          </button>
                        </div>
                        {hasConfirmMismatch && (
                          <p className="m-0 text-[11px] font-bold text-[#a14636] dark:text-[#ffb4a2]">
                            {text.accountErrorPasswordMismatch}
                          </p>
                        )}
                      </div>
                    )}

                    {error && (
                      <div className="grid gap-2 rounded-xl bg-[#f9e8e2] px-3 py-2 text-xs font-bold leading-[1.45] text-[#934b3d] dark:bg-[#3A2322] dark:text-[#ffd9cc]" role="alert">
                        <p className="m-0">{error}</p>
                        {canResendConfirmation && (
                          <button
                            type="button"
                            disabled={resending}
                            onClick={handleResendConfirmation}
                            className="w-fit cursor-pointer rounded-lg border border-[#d9a89d] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#873b2d] transition-colors hover:bg-[#fdf4f1] disabled:opacity-55 dark:border-[#6e423e] dark:bg-[#2B1B1A] dark:text-[#ffd9cc]"
                          >
                            {resending ? text.accountResendingConfirmation : text.accountResendConfirmation}
                          </button>
                        )}
                      </div>
                    )}

                    {infoMessage && (
                      <div className="grid gap-2 rounded-xl border border-[#b8d8bd] bg-[#e9f4ea] px-3 py-2 text-xs font-bold leading-[1.45] text-[#2f6440] warm:border-[#9AB589] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#23372A] dark:text-[#d6ebd8]" role="status">
                        <p className="m-0 flex items-start gap-2">
                          <CheckCircleIcon className="mt-0.5 size-4 shrink-0" />
                          <span>{infoMessage}</span>
                        </p>
                        {canResendConfirmation && (
                          <button
                            type="button"
                            disabled={resending}
                            onClick={handleResendConfirmation}
                            className="w-fit cursor-pointer rounded-lg border border-[#9cc9a3] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#1e5c36] transition-colors hover:bg-[#f2fbf4] disabled:opacity-55 warm:border-[#8BA879] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-[#4b7457] dark:bg-[#19281E] dark:text-[#d6ebd8]"
                          >
                            {resending ? text.accountResendingConfirmation : text.accountResendConfirmation}
                          </button>
                        )}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className={`${primaryButtonClasses} mt-1 w-full`}
                    >
                      {submitting
                        ? text.accountWorking
                        : mode === 'forgot'
                          ? text.accountForgotPasswordAction
                          : mode === 'resetPassword' || mode === 'changePassword'
                            ? text.accountUpdatePasswordAction
                            : mode === 'signUp'
                              ? text.accountSignUpAction
                              : text.accountSignInAction}
                    </button>
                  </form>
                )}

                {isGoogleAuthEnabled && (mode === 'signIn' || mode === 'signUp') && (
                  <>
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
                )}
              </>
            ) : (
              <div className="mt-4 rounded-2xl border border-[#e2eaf7] bg-[#f7faff] p-3.5 text-xs leading-[1.55] text-[#264178] warm:border-[#C6A76E] warm:bg-[#E7D5B4]/80 warm:text-[#3E3226] dark:border-line dark:bg-[#2B2723] dark:text-[#E5DAC9]">
                {text.accountNotConfiguredNote}
              </div>
            )}

            {(mode === 'signIn' || mode === 'signUp') && (
              <p className="mt-3.5 mb-0 text-[11px] leading-[1.5] text-muted dark:text-[#B9AEA0]">
                {text.accountDialogComingSoonNote}
              </p>
            )}

            {!authUser && mode !== 'resetPassword' && mode !== 'changePassword' && (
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
