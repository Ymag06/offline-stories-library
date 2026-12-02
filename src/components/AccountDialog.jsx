import { useEffect, useRef, useState } from 'react'
import { primaryButtonClasses, secondaryButtonClasses } from './buttonClasses.js'
import { CheckCircleIcon, CloseIcon, SparklesIcon, UserIcon } from './Icons.jsx'

export default function AccountDialog({ text, onClose, onCustomizeProfile }) {
  const [mode, setMode] = useState('signIn')
  const continueButtonRef = useRef(null)

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    continueButtonRef.current?.focus()
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const points = [
    text.accountDialogPointOffline,
    text.accountDialogPointPrivate,
    text.accountDialogPointLocal,
  ]

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[rgba(17,31,58,0.55)] p-5 backdrop-blur-[5px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section
        className="w-full max-w-[470px] rounded-[24px] border border-[#d6e0f0] bg-card p-[clamp(22px,5vw,30px)] text-ink shadow-[0_24px_70px_rgba(17,31,58,0.28)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:shadow-[0_26px_72px_rgba(0,0,0,0.55)]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-dialog-title"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf1ff] px-3 py-1 text-[11px] font-extrabold text-[#264b9e] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#332A1B] dark:text-[#F6D78F]">
            <SparklesIcon className="size-3.5" />
            <span>{text.accountComingSoonBadge}</span>
          </span>
          <button
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full border border-[#d6e0f0] bg-white text-[#4a5a75] shadow-[0_2px_0_rgba(35,51,77,0.08)] transition-[transform,background] hover:bg-[#edf2fb] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F3ECE1] dark:hover:bg-[#37312A]"
            type="button"
            onClick={onClose}
            aria-label={text.cancel}
          >
            <CloseIcon className="size-4" />
          </button>
        </div>

        <div
          className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl border border-[#dfe8f5] bg-[#f3f7fc] p-1 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#1A1815]"
          role="tablist"
          aria-label={text.accountSignInPill}
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signIn'}
            onClick={() => setMode('signIn')}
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
            onClick={() => setMode('signUp')}
            className={`min-h-10 cursor-pointer rounded-xl border-0 px-3 text-xs font-extrabold transition-[background,color,box-shadow] ${
              mode === 'signUp'
                ? 'bg-white text-[#1e355e] shadow-[0_2px_8px_rgba(30,53,94,0.1)] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:bg-[#2B2620] dark:text-[#F6D78F]'
                : 'bg-transparent text-[#586a87] hover:text-[#1e355e] warm:text-[#73624E] warm:hover:text-[#3E3226] dark:text-[#B9AEA0] dark:hover:text-[#F3ECE1]'
            }`}
          >
            {text.accountSignUpTab}
          </button>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#eaf1ff] text-[#315fce] warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:bg-[#332A1B] dark:text-[#EAB952]" aria-hidden="true">
            <UserIcon className="size-5" />
          </span>
          <h2 id="account-dialog-title" className="m-0 font-story text-[22px] font-bold leading-tight text-green-dark max-compact:text-[19px]">
            {mode === 'signIn' ? text.accountDialogTitleSignIn : text.accountDialogTitleSignUp}
          </h2>
        </div>

        <p className="mt-3 mb-0 text-sm leading-[1.6] text-muted dark:text-[#C7BEB1]">
          {text.accountDialogBody}
        </p>

        <ul className="mt-4 mb-0 grid list-none gap-2 rounded-2xl border border-[#e2eaf7] bg-[#f7faff] p-3.5 pl-3.5 warm:border-[#C6A76E] warm:bg-[#E7D5B4]/80 dark:border-line dark:bg-[#2B2723]">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-2 text-xs font-bold leading-[1.5] text-[#264178] warm:text-[#3E3226] dark:text-[#F3ECE1]">
              <CheckCircleIcon className="mt-0.5 size-4 shrink-0 text-[#2c8c58] warm:text-[#5B7A4B] dark:text-[#6FA684]" />
              <span>{point}</span>
            </li>
          ))}
        </ul>

        <p className="mt-3 mb-0 text-xs leading-[1.55] text-muted dark:text-[#B9AEA0]">
          {text.accountDialogComingSoonNote}
        </p>

        <div className="mt-5 grid gap-2.5">
          <button
            ref={continueButtonRef}
            type="button"
            className={`${primaryButtonClasses} w-full`}
            onClick={onClose}
          >
            {text.accountContinueOffline}
          </button>
          {typeof onCustomizeProfile === 'function' && (
            <button
              type="button"
              className={`${secondaryButtonClasses} w-full`}
              onClick={onCustomizeProfile}
            >
              {text.accountCustomizeProfile}
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
