import { getGardenPlant } from '../data/gardenCatalog.js'

function SoilMound({ cx = 60, cy = 94, rx = 34, ry = 10 }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy + 3} rx={rx + 2} ry={ry} fill="#6e4b2e" fillOpacity="0.24" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#8d5d38" />
      <ellipse cx={cx - 4} cy={cy - 2} rx={rx * 0.72} ry={ry * 0.56} fill="#a87347" />
      <circle cx={cx - 14} cy={cy + 1} r="1.8" fill="#6b4425" fillOpacity="0.45" />
      <circle cx={cx + 12} cy={cy + 2} r="1.5" fill="#6b4425" fillOpacity="0.45" />
      <circle cx={cx + 3} cy={cy + 4} r="1.3" fill="#6b4425" fillOpacity="0.4" />
    </g>
  )
}

function SeedStageSvg({ accent = '#f5b82e', hideSoilMound = false }) {
  return (
    <svg viewBox="0 0 120 112" className="size-full overflow-visible" aria-hidden="true">
      {!hideSoilMound && <SoilMound />}
      <g className="garden-pop-in">
        <path
          d="M60 72 C53 75 51 85 56 91 C59 94 61 94 64 91 C69 85 67 75 60 72 Z"
          fill="#d9a566"
          stroke="#7b4f26"
          strokeWidth="2"
        />
        <path d="M60 76 C58 81 58 86 60 90" stroke="#9d6c37" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <circle cx="74" cy="70" r="3" fill={accent} fillOpacity="0.9" />
        <circle cx="46" cy="74" r="2.2" fill={accent} fillOpacity="0.7" />
      </g>
    </svg>
  )
}

function SproutStageSvg({ accent = '#f5b82e', petalColor = '#fff8db', hideSoilMound = false }) {
  return (
    <svg viewBox="0 0 120 112" className="size-full overflow-visible" aria-hidden="true">
      {!hideSoilMound && <SoilMound />}
      <g className="garden-sway" style={{ transformOrigin: '60px 92px' }}>
        <path
          d="M60 92 Q59 73 60 54"
          stroke="#468c4d"
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M59 74 C44 72 38 60 44 53 C51 49 58 61 59 74 Z"
          fill="#62b361"
          stroke="#35723c"
          strokeWidth="1.8"
        />
        <path
          d="M61 68 C76 66 82 54 76 47 C69 43 62 55 61 68 Z"
          fill="#75c76e"
          stroke="#35723c"
          strokeWidth="1.8"
        />
        <path d="M46 57 Q53 63 58 72" stroke="#3c7f43" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        <path d="M74 51 Q67 57 62 66" stroke="#3c7f43" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        {/* Tiny color bud hinting at the full bloom */}
        <path
          d="M60 40 C54 44 53 52 60 56 C67 52 66 44 60 40 Z"
          fill={petalColor}
          stroke={accent}
          strokeWidth="2"
        />
        <path d="M55 53 Q60 59 65 53" stroke="#3c7f43" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  )
}

