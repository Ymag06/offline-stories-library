import FoxMascot from './FoxMascot.jsx'

const TONE_STYLES = {
  warm: {
    card: 'border-[#dde7f7] bg-[#f5f9ff] warm:border-[#C6A76E] warm:bg-[#EFE2C6] dark:border-[#3A352E] dark:bg-[#24201C]',
    avatar: 'border-[#d6e2f5] bg-white warm:border-[#C6A76E] warm:bg-[#FAF1DE] dark:border-[#443C32] dark:bg-[#1B1815]',
    name: 'text-[#2751b8] warm:text-[#6B5028] dark:text-[#EAB952]',
    badge: 'bg-[#e6efff] text-[#2751b8] warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:bg-[#352C1B] dark:text-[#F5D284]',
    message: 'text-[#1e3357] warm:text-[#3E3226] dark:text-[#F3ECE1]',
    subtext: 'text-[#395275] warm:text-[#5B4834] dark:text-[#D5C9B6]',
  },
  garden: {
    card: 'border-[#cce6d2] bg-[#f0faf3] warm:border-[#8BA879] warm:bg-[#E7E4C9] dark:border-[#37513E] dark:bg-[#1E2922]',
    avatar: 'border-[#c4e3cb] bg-white warm:border-[#9AB587] warm:bg-[#FAF1DE] dark:border-[#3E5C46] dark:bg-[#162019]',
    name: 'text-[#1f6a3c] warm:text-[#35522B] dark:text-[#A9DFBA]',
    badge: 'bg-[#dcf3e3] text-[#1f6a3c] warm:bg-[#C6D8B9] warm:text-[#2F3E28] dark:bg-[#253C2C] dark:text-[#A9DFBA]',
    message: 'text-[#1c3d2a] warm:text-[#2F3B26] dark:text-[#F3ECE1]',
    subtext: 'text-[#365f46] warm:text-[#4E5A3E] dark:text-[#C5D8CB]',
  },
  hint: {
    card: 'border-[#f3d1a5] bg-[#fff8ec] warm:border-[#C6A76E] warm:bg-[#F5E7C6] dark:border-[#695232] dark:bg-[#2A2219]',
    avatar: 'border-[#edd0a4] bg-white warm:border-[#C6A76E] warm:bg-[#FAF1DE] dark:border-[#5C482C] dark:bg-[#1E1812]',
    name: 'text-[#9e5516] warm:text-[#6B4B1E] dark:text-[#F5C56B]',
    badge: 'bg-[#ffebc4] text-[#8c4b11] warm:bg-[#E4C98B] warm:text-[#3E3226] dark:bg-[#3D301C] dark:text-[#F5D284]',
    message: 'text-[#4f2f12] warm:text-[#3E3226] dark:text-[#F7EFE2]',
    subtext: 'text-[#6c4420] warm:text-[#5C4731] dark:text-[#DFCFAF]',
  },
  celebrate: {
    card: 'border-[#bfe3c8] bg-[#ecf9f0] warm:border-[#8BA879] warm:bg-[#E5E2C4] dark:border-[#3D5E46] dark:bg-[#1E2D23]',
    avatar: 'border-[#b9e0c3] bg-white warm:border-[#9AB587] warm:bg-[#FAF1DE] dark:border-[#42664C] dark:bg-[#17221B]',
    name: 'text-[#1d6e3f] warm:text-[#35522B] dark:text-[#9FE2B5]',
    badge: 'bg-[#d6f3df] text-[#1d6e3f] warm:bg-[#C6D8B9] warm:text-[#2F3E28] dark:bg-[#253D2D] dark:text-[#9FE2B5]',
    message: 'text-[#173d27] warm:text-[#2F3B26] dark:text-[#F7EFE2]',
    subtext: 'text-[#315d43] warm:text-[#4D5A3D] dark:text-[#C7DCCE]',
  },
  calm: {
    card: 'border-[#d6e5ef] bg-white/92 warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-line dark:bg-[#221F1C]',
    avatar: 'border-[#d6e5ef] bg-[#f4f9fd] warm:border-[#C6A76E] warm:bg-[#FAF1DE] dark:border-[#3D3730] dark:bg-[#1B1815]',
    name: 'text-[#2b5876] warm:text-[#6B5028] dark:text-[#EAB952]',
    badge: 'bg-[#e7f2fa] text-[#2b5876] warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:bg-[#332B1E] dark:text-[#F5D284]',
    message: 'text-[#213547] warm:text-[#3E3226] dark:text-[#F3ECE1]',
    subtext: 'text-[#4f6578] warm:text-[#6B5A45] dark:text-[#C5B9A8]',
  },
}

export default function CompanionBanner({
  pose = 'curious',
  name,
  badge,
  message,
  subtext,
  tone = 'warm',
  compact = false,
  action = null,
  role,
  ariaLive,
  className = '',
}) {
  const styles = TONE_STYLES[tone] || TONE_STYLES.warm

  return (
    <div
      className={`ui-fade-up flex items-center gap-[clamp(10px,1.8vw,14px)] rounded-[clamp(16px,2.4vw,22px)] border shadow-[0_6px_18px_rgba(32,54,74,0.06)] transition-colors ${
        compact
          ? 'px-[clamp(11px,2vw,14px)] py-[clamp(9px,1.5vw,12px)]'
          : 'px-[clamp(13px,2.2vw,18px)] py-[clamp(11px,1.8vw,15px)]'
      } ${styles.card} ${className}`}
      role={role}
      aria-live={ariaLive}
    >
      <div
        className={`grid shrink-0 place-items-center rounded-2xl border p-1 shadow-[0_4px_10px_rgba(24,42,58,0.07)] ${
          compact
            ? 'size-[clamp(44px,8vw,54px)]'
            : 'size-[clamp(52px,9vw,64px)]'
        } ${styles.avatar}`}
      >
        <FoxMascot pose={pose} className="size-full" loading="eager" />
      </div>

      <div className="min-w-0 flex-1 text-left">
        {(name || badge) && (
          <div className="mb-0.5 flex flex-wrap items-center gap-1.5">
            {name && (
              <span className={`text-[10.5px] font-extrabold tracking-wide uppercase ${styles.name}`}>
                {name}
              </span>
            )}
            {badge && (
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold leading-none ${styles.badge}`}>
                {badge}
              </span>
            )}
          </div>
        )}
        {message && (
          <p
            className={`m-0 font-semibold leading-[1.55] my:leading-[1.78] ${
              compact ? 'text-[clamp(12px,1.8vw,13.5px)]' : 'text-[clamp(12.5px,1.9vw,14.5px)]'
            } ${styles.message}`}
          >
            “{message}”
          </p>
        )}
        {subtext && (
          <p
            className={`mt-1 mb-0 font-bold leading-[1.55] my:leading-[1.78] ${
              compact ? 'text-[clamp(11.5px,1.7vw,13px)]' : 'text-[clamp(12px,1.8vw,13.5px)]'
            } ${styles.subtext}`}
          >
            {subtext}
          </p>
        )}
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}
