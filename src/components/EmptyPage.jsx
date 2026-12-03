import { primaryButtonClasses } from './buttonClasses.js'
import { ArrowRightIcon, SparklesIcon } from './Icons.jsx'
import OwlMascot from './OwlMascot.jsx'

export default function EmptyPage({ icon, mascotPose, brand, title, body, note, actionLabel, onAction }) {
  return (
    <section className="mx-auto grid min-h-[430px] max-w-[600px] content-center justify-items-start rounded-[25px] bg-[#e9eee1] p-10 warm:border warm:border-[#C6A76E] warm:bg-[#F2E6CE] max-compact:min-h-[360px] max-compact:p-[27px] dark:border dark:border-line dark:bg-card">
      {mascotPose ? (
        <div className="mb-4 flex items-center gap-3.5">
          <OwlMascot pose={mascotPose} className="size-24 max-compact:size-20" />
          {icon && (
            <div className="grid size-12 place-items-center rounded-2xl bg-green text-white warm:bg-[#DBC282] warm:text-[#3E3226] dark:bg-[#EAB952] dark:text-[#1D1710]" aria-hidden="true">
              {icon}
            </div>
          )}
        </div>
      ) : (
        <div className="mb-[23px] grid size-[60px] place-items-center rounded-[20px] bg-green text-[28px] text-white warm:bg-[#DBC282] warm:text-[#3E3226] dark:bg-[#EAB952] dark:text-[#1D1710]" aria-hidden="true">{icon}</div>
      )}
      <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#577065] warm:text-[#73624E] dark:text-[#EAB952]">{brand}</span>
      <h1 className="my-[9px] font-story text-[clamp(29px,4vw,43px)] font-medium leading-[1.2] text-green-dark my:my-3 my:leading-[1.58]">{title}</h1>
      <p className="m-0 max-w-[450px] leading-[1.7] text-[#66776d] warm:text-[#73624E] dark:text-[#B9AEA0]">{body}</p>
      <div className="mt-[13px] inline-flex items-center gap-[9px] rounded-xl bg-[#edf1e7] px-[14px] py-3 text-xs font-bold text-[#57705f] warm:bg-[#E7D5B4] warm:text-[#3E3226] dark:bg-[#2B2723] dark:text-[#E5DAC9]"><SparklesIcon className="size-4 text-[#d38b4b] dark:text-[#EAB952]" /><span>{note}</span></div>
      {actionLabel && onAction && (
        <button className={`${primaryButtonClasses} mt-5`} type="button" onClick={onAction}>
          {actionLabel}<ArrowRightIcon className="size-4" />
        </button>
      )}
    </section>
  )
}
