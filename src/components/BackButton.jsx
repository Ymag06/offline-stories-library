import { ArrowLeftIcon } from './Icons.jsx'

export const backButtonClasses =
  'inline-flex min-h-[clamp(34px,5.2vw,44px)] shrink-0 cursor-pointer items-center justify-start gap-[clamp(4px,1vw,8px)] whitespace-nowrap rounded-full border border-[#d6e0f0] bg-white px-[clamp(10px,2vw,16px)] py-[clamp(5px,1vw,8px)] text-[clamp(11.5px,1.8vw,14px)] font-extrabold leading-[1.35] text-[#253b69] shadow-[0_3px_0_rgba(38,65,120,0.1)] transition-[transform,background,border-color,box-shadow] hover:-translate-y-px hover:border-[#315fce]/45 hover:bg-[#f2f6ff] active:translate-y-px active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:shadow-[0_3px_0_rgba(115,98,78,0.16)] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-card dark:text-green-dark dark:hover:border-[#EAB952]/40 dark:hover:bg-[#312C27]'

export default function BackButton({ label, onClick, className = '', ariaLabel, disabled = false }) {
  return (
    <button
      className={`${backButtonClasses}${className ? ` ${className}` : ''}`}
      type="button"
      onClick={onClick}
      aria-label={ariaLabel || undefined}
      disabled={disabled}
    >
      <ArrowLeftIcon className="size-[clamp(13px,2vw,16px)] shrink-0" />
      <span>{label}</span>
    </button>
  )
}
