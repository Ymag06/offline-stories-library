import { useState } from 'react'
import { ANIMAL_AVATARS, AnimalAvatar, DEFAULT_AVATAR_ID } from './AnimalAvatars.jsx'
import { CloseIcon, PlusIcon } from './Icons.jsx'

export default function SyncMenu({
  text,
  language,
  authUser,
  syncStatus = 'idle',
  childProfiles = [],
  activeChildId = '',
  onOpenAccount,
  onOpenChangePassword,
  onSyncNow,
  onSwitchChild,
  onAddChild,
  onDeleteChild,
  onSignOut,
  onClose,
}) {
  const [isAddingChild, setIsAddingChild] = useState(false)
  const [newChildName, setNewChildName] = useState('')
  const [newChildAvatar, setNewChildAvatar] = useState(DEFAULT_AVATAR_ID)
  const [confirmDeleteChild, setConfirmDeleteChild] = useState(null)
  const [confirmOfflineSignOut, setConfirmOfflineSignOut] = useState(false)
  const [childActionBusy, setChildActionBusy] = useState(false)
  const [childActionError, setChildActionError] = useState('')

  if (!authUser) return null

  const isOfflineNow =
    syncStatus === 'offline' || (typeof navigator !== 'undefined' && navigator.onLine === false)

  const syncStatusLabel = {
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

  const handleSignOutClick = () => {
    if (isOfflineNow) {
      setConfirmOfflineSignOut(true)
      return
    }
    onSignOut?.()
  }

  const canDeleteChildren = typeof onDeleteChild === 'function' && childProfiles.length > 1

  return (
    <section
      className="absolute top-[calc(100%+8px)] right-0 z-50 max-h-[min(78dvh,520px)] w-[min(clamp(272px,84vw,340px),calc(100vw-20px))] overflow-y-auto rounded-[clamp(18px,3vw,24px)] border border-[#c8e2d0] bg-[#fffefa] p-[clamp(12px,2.4vw,16px)] text-[#23334d] shadow-[0_20px_48px_rgba(20,38,83,0.24)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:shadow-[0_18px_44px_rgba(115,98,78,0.24)] dark:border-line dark:bg-[#221F1C] dark:text-[#F3ECE1] dark:shadow-[0_22px_52px_rgba(0,0,0,0.5)] max-tablet:-right-11"
      role="dialog"
      aria-label={text.cloudSyncTitle}
    >
      <header className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="m-0 font-story text-[clamp(14.5px,2.4vw,17px)] font-extrabold leading-tight text-[#1f5c39] my:leading-[1.45] warm:text-[#3E3226] dark:text-[#A9DFBA]">
              {text.cloudSyncTitle}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#cde0d3] bg-[#edf8f1] px-2 py-0.5 text-[10.5px] font-extrabold text-[#1e663f] warm:border-[#95B185] warm:bg-[#D4E4C8] warm:text-[#3E3226] dark:border-[#3A5C44] dark:bg-[#1F2E24] dark:text-[#A9DFBA]">
              <span className={`size-1.5 shrink-0 rounded-full ${statusDotClass}`} aria-hidden="true" />
              <span>{syncStatusLabel}</span>
            </span>
          </div>
          <p className="mt-1 mb-0 truncate text-xs font-bold text-[#334966] warm:text-[#5B4631] dark:text-[#E5DAC9]" title={authUser.email || ''}>
            {authUser.email}
          </p>
        </div>
        <button
          className="grid size-[clamp(28px,4.5vw,32px)] shrink-0 cursor-pointer place-items-center rounded-full border border-[#d6e0f0] bg-white text-[#4a5a75] shadow-[0_2px_0_rgba(35,51,77,0.08)] transition-[transform,background] hover:bg-[#edf2fb] active:translate-y-px active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#315fce] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-[#2B2723] dark:text-[#F3ECE1] dark:hover:bg-[#37312A]"
          type="button"
          onClick={onClose}
          aria-label={text.closeSyncMenu}
        >
          <CloseIcon className="size-[clamp(13px,2vw,16px)]" />
        </button>
      </header>

      <div className="mt-3 grid grid-cols-2 gap-1.5">
        {typeof onSyncNow === 'function' && (
          <button
            type="button"
            disabled={syncStatus === 'syncing'}
            onClick={onSyncNow}
            className="min-h-9 cursor-pointer rounded-xl border border-[#b7dcc3] bg-[#edf8f1] px-2.5 text-xs font-extrabold text-[#1e663f] transition-colors hover:bg-[#dff3e6] disabled:opacity-55 warm:border-[#95B185] warm:bg-[#D4E4C8] warm:text-[#3E3226] warm:hover:bg-[#C6D8B9] dark:border-[#3A5C44] dark:bg-[#24362B] dark:text-[#A9DFBA] dark:hover:bg-[#2C4234]"
          >
            {text.cloudSyncNow}
          </button>
        )}
        {typeof onOpenAccount === 'function' && (
          <button
            type="button"
            onClick={() => {
              onClose?.()
              onOpenAccount()
            }}
            className="min-h-9 cursor-pointer rounded-xl border border-[#cfe0fa] bg-[#eef4ff] px-2.5 text-xs font-extrabold text-[#244ba6] transition-colors hover:bg-[#e1ecff] warm:border-[#C6A76E] warm:bg-[#E7D5B4] warm:text-[#3E3226] warm:hover:bg-[#DFCA9E] dark:border-[#EAB952]/40 dark:bg-[#332A1B] dark:text-[#F6D78F] dark:hover:bg-[#3E321F]"
          >
            {text.switchAccountAction}
          </button>
        )}
        {typeof onOpenChangePassword === 'function' && (
          <button
            type="button"
            onClick={() => {
              onClose?.()
              onOpenChangePassword()
            }}
            className="min-h-9 cursor-pointer rounded-xl border border-[#d6e0f0] bg-white px-2.5 text-xs font-bold text-[#354c73] transition-colors hover:bg-[#f2f6fc] warm:border-[#C6A76E] warm:bg-[#FAF1DE] warm:text-[#3E3226] warm:hover:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723] dark:text-[#E5DAC9] dark:hover:bg-[#35302B]"
          >
            {text.cloudChangePassword}
          </button>
        )}
        {typeof onSignOut === 'function' && (
          <button
            type="button"
            onClick={handleSignOutClick}
            className="min-h-9 cursor-pointer rounded-xl border border-[#d6e0f0] bg-white px-2.5 text-xs font-bold text-[#5a6980] transition-colors hover:bg-[#f2f4f8] warm:border-[#C6A76E] warm:bg-[#FAF1DE] warm:text-[#3E3226] warm:hover:bg-[#E7D5B4] dark:border-line dark:bg-[#2B2723] dark:text-[#D9CEBE] dark:hover:bg-[#35302B]"
          >
            {text.cloudSignOut}
          </button>
        )}
      </div>

      {confirmOfflineSignOut && (
        <div className="mt-2.5 grid gap-2 rounded-xl border border-[#e6c08a] bg-[#fff5e4] p-2.5 text-xs text-[#6d4613] warm:border-[#C49651] warm:bg-[#F5E0B5] warm:text-[#4F3515] dark:border-[#6A5026] dark:bg-[#332616] dark:text-[#F7DCA8]" role="alert">
          <p className="m-0 font-bold leading-[1.45]">{text.cloudSignOutOfflineWarning}</p>
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setConfirmOfflineSignOut(false)}
              className="min-h-8 cursor-pointer rounded-lg border border-current/25 bg-white/80 px-2.5 text-[11px] font-bold text-current hover:bg-white dark:bg-[#241C13]"
            >
              {text.cancel}
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmOfflineSignOut(false)
                onSignOut?.()
              }}
              className="min-h-8 cursor-pointer rounded-lg border-0 bg-[#b84d3b] px-2.5 text-[11px] font-extrabold text-white hover:bg-[#9f3f2f]"
            >
              {text.cloudSignOutAnyway}
            </button>
          </div>
        </div>
      )}

      <div className="mt-3.5 rounded-[clamp(14px,2.4vw,16px)] border border-[#d7e8dc] bg-[#f4fbf6] p-[clamp(10px,2vw,12px)] warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-[#3A5C44] dark:bg-[#1E2B22]">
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
            className="inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full border border-[#b7dcc3] bg-white px-2.5 text-[11px] font-extrabold text-[#1e663f] hover:bg-[#e5f6ec] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:hover:bg-[#FAF1DE] dark:border-[#3A5C44] dark:bg-[#26382C] dark:text-[#A9DFBA]"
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
                      : 'border-[#d6e4da] bg-white/85 text-[#3b5245] hover:bg-white warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] dark:border-line dark:bg-[#221F1C] dark:text-[#D5C9BA]'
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
                    <span className="max-w-[100px] truncate">{childLabel}</span>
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
                className="min-h-8 cursor-pointer rounded-lg border border-current/25 bg-white px-2.5 text-[11px] font-bold text-current hover:bg-[#fdf6f5] dark:bg-[#241615]"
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
          <p className="mt-2 mb-0 text-[11px] font-semibold text-[#a14d44] dark:text-[#ffaaa0]" role="alert">
            {childActionError}
          </p>
        )}
      </div>
    </section>
  )
}