function BloomTopArtwork({ plantId }) {
  switch (plantId) {
    case 'welcome-daisy':
      return (
        <g>
          <path d="M60 92 Q58 68 60 46" stroke="#478f4b" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M59 75 C42 74 37 61 45 56 C52 54 58 65 59 75 Z" fill="#63b562" stroke="#35723c" strokeWidth="1.7" />
          <path d="M61 70 C78 69 83 56 75 51 C68 49 62 60 61 70 Z" fill="#77c970" stroke="#35723c" strokeWidth="1.7" />
          {Array.from({ length: 10 }, (_, idx) => (
            <ellipse
              key={idx}
              cx="60"
              cy="25"
              rx="6.2"
              ry="14"
              fill="#fffdf4"
              stroke="#e8cf7a"
              strokeWidth="1.4"
              transform={`rotate(${idx * 36} 60 42)`}
            />
          ))}
          <circle cx="60" cy="42" r="11" fill="#f9c23c" stroke="#d48c16" strokeWidth="2" />
          <circle cx="56.5" cy="39" r="2.2" fill="#ffe794" />
        </g>
      )

    case 'hare-carrot-clover':
      return (
        <g>
          {/* Sweet carrot peeking from soil */}
          <path d="M46 92 C41 80 42 71 50 71 C57 71 58 80 53 92 Z" fill="#f07e33" stroke="#b95114" strokeWidth="1.8" />
          <path d="M45 78 H52 M46 83 H52" stroke="#c85c1b" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M50 71 Q45 60 40 58 M50 71 Q50 58 51 55 M50 71 Q55 61 58 58" stroke="#4da04e" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {/* Tall lucky four-leaf clover */}
          <path d="M66 92 Q69 70 67 44" stroke="#428a49" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          {[0, 90, 180, 270].map((angle) => (
            <path
              key={angle}
              d="M67 42 C60 32 60 21 67 24 C74 21 74 32 67 42 Z"
              fill="#5eb862"
              stroke="#2f6e36"
              strokeWidth="1.6"
              transform={`rotate(${angle} 67 42)`}
            />
          ))}
          <circle cx="67" cy="42" r="3.5" fill="#d9f4b8" />
        </g>
      )

    case 'snail-dewdrop-fern':
      return (
        <g>
          <path d="M60 92 Q51 64 34 45" stroke="#36876d" strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M60 92 Q60 60 60 28" stroke="#36876d" strokeWidth="4.2" strokeLinecap="round" fill="none" />
          <path d="M60 92 Q70 64 87 46" stroke="#36876d" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* Fern fronds */}
          {[36, 48, 60, 72].map((y, idx) => (
            <g key={y}>
              <ellipse cx={60 - 11 + idx} cy={y} rx="11" ry="4.5" fill="#59b999" stroke="#2c6f59" strokeWidth="1.3" transform={`rotate(-22 ${60 - 11 + idx} ${y})`} />
              <ellipse cx={60 + 11 - idx} cy={y} rx="11" ry="4.5" fill="#68caa8" stroke="#2c6f59" strokeWidth="1.3" transform={`rotate(22 ${60 + 11 - idx} ${y})`} />
            </g>
          ))}
          <circle cx="60" cy="26" r="6" fill="#77d6b4" stroke="#2c6f59" strokeWidth="1.6" />
          {/* Sparkling dewdrops */}
          <path d="M36 40 C33 45 33 49 36 49 C39 49 39 45 36 40 Z" fill="#a8ebff" stroke="#3d9dc4" strokeWidth="1.3" />
          <path d="M84 41 C81 46 81 50 84 50 C87 50 87 46 84 41 Z" fill="#a8ebff" stroke="#3d9dc4" strokeWidth="1.3" />
          <circle cx="60" cy="25" r="2.2" fill="#e6fbff" />
        </g>
      )

    case 'lion-sunflower':
      return (
        <g>
          <path d="M60 92 Q61 69 60 44" stroke="#458a42" strokeWidth="5.5" strokeLinecap="round" fill="none" />
          <path d="M59 75 C41 72 35 58 44 52 C51 50 58 63 59 75 Z" fill="#5fb057" stroke="#346c31" strokeWidth="1.8" />
          <path d="M61 68 C79 65 85 52 76 46 C69 44 62 57 61 68 Z" fill="#72c268" stroke="#346c31" strokeWidth="1.8" />
          {Array.from({ length: 12 }, (_, idx) => (
            <path
              key={idx}
              d="M60 15 C55 24 55 31 60 36 C65 31 65 24 60 15 Z"
              fill={idx % 2 === 0 ? '#ffd23f' : '#f7b222'}
              stroke="#cc7e10"
              strokeWidth="1.2"
              transform={`rotate(${idx * 30} 60 40)`}
            />
          ))}
          <circle cx="60" cy="40" r="13.5" fill="#7c4a21" stroke="#573113" strokeWidth="2" />
          <circle cx="55.5" cy="37" r="1.7" fill="#c78a4b" />
          <circle cx="64.5" cy="37" r="1.7" fill="#c78a4b" />
          <circle cx="60" cy="43.5" r="1.7" fill="#c78a4b" />
          <circle cx="56" cy="43" r="1.3" fill="#c78a4b" />
          <circle cx="64" cy="43" r="1.3" fill="#c78a4b" />
        </g>
      )

    case 'ant-berry-bush':
      return (
        <g>
          <circle cx="43" cy="70" r="17" fill="#4f9e53" stroke="#2f6c35" strokeWidth="1.8" />
          <circle cx="77" cy="70" r="17" fill="#4f9e53" stroke="#2f6c35" strokeWidth="1.8" />
          <circle cx="60" cy="54" r="22" fill="#63b564" stroke="#2f6c35" strokeWidth="1.8" />
          <circle cx="52" cy="74" r="15" fill="#58ab5b" />
          <circle cx="69" cy="74" r="15" fill="#58ab5b" />
          {/* Rosy winter berries */}
          {[
            [45, 64],
            [60, 44],
            [74, 62],
            [56, 62],
            [67, 74],
            [47, 77],
          ].map(([bx, by], idx) => (
            <g key={idx}>
              <circle cx={bx} cy={by} r="5.2" fill="#e54865" stroke="#9e243c" strokeWidth="1.4" />
              <circle cx={bx - 1.6} cy={by - 1.6} r="1.5" fill="#ffd6de" />
            </g>
          ))}
        </g>
      )

    case 'goose-golden-marigold':
      return (
        <g>
          <path d="M60 92 Q59 70 60 47" stroke="#488c44" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M59 76 C44 73 39 62 46 57 C52 55 58 66 59 76 Z" fill="#61b05b" stroke="#326c31" strokeWidth="1.6" />
          <path d="M61 72 C76 69 81 58 74 53 C68 51 62 62 61 72 Z" fill="#73c26a" stroke="#326c31" strokeWidth="1.6" />
          {Array.from({ length: 12 }, (_, idx) => (
            <ellipse
              key={`outer-${idx}`}
              cx="60"
              cy="25"
              rx="6.8"
              ry="12"
              fill="#f7a41d"
              stroke="#c7700c"
              strokeWidth="1.2"
              transform={`rotate(${idx * 30} 60 41)`}
            />
          ))}
          {Array.from({ length: 8 }, (_, idx) => (
            <ellipse
              key={`inner-${idx}`}
              cx="60"
              cy="31"
              rx="5.5"
              ry="9"
              fill="#ffd94a"
              stroke="#d68b11"
              strokeWidth="1.1"
              transform={`rotate(${idx * 45 + 15} 60 41)`}
            />
          ))}
          <circle cx="60" cy="41" r="7.5" fill="#fff099" stroke="#e09a16" strokeWidth="1.5" />
        </g>
      )

    case 'tiger-moon-bamboo':
      return (
        <g>
          {/* Three bamboo stalks */}
          <g stroke="#2f6e3a" strokeWidth="1.7">
            <rect x="44" y="42" width="7" height="50" rx="3" fill="#76bd68" />
            <rect x="57" y="24" width="8" height="68" rx="3.5" fill="#88cf74" />
            <rect x="70" y="38" width="7" height="54" rx="3" fill="#6cb45f" />
          </g>
          <path d="M44 58 H51 M44 74 H51 M57 42 H65 M57 60 H65 M57 78 H65 M70 55 H77 M70 73 H77" stroke="#2f6e3a" strokeWidth="2" />
          {/* Bamboo leaves */}
          <path d="M44 46 C31 40 28 31 37 31 C42 33 44 40 44 46 Z" fill="#5da854" stroke="#2f6e3a" strokeWidth="1.4" />
          <path d="M65 34 C79 27 86 20 80 17 C73 16 66 25 65 34 Z" fill="#77c767" stroke="#2f6e3a" strokeWidth="1.4" />
          <path d="M57 32 C44 25 38 17 45 15 C51 15 56 23 57 32 Z" fill="#77c767" stroke="#2f6e3a" strokeWidth="1.4" />
          <path d="M77 48 C90 42 93 33 85 33 C80 35 77 41 77 48 Z" fill="#5da854" stroke="#2f6e3a" strokeWidth="1.4" />
          <circle cx="61" cy="14" r="3" fill="#ffe685" />
        </g>
      )

    case 'sama-sacred-lotus':
      return (
        <g>
          {/* Broad lotus pads at base */}
          <ellipse cx="42" cy="84" rx="18" ry="8" fill="#56a66a" stroke="#2f6d41" strokeWidth="1.6" />
          <ellipse cx="78" cy="84" rx="18" ry="8" fill="#62b576" stroke="#2f6d41" strokeWidth="1.6" />
          <path d="M60 88 V55" stroke="#428755" strokeWidth="4.5" strokeLinecap="round" />
          {/* Outer lotus petals */}
          {[-46, -24, 0, 24, 46].map((angle) => (
            <path
              key={angle}
              d="M60 22 C50 36 50 54 60 62 C70 54 70 36 60 22 Z"
              fill={angle === 0 ? '#ffa9cc' : '#f486b4'}
              stroke="#bf4c7e"
              strokeWidth="1.6"
              transform={`rotate(${angle} 60 62)`}
            />
          ))}
          {/* Inner glowing lotus petals */}
          {[-16, 16].map((angle) => (
            <path
              key={`in-${angle}`}
              d="M60 30 C53 41 53 54 60 61 C67 54 67 41 60 30 Z"
              fill="#ffd6e8"
              stroke="#d46394"
              strokeWidth="1.4"
              transform={`rotate(${angle} 60 62)`}
            />
          ))}
          <ellipse cx="60" cy="54" rx="8" ry="5" fill="#ffd859" stroke="#cf9315" strokeWidth="1.4" />
        </g>
      )

    case 'prince-sesame-blossom':
      return (
        <g>
          <path d="M60 92 Q59 60 60 24" stroke="#538f47" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <path d="M59 77 C44 74 39 63 46 58 C52 57 58 67 59 77 Z" fill="#6ab55b" stroke="#356b2e" strokeWidth="1.6" />
          <path d="M61 72 C76 69 81 58 74 53 C68 52 62 62 61 72 Z" fill="#7bc66c" stroke="#356b2e" strokeWidth="1.6" />
          {/* Delicate bell-shaped sesame blossoms along stem */}
          {[
            [46, 49, -32],
            [74, 46, 32],
            [47, 33, -24],
            [73, 30, 24],
            [60, 20, 0],
          ].map(([fx, fy, rot], idx) => (
            <g key={idx} transform={`translate(${fx} ${fy}) rotate(${rot})`}>
              <path
                d="M0 -9 C7 -7 9 3 6 8 C2 6 -2 6 -6 8 C-9 3 -7 -7 0 -9 Z"
                fill="#fff3cc"
                stroke="#c99438"
                strokeWidth="1.5"
              />
              <circle cx="0" cy="0" r="3" fill="#f2bc41" />
            </g>
          ))}
        </g>
      )

    case 'storyteller-rainbow':
    default:
      return (
        <g>
          <path d="M60 92 Q61 68 60 44" stroke="#48914f" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M59 75 C42 73 37 60 45 55 C52 53 58 64 59 75 Z" fill="#63b562" stroke="#35723c" strokeWidth="1.7" />
          <path d="M61 69 C78 67 83 54 75 49 C68 47 62 58 61 69 Z" fill="#77c970" stroke="#35723c" strokeWidth="1.7" />
          {[
            '#ff7888',
            '#ffaa5e',
            '#ffe066',
            '#7ad984',
            '#6bc2ff',
            '#9c89ff',
            '#ec8cff',
          ].map((color, idx) => (
            <ellipse
              key={color}
              cx="60"
              cy="22"
              rx="7.5"
              ry="14.5"
              fill={color}
              stroke="#ffffff"
              strokeWidth="1.5"
              transform={`rotate(${idx * (360 / 7)} 60 40)`}
            />
          ))}
          <circle cx="60" cy="40" r="10.5" fill="#fff7cc" stroke="#e8a72a" strokeWidth="2" />
          <path d="M60 33 L61.8 37.8 L67 38.2 L63 41.5 L64.3 46.5 L60 43.8 L55.7 46.5 L57 41.5 L53 38.2 L58.2 37.8 Z" fill="#f5b324" />
        </g>
      )
  }
}

