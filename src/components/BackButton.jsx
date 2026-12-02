import { ArrowLeftIcon } from './Icons.jsx'

export const backButtonClasses =
  'inline-flex min-h-[44px] cursor-pointer items-center justify-start gap-2 rounded-full border border-[#d6e0f0] bg-white px-4 py-2 text-sm font-extrabold leading-[1.4] text-[#253b69] shadow-[0_3px_0_rgba(38,65,120,0.1)] transition-[transform,background,border-color,box-shadow] hover:-translate-y-px hover:border-[#315fce]/45 hover:bg-[#f2f6ff] active:translate-y-px active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus warm:border-[#C6A76E] warm:bg-[#F2E6CE] warm:text-[#3E3226] warm:shadow-[0_3px_0_rgba(115,98,78,0.16)] warm:hover:bg-[#DFCA9E] dark:border-line dark:bg-card dark:text-green-dark dark:hover:border-[#EAB952]/40 dark:hover:bg-[#312C27] max-compact:px-3.5 max-compact:text-[13px]'

export default function BackButton({ label, onClick, className = '', ariaLabel, disabled = false }) {
  return (
    <button
      className={`${backButtonClasses}${className ? ` ${className}` : ''}`}
      type="button"
      onClick={onClick}
      aria-label={ariaLabel || undefined}
      disabled={disabled}
    >
      <ArrowLeftIcon className="size-4 shrink-0" />
      <span>{label}</span>
    </button>
  )
}
