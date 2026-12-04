import { useEffect, useRef, useState } from 'react'
import { ANIMAL_AVATARS, AnimalAvatar, DEFAULT_AVATAR_ID } from './AnimalAvatars.jsx'
import FoxMascot from './FoxMascot.jsx'
import { primaryButtonClasses, secondaryButtonClasses } from './buttonClasses.js'
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ChevronLeftIcon,
  CloseIcon,
  DownloadIcon,
  EyeIcon,
  EyeOffIcon,
  PlusIcon,
  SparklesIcon,
  UploadIcon,
  UserIcon,
} from './Icons.jsx'
import {
  classifyAuthError,
  hasLocalGuestData,
  requestPasswordReset,
  resendConfirmationEmail,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
  updateAccountPassword,
} from '../lib/cloudSync.js'
import {
  canUseNativeSavePicker,
  readLastBackupAt,
  restoreOfflineBackupFile,
  saveOfflineBackupToDevice,
} from '../lib/offlineBackup.js'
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

function getFriendlyBackupError(error, text) {
  const code = String(error?.message || '')
  if (code === 'BACKUP_TOO_LARGE') return text.offlineBackupErrorTooLarge
  if (code === 'INVALID_BACKUP_JSON' || code === 'INVALID_BACKUP_FORMAT') {
    return text.offlineBackupErrorInvalid
  }
  return text.offlineBackupErrorGeneric
}

