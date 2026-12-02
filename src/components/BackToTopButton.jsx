import { useEffect, useState } from 'react'
import { ArrowUpIcon } from './Icons.jsx'

export default function BackToTopButton({ label }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const updateVisibility = () => {
      setVisible(window.scrollY >= 280)
    }

    updateVisibility()
    window.addEventListener('scroll', updateVisibility, { passive: true })
    return () => window.removeEventListener('scroll', updateVisibility)
  }, [])

  const scrollToTop = () => {
    const prefersReducedMotion = typeof window.matchMedia === 'function'
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={label}
      title={label}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={`fixed right-5 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-40 grid size-12 cursor-pointer place-items-center rounded-full border-2 border-white bg-[#3978d6] text-white shadow-[0_6px_0_#2456a6,0_12px_24px_rgba(24,52,92,0.28)] transition-[opacity,transform,background,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[#2c66bf] active:translate-y-0.5 active:shadow-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-focus warm:border-[#F2E6CE] warm:bg-[#B88B36] warm:text-white warm:shadow-[0_5px_0_#8C6621,0_12px_22px_rgba(84,65,40,0.28)] warm:hover:bg-[#a3792c] dark:border-[#171513] dark:bg-[#EAB952] dark:text-[#1D1710] dark:shadow-[0_5px_0_#A87B22,0_12px_26px_rgba(0,0,0,0.5)] dark:hover:bg-[#F2C666] max-tablet:right-3.5 max-tablet:size-11 ${visible ? 'pointer-events-auto translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'}`}
    >
      <ArrowUpIcon className="size-5 max-tablet:size-4" />
    </button>
  )
}