export function GardenPlantSvg({ plantId, stage = 3, className = 'size-full', hideSoilMound = false }) {
  const plant = getGardenPlant(plantId)
  if (!plant) return null

  if (stage <= 1) {
    return (
      <div className={className}>
        <SeedStageSvg accent={plant.accent} hideSoilMound={hideSoilMound} />
      </div>
    )
  }
  if (stage === 2) {
    return (
      <div className={className}>
        <SproutStageSvg accent={plant.accent} petalColor={plant.petalColor} hideSoilMound={hideSoilMound} />
      </div>
    )
  }
  return (
    <div className={className}>
      <svg viewBox="0 0 120 112" className="size-full overflow-visible" aria-hidden="true">
        {!hideSoilMound && <SoilMound />}
        <g className="garden-sway" style={{ transformOrigin: '60px 92px' }}>
          <BloomTopArtwork plantId={plant.id} />
        </g>
      </svg>
    </div>
  )
}

export function SeedPacketSvg({ plantId, className = 'size-12', locked = false }) {
  const plant = getGardenPlant(plantId)
  const accent = locked ? '#9ea8b8' : (plant?.accent || '#f5b82e')
  const petalColor = locked ? '#dfe5ee' : (plant?.petalColor || '#fff8db')

  return (
    <svg viewBox="0 0 64 72" className={`block shrink-0 ${className}`} aria-hidden="true">
      <rect x="8" y="8" width="48" height="58" rx="9" fill="#fdf6e6" stroke={accent} strokeWidth="2.8" />
      <path d="M8 18 H56" stroke={accent} strokeWidth="2.2" strokeDasharray="3 3" />
      <rect x="14" y="23" width="36" height="29" rx="7" fill={petalColor} fillOpacity="0.65" />
      {locked ? (
        <g fill="none" stroke="#7d899d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <rect x="25" y="36" width="14" height="11" rx="2.5" fill="#eef2f8" />
          <path d="M28 36 V32 A4 4 0 0 1 36 32 V36" />
        </g>
      ) : (
        <g>
          <circle cx="32" cy="34" r="6" fill={accent} />
          <circle cx="25" cy="38" r="4.2" fill={accent} fillOpacity="0.72" />
          <circle cx="39" cy="38" r="4.2" fill={accent} fillOpacity="0.72" />
          <circle cx="32" cy="43" r="4.2" fill={accent} fillOpacity="0.82" />
          <circle cx="32" cy="37.5" r="3.4" fill="#fffdf4" />
        </g>
      )}
      <rect x="19" y="56" width="26" height="4.5" rx="2.2" fill={accent} fillOpacity="0.5" />
    </svg>
  )
}