function formatBackupDate(isoString, language) {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return ''
  try {
    return date.toLocaleString(language === 'my' ? 'my-MM' : undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return date.toISOString().slice(0, 16).replace('T', ' ')
  }
}

export default function AccountDialog({
  text,
  language = 'en',
  isFirstVisitPrompt = false,
  initialMode = null,
  authUser = null,
  syncStatus = 'idle',
  childProfiles = [],
  activeChildId = '',
  onSyncNow,
  onSwitchChild,
  onAddChild,
  onDeleteChild,
  onSignOut,
  onClose,
  onSkipLocal,
  onAuthSuccess,
  onPasswordUpdated,
  onBackupRestored,
}) {
  const isPasswordUpdateDialog =
    initialMode === 'resetPassword' || initialMode === 'changePassword'
  const [step, setStep] = useState(
    isFirstVisitPrompt && !authUser && !isPasswordUpdateDialog && initialMode !== 'backup'
      ? 'choice'
      : 'auth',
  )
  const [mode, setMode] = useState(() => {
    if (initialMode) return initialMode
    if (authUser) return 'manage'
    return 'signUp'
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
  const [hasGuestLocalData, setHasGuestLocalData] = useState(false)
  const [confirmSignInOverwrite, setConfirmSignInOverwrite] = useState(false)
  const [error, setError] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const [backupBusy, setBackupBusy] = useState(false)
  const [backupError, setBackupError] = useState('')
  const [backupStatus, setBackupStatus] = useState('')
  const [pendingBackupFile, setPendingBackupFile] = useState(null)
  const [lastBackupAt, setLastBackupAt] = useState(() => readLastBackupAt())
  const [isAddingChild, setIsAddingChild] = useState(false)
  const [newChildName, setNewChildName] = useState('')
  const [newChildAvatar, setNewChildAvatar] = useState(DEFAULT_AVATAR_ID)
  const [confirmDeleteChild, setConfirmDeleteChild] = useState(null)
  const [confirmOfflineSignOut, setConfirmOfflineSignOut] = useState(false)
  const [childActionBusy, setChildActionBusy] = useState(false)
  const [childActionError, setChildActionError] = useState('')
  const usesSavePicker = canUseNativeSavePicker()
  const emailInputRef = useRef(null)
  const passwordInputRef = useRef(null)
  const confirmPasswordInputRef = useRef(null)
  const signInChoiceRef = useRef(null)
  const skipButtonRef = useRef(null)
  const backupFileInputRef = useRef(null)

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
    setConfirmSignInOverwrite(false)
    setPendingBackupFile(null)
    setError('')
    setInfoMessage('')
    setBackupError('')
    setBackupStatus('')
  }

  const handleSkip = () => {
    onSkipLocal?.()
    onClose()
  }

  useEffect(() => {
    if (authUser) {
      setHasGuestLocalData(false)
      return undefined
    }
    let active = true
    hasLocalGuestData()
      .then((hasData) => {
        if (active) setHasGuestLocalData(Boolean(hasData))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [authUser])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting && !backupBusy) {
        if (isFirstVisitPrompt) onSkipLocal?.()
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    if (step === 'choice') {
      signInChoiceRef.current?.focus()
    } else if (mode === 'backup' || mode === 'manage') {
      // Keep focus calm inside Account & Backup management tabs.
    } else if (mode === 'resetPassword' || mode === 'changePassword') {
      passwordInputRef.current?.focus()
    } else if (isSupabaseConfigured) {
      emailInputRef.current?.focus()
    } else {
      skipButtonRef.current?.focus()
    }
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [backupBusy, isFirstVisitPrompt, mode, onClose, onSkipLocal, step, submitting])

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

    if (mode === 'signIn' && !authUser && hasGuestLocalData && !confirmSignInOverwrite) {
      setConfirmSignInOverwrite(true)
      return
    }

    setConfirmSignInOverwrite(false)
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

  const handleSaveBackup = async () => {
    if (backupBusy) return
    setPendingBackupFile(null)
    setBackupError('')
    setBackupStatus('')
    setBackupBusy(true)
    try {
      const result = await saveOfflineBackupToDevice()
      if (!result.cancelled) {
        setLastBackupAt(result.exportedAt)
        setBackupStatus(
          result.method === 'picker'
            ? text.offlineBackupSavedToFolder
            : text.offlineBackupDownloaded,
        )
      }
    } catch (backupErr) {
      setBackupError(getFriendlyBackupError(backupErr, text))
    } finally {
      setBackupBusy(false)
    }
  }

  const handleRestoreFileChange = (event) => {
    const selectedFile = event.target.files?.[0]
    event.target.value = ''
    if (!selectedFile || backupBusy) return
    setBackupError('')
    setBackupStatus('')
    setPendingBackupFile(selectedFile)
  }

  const handleConfirmRestoreBackup = async () => {
    if (!pendingBackupFile || backupBusy) return
    const fileToRestore = pendingBackupFile
    setPendingBackupFile(null)
    setBackupError('')
    setBackupStatus('')
    setBackupBusy(true)
    try {
      const result = await restoreOfflineBackupFile(fileToRestore)
      await onBackupRestored?.(result)
      const summary = text.offlineBackupRestoredSummary
        .replace('{stories}', String(result.counts.stories))
        .replace('{progress}', String(result.counts.progress))
        .replace('{learnings}', String(result.counts.learnings))
      setBackupStatus(summary)
    } catch (restoreErr) {
      setBackupError(getFriendlyBackupError(restoreErr, text))
    } finally {
      setBackupBusy(false)
    }
  }

  const handleCreateChild = async (event) => {
    event.preventDefault()
    if (!onAddChild || childActionBusy) return
    setChildActionError('')
    setChildActionBusy(true)
    try {
      await onAddChild({ nickname: newChildName.trim(), avatarId: newChildAvatar })
      setNewChildName('')
      setNewChildAvatar(DEFAULT_AVATAR_ID)
      setIsAddingChild(false)
    } catch {
      setChildActionError(text.cloudSwitchChildError)
    } finally {
      setChildActionBusy(false)
    }
  }

  const handleSelectChild = async (child) => {
    if (!onSwitchChild || childActionBusy || child.id === activeChildId) return
    setConfirmDeleteChild(null)
    setChildActionError('')
    setChildActionBusy(true)
    try {
      await onSwitchChild(child)
    } catch {
      setChildActionError(text.cloudSwitchChildError)
    } finally {
      setChildActionBusy(false)
    }
  }

  const handleConfirmDeleteChild = async () => {
    if (!onDeleteChild || !confirmDeleteChild || childActionBusy) return
    setChildActionError('')
    setChildActionBusy(true)
    try {
      await onDeleteChild(confirmDeleteChild)
      setConfirmDeleteChild(null)
    } catch {
      setChildActionError(text.cloudDeleteChildError)
    } finally {
      setChildActionBusy(false)
    }
  }

  const isOfflineNow =
    syncStatus === 'offline' || (typeof navigator !== 'undefined' && navigator.onLine === false)

  const handleSignOutClick = () => {
    if (isOfflineNow) {
      setConfirmOfflineSignOut(true)
      return
    }
    onSignOut?.()
    onClose?.()
  }

  const canDeleteChildren = typeof onDeleteChild === 'function' && childProfiles.length > 1

  const syncStatusLabel =
    {
      syncing: text.cloudSyncSyncing,
      synced: text.cloudSyncSynced,
      offline: text.cloudSyncOffline,
      error: text.cloudSyncError,
    }[syncStatus] || text.cloudSyncSynced

  const statusDotClass =
    syncStatus === 'syncing'
      ? 'animate-pulse bg-[#e69a1d] dark:bg-[#EAB952]'
      : syncStatus === 'offline' || syncStatus === 'error'
        ? 'bg-[#c96e4b] dark:bg-[#e58d74]'
        : 'bg-[#2a9d5c] dark:bg-[#6FA684]'

  const isChoiceStep = step === 'choice'
  const isManageMode = !isChoiceStep && Boolean(authUser) && mode === 'manage'
  const isBackupMode = !isChoiceStep && mode === 'backup'
  const showSignedInTabs = Boolean(authUser) && (mode === 'manage' || mode === 'backup')
  const showGuestTabs = !authUser && (mode === 'signIn' || mode === 'signUp' || mode === 'backup')
  const showBackToManage =
    Boolean(authUser) && (mode === 'signIn' || mode === 'signUp' || mode === 'changePassword')
  const mascotPose = isChoiceStep
    ? 'celebrating'
    : isBackupMode
      ? 'searching'
      : mode === 'forgot' || mode === 'resetPassword' || mode === 'changePassword'
        ? 'thinking'
        : isManageMode
          ? 'gardening'
          : 'encouraging'

  const formattedLastBackup = formatBackupDate(lastBackupAt, language)
  const title = isChoiceStep
    ? text.accountFirstVisitTitle
    : mode === 'manage'
      ? text.accountAndBackupTitle
      : mode === 'backup'
        ? text.offlineBackupTitle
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
    mode === 'manage'
      ? text.accountManageBody
      : mode === 'backup'
        ? text.offlineBackupBody
        : mode === 'forgot'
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
        className="dialog-panel-in w-full max-w-[500px] rounded-[24px] border border-[#d6e0f0] bg-card p-[clamp(20px,5vw,28px)] text-ink shadow-[0_24px_70px_rgba(17,31,58,0.28)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:shadow-[0_26px_72px_rgba(0,0,0,0.55)]"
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
          ) : showBackToManage ? (
            <button
              type="button"
              disabled={submitting}
              onClick={() => switchAuthMode('manage')}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-[#d6e0f0] bg-white px-3 py-1 text-xs font-extrabold text-[#354c73] transition-colors hover:bg-[#edf2fb] disabled:opacity-50 warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F3ECE1] dark:hover:bg-[#37312A]"
            >
              <ChevronLeftIcon className="size-3.5" />
              <span>{text.back}</span>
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

        <div className="mt-3.5 flex items-center gap-3.5">
          <FoxMascot
            pose={mascotPose}
            className="size-16 shrink-0 max-compact:size-14"
            loading="eager"
          />
          <div className="min-w-0 flex-1">
            <h2 id="account-dialog-title" className="m-0 font-story text-[22px] font-bold leading-tight text-green-dark my:leading-[1.6] max-compact:text-[19px]">
              {title}
            </h2>
            <p className="mt-1 mb-0 text-[14px] font-medium leading-[1.6] text-[#3c4e6b] my:leading-[1.8] warm:text-[#4F3D2B] dark:text-[#DFD5C6]">
              {isChoiceStep ? text.accountFirstVisitBody : bodyCopy}
            </p>
          </div>
        </div>

        {isChoiceStep ? (
          <>
            <div className="mt-4 rounded-2xl border border-[#dfe8f5] bg-[#f5f8fe] p-4 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723]">
              <p className="m-0 text-xs font-extrabold uppercase tracking-[0.06em] text-[#3c4f70] warm:text-[#4E3B27] dark:text-[#CFC3B2]">
                {text.accountGuestUnlocksTitle}
              </p>
              <ul className="mt-2.5 mb-0 grid list-none gap-2 p-0 text-[13.5px] font-bold leading-[1.5] text-[#1f304d] my:leading-[1.75] warm:text-[#35291E] dark:text-[#F5EFE6]">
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
                  switchAuthMode('signUp')
                  setStep('auth')
                }}
                className={`${primaryButtonClasses} w-full justify-between px-4 text-[14.5px]`}
              >
                <span className="inline-flex items-center gap-2">
                  <UserIcon className="size-4 shrink-0" />
                  <span>{text.accountSignUpCta}</span>
                </span>
                <ArrowRightIcon className="size-4 shrink-0" />
              </button>

              <button
                ref={skipButtonRef}
                type="button"
                onClick={handleSkip}
                className={`${secondaryButtonClasses} w-full text-[14px]`}
              >
                <span>{text.accountContinueAsGuest}</span>
              </button>
            </div>

            <p className="mt-3.5 mb-0 flex flex-wrap items-center justify-center gap-1.5 text-center text-[13.5px] font-bold text-[#445674] my:leading-[1.7] warm:text-[#574430] dark:text-[#D5C9B9]">
              <span>{text.accountAlreadyHaveAccountPrompt}</span>
              <button
                type="button"
                onClick={() => {
                  switchAuthMode('signIn')
                  setStep('auth')
                }}
                className="cursor-pointer border-0 bg-transparent p-0 text-[13.5px] font-extrabold text-[#2a54bd] underline decoration-[#2a54bd]/50 underline-offset-2 transition-colors hover:text-[#1c3d94] warm:text-[#5E411A] warm:decoration-[#5E411A]/50 warm:hover:text-[#35291E] dark:text-[#F4CE74] dark:decoration-[#F4CE74]/50 dark:hover:text-[#FFE39F]"
              >
                {text.accountAlreadyHaveAccountAction}
              </button>
            </p>

            <button
              type="button"
              onClick={() => {
                switchAuthMode('backup')
                setStep('auth')
              }}
              className="mt-2 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border-0 bg-transparent px-3 py-1.5 text-[13px] font-extrabold text-[#2a54bd] transition-colors hover:bg-[#eef4ff] warm:text-[#5E411A] warm:hover:bg-[#E7D5B4] dark:text-[#F4CE74] dark:hover:bg-[#2B2723]"
            >
              <UploadIcon className="size-4 shrink-0" />
              <span>{text.offlineBackupFirstVisitRestore}</span>
            </button>

            <p className="mt-2.5 mb-0 text-[13px] leading-[1.6] text-[#4a5c7a] my:leading-[1.8] warm:text-[#574430] dark:text-[#CFC4B5]">
              {text.accountWelcomeGuestNote}
            </p>
          </>
        ) : (
          <>
            {authUser?.email && mode !== 'forgot' && mode !== 'backup' && mode !== 'manage' && (
              <p className="mt-2.5 mb-0 rounded-xl border border-[#cde0d3] bg-[#edf8f1] px-3 py-2 text-xs font-bold text-[#1f5c39] warm:border-[#95B185] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#1F2E24] dark:text-[#A9DFBA]">
                {text.switchAccountCurrentLabel}: <span className="font-extrabold">{authUser.email}</span>
              </p>
            )}

            {showSignedInTabs && (
              <div
                className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-[#dfe8f5] bg-[#f3f7fc] p-1 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#1A1815]"
                role="tablist"
                aria-label={text.accountAndBackupTitle}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'manage'}
                  onClick={() => switchAuthMode('manage')}
                  className={`min-h-10 cursor-pointer rounded-xl border-0 px-3 text-xs font-extrabold transition-[background,color,box-shadow] ${
                    mode === 'manage'
                      ? 'bg-white text-[#1e355e] shadow-[0_2px_8px_rgba(30,53,94,0.1)] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:bg-[#2B2620] dark:text-[#F6D78F]'
                      : 'bg-transparent text-[#586a87] hover:text-[#1e355e] warm:text-[#73624E] warm:hover:text-[#3E3226] dark:text-[#B9AEA0] dark:hover:text-[#F3ECE1]'
                  }`}
                >
                  {text.cloudSyncTitle}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'backup'}
                  onClick={() => switchAuthMode('backup')}
                  className={`min-h-10 cursor-pointer rounded-xl border-0 px-3 text-xs font-extrabold transition-[background,color,box-shadow] ${
                    mode === 'backup'
                      ? 'bg-white text-[#1e355e] shadow-[0_2px_8px_rgba(30,53,94,0.1)] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:bg-[#2B2620] dark:text-[#F6D78F]'
                      : 'bg-transparent text-[#586a87] hover:text-[#1e355e] warm:text-[#73624E] warm:hover:text-[#3E3226] dark:text-[#B9AEA0] dark:hover:text-[#F3ECE1]'
                  }`}
                >
                  {text.offlineBackupTitle}
                </button>
              </div>
            )}

            {showGuestTabs && (
              <div
                className="mt-4 grid grid-cols-3 gap-1 rounded-2xl border border-[#dfe8f5] bg-[#f3f7fc] p-1 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#1A1815]"
                role="tablist"
                aria-label={text.accountSignUpTab}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signUp'}
                  onClick={() => switchAuthMode('signUp')}
                  className={`min-h-10 cursor-pointer rounded-xl border-0 px-2 text-xs font-extrabold transition-[background,color,box-shadow] ${
                    mode === 'signUp'
                      ? 'bg-white text-[#1e355e] shadow-[0_2px_8px_rgba(30,53,94,0.1)] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:bg-[#2B2620] dark:text-[#F6D78F]'
                      : 'bg-transparent text-[#586a87] hover:text-[#1e355e] warm:text-[#73624E] warm:hover:text-[#3E3226] dark:text-[#B9AEA0] dark:hover:text-[#F3ECE1]'
                  }`}
                >
                  {text.accountSignUpTab}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signIn'}
                  onClick={() => switchAuthMode('signIn')}
                  className={`min-h-10 cursor-pointer rounded-xl border-0 px-2 text-xs font-extrabold transition-[background,color,box-shadow] ${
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
                  aria-selected={mode === 'backup'}
                  onClick={() => switchAuthMode('backup')}
                  className={`min-h-10 cursor-pointer rounded-xl border-0 px-2 text-xs font-extrabold transition-[background,color,box-shadow] ${
                    mode === 'backup'
                      ? 'bg-white text-[#1e355e] shadow-[0_2px_8px_rgba(30,53,94,0.1)] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:bg-[#2B2620] dark:text-[#F6D78F]'
                      : 'bg-transparent text-[#586a87] hover:text-[#1e355e] warm:text-[#73624E] warm:hover:text-[#3E3226] dark:text-[#B9AEA0] dark:hover:text-[#F3ECE1]'
                  }`}
                >
                  {text.offlineBackupTab}
                </button>
              </div>
            )}

            {isManageMode ? (
              <div className="mt-4 grid gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#cde0d3] bg-[#edf8f1] p-3 warm:border-[#95B185] warm:bg-[#D4E4C8] dark:border-[#3A5C44] dark:bg-[#1F2E24]">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b7dcc3] bg-white/90 px-2 py-0.5 text-[10.5px] font-extrabold text-[#1e663f] warm:border-[#95B185] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#19241C] dark:text-[#A9DFBA]">
                        <span className={`size-1.5 shrink-0 rounded-full ${statusDotClass}`} aria-hidden="true" />
                        <span>{syncStatusLabel}</span>
                      </span>
                    </div>
                    <p
                      className="mt-1 mb-0 truncate text-xs font-bold text-[#1f5c39] warm:text-[#3E3226] dark:text-[#E5DAC9]"
                      title={authUser?.email || ''}
                    >
                      {authUser?.email}
                    </p>
                  </div>
                  {typeof onSyncNow === 'function' && syncStatus === 'error' && (
                    <button
                      type="button"
                      onClick={onSyncNow}
                      className="min-h-9 shrink-0 cursor-pointer rounded-xl border border-[#e3bdb6] bg-white px-3 text-xs font-extrabold text-[#9f3f2f] transition-colors hover:bg-[#fff4f2] warm:border-[#C49651] warm:bg-[#F2E6CE] warm:text-[#6d3726] warm:hover:bg-[#FAF1DE] dark:border-[#6e423e] dark:bg-[#2B1B1A] dark:text-[#ffd9cc] dark:hover:bg-[#3A2322]"
                    >
                      {text.cloudSyncRetry || text.cloudSyncNow}
                    </button>
                  )}
                </div>

                <div className="rounded-2xl border border-[#d7e8dc] bg-[#f4fbf6] p-3 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-[#3A5C44] dark:bg-[#1E2B22]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold uppercase tracking-[0.05em] text-[#456854] warm:text-[#5B4631] dark:text-[#B9AEA0]">
                      {text.cloudChildProfilesTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingChild((open) => !open)
                        setConfirmDeleteChild(null)
                        setChildActionError('')
                      }}
                      className="inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full border border-[#b7dcc3] bg-white px-2.5 text-[11px] font-extrabold text-[#1e663f] hover:bg-[#e5f6ec] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#FAF1DE] dark:border-[#3A5C44] dark:bg-[#26382C] dark:text-[#A9DFBA] dark:hover:bg-[#314839]"
                    >
                      <PlusIcon className="size-3" />
                      <span>{text.cloudAddChild}</span>
                    </button>
                  </div>

                  {childProfiles.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {childProfiles.map((child) => {
                        const isActive = child.id === activeChildId
                        const childLabel = child.nickname || text.cloudChildFallback
                        return (
                          <div
                            key={child.id}
                            className={`inline-flex max-w-full items-center rounded-full border transition-colors ${
                              isActive
                                ? 'border-[#2a9d5c] bg-[#dff3e6] text-[#174f30] warm:border-[#7B996B] warm:bg-[#C6D8B9] warm:text-[#2B2623] dark:border-[#6FA684] dark:bg-[#2D4535] dark:text-[#F3ECE1]'
                                : 'border-[#d6e4da] bg-white/85 text-[#3b5245] hover:bg-white warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#FAF1DE] dark:border-line dark:bg-[#221F1C] dark:text-[#D5C9BA] dark:hover:bg-[#2E2A26]'
                            }`}
                          >
                            <button
                              type="button"
                              disabled={childActionBusy}
                              onClick={() => handleSelectChild(child)}
                              aria-pressed={isActive}
                              className={`inline-flex min-h-8 max-w-full cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent py-1 pl-1 text-xs font-bold text-current disabled:opacity-60 ${
                                canDeleteChildren ? 'pr-1.5' : 'pr-2.5'
                              }`}
                            >
                              <span className="grid size-6 shrink-0 overflow-hidden rounded-full" aria-hidden="true">
                                <AnimalAvatar avatarId={child.avatar_id || DEFAULT_AVATAR_ID} className="size-full" />
                              </span>
                              <span className="max-w-[110px] truncate">{childLabel}</span>
                            </button>
                            {canDeleteChildren && (
                              <button
                                type="button"
                                disabled={childActionBusy}
                                onClick={() => {
                                  setConfirmDeleteChild(child)
                                  setIsAddingChild(false)
                                  setChildActionError('')
                                }}
                                aria-label={`${text.cloudDeleteChildAria}: ${childLabel}`}
                                title={`${text.cloudDeleteChildAria}: ${childLabel}`}
                                className="mr-1 grid size-5 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-current/60 transition-colors hover:bg-[#f7ded8] hover:text-[#9f3f2f] disabled:opacity-40 dark:hover:bg-[#4a2623] dark:hover:text-[#ffd2c7]"
                              >
                                <CloseIcon className="size-3" />
                              </button>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}

                  {confirmDeleteChild && (
                    <div className="mt-2.5 grid gap-2 rounded-xl border border-[#e3bdb6] bg-[#fff4f2] p-2.5 text-xs text-[#8a3a2d] dark:border-[#5e3430] dark:bg-[#311E1D] dark:text-[#ffd9cc]" role="alert">
                      <p className="m-0 font-bold leading-[1.45]">
                        {text.cloudDeleteChildConfirm.replace(
                          '{name}',
                          confirmDeleteChild.nickname || text.cloudChildFallback,
                        )}
                      </p>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={childActionBusy}
                          onClick={() => setConfirmDeleteChild(null)}
                          className="min-h-8 cursor-pointer rounded-lg border border-current/25 bg-white px-2.5 text-[11px] font-bold text-current hover:bg-[#fdf6f5] dark:bg-[#241615] dark:hover:bg-[#352220]"
                        >
                          {text.cancel}
                        </button>
                        <button
                          type="button"
                          disabled={childActionBusy}
                          onClick={handleConfirmDeleteChild}
                          className="min-h-8 cursor-pointer rounded-lg border-0 bg-[#b84d3b] px-2.5 text-[11px] font-extrabold text-white hover:bg-[#9f3f2f] disabled:opacity-55"
                        >
                          {text.cloudDeleteChild}
                        </button>
                      </div>
                    </div>
                  )}

                  {isAddingChild && (
                    <form className="mt-2.5 grid gap-2 rounded-xl border border-[#cde0d3] bg-white/95 p-2.5 warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-line dark:bg-[#221F1C]" onSubmit={handleCreateChild}>
                      <input
                        type="text"
                        maxLength={24}
                        value={newChildName}
                        onChange={(event) => setNewChildName(event.target.value)}
                        placeholder={text.cloudAddChildPlaceholder}
                        disabled={childActionBusy}
                        className="min-h-9 w-full rounded-lg border border-[#cdd7ea] bg-white px-2.5 text-xs text-ink outline-none focus:border-[#315fce] warm:border-[#C6A76E] warm:bg-[#FAF3E4] dark:border-line dark:bg-[#1A1816] dark:text-[#F3ECE1]"
                      />
                      <div className="flex flex-wrap items-center gap-1">
                        {ANIMAL_AVATARS.slice(0, 6).map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setNewChildAvatar(item.id)}
                            aria-pressed={newChildAvatar === item.id}
                            aria-label={item.label[language] || item.label.en}
                            className={`grid size-8 cursor-pointer place-items-center overflow-hidden rounded-full border-2 p-0 ${
                              newChildAvatar === item.id
                                ? 'border-[#315fce] warm:border-[#7B996B] dark:border-[#EAB952]'
                                : 'border-transparent opacity-75 hover:opacity-100'
                            }`}
                          >
                            <AnimalAvatar avatarId={item.id} className="size-full" />
                          </button>
                        ))}
                        <button
                          type="submit"
                          disabled={childActionBusy}
                          className="ml-auto min-h-8 cursor-pointer rounded-lg border-0 bg-[#315fce] px-3 text-xs font-extrabold text-white warm:bg-[#DBC282] warm:text-[#3E3226] dark:bg-[#EAB952] dark:text-[#1D1710]"
                        >
                          {text.cloudAddChildSave}
                        </button>
                      </div>
                    </form>
                  )}

                  {childActionError && (
                    <p className="mt-2 mb-0 text-[11px] font-bold text-[#a14636] dark:text-[#ffb4a2]" role="alert">
                      {childActionError}
                    </p>
                  )}
                </div>

                {confirmOfflineSignOut && (
                  <div className="grid gap-2 rounded-xl border border-[#e6c08a] bg-[#fff5e4] p-2.5 text-xs text-[#6d4613] warm:border-[#C49651] warm:bg-[#F5E0B5] warm:text-[#4F3515] dark:border-[#6A5026] dark:bg-[#332616] dark:text-[#F7DCA8]" role="alert">
                    <p className="m-0 font-bold leading-[1.45]">{text.cloudSignOutOfflineWarning}</p>
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmOfflineSignOut(false)}
                        className="min-h-8 cursor-pointer rounded-lg border border-current/25 bg-white/80 px-2.5 text-[11px] font-bold text-current hover:bg-white dark:bg-[#241C13] dark:hover:bg-[#33281B]"
                      >
                        {text.cancel}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmOfflineSignOut(false)
                          onSignOut?.()
                          onClose?.()
                        }}
                        className="min-h-8 cursor-pointer rounded-lg border-0 bg-[#b84d3b] px-2.5 text-[11px] font-extrabold text-white hover:bg-[#9f3f2f]"
                      >
                        {text.cloudSignOutAnyway}
                      </button>
                    </div>
                  </div>
                )}

                {typeof onSignOut === 'function' && (
                  <div className="border-t border-[#e2e8f4] pt-3 warm:border-[#C6A76E]/70 dark:border-line">
                    <button
                      type="button"
                      onClick={handleSignOutClick}
                      className="min-h-10 w-full cursor-pointer rounded-xl border border-[#d6e0f0] bg-white px-3 text-xs font-extrabold text-[#5a6980] transition-colors hover:bg-[#f2f4f8] warm:border-[#C6A76E] warm:bg-[#FAF1DE] warm:text-[#3E3226] warm:hover:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723] dark:text-[#D9CEBE] dark:hover:bg-[#35302B]"
                    >
                      {text.cloudSignOut}
                    </button>
                  </div>
                )}

                {!confirmOfflineSignOut && (
                  <p className="m-0 text-[13px] leading-[1.55] text-[#445674] my:leading-[1.75] warm:text-[#574430] dark:text-[#CFC4B5]">
                    {text.cloudSignOutClearsLocalNote}
                  </p>
                )}
              </div>
            ) : isBackupMode ? (
              <div className="mt-4 grid gap-3">
                <div className="rounded-2xl border border-[#dfe8f5] bg-[#f5f8fe] p-4 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723]">
                  <p className="m-0 text-[13.5px] font-bold leading-[1.6] text-[#1f304d] my:leading-[1.8] warm:text-[#35291E] dark:text-[#F5EFE6]">
                    {text.offlineBackupIncludes}
                  </p>
                  <p className="mt-2 mb-0 text-[12.5px] font-bold text-[#465a7b] my:leading-[1.7] warm:text-[#5B4631] dark:text-[#D5C9B9]">
                    {formattedLastBackup
                      ? text.offlineBackupLastSaved.replace('{date}', formattedLastBackup)
                      : text.offlineBackupNeverSaved}
                  </p>
                </div>

                {backupError && (
                  <p
                    className="m-0 rounded-xl bg-[#f9e8e2] px-3.5 py-2.5 text-[13px] font-bold leading-[1.55] text-[#934b3d] dark:bg-[#3A2322] dark:text-[#ffd9cc]"
                    role="alert"
                  >
                    {backupError}
                  </p>
                )}

                {backupStatus && (
                  <p
                    className="m-0 flex items-start gap-2 rounded-xl border border-[#b8d8bd] bg-[#e9f4ea] px-3.5 py-2.5 text-[13px] font-bold leading-[1.55] text-[#225835] warm:border-[#9AB589] warm:bg-[#D4E4C8] warm:text-[#35291E] dark:border-[#3A5C44] dark:bg-[#23372A] dark:text-[#e2f5e4]"
                    role="status"
                  >
                    <CheckCircleIcon className="mt-0.5 size-4 shrink-0" />
                    <span>{backupStatus}</span>
                  </p>
                )}

                {pendingBackupFile && (
                  <div
                    className="grid gap-2 rounded-xl border border-[#e6c08a] bg-[#fff5e4] p-3.5 text-[13px] text-[#5e3a0d] warm:border-[#C49651] warm:bg-[#F5E0B5] warm:text-[#442D10] dark:border-[#6A5026] dark:bg-[#332616] dark:text-[#FCE3B4]"
                    role="alert"
                  >
                    <p className="m-0 text-[13.5px] font-extrabold leading-tight">
                      {text.offlineBackupConfirmTitle}
                    </p>
                    <p className="m-0 font-semibold leading-[1.55] my:leading-[1.75]">
                      {text.offlineBackupConfirmBody.replace('{file}', pendingBackupFile.name)}
                    </p>
                    <div className="flex items-center justify-end gap-2 pt-0.5">
                      <button
                        type="button"
                        disabled={backupBusy}
                        onClick={() => setPendingBackupFile(null)}
                        className="min-h-9 cursor-pointer rounded-lg border border-current/25 bg-white/90 px-3 text-xs font-bold text-current hover:bg-white disabled:opacity-55 dark:bg-[#241C13] dark:hover:bg-[#33281B]"
                      >
                        {text.cancel}
                      </button>
                      <button
                        type="button"
                        disabled={backupBusy}
                        onClick={handleConfirmRestoreBackup}
                        className="min-h-9 cursor-pointer rounded-lg border-0 bg-[#c27416] px-3.5 text-xs font-extrabold text-white hover:bg-[#a6600e] disabled:opacity-55 dark:bg-[#EAB952] dark:text-[#1D1710] dark:hover:bg-[#F2C666]"
                      >
                        {backupBusy ? text.accountWorking : text.offlineBackupConfirmAction}
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid gap-2.5">
                  <button
                    type="button"
                    disabled={backupBusy}
                    onClick={handleSaveBackup}
                    className={`${primaryButtonClasses} w-full text-[14px]`}
                  >
                    <DownloadIcon className="size-4 shrink-0" />
                    <span>
                      {backupBusy
                        ? text.accountWorking
                        : usesSavePicker
                          ? text.offlineBackupSaveToFolderAction
                          : text.offlineBackupDownloadAction}
                    </span>
                  </button>

                  <input
                    ref={backupFileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleRestoreFileChange}
                    className="sr-only"
                    aria-hidden="true"
                    tabIndex={-1}
                  />
                  <button
                    type="button"
                    disabled={backupBusy}
                    onClick={() => backupFileInputRef.current?.click()}
                    className={`${secondaryButtonClasses} w-full text-[14px]`}
                  >
                    <UploadIcon className="size-4 shrink-0" />
                    <span>{text.offlineBackupRestoreAction}</span>
                  </button>
                </div>

                <p className="m-0 text-[13px] leading-[1.6] text-[#445674] my:leading-[1.8] warm:text-[#574430] dark:text-[#CFC4B5]">
                  {text.offlineBackupMergeNote}
                </p>
              </div>
            ) : isSupabaseConfigured ? (
              <>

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
                      <label className="grid gap-1.5 text-[13.5px] font-extrabold text-ink my:leading-[1.6]">
                        <span>{text.accountEmailLabel}</span>
                        <input
                          ref={emailInputRef}
                          type="email"
                          autoComplete="email"
                          value={email}
                          onChange={(event) => {
                            setEmail(event.target.value)
                            setConfirmSignInOverwrite(false)
                          }}
                          placeholder={text.accountEmailPlaceholder}
                          disabled={submitting}
                          className="min-h-11 w-full rounded-xl border border-[#cdd7ea] bg-white px-3.5 text-[14.5px] font-medium text-[#1f304d] outline-none focus:border-[#315fce] focus:ring-2 focus:ring-[#315fce]/20 warm:border-[#C6A76E] warm:bg-[#FAF3E4] warm:text-[#35291E] warm:focus:border-[#B3934E] warm:focus:ring-[#DBC282]/50 dark:border-line dark:bg-[#1A1816] dark:text-[#F5EFE6] dark:focus:border-[#EAB952] dark:focus:ring-[#EAB952]/25"
                        />
                      </label>
                    )}

                    {mode !== 'forgot' && (
                      <div className="grid gap-1.5 text-[13.5px] font-extrabold text-ink my:leading-[1.6]">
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
                              className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-extrabold text-[#2a54bd] underline decoration-[#2a54bd]/45 underline-offset-2 transition-colors hover:text-[#1c3d94] warm:text-[#5E411A] warm:decoration-[#5E411A]/45 warm:hover:text-[#35291E] dark:text-[#F4CE74] dark:decoration-[#F4CE74]/45 dark:hover:text-[#FFE39F]"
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
                            onChange={(event) => {
                              setPassword(event.target.value)
                              setConfirmSignInOverwrite(false)
                            }}
                            placeholder={
                              requiresStrongPassword
                                ? text.accountPasswordSignUpPlaceholder
                                : text.accountPasswordPlaceholder
                            }
                            disabled={submitting}
                            className="min-h-11 w-full rounded-xl border border-[#cdd7ea] bg-white py-2 pr-11 pl-3.5 text-[14.5px] font-medium text-[#1f304d] outline-none focus:border-[#315fce] focus:ring-2 focus:ring-[#315fce]/20 warm:border-[#C6A76E] warm:bg-[#FAF3E4] warm:text-[#35291E] warm:focus:border-[#B3934E] warm:focus:ring-[#DBC282]/50 dark:border-line dark:bg-[#1A1816] dark:text-[#F5EFE6] dark:focus:border-[#EAB952] dark:focus:ring-[#EAB952]/25"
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
                      <div className="grid gap-1.5 text-[13.5px] font-extrabold text-ink my:leading-[1.6]">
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
                            className={`min-h-11 w-full rounded-xl border bg-white py-2 pr-11 pl-3.5 text-[14.5px] font-medium text-[#1f304d] outline-none focus:ring-2 warm:bg-[#FAF3E4] warm:text-[#35291E] dark:bg-[#1A1816] dark:text-[#F5EFE6] ${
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
                            className="w-fit cursor-pointer rounded-lg border border-[#d9a89d] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#873b2d] transition-colors hover:bg-[#fdf4f1] disabled:opacity-55 dark:border-[#6e423e] dark:bg-[#2B1B1A] dark:text-[#ffd9cc] dark:hover:bg-[#3D2726]"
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
                            className="w-fit cursor-pointer rounded-lg border border-[#9cc9a3] bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#1e5c36] transition-colors hover:bg-[#f2fbf4] disabled:opacity-55 warm:border-[#8BA879] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#FAF1DE] dark:border-[#4b7457] dark:bg-[#19281E] dark:text-[#d6ebd8] dark:hover:bg-[#23382A]"
                          >
                            {resending ? text.accountResendingConfirmation : text.accountResendConfirmation}
                          </button>
                        )}
                      </div>
                    )}

                    {!authUser && mode === 'signIn' && hasGuestLocalData && !confirmSignInOverwrite && (
                      <p className="m-0 rounded-xl border border-[#e6c08a] bg-[#fff5e4] px-3.5 py-2.5 text-[13px] font-bold leading-[1.55] text-[#5e3a0d] my:leading-[1.75] warm:border-[#C49651] warm:bg-[#F5E0B5] warm:text-[#442D10] dark:border-[#6A5026] dark:bg-[#332616] dark:text-[#FCE3B4]" role="note">
                        {text.accountSignInReplacesGuestWarning}
                      </p>
                    )}

                    {confirmSignInOverwrite ? (
                      <div
                        className="mt-1 grid gap-2 rounded-xl border border-[#e6c08a] bg-[#fff5e4] p-3.5 text-[13px] text-[#5e3a0d] warm:border-[#C49651] warm:bg-[#F5E0B5] warm:text-[#442D10] dark:border-[#6A5026] dark:bg-[#332616] dark:text-[#FCE3B4]"
                        role="alert"
                      >
                        <p className="m-0 text-[13.5px] font-extrabold leading-tight">
                          {text.accountSignInConfirmTitle}
                        </p>
                        <p className="m-0 font-semibold leading-[1.55] my:leading-[1.75]">
                          {text.accountSignInConfirmBody}
                        </p>
                        <div className="flex items-center justify-end gap-2 pt-0.5">
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => setConfirmSignInOverwrite(false)}
                            className="min-h-9 cursor-pointer rounded-lg border border-current/25 bg-white/90 px-3 text-xs font-bold text-current hover:bg-white disabled:opacity-55 dark:bg-[#241C13] dark:hover:bg-[#33281B]"
                          >
                            {text.cancel}
                          </button>
                          <button
                            type="submit"
                            disabled={submitting}
                            className="min-h-9 cursor-pointer rounded-lg border-0 bg-[#c27416] px-3.5 text-xs font-extrabold text-white hover:bg-[#a6600e] disabled:opacity-55 dark:bg-[#EAB952] dark:text-[#1D1710] dark:hover:bg-[#F2C666]"
                          >
                            {submitting ? text.accountWorking : text.accountSignInConfirmAction}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="submit"
                        disabled={submitting}
                        className={`${primaryButtonClasses} mt-1 w-full text-[14.5px]`}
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
                    )}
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
                {(mode === 'signUp' || mode === 'signIn') && (
                  <p className="mt-3.5 mb-0 flex flex-wrap items-center justify-center gap-1.5 text-center text-xs font-bold text-muted dark:text-[#C7BEB1]">
                    <span>
                      {mode === 'signUp'
                        ? text.accountAlreadyHaveAccountPrompt
                        : text.accountNeedAccountPrompt}
                    </span>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => switchAuthMode(mode === 'signUp' ? 'signIn' : 'signUp')}
                      className="cursor-pointer border-0 bg-transparent p-0 text-xs font-extrabold text-[#315fce] underline decoration-[#315fce]/45 underline-offset-2 transition-colors hover:text-[#1f44a3] disabled:opacity-50 warm:text-[#6b4e24] warm:decoration-[#6b4e24]/45 warm:hover:text-[#3E3226] dark:text-[#F0C86E] dark:decoration-[#F0C86E]/45 dark:hover:text-[#FFE099]"
                    >
                      {mode === 'signUp'
                        ? text.accountAlreadyHaveAccountAction
                        : text.accountNeedAccountAction}
                    </button>
                  </p>
                )}
              </>
            ) : (
              <div className="mt-4 rounded-2xl border border-[#e2eaf7] bg-[#f7faff] p-3.5 text-xs leading-[1.55] text-[#264178] warm:border-[#C6A76E] warm:bg-[#E7D5B4]/80 warm:text-[#3E3226] dark:border-line dark:bg-[#2B2723] dark:text-[#E5DAC9]">
                {text.accountNotConfiguredNote}
              </div>
            )}

            {(mode === 'signIn' || mode === 'signUp') && (
              <p className="mt-3.5 mb-0 text-[12.5px] leading-[1.6] text-[#445674] my:leading-[1.8] warm:text-[#574430] dark:text-[#CFC4B5]">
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
