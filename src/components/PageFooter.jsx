import { InfoIcon } from './Icons.jsx'

export default function PageFooter({ text, onBlue = false, onNavigate }) {
  if (onBlue) {
    return (
      <footer className="bg-[#186e66] py-7 pr-20 pl-6 text-white warm:border-t warm:border-[#B3934E]/35 warm:bg-[#3A2E23] warm:text-[#F2E6CE] dark:border-t dark:border-[#f5e5c8]/10 dark:bg-[#100E0D] dark:text-[#E7DDD0] max-tablet:px-6 max-tablet:pt-7 max-tablet:pb-16 max-compact:px-4 max-compact:pt-6 max-compact:pb-16">
        <div className="mx-auto flex max-w-[1140px] flex-wrap items-center justify-between gap-5 max-tablet:flex-col max-tablet:text-center">
          <div className="flex items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl bg-white/15 p-0.5 ring-1 ring-white/20 warm:bg-[#DFCA9E]/20 dark:bg-[#EAB952]/15 dark:ring-[#EAB952]/25" aria-hidden="true">
              <img className="block size-full rounded-[9px]" src="/storybook.svg" alt="" />
            </span>
            <div className="text-left max-tablet:text-center">
              <strong className="block font-story text-base leading-tight tracking-[-0.015em]">{text.brand}</strong>
              <span className="block text-[11px] text-white/80 warm:text-[#DBC282] dark:text-[#B9AEA0]">{text.libraryNotice}</span>
            </div>
          </div>

          {typeof onNavigate === 'function' && (
            <button
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-bold text-white transition-colors hover:bg-white/20 warm:border-[#DBC282]/35 warm:bg-[#F2E6CE]/10 warm:text-[#F2E6CE] warm:hover:bg-[#F2E6CE]/20 dark:border-[#EAB952]/30 dark:bg-[#EAB952]/10 dark:text-[#F5D284] dark:hover:bg-[#EAB952]/20"
              type="button"
              onClick={() => onNavigate('about')}
            >
              <InfoIcon className="size-4 shrink-0" />
              <span>{text.aboutNav}</span>
            </button>
          )}

          <p className="m-0 text-xs font-semibold text-white/85 warm:text-[#DBC282] dark:text-[#B9AEA0]">
            {text.footerTagline}
          </p>
        </div>
      </footer>
    )
  }

  return (
    <footer className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 px-14 pt-[34px] pb-[5px] text-center text-[11px] text-muted warm:text-[#73624E] max-tablet:pb-12 max-compact:px-4 max-compact:pt-[25px] max-compact:pb-12 max-compact:text-[10px]">
      <span className="text-coral warm:text-[#C6A76E] dark:text-[#EAB952]" aria-hidden="true">✦</span>
      <span>{text.libraryNotice}</span>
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
