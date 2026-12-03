const CELEBRATION_PIECES = [
  { id: 'c1', cx: '-96px', cy: '-42px', size: 13, star: true, delay: '0ms', color: 'text-[#f4b93e] dark:text-[#F5D284]' },
  { id: 'c2', cx: '-64px', cy: '-72px', size: 8, star: false, delay: '45ms', color: 'bg-[#6eb387] dark:bg-[#82c99b]' },
  { id: 'c3', cx: '-22px', cy: '-84px', size: 12, star: true, delay: '80ms', color: 'text-[#f28c6b] dark:text-[#f0a48e]' },
  { id: 'c4', cx: '26px', cy: '-82px', size: 11, star: true, delay: '30ms', color: 'text-[#f4b93e] dark:text-[#F5D284]' },
  { id: 'c5', cx: '70px', cy: '-66px', size: 8, star: false, delay: '70ms', color: 'bg-[#6ca4eb] dark:bg-[#9ec5f8]' },
  { id: 'c6', cx: '98px', cy: '-36px', size: 13, star: true, delay: '15ms', color: 'text-[#f28c6b] dark:text-[#f0a48e]' },
  { id: 'c7', cx: '-82px', cy: '8px', size: 7, star: false, delay: '95ms', color: 'bg-[#f4b93e] dark:bg-[#F5D284]' },
  { id: 'c8', cx: '84px', cy: '10px', size: 7, star: false, delay: '60ms', color: 'bg-[#6eb387] dark:bg-[#82c99b]' },
  { id: 'c9', cx: '-44px', cy: '-38px', size: 10, star: true, delay: '110ms', color: 'text-[#6ca4eb] dark:text-[#9ec5f8]' },
  { id: 'c10', cx: '46px', cy: '-36px', size: 10, star: true, delay: '85ms', color: 'text-[#f4b93e] dark:text-[#F5D284]' },
]

export default function CelebrationBurst({ className = '' }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      aria-hidden="true"
    >
      <div className="absolute left-1/2 top-[44%]">
        {CELEBRATION_PIECES.map((piece) =>
          piece.star ? (
            <svg
              key={piece.id}
              className={`celebrate-piece absolute ${piece.color}`}
              viewBox="0 0 16 16"
              fill="currentColor"
              style={{
                width: `${piece.size}px`,
                height: `${piece.size}px`,
                '--cx': piece.cx,
                '--cy': piece.cy,
                '--c-delay': piece.delay,
              }}
            >
              <path d="M8 0.5L9.5 6.5L15.5 8L9.5 9.5L8 15.5L6.5 9.5L0.5 8L6.5 6.5Z" />
            </svg>
          ) : (
            <span
              key={piece.id}
              className={`celebrate-piece absolute rounded-full ${piece.color}`}
              style={{
                width: `${piece.size}px`,
                height: `${piece.size}px`,
                '--cx': piece.cx,
                '--cy': piece.cy,
                '--c-delay': piece.delay,
              }}
            />
          ),
        )}
      </div>
    </div>
  )
}