export function GardenDecorationSvg({ decorationId, className = 'size-14' }) {
  switch (decorationId) {
    case 'butterflies':
      return (
        <svg viewBox="0 0 88 64" className={`block shrink-0 overflow-visible ${className}`} aria-hidden="true">
          <g className="garden-flutter">
            <ellipse cx="24" cy="24" rx="9" ry="7" fill="#ff9ac2" stroke="#cc4f84" strokeWidth="1.6" transform="rotate(-22 24 24)" />
            <ellipse cx="38" cy="24" rx="9" ry="7" fill="#ff9ac2" stroke="#cc4f84" strokeWidth="1.6" transform="rotate(22 38 24)" />
            <ellipse cx="26" cy="33" rx="6" ry="5" fill="#ffd6e8" stroke="#cc4f84" strokeWidth="1.4" />
            <ellipse cx="36" cy="33" rx="6" ry="5" fill="#ffd6e8" stroke="#cc4f84" strokeWidth="1.4" />
            <rect x="29.8" y="20" width="2.4" height="16" rx="1.2" fill="#4f3644" />
          </g>
          <g className="garden-flutter" style={{ animationDelay: '-1.2s' }}>
            <ellipse cx="59" cy="34" rx="7.5" ry="5.5" fill="#ffd659" stroke="#c98512" strokeWidth="1.4" transform="rotate(-20 59 34)" />
            <ellipse cx="70" cy="34" rx="7.5" ry="5.5" fill="#ffd659" stroke="#c98512" strokeWidth="1.4" transform="rotate(20 70 34)" />
            <rect x="63.5" y="31" width="2" height="12" rx="1" fill="#593f16" />
          </g>
        </svg>
      )

    case 'lantern':
      return (
        <svg viewBox="0 0 72 80" className={`block shrink-0 overflow-visible ${className}`} aria-hidden="true">
          <path d="M18 74 V20 Q18 10 30 10 H44" stroke="#6c533c" strokeWidth="4.5" strokeLinecap="round" fill="none" />
          <line x1="44" y1="10" x2="44" y2="20" stroke="#6c533c" strokeWidth="2.5" />
          <circle cx="44" cy="38" r="20" fill="#ffd86b" fillOpacity="0.28" />
          <path d="M35 22 H53 L56 27 H32 Z" fill="#594331" />
          <rect x="34" y="27" width="20" height="22" rx="4" fill="#ffe794" stroke="#6c533c" strokeWidth="2" />
          <circle cx="44" cy="38" r="5" fill="#fff9db" />
          <rect x="33" y="49" width="22" height="4" rx="2" fill="#594331" />
          <ellipse cx="18" cy="74" rx="10" ry="3.5" fill="#5a7d49" fillOpacity="0.45" />
        </svg>
      )

    case 'birdhouse':
      return (
        <svg viewBox="0 0 76 80" className={`block shrink-0 overflow-visible ${className}`} aria-hidden="true">
          <rect x="35" y="48" width="6" height="26" rx="2" fill="#8b6240" />
          <rect x="20" y="25" width="36" height="26" rx="4" fill="#f3d8a3" stroke="#7d5331" strokeWidth="2" />
          <path d="M15 27 L38 10 L61 27 Z" fill="#d96b52" stroke="#8a3826" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="38" cy="36" r="5.5" fill="#593c26" />
          <rect x="31" y="43" width="14" height="3.2" rx="1.6" fill="#7d5331" />
          {/* Friendly little bluebird */}
          <g transform="translate(50 18)">
            <ellipse cx="6" cy="5" rx="7" ry="5" fill="#5da9e9" stroke="#2c679c" strokeWidth="1.4" />
            <circle cx="10" cy="2.5" r="3.5" fill="#5da9e9" stroke="#2c679c" strokeWidth="1.4" />
            <polygon points="13,2 17,3.5 13,5" fill="#f4a826" />
            <circle cx="11" cy="2" r="0.9" fill="#1b2b3a" />
          </g>
        </svg>
      )

    case 'ladybug':
      return (
        <svg viewBox="0 0 76 58" className={`block shrink-0 overflow-visible ${className}`} aria-hidden="true">
          <ellipse cx="38" cy="43" rx="28" ry="11" fill="#a8b0a8" stroke="#6f7870" strokeWidth="2" />
          <ellipse cx="34" cy="40" rx="22" ry="7" fill="#c2cac0" />
          <path d="M22 44 Q28 38 35 42" stroke="#6fa363" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* Ladybug */}
          <g transform="translate(30 22)">
            <ellipse cx="10" cy="11" rx="9" ry="7.5" fill="#e64646" stroke="#801d1d" strokeWidth="1.6" />
            <circle cx="18" cy="10" r="4.5" fill="#332c2c" />
            <line x1="2" y1="11" x2="15" y2="11" stroke="#332c2c" strokeWidth="1.5" />
            <circle cx="7" cy="8" r="1.4" fill="#332c2c" />
            <circle cx="11.5" cy="7.5" r="1.3" fill="#332c2c" />
            <circle cx="8" cy="14" r="1.4" fill="#332c2c" />
            <circle cx="19.5" cy="8.8" r="0.9" fill="#ffffff" />
          </g>
        </svg>
      )

    case 'bench':
      return (
        <svg viewBox="0 0 92 68" className={`block shrink-0 overflow-visible ${className}`} aria-hidden="true">
          <rect x="14" y="22" width="64" height="8" rx="3" fill="#c2844c" stroke="#784a22" strokeWidth="1.8" />
          <rect x="14" y="33" width="64" height="7" rx="3" fill="#b3743f" stroke="#784a22" strokeWidth="1.8" />
          <rect x="10" y="44" width="72" height="7" rx="3" fill="#cc8d54" stroke="#784a22" strokeWidth="1.8" />
          <rect x="18" y="20" width="5" height="40" rx="2" fill="#784a22" />
          <rect x="69" y="20" width="5" height="40" rx="2" fill="#784a22" />
          {/* Open storybook resting on bench */}
          <g transform="translate(36 33)">
            <path d="M0 9 L10 6 L10 14 L0 16 Z" fill="#fffdf6" stroke="#315fce" strokeWidth="1.4" />
            <path d="M20 9 L10 6 L10 14 L20 16 Z" fill="#fff8e0" stroke="#315fce" strokeWidth="1.4" />
          </g>
        </svg>
      )

    case 'pond':
    default:
      return (
        <svg viewBox="0 0 100 60" className={`block shrink-0 overflow-visible ${className}`} aria-hidden="true">
          <ellipse cx="50" cy="34" rx="42" ry="18" fill="#6bc2e8" stroke="#3d8db5" strokeWidth="2.4" />
          <ellipse cx="47" cy="32" rx="34" ry="12" fill="#92d8f5" fillOpacity="0.7" />
          <path d="M28 36 Q38 33 46 36" stroke="#e4f8ff" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M56 41 Q65 39 72 41" stroke="#e4f8ff" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          {/* Lily pads */}
          <path d="M35 28 A9 5.5 0 1 1 31 24 L35 28 Z" fill="#5cb568" stroke="#2f7039" strokeWidth="1.3" />
          <path d="M67 30 A10 6 0 1 1 71 25 L67 30 Z" fill="#6ac476" stroke="#2f7039" strokeWidth="1.3" />
          {/* Tiny pink lotus bud on pond */}
          <circle cx="67" cy="27" r="3.5" fill="#ffa6cc" stroke="#bf4d7f" strokeWidth="1.1" />
        </svg>
      )
  }
}

