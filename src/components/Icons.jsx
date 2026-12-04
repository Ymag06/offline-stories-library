function SvgIcon({ className = 'size-5', children, ...props }) {
  return (
    <svg
      className={`block shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  )
}

export function BookOpenIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <path d="M2 6.5A2.5 2.5 0 0 1 4.5 4H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 0 2 20.5V6.5Z" fill="currentColor" fillOpacity="0.16" />
      <path d="M22 6.5A2.5 2.5 0 0 0 19.5 4H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5.5a2.5 2.5 0 0 1 2.5 2.5V6.5Z" fill="currentColor" fillOpacity="0.16" />
    </SvgIcon>
  )
}

export function FeatherPenIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <path d="M16.862 3.487a2.5 2.5 0 1 1 3.536 3.536L8.5 18.92 4 20l1.08-4.5L16.862 3.487Z" fill="currentColor" fillOpacity="0.18" />
      <path d="m14.5 5.85 3.535 3.535" />
    </SvgIcon>
  )
}

export function ClockBookIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.16" />
      <path d="M12 7v5l3.2 2" />
    </SvgIcon>
  )
}

export function UserIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <circle cx="12" cy="8.5" r="3.5" fill="currentColor" fillOpacity="0.18" />
      <path d="M5 19.5c.8-3.4 3.5-5 7-5s6.2 1.6 7 5" fill="currentColor" fillOpacity="0.12" />
    </SvgIcon>
  )
}

export function SparklesIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z" fill="currentColor" fillOpacity="0.22" />
      <path d="M19 3v3M20.5 4.5h-3M5 17v2.5M6.25 18.25h-2.5" />
    </SvgIcon>
  )
}

export function ChevronDownIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="m6 9 6 6 6-6" />
    </SvgIcon>
  )
}

export function ChevronLeftIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <path d="m15 18-6-6 6-6" />
    </SvgIcon>
  )
}

export function ChevronRightIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <path d="m9 18 6-6-6-6" />
    </SvgIcon>
  )
}

export function ArrowLeftIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M19 12H5" />
      <path d="m11 18-6-6 6-6" />
    </SvgIcon>
  )
}

export function ArrowRightIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </SvgIcon>
  )
}

export function ArrowUpIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <path d="M12 19V5" />
      <path d="m6 11 6-6 6 6" />
    </SvgIcon>
  )
}

export function StarIcon({ className = 'size-3.5' }) {
  return (
    <SvgIcon className={className} strokeWidth={1.7}>
      <path
        d="M12 3.2l2.55 5.18 5.72.83-4.14 4.03.98 5.7L12 16.25l-5.11 2.69.98-5.7-4.14-4.03 5.72-.83L12 3.2Z"
        fill="currentColor"
        fillOpacity="0.34"
      />
    </SvgIcon>
  )
}

export function CoinIcon({ className = 'size-3.5' }) {
  return (
    <SvgIcon className={className}>
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.28" />
      <path d="M12 7.5l1.15 2.65 2.85.35-2.15 1.9.62 2.85L12 13.75 9.53 15.25l.62-2.85L8 10.5l2.85-.35L12 7.5Z" fill="currentColor" stroke="none" />
    </SvgIcon>
  )
}

export function SearchIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <circle cx="11" cy="11" r="7" fill="currentColor" fillOpacity="0.14" />
      <path d="m20 20-3.8-3.8" />
    </SvgIcon>
  )
}

export function CloseIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M18 6 6 18M6 6l12 12" />
    </SvgIcon>
  )
}

export function SunIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <circle cx="12" cy="12" r="4" fill="currentColor" fillOpacity="0.22" />
      <path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </SvgIcon>
  )
}

export function MoonIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5Z" fill="currentColor" fillOpacity="0.22" />
    </SvgIcon>
  )
}

export function SettingsIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.2" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
    </SvgIcon>
  )
}

export function PlayIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M7 5.5v13l11-6.5-11-6.5Z" fill="currentColor" fillOpacity="0.24" />
    </SvgIcon>
  )
}

export function PauseIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" fillOpacity="0.24" />
      <rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" fillOpacity="0.24" />
    </SvgIcon>
  )
}

export function RewindIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M11 7 5 12l6 5V7Z" fill="currentColor" fillOpacity="0.18" />
      <path d="M19 7l-6 5 6 5V7Z" fill="currentColor" fillOpacity="0.18" />
    </SvgIcon>
  )
}

export function ForwardIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="m13 7 6 5-6 5V7Z" fill="currentColor" fillOpacity="0.18" />
      <path d="m5 7 6 5-6 5V7Z" fill="currentColor" fillOpacity="0.18" />
    </SvgIcon>
  )
}

export function HeadphonesIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M4 13a8 8 0 0 1 16 0" />
      <rect x="3" y="13" width="4" height="6" rx="2" fill="currentColor" fillOpacity="0.22" />
      <rect x="17" y="13" width="4" height="6" rx="2" fill="currentColor" fillOpacity="0.22" />
    </SvgIcon>
  )
}

export function VolumeOnIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M11 6 6.5 9.5H4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h2.5L11 18V6Z" fill="currentColor" fillOpacity="0.16" />
      <path d="M15.5 9.5a4 4 0 0 1 0 5" />
      <path d="M18.5 7a7.5 7.5 0 0 1 0 10" />
    </SvgIcon>
  )
}

export function VolumeOffIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M11 6 6.5 9.5H4a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1h2.5L11 18V6Z" fill="currentColor" fillOpacity="0.16" />
      <path d="m16 9.5 5 5M21 9.5l-5 5" />
    </SvgIcon>
  )
}

export function CheckCircleIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.18" />
      <path d="m8.5 12.2 2.4 2.4 4.8-5.2" />
    </SvgIcon>
  )
}

export function HelpCircleIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.18" />
      <path d="M9.4 9.3a2.7 2.7 0 0 1 5.2.9c0 1.8-2.6 2.1-2.6 3.5" />
      <path d="M12 17h.01" />
    </SvgIcon>
  )
}

export function PlusIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M12 5v14M5 12h14" />
    </SvgIcon>
  )
}

export function TrashIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M4 7h16" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
      <path d="M6.5 7 7.5 19a2 2 0 0 0 2 1.8h5a2 2 0 0 0 2-1.8L17.5 7" fill="currentColor" fillOpacity="0.15" />
    </SvgIcon>
  )
}

export function PagesIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <rect x="3" y="5" width="8.5" height="14" rx="1.8" fill="currentColor" fillOpacity="0.16" />
      <rect x="12.5" y="5" width="8.5" height="14" rx="1.8" fill="currentColor" fillOpacity="0.16" />
    </SvgIcon>
  )
}

export function ScrollIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <rect x="5" y="3.5" width="14" height="17" rx="2.5" fill="currentColor" fillOpacity="0.16" />
      <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5" />
    </SvgIcon>
  )
}

export function SlidersIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <path d="M4 7h4M12 7h8M4 12h10M18 12h2M4 17h6M14 17h6" />
      <circle cx="10" cy="7" r="2" fill="currentColor" fillOpacity="0.22" />
      <circle cx="16" cy="12" r="2" fill="currentColor" fillOpacity="0.22" />
      <circle cx="12" cy="17" r="2" fill="currentColor" fillOpacity="0.22" />
    </SvgIcon>
  )
}

export function ImageIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <rect x="3" y="4.5" width="18" height="15" rx="2.5" fill="currentColor" fillOpacity="0.16" />
      <circle cx="8.5" cy="9.5" r="1.5" fill="currentColor" fillOpacity="0.35" />
      <path d="m21 15.5-4.8-4.8a1.5 1.5 0 0 0-2.1 0L7 17.8" />
    </SvgIcon>
  )
}

export function UploadIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M12 15.5V5.5" />
      <path d="m8 9.5 4-4 4 4" />
      <path d="M4 15.5v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
    </SvgIcon>
  )
}

export function HeartIcon({ className = 'size-5', filled = false }) {
  return (
    <SvgIcon className={className}>
      <path
        d="M12 20.4s-7.5-4.7-9.3-9C1.3 8.1 3.4 4.5 7 4.5c2 0 3.7 1.1 5 2.7 1.3-1.6 3-2.7 5-2.7 3.6 0 5.7 3.6 4.3 6.9-1.8 4.3-9.3 9-9.3 9Z"
        fill={filled ? 'currentColor' : 'none'}
      />
    </SvgIcon>
  )
}

export function BookmarkIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <path
        d="M6.5 4.5h11a1.5 1.5 0 0 1 1.5 1.5v14.2a.3.3 0 0 1-.48.24L12 15.8l-6.52 4.64a.3.3 0 0 1-.48-.24V6a1.5 1.5 0 0 1 1.5-1.5Z"
        fill="currentColor"
        fillOpacity="0.16"
      />
    </SvgIcon>
  )
}

export function InfoIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.16" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </SvgIcon>
  )
}

export function ShieldCheckIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <path
        d="M12 3.5 5 6.3v5.4c0 4.3 3 7.7 7 8.8 4-1.1 7-4.5 7-8.8V6.3L12 3.5Z"
        fill="currentColor"
        fillOpacity="0.18"
      />
      <path d="m9 12.2 2 2 4.2-4.4" />
    </SvgIcon>
  )
}

export function WifiOffIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <path d="M4.5 9.2a11.5 11.5 0 0 1 15 0" />
      <path d="M7.8 12.8a6.8 6.8 0 0 1 8.4 0" />
      <circle cx="12" cy="16.8" r="1.2" fill="currentColor" />
      <path d="M4 4l16 16" />
    </SvgIcon>
  )
}

export function UsersIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <circle cx="9" cy="8.5" r="3" fill="currentColor" fillOpacity="0.18" />
      <path d="M3.5 19c.7-3 2.8-4.5 5.5-4.5s4.8 1.5 5.5 4.5" fill="currentColor" fillOpacity="0.12" />
      <circle cx="16.2" cy="9.5" r="2.3" fill="currentColor" fillOpacity="0.16" />
      <path d="M15.8 14.8c2 .3 3.7 1.5 4.4 4.2" />
    </SvgIcon>
  )
}

export function SproutIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <path d="M12 20v-9" />
      <path d="M12 13c-4.4 0-7.5-2.8-7.5-7 4.2 0 7.5 2.5 7.5 7Z" fill="currentColor" fillOpacity="0.22" />
      <path d="M12 11c0-4.2 3.1-7 7.5-7 0 4.2-3.1 7-7.5 7Z" fill="currentColor" fillOpacity="0.22" />
      <path d="M7.5 20h9" />
    </SvgIcon>
  )
}

export function WaterDropIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path
        d="M12 3.5C9.2 7.5 6.5 10.6 6.5 14a5.5 5.5 0 0 0 11 0c0-3.4-2.7-6.5-5.5-10.5Z"
        fill="currentColor"
        fillOpacity="0.24"
      />
    </SvgIcon>
  )
}

export function SortIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M8 6v12M8 18l-3-3M8 18l3-3" />
      <path d="M16 18V6M16 6l-3 3M16 6l3 3" />
    </SvgIcon>
  )
}

export function EyeIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path
        d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <circle cx="12" cy="12" r="3" />
    </SvgIcon>
  )
}

export function EyeOffIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M9.9 5.8A9.8 9.8 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17.4 17.4 0 0 1-3.2 4.1" />
      <path d="M6.6 7.5A17.7 17.7 0 0 0 2.5 12s3.5 6.5 9.5 6.5a9.7 9.7 0 0 0 3.7-.7" />
      <path d="M10.6 10.6a2.5 2.5 0 0 0 3.5 3.5" />
      <path d="M3.5 3.5 20.5 20.5" />
    </SvgIcon>
  )
}

export function DownloadIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <path d="M12 4v11" />
      <path d="m7.5 11.5 4.5 4.5 4.5-4.5" />
      <path d="M4.5 18.5h15" />
    </SvgIcon>
  )
}

export function ShareIcon({ className = 'size-4' }) {
  return (
    <SvgIcon className={className}>
      <circle cx="18" cy="5.5" r="2.2" fill="currentColor" fillOpacity="0.18" />
      <circle cx="6" cy="12" r="2.2" fill="currentColor" fillOpacity="0.18" />
      <circle cx="18" cy="18.5" r="2.2" fill="currentColor" fillOpacity="0.18" />
      <path d="m8 10.9 8-4.3" />
      <path d="m8 13.1 8 4.3" />
    </SvgIcon>
  )
}

export function CloudIcon({ className = 'size-5' }) {
  return (
    <SvgIcon className={className}>
      <path
        d="M7.5 18h9.2a3.8 3.8 0 0 0 .5-7.57A5.5 5.5 0 0 0 6.5 9.2 4 4 0 0 0 7.5 18Z"
        fill="currentColor"
        fillOpacity="0.16"
      />
    </SvgIcon>
  )
}
