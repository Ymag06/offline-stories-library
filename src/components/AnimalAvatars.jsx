export const DEFAULT_AVATAR_ID = 'rabbit'

export const ANIMAL_AVATARS = [
  { id: 'rabbit', bg: '#FCE8D5', label: { en: 'Rabbit', my: 'ယုန်လေး' } },
  { id: 'owl', bg: '#E6EEF8', label: { en: 'Owl', my: 'ဇီးကွက်လေး' } },
  { id: 'tortoise', bg: '#DCF3E4', label: { en: 'Tortoise', my: 'လိပ်လေး' } },
  { id: 'lion', bg: '#FFF0C8', label: { en: 'Lion', my: 'ခြင်္သေ့လေး' } },
  { id: 'tiger', bg: '#FFE4CC', label: { en: 'Tiger', my: 'ကျားလေး' } },
  { id: 'fox', bg: '#FDE2D2', label: { en: 'Fox', my: 'မြေခွေးလေး' } },
  { id: 'bear', bg: '#EFE3D0', label: { en: 'Bear', my: 'ဝက်ဝံလေး' } },
  { id: 'cat', bg: '#F4E5F7', label: { en: 'Cat', my: 'ကြောင်လေး' } },
]

const VALID_AVATAR_IDS = new Set(ANIMAL_AVATARS.map((item) => item.id))

export function normalizeAvatarId(id) {
  return VALID_AVATAR_IDS.has(id) ? id : DEFAULT_AVATAR_ID
}

export function getAnimalAvatar(id) {
  const safeId = normalizeAvatarId(id)
  return ANIMAL_AVATARS.find((item) => item.id === safeId) || ANIMAL_AVATARS[0]
}

