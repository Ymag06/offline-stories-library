import { InfoIcon } from './Icons.jsx'

export default function PageFooter({ text, onBlue = false, onNavigate }) {
  if (onBlue) {
    return (
      <footer className="bg-[#186e66] py-[clamp(16px,3vw,28px)] pr-[clamp(16px,5vw,80px)] pl-[clamp(16px,3vw,24px)] text-white warm:border-t warm:border-[#B3934E]/35 warm:bg-[#3A2E23] warm:text-[#F2E6CE] dark:border-t dark:border-[#f5e5c8]/10 dark:bg-[#100E0D] dark:text-[#E7DDD0] max-tablet:px-[clamp(14px,3vw,24px)] max-tablet:pb-[clamp(48px,8vw,64px)]">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-[clamp(10px,2vw,20px)] max-tablet:flex-col max-tablet:text-center">
          <div className="flex items-center gap-[clamp(8px,1.6vw,12px)]">
            <img
              className="block h-[clamp(32px,4.6vw,40px)] w-auto shrink-0 object-contain drop-shadow-[0_1px_3px_rgba(0,0,0,0.18)]"
              src="/ooyin-logo.png"
              alt=""
              aria-hidden="true"
            />
            <strong className="font-story text-[clamp(17px,2.2vw,21px)] font-bold leading-tight tracking-[-0.02em] my:tracking-normal">{text.brand}</strong>
          </div>

          {typeof onNavigate === 'function' && (
            <button
              className="inline-flex min-h-[clamp(34px,5vw,40px)] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-white/25 bg-white/10 px-[clamp(12px,2vw,16px)] py-1 text-[clamp(11.5px,1.7vw,14px)] font-bold text-white transition-colors hover:bg-white/20 warm:border-[#DBC282]/35 warm:bg-[#F2E6CE]/10 warm:text-[#F2E6CE] warm:hover:bg-[#F2E6CE]/20 dark:border-[#EAB952]/30 dark:bg-[#EAB952]/10 dark:text-[#F5D284] dark:hover:bg-[#EAB952]/20"
              type="button"
              onClick={() => onNavigate('about')}
            >
              <InfoIcon className="size-4 shrink-0" />
              <span>{text.aboutNav}</span>
            </button>
          )}

          <p className="m-0 text-[clamp(11px,1.6vw,12px)] font-semibold text-white/85 warm:text-[#DBC282] dark:text-[#B9AEA0]">
            {text.footerTagline}
          </p>
        </div>
      </footer>
    )
  }

  return (
    <footer className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 px-14 pt-[34px] pb-[5px] text-center text-[11px] text-muted warm:text-[#73624E] max-tablet:pb-12 max-compact:px-4 max-compact:pt-[25px] max-compact:pb-12 max-compact:text-[10px]">
      <span className="text-coral warm:text-[#C6A76E] dark:text-[#EAB952]" aria-hidden="true">✦</span>
      <span>{text.footerTagline}</span>
      {typeof onNavigate === 'function' && (
        <>
          <span className="opacity-50" aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="cursor-pointer rounded-full border-0 bg-transparent px-2 py-0.5 text-[11px] font-extrabold text-[#315fce] underline-offset-2 transition-colors hover:underline warm:text-[#5B4631] dark:text-[#EAB952] max-compact:text-[10px]"
          >
            {text.aboutNav}
          </button>
        </>
      )}
    </footer>
  )
}
