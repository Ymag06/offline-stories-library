import BackButton from '../components/BackButton.jsx'
import { primaryButtonClasses, secondaryButtonClasses } from '../components/buttonClasses.js'
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  FeatherPenIcon,
  HeadphonesIcon,
  HeartIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersIcon,
  WifiOffIcon,
} from '../components/Icons.jsx'

const TEAM_MEMBERS = [
  { name: 'Ye Man Aung', gender: 'male' },
  { name: 'Sitt Hmu Nay', gender: 'male' },
  { name: 'Kaung Khant Maung Maung', gender: 'male' },
  { name: 'Wira Lin Khant', gender: 'male' },
  { name: 'L Sun Jar Nue', gender: 'female' },
  { name: 'Shwe Yati San', gender: 'female' },
]

function MaleMemberIcon({ className = 'size-10' }) {
  return (
    <svg className={`block shrink-0 ${className}`} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="currentColor" fillOpacity="0.12" />
      {/* Shoulders / shirt */}
      <path d="M10 42c1.4-7.2 6.8-11 14-11s12.6 3.8 14 11" fill="#315fce" fillOpacity="0.88" />
      <path d="M19.5 31.2 24 35l4.5-3.8" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      {/* Neck & face */}
      <rect x="20.5" y="25.5" width="7" height="6" rx="3" fill="#f3c5a2" />
      <circle cx="24" cy="20" r="8.5" fill="#f7cfb0" />
      {/* Short neat hair */}
      <path d="M15.3 19.2c.2-5.4 4-9 8.7-9 4.8 0 8.6 3.5 8.7 9-1.8-2.2-4.6-3.4-8.7-3.4-4 0-6.9 1.2-8.7 3.4Z" fill="#3b2f28" />
      <path d="M17.2 14.5c2.2-1.8 5.2-2.4 8.8-1.4" stroke="#56453b" strokeWidth="1.5" strokeLinecap="round" />
      {/* Friendly eyes & smile */}
      <circle cx="20.8" cy="20.5" r="1.2" fill="#2c221d" />
      <circle cx="27.2" cy="20.5" r="1.2" fill="#2c221d" />
      <path d="M21.2 24c1.6 1.4 4 1.4 5.6 0" stroke="#9e5a44" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function FemaleMemberIcon({ className = 'size-10' }) {
  return (
    <svg className={`block shrink-0 ${className}`} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="currentColor" fillOpacity="0.12" />
      {/* Back hair */}
      <path d="M13.5 21c0-6.5 4.5-11.2 10.5-11.2S34.5 14.5 34.5 21v9.5c0 2.5-1.8 4.2-4 4.2h-13c-2.2 0-4-1.7-4-4.2V21Z" fill="#3d2d28" />
      {/* Shoulders / top */}
      <path d="M10.5 42c1.4-7 6.5-10.8 13.5-10.8S36.1 35 37.5 42" fill="#d96b59" fillOpacity="0.9" />
      {/* Neck & face */}
      <rect x="20.8" y="25.5" width="6.4" height="5.8" rx="3" fill="#f3c5a2" />
      <circle cx="24" cy="20.2" r="8" fill="#f7cfb0" />
      {/* Soft parted bangs */}
      <path d="M15.8 19.6c1-5 4.6-8.3 8.2-8.3 3.7 0 7.2 3.3 8.2 8.3-2.5-1.1-5.2-2.7-8.2-4.4-2.8 1.9-5.6 3.3-8.2 4.4Z" fill="#3d2d28" />
      {/* Friendly eyes, rosy cheeks, smile */}
      <circle cx="21" cy="20.8" r="1.2" fill="#2c221d" />
      <circle cx="27" cy="20.8" r="1.2" fill="#2c221d" />
      <circle cx="18.6" cy="22.8" r="1.4" fill="#ef9c8e" fillOpacity="0.55" />
      <circle cx="29.4" cy="22.8" r="1.4" fill="#ef9c8e" fillOpacity="0.55" />
      <path d="M21.4 24.2c1.5 1.3 3.7 1.3 5.2 0" stroke="#9e5a44" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

const eyebrowClasses =
  'inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#577065] warm:text-[#73624E] dark:text-[#EAB952]'

export default function AboutPage({ text, onNavigate, onBack }) {
  const audienceItems = [
    { title: text.aboutAudience1Title, desc: text.aboutAudience1Text },
    { title: text.aboutAudience2Title, desc: text.aboutAudience2Text },
    { title: text.aboutAudience3Title, desc: text.aboutAudience3Text },
    { title: text.aboutAudience4Title, desc: text.aboutAudience4Text },
  ]

  const offlineFeatures = [
    {
      Icon: WifiOffIcon,
      title: text.aboutOffline1Title,
      desc: text.aboutOffline1Text,
      iconBg: 'bg-[#e6eeff] text-[#2850ad] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#233529] dark:text-[#A9DFBA]',
    },
    {
      Icon: BookOpenIcon,
      title: text.aboutOffline2Title,
      desc: text.aboutOffline2Text,
      iconBg: 'bg-[#e7f3e9] text-[#2f6644] warm:bg-[#DBC282] warm:text-[#3E3226] dark:bg-[#362C1B] dark:text-[#F5D284]',
    },
    {
      Icon: HeadphonesIcon,
      title: text.aboutOffline3Title,
      desc: text.aboutOffline3Text,
      iconBg: 'bg-[#fff2d9] text-[#9b5b19] warm:bg-[#E2C29B] warm:text-[#3E3226] dark:bg-[#3A2720] dark:text-[#F3B89E]',
    },
    {
      Icon: FeatherPenIcon,
      title: text.aboutOffline4Title,
      desc: text.aboutOffline4Text,
      iconBg: 'bg-[#eef0ff] text-[#454ea8] warm:bg-[#DFCA9E] warm:text-[#3E3226] dark:bg-[#2E2924] dark:text-[#E7DDD0]',
    },
  ]

  const privacyItems = [
    { title: text.aboutPrivacy1Title, desc: text.aboutPrivacy1Text },
    { title: text.aboutPrivacy2Title, desc: text.aboutPrivacy2Text },
    { title: text.aboutPrivacy3Title, desc: text.aboutPrivacy3Text },
    { title: text.aboutPrivacy4Title, desc: text.aboutPrivacy4Text },
  ]

  return (
    <section className="mx-auto max-w-[1040px] pt-1 pb-8">
      {onBack && <BackButton label={text.back} onClick={onBack} className="mb-4" />}

      {/* Mission Hero Card */}
      <div className="overflow-hidden rounded-[28px] border border-[rgba(28,48,43,0.1)] bg-card p-8 shadow-[0_14px_34px_rgba(44,57,47,0.06)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:shadow-[0_12px_28px_rgba(115,98,78,0.13)] dark:border-line dark:bg-[#221F1C] dark:shadow-[0_16px_36px_rgba(0,0,0,0.34)] max-tablet:p-6 max-compact:rounded-[22px] max-compact:p-5">
        <div className="grid grid-cols-[minmax(0,1fr)_220px] items-center gap-8 max-tablet:grid-cols-1 max-tablet:gap-5">
          <div>
            <span className={eyebrowClasses}>
              <HeartIcon className="size-3.5 text-coral warm:text-[#8E4B35] dark:text-[#EAB952]" filled />
              <span>{text.aboutEyebrow}</span>
            </span>
            <h1 className="mt-2 mb-3 font-story text-[clamp(28px,3.6vw,42px)] font-semibold leading-[1.15] tracking-[-0.03em] text-green-dark">
              {text.aboutTitle}
            </h1>
            <p className="m-0 max-w-[620px] text-[15px] leading-[1.7] text-muted max-compact:text-sm">
              {text.aboutMissionText}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3 max-compact:flex-col max-compact:items-stretch">
              <button
                type="button"
                className={`${primaryButtonClasses} max-compact:w-full`}
                onClick={() => onNavigate('library')}
              >
                <BookOpenIcon className="size-4 shrink-0" />
                <span>{text.explore}</span>
                <ArrowRightIcon className="size-4 shrink-0" />
              </button>
              <button
                type="button"
                className={`${secondaryButtonClasses} max-compact:w-full`}
                onClick={() => onNavigate('myStories')}
              >
                <FeatherPenIcon className="size-4 shrink-0" />
                <span>{text.createStory}</span>
              </button>
            </div>
          </div>

          <div className="mx-auto grid size-[196px] place-items-center rounded-[30px] border-2 border-[#dce6f5] bg-[linear-gradient(145deg,_#e5f0ff_0%,_#f7fbff_55%,_#e6f4ea_100%)] p-5 shadow-[0_12px_24px_rgba(36,61,120,0.1)] warm:border-[#C6A76E] warm:bg-[linear-gradient(145deg,_#DFCA9E_0%,_#E7D5B4_55%,_#C6D8B9_100%)] dark:border-[#EAB952]/30 dark:bg-[linear-gradient(145deg,_#2B251E_0%,_#352C1E_60%,_#242C26_100%)] max-tablet:hidden">
            <img className="block size-32 drop-shadow-[0_10px_18px_rgba(35,51,77,0.16)]" src="/storybook.svg" alt="" />
          </div>
        </div>
      </div>

      {/* Who It's For */}
      <div className="mt-7">
        <div className="mb-4">
          <span className={eyebrowClasses}>{text.aboutAudienceEyebrow}</span>
          <h2 className="mt-1 mb-0 font-story text-[clamp(22px,2.5vw,28px)] font-semibold text-green-dark">
            {text.aboutAudienceTitle}
          </h2>
        </div>
        <div className="grid grid-cols-4 gap-4 max-wide:grid-cols-2 max-compact:grid-cols-1">
          {audienceItems.map((item, index) => (
            <article
              key={item.title}
              className="flex flex-col rounded-[20px] border border-[rgba(28,48,43,0.09)] bg-card p-5 shadow-[0_6px_18px_rgba(44,57,47,0.04)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-line dark:bg-[#221F1C]"
            >
              <span className="mb-3 grid size-9 place-items-center rounded-xl bg-[#eaf1e6] font-story text-sm font-extrabold text-[#2f6644] warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#332A1B] dark:text-[#F5D284]">
                {index + 1}
              </span>
              <h3 className="m-0 font-story text-[16px] font-bold leading-snug text-green-dark">
                {item.title}
              </h3>
              <p className="mt-1.5 mb-0 text-[13px] leading-[1.6] text-muted">
                {item.desc}
              </p>
            </article>
          ))}
        </div>
      </div>

      {/* How Offline Reading Works */}
      <div className="mt-8">
        <div className="mb-4">
          <span className={eyebrowClasses}>{text.aboutOfflineEyebrow}</span>
          <h2 className="mt-1 mb-0 font-story text-[clamp(22px,2.5vw,28px)] font-semibold text-green-dark">
            {text.aboutOfflineTitle}
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-4 max-compact:grid-cols-1">
          {offlineFeatures.map((feature) => (
            <article
              key={feature.title}
              className="flex items-start gap-4 rounded-[22px] border border-[rgba(28,48,43,0.09)] bg-card p-5 shadow-[0_6px_18px_rgba(44,57,47,0.04)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-line dark:bg-[#221F1C] max-compact:p-4"
            >
              <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${feature.iconBg}`} aria-hidden="true">
                <feature.Icon className="size-6" />
              </span>
              <div className="min-w-0">
                <h3 className="m-0 font-story text-[17px] font-bold leading-snug text-green-dark">
                  {feature.title}
                </h3>
                <p className="mt-1.5 mb-0 text-[13px] leading-[1.6] text-muted">
                  {feature.desc}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Safety & Privacy Promise */}
      <div className="mt-8 rounded-[26px] border border-[#b9d7c1] bg-[#eef7f0] p-7 warm:border-[#9AB589] warm:bg-[#D4E4C8]/75 dark:border-[#3A5A44] dark:bg-[#1E2B22] max-compact:rounded-[20px] max-compact:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#2f7d52] text-white warm:bg-[#4F6D45] warm:text-[#FAF1DE] dark:bg-[#6FA684] dark:text-[#141D17]" aria-hidden="true">
            <ShieldCheckIcon className="size-6" />
          </span>
          <div>
            <span className="block text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#2f6644] warm:text-[#425A38] dark:text-[#A9DFBA]">
              {text.aboutPrivacyEyebrow}
            </span>
            <h2 className="m-0 font-story text-[clamp(21px,2.5vw,26px)] font-semibold text-[#1f4430] warm:text-[#2E251C] dark:text-[#EBF7EE]">
              {text.aboutPrivacyTitle}
            </h2>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3.5 max-compact:grid-cols-1">
          {privacyItems.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-2xl border border-[#cde3d2] bg-white/85 p-4 warm:border-[#B5CBA5] warm:bg-[#F2E6CE]/90 dark:border-[#314A39] dark:bg-[#19231C]/90"
            >
              <CheckCircleIcon className="mt-0.5 size-5 shrink-0 text-[#2f7d52] warm:text-[#4F6D45] dark:text-[#86C79C]" />
              <div className="min-w-0">
                <strong className="block text-sm font-extrabold text-green-dark">{item.title}</strong>
                <p className="mt-1 mb-0 text-xs leading-[1.6] text-muted">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Our Team — Power Strangers */}
      <div className="mt-8 rounded-[26px] border border-[rgba(28,48,43,0.1)] bg-card p-7 shadow-[0_12px_28px_rgba(44,57,47,0.05)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] dark:border-line dark:bg-[#221F1C] max-compact:rounded-[20px] max-compact:p-5">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/10 pb-5 dark:border-line">
          <div>
            <span className={eyebrowClasses}>
              <UsersIcon className="size-4" />
              <span>{text.aboutTeamEyebrow}</span>
            </span>
            <h2 className="mt-1.5 mb-1 flex flex-wrap items-center gap-2.5 font-story text-[clamp(24px,3vw,32px)] font-semibold leading-tight text-green-dark">
              <span>{text.aboutTeamName}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#ffdc62] px-3 py-1 font-sans text-xs font-extrabold text-[#1e355e] warm:bg-[#DBC282] warm:text-[#3E3226] dark:bg-[#3B301C] dark:text-[#F6D78F]">
                <SparklesIcon className="size-3.5" />
                <span>{text.aboutTeamBadge}</span>
              </span>
            </h2>
            <p className="m-0 max-w-[600px] text-[13px] leading-[1.6] text-muted">
              {text.aboutTeamDesc}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-4 max-tablet:grid-cols-2 max-compact:grid-cols-1">
          {TEAM_MEMBERS.map((member) => {
            const isFemale = member.gender === 'female'
            return (
              <div
                key={member.name}
                className="flex items-center gap-3.5 rounded-2xl border border-[#dce4f2] bg-[#f8fbff] p-4 transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(36,61,120,0.09)] warm:border-[#C6A76E] warm:bg-[#FAF1DE] dark:border-line dark:bg-[#1B1815]"
              >
                <span
                  className={`grid size-12 shrink-0 place-items-center overflow-hidden rounded-full ring-2 ring-white shadow-xs warm:ring-[#F2E6CE] dark:ring-[#2B2723] ${
                    isFemale
                      ? 'bg-[#fde9e4] text-[#c85a47] warm:bg-[#ECD4C4] warm:text-[#8E4B35] dark:bg-[#3A2722] dark:text-[#F3B89E]'
                      : 'bg-[#e4eeff] text-[#2850ad] warm:bg-[#D4E4C8] warm:text-[#3E5834] dark:bg-[#233245] dark:text-[#9FC3F7]'
                  }`}
                >
                  {isFemale ? <FemaleMemberIcon className="size-12" /> : <MaleMemberIcon className="size-12" />}
                </span>
                <div className="min-w-0">
                  <strong className="block break-words font-story text-[16px] font-bold leading-snug text-green-dark">
                    {member.name}
                  </strong>
                  <span className="mt-0.5 block text-[11px] font-bold text-muted">
                    {text.aboutMemberRole}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