export function AnimalAvatar({ avatarId = DEFAULT_AVATAR_ID, className = 'size-full' }) {
  const avatar = getAnimalAvatar(avatarId)

  return (
    <svg
      className={`block shrink-0 ${className}`}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="32" fill={avatar.bg} />

      {avatar.id === 'rabbit' && (
        <>
          <ellipse cx="22.5" cy="18" rx="5.5" ry="13.5" transform="rotate(-8 22.5 18)" fill="#FFF5E8" stroke="#D5B692" strokeWidth="1.5" />
          <ellipse cx="22.5" cy="19" rx="2.8" ry="8.5" transform="rotate(-8 22.5 19)" fill="#F7B7BC" />
          <ellipse cx="41.5" cy="18" rx="5.5" ry="13.5" transform="rotate(8 41.5 18)" fill="#FFF5E8" stroke="#D5B692" strokeWidth="1.5" />
          <ellipse cx="41.5" cy="19" rx="2.8" ry="8.5" transform="rotate(8 41.5 19)" fill="#F7B7BC" />
          <ellipse cx="32" cy="40" rx="18" ry="16" fill="#FFF5E8" stroke="#D5B692" strokeWidth="1.5" />
          <circle cx="24.5" cy="38" r="2.7" fill="#3B2B23" />
          <circle cx="25.3" cy="37.1" r="0.9" fill="#FFFFFF" />
          <circle cx="39.5" cy="38" r="2.7" fill="#3B2B23" />
          <circle cx="40.3" cy="37.1" r="0.9" fill="#FFFFFF" />
          <ellipse cx="19.5" cy="43" rx="3.4" ry="2" fill="#F8B0B6" fillOpacity="0.65" />
          <ellipse cx="44.5" cy="43" rx="3.4" ry="2" fill="#F8B0B6" fillOpacity="0.65" />
          <ellipse cx="32" cy="42.2" rx="2.6" ry="1.8" fill="#E98791" />
          <path d="M29 45.4c1.3 1.4 2.7 1.4 3 0 .3 1.4 1.7 1.4 3 0" stroke="#7A5A47" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {avatar.id === 'owl' && (
        <>
          <path d="M16 17l7 5-8 4z" fill="#9A6B46" />
          <path d="M48 17l-7 5 8 4z" fill="#9A6B46" />
          <ellipse cx="32" cy="37" rx="19" ry="17.5" fill="#B58056" stroke="#7B5030" strokeWidth="1.5" />
          <ellipse cx="32" cy="47.5" rx="11" ry="6.5" fill="#F3E2C7" />
          <circle cx="23.5" cy="34.5" r="7.5" fill="#FFF7EA" stroke="#4D3624" strokeWidth="2" />
          <circle cx="40.5" cy="34.5" r="7.5" fill="#FFF7EA" stroke="#4D3624" strokeWidth="2" />
          <path d="M31 34.5h2" stroke="#4D3624" strokeWidth="2" strokeLinecap="round" />
          <circle cx="23.5" cy="34.5" r="3" fill="#2F2118" />
          <circle cx="24.5" cy="33.5" r="1" fill="#FFFFFF" />
          <circle cx="40.5" cy="34.5" r="3" fill="#2F2118" />
          <circle cx="41.5" cy="33.5" r="1" fill="#FFFFFF" />
          <path d="M29.2 40.5L32 45.5l2.8-5z" fill="#F2AE30" stroke="#B77815" strokeWidth="1.2" strokeLinejoin="round" />
        </>
      )}

      {avatar.id === 'tortoise' && (
        <>
          <path d="M13 48c2-11 9-16 19-16s17 5 19 16" fill="#5D9448" stroke="#3F6B30" strokeWidth="1.6" />
          <path d="M21 44l5-6h12l5 6" stroke="#85BD63" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <ellipse cx="32" cy="34" rx="17" ry="15.5" fill="#89C45F" stroke="#4F8238" strokeWidth="1.5" />
          <ellipse cx="32" cy="41.5" rx="12" ry="7" fill="#BCE38E" />
          <circle cx="24.5" cy="31.5" r="2.8" fill="#2B2F23" />
          <circle cx="25.4" cy="30.5" r="0.95" fill="#FFFFFF" />
          <circle cx="39.5" cy="31.5" r="2.8" fill="#2B2F23" />
          <circle cx="40.4" cy="30.5" r="0.95" fill="#FFFFFF" />
          <ellipse cx="19.5" cy="37" rx="3.2" ry="1.9" fill="#F29E8E" fillOpacity="0.6" />
          <ellipse cx="44.5" cy="37" rx="3.2" ry="1.9" fill="#F29E8E" fillOpacity="0.6" />
          <path d="M26.5 39.2c2.2 2.8 8.8 2.8 11 0" stroke="#3E5F29" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {avatar.id === 'lion' && (
        <>
          <circle cx="32" cy="35" r="21.5" fill="#C9762C" stroke="#9B5317" strokeWidth="1.5" />
          <circle cx="17.5" cy="21" r="6" fill="#E8A440" stroke="#9B5317" strokeWidth="1.5" />
          <circle cx="17.5" cy="21" r="3" fill="#F8D298" />
          <circle cx="46.5" cy="21" r="6" fill="#E8A440" stroke="#9B5317" strokeWidth="1.5" />
          <circle cx="46.5" cy="21" r="3" fill="#F8D298" />
          <circle cx="32" cy="36" r="15.5" fill="#F5BE58" />
          <ellipse cx="32" cy="41.5" rx="8.5" ry="6.2" fill="#FFF1CF" />
          <circle cx="25.5" cy="33.5" r="2.6" fill="#3B2412" />
          <circle cx="26.3" cy="32.6" r="0.9" fill="#FFFFFF" />
          <circle cx="38.5" cy="33.5" r="2.6" fill="#3B2412" />
          <circle cx="39.3" cy="32.6" r="0.9" fill="#FFFFFF" />
          <path d="M29.2 38.2h5.6l-2.8 3.1z" fill="#7E421B" />
          <path d="M29 43.2c1.2 1.4 2.5 1.4 3 0 .5 1.4 1.8 1.4 3 0" stroke="#7E421B" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {avatar.id === 'tiger' && (
        <>
          <circle cx="17.5" cy="21" r="6" fill="#F2943A" stroke="#AE5B15" strokeWidth="1.5" />
          <circle cx="17.5" cy="21" r="2.8" fill="#FFE2B8" />
          <circle cx="46.5" cy="21" r="6" fill="#F2943A" stroke="#AE5B15" strokeWidth="1.5" />
          <circle cx="46.5" cy="21" r="2.8" fill="#FFE2B8" />
          <ellipse cx="32" cy="36.5" rx="18.5" ry="17" fill="#F79B3E" stroke="#B66017" strokeWidth="1.5" />
          <ellipse cx="32" cy="42.5" rx="10.5" ry="7.2" fill="#FFF3DC" />
          <path d="M32 20v6M27 21.5l1.6 4.5M37 21.5l-1.6 4.5" stroke="#5D3011" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M15 35.5h4.5M16 40h4M44.5 35.5H49M44 40h4" stroke="#5D3011" strokeWidth="2.1" strokeLinecap="round" />
          <circle cx="25" cy="34.5" r="2.6" fill="#321C0D" />
          <circle cx="25.8" cy="33.6" r="0.9" fill="#FFFFFF" />
          <circle cx="39" cy="34.5" r="2.6" fill="#321C0D" />
          <circle cx="39.8" cy="33.6" r="0.9" fill="#FFFFFF" />
          <path d="M29.2 39.2h5.6l-2.8 3z" fill="#6E3514" />
          <path d="M29 44c1.2 1.4 2.5 1.4 3 0 .5 1.4 1.8 1.4 3 0" stroke="#6E3514" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {avatar.id === 'fox' && (
        <>
          <path d="M15 31L18 13l12 10z" fill="#E36E34" stroke="#A44318" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M18.5 26l1.3-8.5 6.8 5.5z" fill="#FFF2E3" />
          <path d="M49 31L46 13l-12 10z" fill="#E36E34" stroke="#A44318" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M45.5 26l-1.3-8.5-6.8 5.5z" fill="#FFF2E3" />
          <path d="M14 36c0-9.5 8-15 18-15s18 5.5 18 15c0 9-9.5 16.5-18 16.5S14 45 14 36Z" fill="#EC783B" stroke="#A44318" strokeWidth="1.5" />
          <path d="M14.5 38.5c5.5-2.5 12 2.5 17.5 13.5-8.5 0-16.5-5.8-17.5-13.5Z" fill="#FFF5E8" />
          <path d="M49.5 38.5c-5.5-2.5-12 2.5-17.5 13.5 8.5 0 16.5-5.8 17.5-13.5Z" fill="#FFF5E8" />
          <circle cx="24.5" cy="35" r="2.6" fill="#2E1C14" />
          <circle cx="25.3" cy="34.1" r="0.9" fill="#FFFFFF" />
          <circle cx="39.5" cy="35" r="2.6" fill="#2E1C14" />
          <circle cx="40.3" cy="34.1" r="0.9" fill="#FFFFFF" />
          <ellipse cx="32" cy="43" rx="3" ry="2.2" fill="#2E1C14" />
          <path d="M29.2 46.8c1.4 1.3 4.2 1.3 5.6 0" stroke="#7A4024" strokeWidth="1.7" strokeLinecap="round" />
        </>
      )}

      {avatar.id === 'bear' && (
        <>
          <circle cx="17" cy="21" r="6.8" fill="#A6744D" stroke="#744B2C" strokeWidth="1.5" />
          <circle cx="17" cy="21" r="3.4" fill="#E8C9A4" />
          <circle cx="47" cy="21" r="6.8" fill="#A6744D" stroke="#744B2C" strokeWidth="1.5" />
          <circle cx="47" cy="21" r="3.4" fill="#E8C9A4" />
          <circle cx="32" cy="36.5" r="18" fill="#B58057" stroke="#744B2C" strokeWidth="1.5" />
          <ellipse cx="32" cy="42" rx="9" ry="7" fill="#F2D9B8" />
          <circle cx="24.5" cy="34" r="2.6" fill="#2F1E13" />
          <circle cx="25.3" cy="33.1" r="0.9" fill="#FFFFFF" />
          <circle cx="39.5" cy="34" r="2.6" fill="#2F1E13" />
          <circle cx="40.3" cy="33.1" r="0.9" fill="#FFFFFF" />
          <ellipse cx="19" cy="39.5" rx="3.2" ry="1.9" fill="#F09B95" fillOpacity="0.55" />
          <ellipse cx="45" cy="39.5" rx="3.2" ry="1.9" fill="#F09B95" fillOpacity="0.55" />
          <ellipse cx="32" cy="39.5" rx="3.1" ry="2.2" fill="#4A2E1B" />
          <path d="M28.8 44c1.3 1.4 2.7 1.4 3.2 0 .5 1.4 1.9 1.4 3.2 0" stroke="#5E3C24" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {avatar.id === 'cat' && (
        <>
          <path d="M15.5 31L18 14l11.5 9.5z" fill="#F5B461" stroke="#B67629" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M18.8 26.5l1.3-7.8 6.4 5z" fill="#F7BCC1" />
          <path d="M48.5 31L46 14l-11.5 9.5z" fill="#F5B461" stroke="#B67629" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M45.2 26.5l-1.3-7.8-6.4 5z" fill="#F7BCC1" />
          <ellipse cx="32" cy="37" rx="18" ry="16" fill="#F8C478" stroke="#B67629" strokeWidth="1.5" />
          <path d="M32 21.5v5M28 22.5l1 4M36 22.5l-1 4" stroke="#C97D2F" strokeWidth="2" strokeLinecap="round" />
          <circle cx="24.5" cy="35.5" r="2.7" fill="#32231B" />
          <circle cx="25.3" cy="34.6" r="0.9" fill="#FFFFFF" />
          <circle cx="39.5" cy="35.5" r="2.7" fill="#32231B" />
          <circle cx="40.3" cy="34.6" r="0.9" fill="#FFFFFF" />
          <ellipse cx="19.5" cy="40.5" rx="3" ry="1.8" fill="#F59CA4" fillOpacity="0.6" />
          <ellipse cx="44.5" cy="40.5" rx="3" ry="1.8" fill="#F59CA4" fillOpacity="0.6" />
          <path d="M13 38.5h6M13.5 42.5h5.5M45 38.5h6M45 42.5h5.5" stroke="#9B6633" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M29.8 39.5h4.4l-2.2 2.4z" fill="#E37C87" />
          <path d="M29 44c1.2 1.4 2.5 1.4 3 0 .5 1.4 1.8 1.4 3 0" stroke="#7A4F2B" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  )
}