export function IsometricIslandBackdrop({ className = 'size-full' }) {
  const backLeftPosts = Array.from({ length: 8 }, (_, idx) => {
    const t = (idx + 0.6) / 8.2
    return {
      x: 78 + (500 - 78) * t,
      y: 332 + (122 - 332) * t,
    }
  })
  const backRightPosts = Array.from({ length: 8 }, (_, idx) => {
    const t = (idx + 0.6) / 8.2
    return {
      x: 500 + (922 - 500) * t,
      y: 122 + (332 - 122) * t,
    }
  })

  return (
    <svg
      viewBox="0 0 1000 620"
      preserveAspectRatio="xMidYMid meet"
      className={`pointer-events-none block select-none ${className}`}
      aria-hidden="true"
    >
      {/* Floating ground shadow under the 2.5D island */}
      <ellipse
        cx="500"
        cy="584"
        rx="380"
        ry="30"
        className="fill-[#2b5836]/18 warm:fill-[#5e482b]/20 dark:fill-black/45"
      />

      {/* 3D Left Earth Cliff Face */}
      <polygon
        points="68,336 500,552 500,592 68,376"
        className="fill-[#9a6b40] warm:fill-[#9c6e42] dark:fill-[#3e2d20]"
      />
      {/* 3D Right Earth Cliff Face (slightly sunlit) */}
      <polygon
        points="500,552 932,336 932,376 500,592"
        className="fill-[#b98654] warm:fill-[#b88755] dark:fill-[#503b2a]"
      />
      {/* Lower darker soil band on cliff walls */}
      <polygon
        points="68,360 500,576 500,592 68,376"
        className="fill-[#7c5330] warm:fill-[#7e5430] dark:fill-[#2d2016]"
      />
      <polygon
        points="500,576 932,360 932,376 500,592"
        className="fill-[#996b40] warm:fill-[#966a3f] dark:fill-[#3c2b1e]"
      />
      {/* Small embedded pebbles in earth walls */}
      <ellipse cx="215" cy="436" rx="14" ry="7" transform="rotate(26 215 436)" className="fill-[#7e5633]/55 dark:fill-black/25" />
      <ellipse cx="360" cy="508" rx="18" ry="8" transform="rotate(26 360 508)" className="fill-[#7e5633]/55 dark:fill-black/25" />
      <ellipse cx="660" cy="496" rx="16" ry="7" transform="rotate(-26 660 496)" className="fill-[#966a3f]/60 dark:fill-black/20" />
      <ellipse cx="795" cy="428" rx="13" ry="6" transform="rotate(-26 795 428)" className="fill-[#966a3f]/60 dark:fill-black/20" />

      {/* Grass overhang lip along the front bevels */}
      <polygon
        points="68,336 500,552 500,564 68,348"
        className="fill-[#6fb15a] warm:fill-[#7ba85f] dark:fill-[#285035]"
      />
      <polygon
        points="500,552 932,336 932,348 500,564"
        className="fill-[#82c468] warm:fill-[#8db86c] dark:fill-[#336342]"
      />

      {/* Main Top Isometric Grass Meadow Diamond */}
      <polygon
        points="500,120 932,336 500,552 68,336"
        className="fill-[#9ad878] stroke-[#74b55c] warm:fill-[#a9c97e] warm:stroke-[#83a65f] dark:fill-[#2c5238] dark:stroke-[#3c6e4c]"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Inner sunlit meadow diamond highlight */}
      <polygon
        points="500,154 868,336 500,518 132,336"
        className="fill-[#aae387]/65 warm:fill-[#b8d48e]/65 dark:fill-[#346142]/55"
      />

      {/* Cozy cobblestone stepping stones near front entry */}
      <g className="fill-[#e9dfc8] stroke-[#bfb195] warm:fill-[#efe2c4] warm:stroke-[#b89f72] dark:fill-[#5e564c] dark:stroke-[#423b33]" strokeWidth="1.8">
        <ellipse cx="500" cy="516" rx="22" ry="10" />
        <ellipse cx="474" cy="496" rx="16" ry="7.5" />
        <ellipse cx="526" cy="495" rx="15" ry="7" />
      </g>

      {/* Ambient grass tufts & tiny meadow wildflowers */}
      {[
        [205, 338],
        [270, 265],
        [755, 275],
        [805, 344],
        [330, 442],
        [680, 438],
      ].map(([gx, gy], idx) => (
        <g key={idx} transform={`translate(${gx} ${gy})`}>
          <path
            d="M-8 0 Q-5 -10 0 -1 Q4 -12 8 0"
            className="stroke-[#68a950] warm:stroke-[#789d58] dark:stroke-[#4a855c]"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          {idx % 2 === 0 && (
            <circle cx="2" cy="-10" r="3" className="fill-[#fff6b8] dark:fill-[#f6d78f]" />
          )}
        </g>
      ))}

      {/* Back-Left Isometric Picket Fence */}
      <g className="fill-[#fff9ec] stroke-[#cbb691] warm:fill-[#f5e9cf] warm:stroke-[#b79a6b] dark:fill-[#4a3f34] dark:stroke-[#2f2720]" strokeWidth="1.8" strokeLinejoin="round">
        <line x1="78" y1="316" x2="500" y2="106" strokeWidth="6" strokeLinecap="round" />
        <line x1="78" y1="298" x2="500" y2="88" strokeWidth="6" strokeLinecap="round" />
        {backLeftPosts.map((post, idx) => (
          <path
            key={`bl-${idx}`}
            d={`M${post.x - 7} ${post.y + 4} V${post.y - 36} L${post.x} ${post.y - 45} L${post.x + 7} ${post.y - 36} V${post.y + 4} Z`}
          />
        ))}
      </g>

      {/* Back-Right Isometric Picket Fence */}
      <g className="fill-[#f5edd9] stroke-[#c2ac85] warm:fill-[#ebdcb9] warm:stroke-[#ae9163] dark:fill-[#3f352c] dark:stroke-[#27201a]" strokeWidth="1.8" strokeLinejoin="round">
        <line x1="500" y1="106" x2="922" y2="316" strokeWidth="6" strokeLinecap="round" />
        <line x1="500" y1="88" x2="922" y2="298" strokeWidth="6" strokeLinecap="round" />
        {backRightPosts.map((post, idx) => (
          <path
            key={`br-${idx}`}
            d={`M${post.x - 7} ${post.y + 4} V${post.y - 36} L${post.x} ${post.y - 45} L${post.x + 7} ${post.y - 36} V${post.y + 4} Z`}
          />
        ))}
      </g>
      {/* Center corner fence post */}
      <path
        d="M491 124 V78 L500 68 L509 78 V124 Z"
        className="fill-[#fff9ec] stroke-[#cbb691] warm:fill-[#f5e9cf] warm:stroke-[#b79a6b] dark:fill-[#54473a] dark:stroke-[#2f2720]"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function IsometricSoilPlotSvg({ selected = false, occupied = false, className = 'size-full' }) {
  return (
    <svg
      viewBox="0 0 160 96"
      className={`block overflow-visible ${className}`}
      aria-hidden="true"
    >
      {/* Soft isometric planter cast shadow */}
      <polygon
        points="80,20 152,55 80,91 8,55"
        fill="#214027"
        fillOpacity={selected ? '0.32' : '0.22'}
      />

      {/* Selection halo diamond */}
      {selected && (
        <polygon
          points="80,6 156,44 80,82 4,44"
          fill="none"
          stroke="#ffd447"
          strokeWidth="5"
          strokeLinejoin="round"
          opacity="0.92"
        />
      )}

      {/* 3D Left Wooden Planter Side Wall */}
      <polygon
        points="10,44 80,79 80,91 10,56"
        className="fill-[#9c693a] stroke-[#6f4722] warm:fill-[#9c693a] dark:fill-[#684729] dark:stroke-[#442d18]"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* 3D Right Wooden Planter Side Wall (sunlit) */}
      <polygon
        points="80,79 150,44 150,56 80,91"
        className="fill-[#bd844f] stroke-[#6f4722] warm:fill-[#bd844f] dark:fill-[#7f5835] dark:stroke-[#442d18]"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Top Wooden Planter Rim Diamond */}
      <polygon
        points="80,9 150,44 80,79 10,44"
        className="fill-[#d6a069] stroke-[#805329] warm:fill-[#d6a069] dark:fill-[#946a42] dark:stroke-[#4d321a]"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Inner Tilled Soil Diamond */}
      <polygon
        points="80,17 136,44 80,71 24,44"
        fill={occupied ? '#744b2b' : '#855733'}
        stroke="#5c391f"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Tilled soil ridges for tactile 2.5D texture */}
      <path
        d="M46 42 L80 25 M56 49 L96 29 M68 56 L112 34 M80 63 L122 42"
        stroke="#9c6c45"
        strokeOpacity="0.45"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}
