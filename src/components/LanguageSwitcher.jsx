export default function LanguageSwitcher({ text, language, onChange, large = false }) {
  const buttonSize = large
    ? 'h-10 px-3 text-xs leading-none max-compact:px-2.5'
    : 'h-8 min-w-[68px] px-2.5 text-xs leading-none max-compact:h-[30px] max-compact:min-w-[56px] max-compact:px-2 max-compact:text-[10px]'

  return (
    <div
      className="inline-grid shrink-0 grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] items-center gap-[3px] rounded-full border border-[rgba(28,48,43,0.12)] bg-[rgba(255,254,249,0.75)] p-1 warm:border-[#C6A76E] warm:bg-[#E7D5B4] dark:border-line dark:bg-[#1A1816] max-compact:gap-px max-compact:p-[3px]"
      role="group"
      aria-label={text.selectLanguage}
    >
      <button
        className={`inline-flex w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full border-0 font-bold transition-colors duration-[180ms] ${buttonSize} ${language === 'en' ? 'bg-green text-white warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#EAB952] dark:text-[#1D1710]' : 'bg-transparent text-muted warm:text-[#73624E]'}`}
        type="button"
        onClick={() => onChange('en')}
        aria-pressed={language === 'en'}
      >
        {large ? text.english : 'EN'}
      </button>
      <span className="h-4 w-px bg-[rgba(28,48,43,0.13)] warm:bg-[#C6A76E] dark:bg-line" aria-hidden="true" />
      <button
        className={`inline-flex w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-full border-0 font-bold transition-colors duration-[180ms] ${buttonSize} ${language === 'my' ? 'bg-green text-white warm:bg-[#C6D8B9] warm:text-[#3E3226] dark:bg-[#EAB952] dark:text-[#1D1710]' : 'bg-transparent text-muted warm:text-[#73624E]'}`}
        type="button"
        onClick={() => onChange('my')}
        aria-pressed={language === 'my'}
      >
        {large ? text.burmese : 'မြန်မာ'}
      </button>
    </div>
  )
}

