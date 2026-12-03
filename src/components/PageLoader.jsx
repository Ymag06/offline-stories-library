export default function PageLoader({ label = 'Loading…', compact = false, className = '' }) {
  return (
    <div
      className={`storybook-loader-enter flex flex-col items-center justify-center gap-3.5 text-center ${
        compact ? 'min-h-[280px] py-8' : 'min-h-[min(58vh,460px)] py-12'
      }${className ? ` ${className}` : ''}`}
      role="status"
      aria-live="polite"
    >
      <div
        className="relative grid size-[92px] place-items-center rounded-full border-2 border-[#dce7f8] bg-[#edf4ff] shadow-[0_12px_28px_rgba(35,62,115,0.1)] warm:border-[#C6A76E] warm:bg-[#DFCA9E] warm:shadow-[0_10px_24px_rgba(115,98,78,0.14)] dark:border-[#EAB952]/25 dark:bg-[#24201C] dark:shadow-[0_14px_30px_rgba(0,0,0,0.42)] max-compact:size-[82px]"
        aria-hidden="true"
      >
        <svg
          className="h-[54px] w-[66px] overflow-visible max-compact:h-[48px] max-compact:w-[58px]"
          viewBox="0 0 80 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Floating storybook sparkles */}
          <path
            className="storybook-sparkle fill-[#ffbe3b] warm:fill-[#A97B2E] dark:fill-[#F6D78F]"
            d="M20 7.5 21.4 11 25 12.4 21.4 13.8 20 17.3 18.6 13.8 15 12.4 18.6 11 20 7.5Z"
          />
          <path
            className="storybook-sparkle storybook-sparkle-delayed fill-[#5aa2f8] warm:fill-[#7A9C6A] dark:fill-[#6FA684]"
            d="M61 6 62 8.6 64.6 9.6 62 10.6 61 13.2 60 10.6 57.4 9.6 60 8.6 61 6Z"
          />

          {/* Outer book cover */}
          <path
            className="fill-[#315fce] warm:fill-[#8C6833] dark:fill-[#EAB952]"
            d="M8 22.5C8 20.5 9.6 19 11.5 19H35.5C37.8 19 39.6 20.4 40 22.4C40.4 20.4 42.2 19 44.5 19H68.5C70.4 19 72 20.5 72 22.5V51.5C72 53.4 70.4 55 68.5 55H44.2C42.2 55 40.6 56.1 40 57.4C39.4 56.1 37.8 55 35.8 55H11.5C9.6 55 8 53.4 8 51.5V22.5Z"
          />

          {/* Left static open page */}
          <path
            className="fill-[#fffdf8] stroke-[#c7d7f0] warm:fill-[#F7EEDB] warm:stroke-[#C6A76E] dark:fill-[#2D2823] dark:stroke-[#5C5145]"
            strokeWidth="1.5"
            d="M12.5 22.5H34.5C37.5 22.5 39.5 24.4 40 26.8V52.2C39 50.6 37 49.8 34.5 49.8H12.5V22.5Z"
          />

          {/* Right static open page */}
          <path
            className="fill-[#fffdf8] stroke-[#c7d7f0] warm:fill-[#F7EEDB] warm:stroke-[#C6A76E] dark:fill-[#2D2823] dark:stroke-[#5C5145]"
            strokeWidth="1.5"
            d="M67.5 22.5H45.5C42.5 22.5 40.5 24.4 40 26.8V52.2C41 50.6 43 49.8 45.5 49.8H67.5V22.5Z"
          />

          {/* Subtle text lines on left and right pages */}
          <g className="stroke-[#adc3e6] warm:stroke-[#C6A76E] dark:stroke-[#6F6355]" strokeWidth="1.8" strokeLinecap="round">
            <line x1="17.5" y1="30" x2="33" y2="30" />
            <line x1="17.5" y1="36" x2="31" y2="36" />
            <line x1="17.5" y1="42" x2="28" y2="42" />
            <line x1="47" y1="30" x2="62.5" y2="30" />
            <line x1="47" y1="36" x2="60.5" y2="36" />
            <line x1="47" y1="42" x2="57.5" y2="42" />
          </g>

          {/* Animated flipping page 1 */}
          <path
            className="storybook-page-leaf fill-[#ffffff] stroke-[#8fb0ea] warm:fill-[#FDF6E7] warm:stroke-[#B3934E] dark:fill-[#38322B] dark:stroke-[#EAB952]/75"
            strokeWidth="1.6"
            d="M40 26.8C40.5 24.4 42.5 22.5 45.5 22.5H65.5V49.5H45.5C43 49.5 41 50.4 40 52V26.8Z"
          />

          {/* Animated flipping page 2 (staggered) */}
          <path
            className="storybook-page-leaf storybook-page-leaf-delayed fill-[#f8fbff] stroke-[#8fb0ea] warm:fill-[#F2E6CE] warm:stroke-[#B3934E] dark:fill-[#2F2A24] dark:stroke-[#EAB952]/65"
            strokeWidth="1.6"
            d="M40 26.8C40.5 24.4 42.5 22.5 45.5 22.5H65.5V49.5H45.5C43 49.5 41 50.4 40 52V26.8Z"
          />

          {/* Center book spine */}
          <line
            x1="40"
            y1="25.5"
            x2="40"
            y2="54.5"
            className="stroke-[#2448a5] warm:stroke-[#735426] dark:stroke-[#C5942B]"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <span className="font-story text-sm font-bold tracking-[-0.01em] text-[#354c73] warm:text-[#5B4631] dark:text-[#E5DAC9]">
        {label}
      </span>
    </div>
  )
}
