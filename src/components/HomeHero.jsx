import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  FeatherPenIcon,
  HeadphonesIcon,
  SparklesIcon,
} from './Icons.jsx'

export default function HomeHero({ text, onExplore, onWrite }) {
  const headlineLines = text.heroTitle.split('\n')
  const trustItems = [
    {
      id: 'offline',
      label: text.heroTrustOffline,
      Icon: CheckCircleIcon,
      badgeClasses: 'bg-[#e1f5ee] text-[#1b7a61] warm:bg-[#C6D8B9] warm:text-[#2f5233] dark:bg-[#26382E] dark:text-[#9AD9B0]',
    },
    {
      id: 'safe',
      label: text.heroTrustSafe,
      Icon: SparklesIcon,
      badgeClasses: 'bg-[#fff3d1] text-[#a36808] warm:bg-[#E7D5B4] warm:text-[#7c5318] dark:bg-[#3A2E1B] dark:text-[#F5CF74]',
    },
    {
      id: 'bilingual',
      label: text.heroTrustBilingual,
      Icon: BookOpenIcon,
      badgeClasses: 'bg-[#e3f0ff] text-[#2856ad] warm:bg-[#DFCA9E] warm:text-[#4c3a25] dark:bg-[#332A23] dark:text-[#E9D1B0]',
    },
    {
      id: 'audio',
      label: text.heroTrustAudio,
      Icon: HeadphonesIcon,
      badgeClasses: 'bg-[#ffe8e2] text-[#b44933] warm:bg-[#E6CEBB] warm:text-[#86412b] dark:bg-[#3D2621] dark:text-[#F0A48E]',
    },
  ]

  return (
    <section className="relative z-[2] isolate" aria-labelledby="home-hero-title">
      {/* Full-bleed natural 1376x768 artwork container with container-query scaling so mobile, iPad, and desktop share the exact same overlaid layout */}
      <div className="@container relative w-full overflow-hidden bg-[#a9daf7] transition-colors duration-700 ease-in-out warm:bg-[#d6bf93] dark:bg-[#171513]">
        <img
          className="pointer-events-none block h-auto w-full select-none warm:brightness-[0.94]"
          src="/home/hero-day.webp"
          width={1376}
          height={768}
          alt=""
          aria-hidden="true"
        />
        <img
          className="pointer-events-none absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-700 ease-in-out select-none dark:opacity-100 dark:sepia-[0.22] dark:brightness-[0.86]"
          src="/home/hero-night.webp"
          width={1376}
          height={768}
          alt=""
          aria-hidden="true"
        />
        {/* Warm golden-hour glow in Warm mode so the sky pairs seamlessly with parchment bands */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#e7d5b4]/22 via-transparent to-[#e7d5b4]/35 opacity-0 transition-opacity duration-700 warm:opacity-100 dark:opacity-0"
          aria-hidden="true"
        />
        {/* Warm charcoal veil in Dark mode so the night hero blends softly into Warm Charcoal */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#171513]/35 via-[#171513]/15 to-[#171513]/55 opacity-0 transition-opacity duration-700 dark:opacity-100"
          aria-hidden="true"
        />
        {/* Soft radial center-sky cushion behind overlaid text for crisp English & Burmese legibility at every screen size */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[66%] bg-[radial-gradient(ellipse_56%_74%_at_50%_35%,rgba(240,250,255,0.84),rgba(240,250,255,0.44)_54%,transparent_80%)] warm:bg-[radial-gradient(ellipse_56%_74%_at_50%_35%,rgba(242,230,206,0.9),rgba(231,213,180,0.48)_54%,transparent_80%)] dark:bg-[radial-gradient(ellipse_58%_74%_at_50%_35%,rgba(23,21,19,0.78),rgba(23,21,19,0.38)_56%,transparent_82%)]"
          aria-hidden="true"
        />

        {/* Headline, subtitle, and buttons scaled proportionally inside the open sky across phone, iPad, and desktop */}
        <div className="absolute inset-x-0 top-[4.5%] z-[2] mx-auto w-[70%] max-w-[660px] text-center tablet:top-[6.5%] wide:top-[8.5%]">
          <h1
            className="m-0 font-story text-[clamp(13px,3.4cqw,52px)] font-bold leading-[1.12] tracking-[-0.025em] [text-shadow:0_2px_14px_rgba(255,255,255,0.88)] warm:[text-shadow:0_2px_14px_rgba(242,230,206,0.9)] dark:[text-shadow:0_3px_18px_rgba(12,10,8,0.9)]"
            id="home-hero-title"
          >
            {headlineLines.map((line, index) => (
              <span
                className={`block ${index === 0 ? 'text-[#1b3c70] warm:text-[#3E3226] dark:text-[#F7EFE2]' : 'mt-[0.06em] text-[#177468] warm:text-[#2a6b55] dark:text-[#EAB952]'}`}
                key={`${line}-${index}`}
              >
                {line}
              </span>
            ))}
          </h1>

          <p className="mx-auto mt-[clamp(3px,0.95cqw,14px)] mb-0 max-w-[92%] text-[clamp(8.5px,1.45cqw,16px)] font-bold leading-[1.35] text-[#25446d] [text-shadow:0_1px_8px_rgba(255,255,255,0.9)] warm:text-[#4e3e2f] warm:[text-shadow:0_1px_8px_rgba(242,230,206,0.92)] dark:text-[#E5DAC9] dark:[text-shadow:0_2px_10px_rgba(12,10,8,0.88)] tablet:leading-relaxed">
            {text.heroText}
          </p>

          <div className="mt-[clamp(6px,1.5cqw,22px)] flex flex-nowrap items-center justify-center gap-[clamp(6px,1.1cqw,14px)]">
            <button
              className="inline-flex min-h-[clamp(24px,3.5cqw,48px)] cursor-pointer items-center justify-center gap-[clamp(4px,0.6cqw,8px)] whitespace-nowrap rounded-full border-0 bg-[#f9cb49] px-[clamp(10px,1.9cqw,28px)] py-[clamp(4px,0.8cqw,12px)] text-[clamp(9px,1.25cqw,15px)] font-extrabold leading-none text-[#1c355e] shadow-[0_2px_0_#d49b24,0_5px_12px_rgba(26,56,98,0.2)] transition-[transform,background,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-[#ffd55c] hover:shadow-[0_6px_0_#d49b24,0_12px_26px_rgba(26,56,98,0.24)] active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus tablet:shadow-[0_4px_0_#d49b24,0_10px_24px_rgba(26,56,98,0.22)] wide:min-w-[184px] warm:bg-[#DBC282] warm:text-[#3E3226] warm:shadow-[0_2px_0_#B3934E,0_5px_12px_rgba(62,50,38,0.18)] warm:hover:bg-[#E3CC90] tablet:warm:shadow-[0_4px_0_#B3934E,0_10px_22px_rgba(62,50,38,0.2)] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_2px_0_#A87B22,0_5px_14px_rgba(0,0,0,0.4)] dark:hover:bg-[#F2C666] tablet:dark:shadow-[0_4px_0_#A87B22,0_10px_26px_rgba(0,0,0,0.45)]"
              type="button"
              onClick={onExplore}
            >
              <span>{text.explore}</span>
              <ArrowRightIcon className="size-[clamp(10px,1.25cqw,16px)] shrink-0" />
            </button>

            <button
              className="inline-flex min-h-[clamp(24px,3.5cqw,48px)] cursor-pointer items-center justify-center gap-[clamp(4px,0.6cqw,8px)] whitespace-nowrap rounded-full border border-white/95 bg-white/95 px-[clamp(10px,1.7cqw,24px)] py-[clamp(4px,0.8cqw,12px)] text-[clamp(9px,1.25cqw,15px)] font-extrabold leading-none text-[#1c355e] shadow-[0_2px_0_rgba(28,53,94,0.16),0_4px_10px_rgba(28,53,94,0.12)] transition-[transform,background,box-shadow] duration-150 hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_6px_0_rgba(28,53,94,0.18),0_10px_22px_rgba(28,53,94,0.16)] active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus tablet:border-2 tablet:shadow-[0_4px_0_rgba(28,53,94,0.16),0_8px_20px_rgba(28,53,94,0.14)] wide:min-w-[168px] warm:border-[#C6A76E] warm:bg-[#F2E6CE]/95 warm:text-[#3E3226] warm:shadow-[0_2px_0_rgba(115,98,78,0.2)] warm:hover:bg-[#F2E6CE] tablet:warm:shadow-[0_4px_0_rgba(115,98,78,0.22)] dark:border-[#f5e5c8]/22 dark:bg-[#221F1C]/92 dark:text-[#F3ECE1] dark:shadow-[0_2px_0_rgba(0,0,0,0.4)] dark:hover:border-[#EAB952]/45 dark:hover:bg-[#2E2924] tablet:dark:shadow-[0_4px_0_rgba(0,0,0,0.45)]"
              type="button"
              onClick={onWrite}
            >
              <FeatherPenIcon className="size-[clamp(10px,1.25cqw,16px)] shrink-0" />
              <span>{text.createStory}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Trust pill bar sitting cleanly below the hero artwork with no overlap */}
      <div className="relative z-[3] bg-[#e4f6fb] px-5 pt-5 pb-2 transition-colors duration-500 warm:bg-[#E7D5B4] dark:bg-[#1D1A17] max-tablet:px-4 max-tablet:pt-4 max-compact:px-3 max-compact:pt-3">
        <div className="mx-auto max-w-[960px]">
          <ul className="m-0 grid list-none grid-cols-4 items-center gap-2 rounded-full border border-[#deebf7] bg-white px-5 py-3 shadow-[0_12px_28px_rgba(24,52,92,0.12)] warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:shadow-[0_10px_24px_rgba(115,98,78,0.16)] dark:border-[#f5e5c8]/14 dark:bg-[#221F1C] dark:shadow-[0_12px_28px_rgba(0,0,0,0.44)] max-tablet:gap-1.5 max-tablet:px-3.5 max-tablet:py-2.5 max-compact:grid-cols-2 max-compact:gap-2 max-compact:rounded-[20px] max-compact:px-3 max-compact:py-2.5">
            {trustItems.map(({ id, label, Icon, badgeClasses }) => (
              <li className="flex min-w-0 items-center justify-center gap-2 max-tablet:gap-1.5 max-compact:justify-start" key={id}>
                <span className={`grid size-8 shrink-0 place-items-center rounded-full max-tablet:size-6 ${badgeClasses}`} aria-hidden="true">
                  <Icon className="size-4 max-tablet:size-3.5" />
                </span>
                <span className="truncate text-[13px] font-extrabold text-[#1f3963] warm:text-[#3E3226] dark:text-[#F3ECE1] max-tablet:text-[11px]">
                  {label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
