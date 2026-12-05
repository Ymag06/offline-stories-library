import { useId, useState } from 'react'
import FoxMascot from './FoxMascot.jsx'
import {
  resolveGardenCompanionSrc,
  resolveGardenRewardSrc,
  resolveGardenSoilSrc,
} from '../lib/gardenAssets.js'

function GroundShadow({ cx = 60, cy = 96, rx = 30, ry = 9 }) {
  return (
    <ellipse
      cx={cx}
      cy={cy}
      rx={rx}
      ry={ry}
      fill="#274c2f"
      fillOpacity="0.22"
    />
  )
}

function SoilPatch({ cx = 60, cy = 94, rx = 30, ry = 9 }) {
  return (
    <g>
      <ellipse cx={cx} cy={cy + 3} rx={rx + 3} ry={ry + 1} fill="#3c2614" fillOpacity="0.22" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#8a5a34" />
      <ellipse cx={cx - 3} cy={cy - 2} rx={rx * 0.72} ry={ry * 0.56} fill="#a97549" />
      <circle cx={cx - 12} cy={cy + 1} r="1.8" fill="#633e20" fillOpacity="0.45" />
      <circle cx={cx + 11} cy={cy + 2} r="1.6" fill="#633e20" fillOpacity="0.45" />
    </g>
  )
}

function RewardArtwork({ rewardId, type, hideBuiltInSoil = false }) {
  const key = rewardId || type

  switch (key) {
    case 'seed':
      return (
        <g>
          {hideBuiltInSoil ? (
            <GroundShadow cx={60} cy={93} rx={18} ry={5.5} />
          ) : (
            <SoilPatch cx={60} cy={95} rx={30} ry={9.5} />
          )}
          <g className="garden-sway" style={{ transformOrigin: '60px 90px' }}>
            {/* Cozy glossy storybook acorn/seed nestled in warm soil */}
            <path
              d="M60 56 C47.5 61 44.5 78 52 89 C56 94.5 64 94.5 68 89 C75.5 78 72.5 61 60 56 Z"
              fill="#c5843f"
              stroke="#6c3e18"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            {/* Shaded right curve for 3D painterly volume */}
            <path
              d="M61 58 C69 63 72 78 66.5 88.5 C64 92 61 93 59 93 C64 86 65 70 61 58 Z"
              fill="#a36428"
              fillOpacity="0.65"
            />
            {/* Warm sunlit gloss highlight */}
            <path
              d="M54.5 65 C51 72 51.5 80 54.5 85.5"
              stroke="#fae0a8"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeOpacity="0.88"
              fill="none"
            />
            <path
              d="M60.5 60 C60.5 70 61 79 60.5 88"
              stroke="#8c5422"
              strokeWidth="1.4"
              strokeOpacity="0.55"
              strokeLinecap="round"
              fill="none"
            />
            {/* Textured acorn cap */}
            <path
              d="M48.5 63 Q60 51.5 71.5 63 Q60 68.5 48.5 63 Z"
              fill="#7c4c23"
              stroke="#553214"
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            <path d="M53 60 Q60 57 67 60" stroke="#a66e3d" strokeWidth="1.4" strokeLinecap="round" fill="none" />
            <path d="M60 55 Q62 49 66 47" stroke="#553214" strokeWidth="2.3" strokeLinecap="round" fill="none" />
            {/* Soft golden curiosity glints */}
            <path d="M80 48 L82 53 L87 55 L82 57 L80 62 L78 57 L73 55 L78 53 Z" fill="#ffe176" />
            <circle cx="40" cy="58" r="2.8" fill="#ffeca6" />
            <circle cx="76" cy="70" r="2" fill="#ffeca6" />
          </g>
        </g>
      )

    case 'sprout':
      return (
        <g>
          {hideBuiltInSoil ? (
            <GroundShadow cx={60} cy={95} rx={18} ry={5.5} />
          ) : (
            <SoilPatch cx={60} cy={95} rx={28} ry={8.5} />
          )}
          <g className="garden-sway" style={{ transformOrigin: '60px 92px' }}>
            {/* Cracked warm seed shell at base */}
            <path
              d="M49.5 93 C48.5 84 55 80 60 83 C65 80 71.5 84 70.5 93 Q60 96 49.5 93 Z"
              fill="#be7d39"
              stroke="#653c18"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path d="M60 91 Q58.5 69 60 47" stroke="#3c7e41" strokeWidth="4.8" strokeLinecap="round" fill="none" />
            <path
              d="M59 68 C40 65 33 49 43 41 C52 37 59 53 59 68 Z"
              fill="#5eb258"
              stroke="#2d6431"
              strokeWidth="1.8"
            />
            <path
              d="M61 60 C80 57 87 41 77 33 C68 29 61 45 61 60 Z"
              fill="#7acc67"
              stroke="#2d6431"
              strokeWidth="1.8"
            />
            <path d="M44 47 Q52 55 58 65" stroke="#2d6b32" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            <path d="M76 39 Q68 47 62 57" stroke="#2d6b32" strokeWidth="1.5" strokeLinecap="round" fill="none" />
            {/* Translucent morning dewdrop */}
            <path d="M78 45 C75 50 75 54 78 54 C81 54 81 50 78 45 Z" fill="#c7f2ff" stroke="#53a5c7" strokeWidth="1.2" />
            <circle cx="77" cy="50" r="1" fill="#ffffff" />
          </g>
        </g>
      )

    case 'leaves':
      return (
        <g>
          <GroundShadow cx={60} cy={96} rx={24} ry={7} />
          <g className="garden-sway" style={{ transformOrigin: '60px 92px' }}>
            <path d="M60 92 Q47 68 32 52" stroke="#387542" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M60 92 Q60 60 60 30" stroke="#387542" strokeWidth="4.6" strokeLinecap="round" fill="none" />
            <path d="M60 92 Q74 68 88 53" stroke="#387542" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M32 52 C19 42 21 28 35 33 C44 37 44 48 32 52 Z" fill="#52aa57" stroke="#2a6033" strokeWidth="1.6" />
            <path d="M88 53 C101 43 99 29 85 34 C76 38 76 49 88 53 Z" fill="#6ac163" stroke="#2a6033" strokeWidth="1.6" />
            <path d="M60 32 C46 19 53 8 60 14 C67 8 74 19 60 32 Z" fill="#7bd06d" stroke="#2a6033" strokeWidth="1.6" />
            <path d="M58 64 C39 60 37 46 49 45 C57 46 59 55 58 64 Z" fill="#5bb35c" stroke="#2a6033" strokeWidth="1.5" />
            <path d="M62 60 C81 56 83 42 71 41 C63 42 61 51 62 60 Z" fill="#74cb68" stroke="#2a6033" strokeWidth="1.5" />
          </g>
        </g>
      )

    case 'seedling':
    case 'young-plant':
      return (
        <g>
          <GroundShadow cx={60} cy={140} rx={26} ry={7} />
          <g className="garden-sway" style={{ transformOrigin: '60px 138px' }}>
            <path
              d="M55 140 C57 125 57.5 110 58 96 H62 C62.5 110 63 125 65 140 Z"
              fill="#915d33"
              stroke="#57391c"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path d="M59 138 V99" stroke="#b57c4b" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M60 98 V46" stroke="#3c7d41" strokeWidth="4.4" strokeLinecap="round" fill="none" />
            <path d="M60 102 Q43 92 32 76" stroke="#3c7d41" strokeWidth="3.6" strokeLinecap="round" fill="none" />
            <path d="M60 94 Q77 84 88 68" stroke="#3c7d41" strokeWidth="3.6" strokeLinecap="round" fill="none" />
            <path d="M60 72 Q46 62 39 48" stroke="#3c7d41" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <path d="M60 66 Q74 56 81 44" stroke="#3c7d41" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <path d="M32 76 C15 70 15 53 31 55 C41 57 42 70 32 76 Z" fill="#4fa653" stroke="#296030" strokeWidth="1.6" />
            <path d="M88 68 C105 62 105 45 89 47 C79 49 78 62 88 68 Z" fill="#63bc5f" stroke="#296030" strokeWidth="1.6" />
            <path d="M39 48 C25 39 28 24 42 29 C51 33 50 44 39 48 Z" fill="#6cc464" stroke="#296030" strokeWidth="1.6" />
            <path d="M81 44 C95 35 92 20 78 25 C69 29 70 40 81 44 Z" fill="#76cc6a" stroke="#296030" strokeWidth="1.6" />
            <path d="M60 48 C45 34 51 16 60 22 C69 16 75 34 60 48 Z" fill="#81d470" stroke="#296030" strokeWidth="1.6" />
            <path d="M58 84 C41 80 39 66 51 66 C58 66 60 75 58 84 Z" fill="#43934a" stroke="#296030" strokeWidth="1.5" />
            <path d="M62 80 C79 76 81 62 69 62 C62 62 60 71 62 80 Z" fill="#59b159" stroke="#296030" strokeWidth="1.5" />
          </g>
        </g>
      )

    case 'sapling':
      return (
        <g>
          <GroundShadow cx={70} cy={200} rx={26} ry={6.5} />
          <g className="garden-sway" style={{ transformOrigin: '70px 198px' }}>
            <path
              d="M61 200 C64 190 65 168 66 138 C66.5 118 66.5 104 66 92 H74 C73.5 104 73.5 118 74 138 C75 168 76 190 79 200 Q70 203 61 200 Z"
              fill="#925e33"
              stroke="#583418"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M68 195 V102" stroke="#b97f4e" strokeWidth="2.1" strokeLinecap="round" fill="none" />
            <path d="M68 134 Q55 120 46 106" stroke="#6c4221" strokeWidth="3.4" strokeLinecap="round" fill="none" />
            <path d="M72 122 Q86 108 95 94" stroke="#6c4221" strokeWidth="3.4" strokeLinecap="round" fill="none" />
            <path d="M70 104 Q68 86 70 72" stroke="#6c4221" strokeWidth="3" strokeLinecap="round" fill="none" />

            {/* Painterly layered young foliage puffs */}
            <ellipse cx="45" cy="102" rx="17" ry="15" fill="#428e48" stroke="#285d30" strokeWidth="1.6" />
            <ellipse cx="95" cy="92" rx="17" ry="15" fill="#4ea052" stroke="#285d30" strokeWidth="1.6" />
            <ellipse cx="56" cy="82" rx="19" ry="17" fill="#54a956" stroke="#285d30" strokeWidth="1.6" />
            <ellipse cx="84" cy="78" rx="18" ry="16" fill="#64ba60" stroke="#285d30" strokeWidth="1.6" />
            <ellipse cx="70" cy="63" rx="22" ry="20" fill="#72c767" stroke="#285d30" strokeWidth="1.7" />
            <ellipse cx="62" cy="54" rx="11" ry="7" fill="#c7ec9b" fillOpacity="0.58" />
          </g>
        </g>
      )

    case 'small-tree':
      return (
        <g>
          <GroundShadow cx={70} cy={200} rx={30} ry={7.5} />
          <g className="garden-sway" style={{ transformOrigin: '70px 198px' }}>
            <path
              d="M57 200 C62 192 63 170 64 140 C64.5 118 64 102 63 88 H77 C76 102 75.5 118 76 140 C77 170 78 192 83 200 Q70 203 57 200 Z"
              fill="#8f5b31"
              stroke="#573317"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M66.5 194 C67 166 67 132 67 96" stroke="#b67d4c" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M73 176 C73 160 73 148 73 136" stroke="#663c1c" strokeWidth="1.5" strokeOpacity="0.65" strokeLinecap="round" fill="none" />
            <path d="M67 114 Q55 100 46 88" stroke="#653b1b" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M73 108 Q85 95 95 84" stroke="#653b1b" strokeWidth="3.8" strokeLinecap="round" fill="none" />

            {/* Painterly layered canopy */}
            <ellipse cx="44" cy="86" rx="23" ry="20" fill="#3c8644" stroke="#25592d" strokeWidth="1.8" />
            <ellipse cx="96" cy="84" rx="23" ry="20" fill="#418e48" stroke="#25592d" strokeWidth="1.8" />
            <ellipse cx="70" cy="48" rx="31" ry="28" fill="#4da253" stroke="#25592d" strokeWidth="1.9" />
            <ellipse cx="50" cy="70" rx="22" ry="20" fill="#51a755" stroke="#285f30" strokeWidth="1.6" />
            <ellipse cx="90" cy="68" rx="22" ry="20" fill="#58b05b" stroke="#285f30" strokeWidth="1.6" />
            <ellipse cx="70" cy="84" rx="25" ry="22" fill="#4ca051" />
            <ellipse cx="70" cy="54" rx="26" ry="23" fill="#6cc265" />
            <ellipse cx="58" cy="43" rx="15" ry="9" fill="#c9ed9c" fillOpacity="0.56" />
            <ellipse cx="44" cy="65" rx="10" ry="6.5" fill="#bce690" fillOpacity="0.45" />
          </g>
        </g>
      )

    case 'budding-tree':
      return (
        <g>
          <GroundShadow cx={70} cy={201} rx={33} ry={8} />
          <g className="garden-sway" style={{ transformOrigin: '70px 199px' }}>
            <path
              d="M54 201 C60 191 61 168 62 136 C62.5 112 62 96 60 80 H80 C78 96 77.5 112 78 136 C79 168 80 191 86 201 Q70 204 54 201 Z"
              fill="#8d5930"
              stroke="#553216"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M65.5 195 V90" stroke="#b57c4b" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <path d="M65 114 Q49 98 38 84" stroke="#623919" strokeWidth="4.4" strokeLinecap="round" fill="none" />
            <path d="M75 108 Q91 92 103 80" stroke="#623919" strokeWidth="4.3" strokeLinecap="round" fill="none" />

            <ellipse cx="39" cy="85" rx="25" ry="22" fill="#3a8342" stroke="#23542a" strokeWidth="1.8" />
            <ellipse cx="101" cy="83" rx="25" ry="22" fill="#3f8b46" stroke="#23542a" strokeWidth="1.8" />
            <ellipse cx="70" cy="43" rx="34" ry="29" fill="#4b9f51" stroke="#23542a" strokeWidth="1.9" />
            <ellipse cx="46" cy="66" rx="23" ry="21" fill="#4fa453" stroke="#265b2d" strokeWidth="1.6" />
            <ellipse cx="94" cy="64" rx="23" ry="21" fill="#56ad59" stroke="#265b2d" strokeWidth="1.6" />
            <ellipse cx="70" cy="82" rx="27" ry="24" fill="#4b9d50" />
            <ellipse cx="70" cy="50" rx="28" ry="25" fill="#69bf63" />
            <ellipse cx="56" cy="38" rx="16" ry="9.5" fill="#c9ed9c" fillOpacity="0.54" />

            {/* Delicate unopened rose-pink & cream flower buds */}
            {[
              [42, 64, '#ffacc8', '#bf527a'],
              [62, 42, '#fff4c9', '#be9132'],
              [84, 52, '#ffacc8', '#bf527a'],
              [96, 74, '#fff4c9', '#be9132'],
              [54, 80, '#ffacc8', '#bf527a'],
              [74, 68, '#ffacc8', '#bf527a'],
            ].map(([bx, by, fill, stroke], idx) => (
              <g key={idx}>
                <path
                  d={`M${bx} ${by - 6} C${bx + 4.5} ${by - 2} ${bx + 4.5} ${by + 4} ${bx} ${by + 5} C${bx - 4.5} ${by + 4} ${bx - 4.5} ${by - 2} ${bx} ${by - 6} Z`}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="1.1"
                />
                <path d={`M${bx - 3.5} ${by + 3} Q${bx} ${by + 6} ${bx + 3.5} ${by + 3}`} stroke="#2f6f36" strokeWidth="1.5" fill="none" />
              </g>
            ))}
          </g>
        </g>
      )

    case 'blossoming-tree':
      return (
        <g>
          <GroundShadow cx={70} cy={201} rx={35} ry={8.5} />
          <g className="garden-sway" style={{ transformOrigin: '70px 199px' }}>
            <path
              d="M52 201 C59 190 60 166 61 134 C61.5 110 61 92 59 76 H81 C79 92 78.5 110 79 134 C80 166 81 190 88 201 Q70 205 52 201 Z"
              fill="#8b572e"
              stroke="#533015"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path d="M65 196 C66 168 66 132 66 88" stroke="#b37848" strokeWidth="2.7" strokeLinecap="round" fill="none" />
            <path d="M64 112 Q47 96 34 80" stroke="#5f3718" strokeWidth="4.8" strokeLinecap="round" fill="none" />
            <path d="M76 106 Q93 90 107 76" stroke="#5f3718" strokeWidth="4.6" strokeLinecap="round" fill="none" />

            <ellipse cx="36" cy="84" rx="27" ry="23" fill="#398241" stroke="#215228" strokeWidth="1.9" />
            <ellipse cx="104" cy="82" rx="27" ry="23" fill="#3e8a46" stroke="#215228" strokeWidth="1.9" />
            <ellipse cx="70" cy="40" rx="36" ry="30" fill="#4a9d50" stroke="#215228" strokeWidth="2" />
            <ellipse cx="44" cy="64" rx="25" ry="22" fill="#4ea353" stroke="#255a2c" strokeWidth="1.7" />
            <ellipse cx="96" cy="62" rx="25" ry="22" fill="#56ac59" stroke="#255a2c" strokeWidth="1.7" />
            <ellipse cx="70" cy="82" rx="29" ry="25" fill="#499b4f" />
            <ellipse cx="70" cy="48" rx="30" ry="26" fill="#68be63" />
            <ellipse cx="56" cy="35" rx="17" ry="10" fill="#c9ed9c" fillOpacity="0.54" />

            {/* Soft layered springtime blossoms */}
            {[
              [42, 66, '#ffc0d7', '#ca5f89'],
              [62, 38, '#fff5f8', '#d27b9d'],
              [86, 48, '#ffc0d7', '#ca5f89'],
              [98, 72, '#fff5f8', '#d27b9d'],
              [56, 78, '#fff5f8', '#d27b9d'],
              [74, 62, '#ffc0d7', '#ca5f89'],
              [34, 82, '#ffd6e5', '#ca5f89'],
            ].map(([fx, fy, petal, stroke], idx) => (
              <g key={idx}>
                {[0, 72, 144, 216, 288].map((angle) => (
                  <ellipse
                    key={angle}
                    cx={fx}
                    cy={fy - 4.2}
                    rx="2.6"
                    ry="4.2"
                    fill={petal}
                    stroke={stroke}
                    strokeWidth="0.65"
                    transform={`rotate(${angle} ${fx} ${fy})`}
                  />
                ))}
                <circle cx={fx} cy={fy} r="2.3" fill="#ffe073" />
              </g>
            ))}

            <ellipse cx="20" cy="112" rx="4" ry="2.2" transform="rotate(-24 20 112)" fill="#ffc9dc" fillOpacity="0.9" />
            <ellipse cx="118" cy="104" rx="3.8" ry="2.1" transform="rotate(28 118 104)" fill="#ffdfe9" fillOpacity="0.9" />
          </g>
        </g>
      )

    case 'fruiting-tree':
    case 'growing-tree':
    case 'tree':
      return (
        <g>
          <GroundShadow cx={70} cy={201} rx={38} ry={9} />
          <g className="garden-sway" style={{ transformOrigin: '70px 199px' }}>
            <path
              d="M50 201 C58 190 59 166 60 134 C60.5 110 60 92 58 76 H82 C80 92 79.5 110 80 134 C81 166 82 190 90 201 Q70 205 50 201 Z"
              fill="#8a562d"
              stroke="#522f14"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M64.5 196 C65.5 168 65.5 132 65.5 88" stroke="#b37848" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M74 186 C75 162 74 140 75 118" stroke="#5f3718" strokeWidth="1.7" strokeOpacity="0.6" strokeLinecap="round" fill="none" />
            <path d="M64 112 Q47 96 34 80" stroke="#5e3617" strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M76 106 Q93 90 107 76" stroke="#5e3617" strokeWidth="4.8" strokeLinecap="round" fill="none" />
            <path d="M70 96 Q68 76 70 58" stroke="#5e3617" strokeWidth="4.2" strokeLinecap="round" fill="none" />

            <ellipse cx="35" cy="84" rx="28" ry="23" fill="#377f3f" stroke="#1f5027" strokeWidth="1.9" />
            <ellipse cx="105" cy="82" rx="28" ry="23" fill="#3c8744" stroke="#1f5027" strokeWidth="1.9" />
            <ellipse cx="70" cy="39" rx="38" ry="30" fill="#479a4e" stroke="#1f5027" strokeWidth="2" />
            <ellipse cx="43" cy="63" rx="25" ry="22" fill="#4ca051" stroke="#24592c" strokeWidth="1.7" />
            <ellipse cx="97" cy="61" rx="25" ry="22" fill="#53a957" stroke="#24592c" strokeWidth="1.7" />
            <ellipse cx="70" cy="81" rx="30" ry="26" fill="#47984d" />
            <ellipse cx="70" cy="47" rx="31" ry="27" fill="#65bc61" />
            <ellipse cx="56" cy="34" rx="18" ry="10.5" fill="#c9ed9c" fillOpacity="0.54" />

            {/* Glossy crimson & honey-gold orchard fruits */}
            {[
              [40, 70, '#e85d56', '#9c2c28'],
              [96, 68, '#f7be44', '#b07114'],
              [66, 36, '#e85d56', '#9c2c28'],
              [56, 60, '#f7be44', '#b07114'],
              [82, 52, '#e85d56', '#9c2c28'],
              [74, 78, '#e85d56', '#9c2c28'],
            ].map(([fx, fy, fill, stroke], idx) => (
              <g key={idx}>
                <path d={`M${fx} ${fy - 6.5} Q${fx + 2} ${fy - 9} ${fx + 4} ${fy - 8}`} stroke="#3a6624" strokeWidth="1.4" fill="none" />
                <circle cx={fx} cy={fy} r="5.2" fill={fill} stroke={stroke} strokeWidth="1.3" />
                <circle cx={fx - 1.6} cy={fy - 1.6} r="1.6" fill="#fff5e6" fillOpacity="0.88" />
              </g>
            ))}
          </g>
        </g>
      )

    case 'special-tree':
    default:
      return (
        <g>
          <GroundShadow cx={70} cy={202} rx={42} ry={9.5} />
          <g className="garden-sway" style={{ transformOrigin: '70px 200px' }}>
            {/* Noble tapered trunk with graceful flaring roots */}
            <path
              d="M47 202 C56 190 58 164 59 130 C59.5 106 59 88 57 72 H83 C81 88 80.5 106 81 130 C82 164 84 190 93 202 Q70 206 47 202 Z"
              fill="#88532a"
              stroke="#4f2c12"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M64 196 C65 166 65 130 65 86" stroke="#b57a4a" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M74 188 C75 160 75 136 76 112" stroke="#5d3517" strokeWidth="1.8" strokeOpacity="0.58" strokeLinecap="round" fill="none" />
            <path d="M62 110 Q42 92 28 74" stroke="#5c3416" strokeWidth="5.4" strokeLinecap="round" fill="none" />
            <path d="M78 104 Q98 88 112 72" stroke="#5c3416" strokeWidth="5.2" strokeLinecap="round" fill="none" />
            <path d="M70 92 Q68 70 70 52" stroke="#5c3416" strokeWidth="4.6" strokeLinecap="round" fill="none" />

            {/* Rich emerald-to-sunlit-jade multi-tiered crown */}
            <ellipse cx="32" cy="82" rx="29" ry="24" fill="#328045" stroke="#1d4f2a" strokeWidth="1.9" />
            <ellipse cx="108" cy="80" rx="29" ry="24" fill="#38894c" stroke="#1d4f2a" strokeWidth="1.9" />
            <ellipse cx="70" cy="38" rx="39" ry="30" fill="#439c56" stroke="#1d4f2a" strokeWidth="2" />
            <ellipse cx="42" cy="60" rx="26" ry="23" fill="#49a65b" stroke="#215a30" strokeWidth="1.7" />
            <ellipse cx="98" cy="58" rx="26" ry="23" fill="#51b062" stroke="#215a30" strokeWidth="1.7" />
            <ellipse cx="70" cy="80" rx="31" ry="26" fill="#459f57" />
            <ellipse cx="70" cy="46" rx="32" ry="27" fill="#63c26d" />
            <ellipse cx="55" cy="32" rx="19" ry="11" fill="#d3f2a4" fillOpacity="0.6" />
            <ellipse cx="37" cy="53" rx="12" ry="7.5" fill="#c7ec9b" fillOpacity="0.48" />

            {/* Glowing Golden Wonder Fruits */}
            {[
              [38, 72],
              [100, 70],
              [56, 54],
              [82, 46],
              [68, 76],
            ].map(([gx, gy], idx) => (
              <g key={idx}>
                <circle cx={gx} cy={gy} r="5.4" fill="#ffda59" stroke="#ba7b14" strokeWidth="1.4" />
                <circle cx={gx - 1.6} cy={gy - 1.6} r="1.7" fill="#fffbe0" />
              </g>
            ))}

            {/* Crowning Golden Star & Floating Starlight */}
            <path d="M70 2 L73 10 L81 13 L73 16 L70 24 L67 16 L59 13 L67 10 Z" fill="#ffe46e" stroke="#bf8116" strokeWidth="1.2" />
            <path d="M18 40 L20.5 45 L25.5 47.5 L20.5 50 L18 55 L15.5 50 L10.5 47.5 L15.5 45 Z" fill="#ffeca0" />
            <path d="M122 36 L124.5 41 L129.5 43.5 L124.5 46 L122 51 L119.5 46 L114.5 43.5 L119.5 41 Z" fill="#ffeca0" />
          </g>
        </g>
      )

    case 'sunflower-seed':
      return (
        <g>
          {hideBuiltInSoil ? (
            <GroundShadow cx={60} cy={93} rx={18} ry={5.5} />
          ) : (
            <SoilPatch cx={60} cy={95} rx={30} ry={9.5} />
          )}
          <g className="garden-sway" style={{ transformOrigin: '60px 90px' }}>
            {/* Winged Golden Padauk Seed Pod resting cozily in the soil */}
            <ellipse
              cx="60"
              cy="75"
              rx="18"
              ry="15"
              transform="rotate(-12 60 75)"
              fill="#e3b659"
              stroke="#8c5e1c"
              strokeWidth="2"
            />
            <ellipse
              cx="60"
              cy="75"
              rx="10"
              ry="8.5"
              transform="rotate(-12 60 75)"
              fill="#b5742c"
              stroke="#6b3e12"
              strokeWidth="1.7"
            />
            <path d="M54 71 Q60 68 65 72" stroke="#f7dfa0" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <path d="M82 50 L84 55 L89 57 L84 59 L82 64 L80 59 L75 57 L80 55 Z" fill="#ffdf6b" />
            <circle cx="38" cy="62" r="2.8" fill="#ffeca6" />
          </g>
        </g>
      )

    case 'sunflower-sprout':
      return (
        <g>
          {hideBuiltInSoil ? (
            <GroundShadow cx={60} cy={94} rx={20} ry={6} />
          ) : (
            <SoilPatch cx={60} cy={95} rx={31} ry={9.5} />
          )}
          <g className="garden-sway" style={{ transformOrigin: '60px 92px' }}>
            {/* Tender Padauk Tree Sprout with warm woody base & feathered leaflets */}
            <path d="M60 93 Q59 74 60 50" stroke="#4f8f43" strokeWidth="5.4" strokeLinecap="round" fill="none" />
            <path d="M60 93 V80" stroke="#8a5a30" strokeWidth="5.8" strokeLinecap="round" fill="none" />
            <path d="M59 68 C42 66 31 54 37 44 C46 42 57 52 59 68 Z" fill="#63b54e" stroke="#2d6628" strokeWidth="1.9" />
            <path d="M61 62 C78 60 89 48 83 38 C74 36 63 46 61 62 Z" fill="#77c75c" stroke="#2d6628" strokeWidth="1.9" />
            <path d="M60 52 C49 42 54 30 60 35 C66 30 71 42 60 52 Z" fill="#8ad468" stroke="#2d6628" strokeWidth="1.7" />
            <circle cx="76" cy="44" r="2.6" fill="#fff6b8" stroke="#d9a520" strokeWidth="1" />
          </g>
        </g>
      )

    case 'sunflower-stalk':
      return (
        <g>
          {hideBuiltInSoil ? (
            <GroundShadow cx={70} cy={198} rx={26} ry={7.5} />
          ) : (
            <SoilPatch cx={70} cy={198} rx={36} ry={10.5} />
          )}
          <g className="garden-sway" style={{ transformOrigin: '70px 196px' }}>
            {/* Young Padauk Tree Sapling with slender warm trunk & airy green crown */}
            <path
              d="M61 198 C64 188 65 164 66 134 C66.5 114 66 100 65.5 88 H74.5 C74 100 73.5 114 74 134 C75 164 76 188 79 198 Q70 201 61 198 Z"
              fill="#8f5c34"
              stroke="#543318"
              strokeWidth="2.1"
              strokeLinejoin="round"
            />
            <path d="M68 193 V96" stroke="#b88150" strokeWidth="2.1" strokeLinecap="round" fill="none" />
            <path d="M68 130 Q54 116 44 100" stroke="#663d1e" strokeWidth="3.6" strokeLinecap="round" fill="none" />
            <path d="M72 120 Q86 106 96 92" stroke="#663d1e" strokeWidth="3.6" strokeLinecap="round" fill="none" />
            {/* Airy layered Padauk foliage puffs */}
            <ellipse cx="44" cy="96" rx="19" ry="15" fill="#46964a" stroke="#275e2e" strokeWidth="1.7" />
            <ellipse cx="96" cy="90" rx="19" ry="15" fill="#52a654" stroke="#275e2e" strokeWidth="1.7" />
            <ellipse cx="56" cy="76" rx="21" ry="17" fill="#5ab058" stroke="#275e2e" strokeWidth="1.7" />
            <ellipse cx="84" cy="74" rx="20" ry="16" fill="#68be61" stroke="#275e2e" strokeWidth="1.7" />
            <ellipse cx="70" cy="58" rx="24" ry="20" fill="#76cb68" stroke="#275e2e" strokeWidth="1.8" />
            <ellipse cx="62" cy="50" rx="12" ry="7" fill="#d4f2a2" fillOpacity="0.58" />
          </g>
        </g>
      )

    case 'sunflower-bud':
      return (
        <g>
          {hideBuiltInSoil ? (
            <GroundShadow cx={70} cy={198} rx={32} ry={8.2} />
          ) : (
            <SoilPatch cx={70} cy={198} rx={40} ry={11} />
          )}
          <g className="garden-sway" style={{ transformOrigin: '70px 196px' }}>
            {/* Budding Padauk Tree with golden yellow flower buds peeking out */}
            <path
              d="M55 198 C61 188 62 164 63 132 C63.5 108 63 92 61 76 H79 C77 92 76.5 108 77 132 C78 164 79 188 85 198 Q70 202 55 198 Z"
              fill="#8a572f"
              stroke="#523016"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M66 192 V86" stroke="#b57d4c" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            <path d="M65 114 Q48 98 37 84" stroke="#603819" strokeWidth="4.4" strokeLinecap="round" fill="none" />
            <path d="M75 108 Q92 92 103 80" stroke="#603819" strokeWidth="4.3" strokeLinecap="round" fill="none" />
            {/* Lush Padauk canopy */}
            <ellipse cx="38" cy="84" rx="25" ry="21" fill="#3e8a44" stroke="#24572a" strokeWidth="1.8" />
            <ellipse cx="102" cy="82" rx="25" ry="21" fill="#449449" stroke="#24572a" strokeWidth="1.8" />
            <ellipse cx="70" cy="44" rx="34" ry="28" fill="#50a652" stroke="#24572a" strokeWidth="1.9" />
            <ellipse cx="46" cy="66" rx="23" ry="20" fill="#56ad57" stroke="#265d2d" strokeWidth="1.6" />
            <ellipse cx="94" cy="64" rx="23" ry="20" fill="#5eb55e" stroke="#265d2d" strokeWidth="1.6" />
            <ellipse cx="70" cy="80" rx="27" ry="23" fill="#4fa451" />
            <ellipse cx="70" cy="50" rx="28" ry="24" fill="#6fc466" />
            {/* Golden Padauk Blossom Buds forming across the canopy */}
            {[
              [40, 68], [56, 46], [76, 40], [92, 58], [100, 76], [64, 72], [80, 66], [48, 82],
            ].map(([bx, by], idx) => (
              <g key={idx}>
                <circle cx={bx} cy={by} r="4.6" fill="#ffd94a" stroke="#bf8415" strokeWidth="1.2" />
                <circle cx={bx - 1.2} cy={by - 1.2} r="1.4" fill="#fff9d6" />
              </g>
            ))}
            <path d="M108 32 L110 37 L115 39 L110 41 L108 46 L106 41 L101 39 L106 37 Z" fill="#ffe370" />
          </g>
        </g>
      )

    case 'giant-sunflower':
      return (
        <g>
          {hideBuiltInSoil ? (
            <GroundShadow cx={70} cy={200} rx={38} ry={9} />
          ) : (
            <SoilPatch cx={70} cy={200} rx={44} ry={11.5} />
          )}
          <g className="garden-sway" style={{ transformOrigin: '70px 198px' }}>
            {/* Graceful Golden Padauk Tree (ရွှေပိတောက်ပင်ကြီး) in Full Cascading Yellow Bloom */}
            <path
              d="M50 200 C58 188 60 164 61 130 C61.5 106 61 88 59 72 H81 C79 88 78.5 106 79 130 C80 164 82 188 90 200 Q70 204 50 200 Z"
              fill="#85522a"
              stroke="#4d2b12"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path d="M65 194 C66 166 66 130 66 86" stroke="#b37848" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M63 110 Q44 92 30 76" stroke="#5c3416" strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M77 104 Q96 88 110 74" stroke="#5c3416" strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M70 92 Q68 70 70 52" stroke="#5c3416" strokeWidth="4.2" strokeLinecap="round" fill="none" />

            {/* Deep green Padauk leaf base peeking behind golden blooms */}
            <ellipse cx="34" cy="84" rx="28" ry="22" fill="#3a8642" stroke="#225228" strokeWidth="1.8" />
            <ellipse cx="106" cy="82" rx="28" ry="22" fill="#3f8e47" stroke="#225228" strokeWidth="1.8" />
            <ellipse cx="70" cy="40" rx="38" ry="29" fill="#4ba151" stroke="#225228" strokeWidth="1.9" />
            <ellipse cx="44" cy="64" rx="26" ry="22" fill="#52aa56" />
            <ellipse cx="96" cy="62" rx="26" ry="22" fill="#5ab25c" />

            {/* Cascading Golden Padauk Blossom Clusters */}
            <ellipse cx="34" cy="78" rx="23" ry="17" fill="#f5bd2a" stroke="#b87e12" strokeWidth="1.6" />
            <ellipse cx="106" cy="76" rx="23" ry="17" fill="#f7c534" stroke="#b87e12" strokeWidth="1.6" />
            <ellipse cx="70" cy="38" rx="33" ry="24" fill="#ffd23f" stroke="#bd8214" strokeWidth="1.7" />
            <ellipse cx="48" cy="58" rx="24" ry="18" fill="#ffd84d" stroke="#bd8214" strokeWidth="1.4" />
            <ellipse cx="92" cy="56" rx="24" ry="18" fill="#ffdc59" stroke="#bd8214" strokeWidth="1.4" />
            <ellipse cx="70" cy="74" rx="28" ry="19" fill="#f7c534" />
            <ellipse cx="70" cy="44" rx="27" ry="19" fill="#ffe26e" />
            <ellipse cx="58" cy="32" rx="16" ry="9" fill="#fff7ba" fillOpacity="0.72" />
            {/* Dainty golden Padauk flower tufts & falling petals */}
            {[
              [28, 72], [44, 52], [68, 30], [92, 46], [110, 70], [58, 68], [84, 66], [70, 50],
            ].map(([fx, fy], idx) => (
              <g key={idx}>
                <circle cx={fx - 3} cy={fy} r="3.2" fill="#fff199" />
                <circle cx={fx + 3} cy={fy - 1} r="3" fill="#ffcf38" />
                <circle cx={fx} cy={fy + 3} r="2.8" fill="#f5b822" />
              </g>
            ))}
            <ellipse cx="22" cy="112" rx="3.8" ry="2" transform="rotate(-24 22 112)" fill="#ffe066" />
            <ellipse cx="116" cy="108" rx="3.6" ry="1.9" transform="rotate(26 116 108)" fill="#ffeb85" />
            <ellipse cx="44" cy="126" rx="3.2" ry="1.8" transform="rotate(18 44 126)" fill="#ffd84d" />
            {/* Gentle Golden Sparkles */}
            <path d="M18 28 L20.5 33 L25.5 35.5 L20.5 38 L18 43 L15.5 38 L10.5 35.5 L15.5 33 Z" fill="#ffe56e" />
            <path d="M122 26 L124.5 31 L129.5 33.5 L124.5 36 L122 41 L119.5 36 L114.5 33.5 L119.5 31 Z" fill="#ffeca0" />
          </g>
        </g>
      )
  }
}

const MEDIUM_PORTRAIT_KEYS = new Set(['seedling', 'young-plant'])
const TALL_TREE_KEYS = new Set([
  'sapling',
  'small-tree',
  'budding-tree',
  'blossoming-tree',
  'fruiting-tree',
  'growing-tree',
  'special-tree',
  'tree',
  'sunflower-stalk',
  'sunflower-bud',
  'giant-sunflower',
])

export function LearningRewardSvg({
  rewardId,
  type = 'seed',
  hideBuiltInSoil = false,
  className = 'size-full',
}) {
  const isTallTree = TALL_TREE_KEYS.has(rewardId) || TALL_TREE_KEYS.has(type)
  const isMediumPortrait = MEDIUM_PORTRAIT_KEYS.has(rewardId) || MEDIUM_PORTRAIT_KEYS.has(type)
  const viewBox = isTallTree
    ? '0 0 140 210'
    : isMediumPortrait
      ? '0 0 120 150'
      : '0 0 120 112'

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMax meet"
      className={`block shrink-0 overflow-visible ${className}`}
      aria-hidden="true"
    >
      <RewardArtwork
        rewardId={rewardId}
        type={type}
        hideBuiltInSoil={hideBuiltInSoil}
      />
    </svg>
  )
}

export function AnimalCompanionSvg({ companionId = 'fox', mood = 'happy', className = 'size-full' }) {
  if (companionId === 'fox' || companionId === 'owl') {
    const pose =
      mood === 'celebrating'
        ? 'celebrating'
        : mood === 'curious'
          ? 'curious'
          : mood === 'encouraging'
            ? 'encouraging'
            : mood === 'gardening'
              ? 'gardening'
              : 'pointing'
    return <FoxMascot pose={pose} className={className} loading="eager" />
  }

  const animClass = mood === 'celebrating' ? 'fox-celebrate' : 'fox-float'

  switch (companionId) {
    case 'squirrel':
      return (
        <svg viewBox="0 0 120 120" className={`block shrink-0 overflow-visible ${animClass} ${className}`} aria-hidden="true">
          {/* Ground shadow */}
          <ellipse cx="60" cy="106" rx="30" ry="7" fill="#5e3a1a" fillOpacity="0.16" />
          {/* Fluffy curled tail */}
          <path
            d="M74 90 C102 88 111 54 94 36 C82 24 68 34 74 48 C78 57 88 55 86 64 C84 72 76 74 71 76 Z"
            fill="#d97b38"
            stroke="#8a4419"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M84 42 C96 44 99 63 87 76"
            stroke="#f4b172"
            strokeWidth="4.5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Body */}
          <ellipse cx="56" cy="82" rx="22" ry="24" fill="#d97b38" stroke="#8a4419" strokeWidth="2.8" />
          <ellipse cx="53" cy="85" rx="13" ry="16" fill="#ffebd2" />
          {/* Ears */}
          <ellipse cx="42" cy="30" rx="7" ry="12" transform="rotate(-14 42 30)" fill="#d97b38" stroke="#8a4419" strokeWidth="2.6" />
          <ellipse cx="42" cy="31" rx="3.6" ry="6.5" transform="rotate(-14 42 31)" fill="#f8c8a2" />
          <ellipse cx="68" cy="30" rx="7" ry="12" transform="rotate(14 68 30)" fill="#d97b38" stroke="#8a4419" strokeWidth="2.6" />
          <ellipse cx="68" cy="31" rx="3.6" ry="6.5" transform="rotate(14 68 31)" fill="#f8c8a2" />
          {/* Head */}
          <circle cx="55" cy="49" r="22" fill="#e58742" stroke="#8a4419" strokeWidth="2.8" />
          <ellipse cx="55" cy="56" rx="15" ry="11" fill="#ffebd2" />
          {/* Eyes & happy cheeks */}
          <circle cx="46" cy="46" r="3.6" fill="#2c1d14" />
          <circle cx="44.8" cy="44.7" r="1.2" fill="#ffffff" />
          <circle cx="64" cy="46" r="3.6" fill="#2c1d14" />
          <circle cx="62.8" cy="44.7" r="1.2" fill="#ffffff" />
          <ellipse cx="40" cy="53" rx="4.2" ry="2.6" fill="#f7968a" fillOpacity="0.65" />
          <ellipse cx="70" cy="53" rx="4.2" ry="2.6" fill="#f7968a" fillOpacity="0.65" />
          {/* Nose & smile */}
          <ellipse cx="55" cy="52" rx="3.2" ry="2.3" fill="#592c12" />
          <path d="M50 57 Q55 62 60 57" stroke="#592c12" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          {/* Paws holding a tiny sparkle/acorn hint */}
          <ellipse cx="41" cy="79" rx="7" ry="5" transform="rotate(-18 41 79)" fill="#e58742" stroke="#8a4419" strokeWidth="2.2" />
          <ellipse cx="67" cy="79" rx="7" ry="5" transform="rotate(18 67 79)" fill="#e58742" stroke="#8a4419" strokeWidth="2.2" />
          {mood === 'celebrating' && (
            <path d="M22 28 L24.5 34 L30.5 36.5 L24.5 39 L22 45 L19.5 39 L13.5 36.5 L19.5 34 Z" fill="#ffd750" />
          )}
        </svg>
      )

    case 'rabbit':
      return (
        <svg viewBox="0 0 120 120" className={`block shrink-0 overflow-visible ${animClass} ${className}`} aria-hidden="true">
          <ellipse cx="60" cy="107" rx="28" ry="7" fill="#5e3a4c" fillOpacity="0.14" />
          {/* Long bunny ears */}
          <ellipse cx="46" cy="24" rx="8.5" ry="21" transform="rotate(-10 46 24)" fill="#fff8f2" stroke="#9e7f76" strokeWidth="2.6" />
          <ellipse cx="46" cy="25" rx="4.2" ry="13" transform="rotate(-10 46 25)" fill="#ffb8cc" />
          <ellipse cx="74" cy="24" rx="8.5" ry="21" transform="rotate(10 74 24)" fill="#fff8f2" stroke="#9e7f76" strokeWidth="2.6" />
          <ellipse cx="74" cy="25" rx="4.2" ry="13" transform="rotate(10 74 25)" fill="#ffb8cc" />
          {/* Fluffy tail */}
          <circle cx="83" cy="90" r="8.5" fill="#ffffff" stroke="#9e7f76" strokeWidth="2.3" />
          {/* Body */}
          <ellipse cx="60" cy="84" rx="22" ry="23" fill="#fff8f2" stroke="#9e7f76" strokeWidth="2.6" />
          <ellipse cx="60" cy="87" rx="13" ry="15" fill="#ffedf2" />
          {/* Head */}
          <circle cx="60" cy="54" r="22" fill="#fffaf6" stroke="#9e7f76" strokeWidth="2.6" />
          {/* Eyes & rosy cheeks */}
          <circle cx="51" cy="51" r="3.5" fill="#2e2124" />
          <circle cx="49.8" cy="49.8" r="1.2" fill="#ffffff" />
          <circle cx="69" cy="51" r="3.5" fill="#2e2124" />
          <circle cx="67.8" cy="49.8" r="1.2" fill="#ffffff" />
          <ellipse cx="44" cy="58" rx="4.5" ry="2.8" fill="#ff9eb8" fillOpacity="0.65" />
          <ellipse cx="76" cy="58" rx="4.5" ry="2.8" fill="#ff9eb8" fillOpacity="0.65" />
          {/* Nose & happy smile */}
          <path d="M57 56 L63 56 L60 60 Z" fill="#f07e9e" />
          <path d="M54 62 Q60 67 66 62" stroke="#785852" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          {/* Paws */}
          <ellipse cx="46" cy="82" rx="6.5" ry="5" transform="rotate(-15 46 82)" fill="#fffaf6" stroke="#9e7f76" strokeWidth="2.2" />
          <ellipse cx="74" cy="82" rx="6.5" ry="5" transform="rotate(15 74 82)" fill="#fffaf6" stroke="#9e7f76" strokeWidth="2.2" />
          {/* Little pink flower tucked near ear */}
          <circle cx="82" cy="40" r="5" fill="#ff94b8" stroke="#c94f7b" strokeWidth="1.5" />
          <circle cx="82" cy="40" r="2" fill="#ffe169" />
        </svg>
      )

    case 'bird':
    default:
      return (
        <svg viewBox="0 0 120 120" className={`block shrink-0 overflow-visible ${animClass} ${className}`} aria-hidden="true">
          <ellipse cx="60" cy="105" rx="25" ry="6.5" fill="#1e4b66" fillOpacity="0.16" />
          {/* Little feet */}
          <path d="M52 94 V103 M48 103 H56 M68 94 V103 M64 103 H72" stroke="#d98a2b" strokeWidth="3" strokeLinecap="round" />
          {/* Tail feathers */}
          <path d="M84 72 L106 60 L102 74 L108 80 L84 82 Z" fill="#2d84b5" stroke="#1b567a" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Plump songbird body */}
          <ellipse cx="58" cy="68" rx="29" ry="26" fill="#46a8dc" stroke="#1d5f87" strokeWidth="2.8" />
          <ellipse cx="52" cy="74" rx="18" ry="16" fill="#e6f7ff" />
          {/* Crest tuft */}
          <path d="M52 42 Q50 30 58 34 Q61 27 65 36 Q71 33 68 43" fill="#46a8dc" stroke="#1d5f87" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Wing */}
          <path
            d="M62 59 C80 56 88 73 75 83 C66 88 57 79 62 59 Z"
            fill="#2d84b5"
            stroke="#1b567a"
            strokeWidth="2.4"
          />
          {/* Eyes & cheeks */}
          <circle cx="44" cy="58" r="3.7" fill="#182836" />
          <circle cx="42.8" cy="56.8" r="1.2" fill="#ffffff" />
          <circle cx="62" cy="58" r="3.7" fill="#182836" />
          <circle cx="60.8" cy="56.8" r="1.2" fill="#ffffff" />
          <ellipse cx="38" cy="64" rx="4.2" ry="2.6" fill="#ff9eb0" fillOpacity="0.65" />
          <ellipse cx="68" cy="64" rx="4.2" ry="2.6" fill="#ff9eb0" fillOpacity="0.65" />
          {/* Cute golden beak */}
          <path d="M49 62 L57 62 L53 69 Z" fill="#ffb838" stroke="#c27410" strokeWidth="2" strokeLinejoin="round" />
          {/* Cheerful music note */}
          <path d="M90 36 V22 L100 19 V32" stroke="#f0a624" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx="87.5" cy="36.5" r="3.2" fill="#f0a624" />
          <circle cx="97.5" cy="32.5" r="3.2" fill="#f0a624" />
        </svg>
      )
  }
}

export function GardenRewardVisual({
  reward,
  rewardId,
  type,
  className = 'size-full',
  showGroundShadow = false,
  hideBuiltInSoil = false,
}) {
  const [imgFailed, setImgFailed] = useState(false)
  const resolvedId = reward?.id || rewardId
  const resolvedType = reward?.type || type
  const imgSrc = !imgFailed
    ? resolveGardenRewardSrc(reward || { id: resolvedId, type: resolvedType })
    : null

  if (imgSrc) {
    return (
      <span className={`relative block ${className}`}>
        {showGroundShadow && (
          <span
            className="pointer-events-none absolute right-[16%] bottom-[3%] left-[16%] h-[12%] rounded-full bg-[#1b3a24]/28 blur-[4px] dark:bg-black/45"
            aria-hidden="true"
          />
        )}
        <img
          src={imgSrc}
          alt=""
          aria-hidden="true"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="relative z-[1] block size-full object-contain object-bottom select-none transition-[filter] duration-300 dark:brightness-90"
        />
      </span>
    )
  }

  return (
    <LearningRewardSvg
      rewardId={resolvedId}
      type={resolvedType}
      hideBuiltInSoil={hideBuiltInSoil}
      className={className}
    />
  )
}

export function GardenSoilPatch2D({ isEmpty = false, className = 'size-full' }) {
  const [imgFailed, setImgFailed] = useState(false)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const soilGradId = `garden-soil-grad-${uid}`
  const imgSrc = !imgFailed ? resolveGardenSoilSrc() : null

  if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        onError={() => setImgFailed(true)}
        className={`pointer-events-none block size-full object-contain select-none transition-[filter] duration-300 dark:brightness-85 ${className}`}
      />
    )
  }

  return (
    <svg
      viewBox="0 0 260 108"
      className={`pointer-events-none block overflow-visible select-none transition-[filter] duration-300 dark:brightness-80 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={soilGradId} cx="46%" cy="38%" r="60%">
          <stop offset="0%" stopColor="#b97b45" />
          <stop offset="58%" stopColor="#945b2d" />
          <stop offset="100%" stopColor="#6c3f1c" />
        </radialGradient>
      </defs>

      {/* Soft grass contact shadow under soil bed */}
      <ellipse cx="130" cy="70" rx="116" ry="30" fill="#2d631e" fillOpacity="0.28" />

      {/* Outer rich earthy border */}
      <ellipse
        cx="130"
        cy="63"
        rx="110"
        ry="28"
        fill="#6b3e1b"
        stroke="#4f2c11"
        strokeWidth="2.4"
      />

      {/* Main soft oval soil mound */}
      <ellipse cx="130" cy="59" rx="104" ry="25" fill={`url(#${soilGradId})`} />

      {/* Sunlit inner raised earth ridge */}
      <ellipse cx="126" cy="54" rx="74" ry="15" fill="#c78a52" fillOpacity="0.45" />

      {/* Subtle planting dimple in the center when empty, inviting a seed */}
      {isEmpty && (
        <g>
          <ellipse cx="130" cy="57" rx="28" ry="8.5" fill="#5b3314" fillOpacity="0.52" />
          <ellipse
            cx="130"
            cy="56"
            rx="24"
            ry="6.5"
            fill="none"
            stroke="#d9a46c"
            strokeOpacity="0.45"
            strokeWidth="1.6"
            strokeDasharray="5 5"
          />
        </g>
      )}

      {/* Earth crumbs & tiny stones for cozy texture */}
      <ellipse cx="66" cy="58" rx="6.5" ry="3.2" fill="#633818" fillOpacity="0.55" />
      <ellipse cx="89" cy="69" rx="5" ry="2.6" fill="#593215" fillOpacity="0.5" />
      <ellipse cx="176" cy="67" rx="7" ry="3.2" fill="#5e3617" fillOpacity="0.5" />
      <ellipse cx="198" cy="56" rx="5.5" ry="2.8" fill="#683c1a" fillOpacity="0.55" />
      <ellipse cx="104" cy="46" rx="4.2" ry="2.2" fill="#d9a168" fillOpacity="0.55" />
      <ellipse cx="164" cy="48" rx="4.5" ry="2.2" fill="#d9a168" fillOpacity="0.5" />
      <ellipse cx="52" cy="67" rx="6" ry="3.5" fill="#b4a792" stroke="#6f6351" strokeWidth="1.3" />
      <ellipse cx="209" cy="65" rx="5" ry="3" fill="#c2b59f" stroke="#756854" strokeWidth="1.2" />

      {/* Painterly grass tufts hugging the soil rim so it blends naturally into the meadow */}
      <g fill="#5ea849" stroke="#356e28" strokeWidth="1.6" strokeLinejoin="round">
        {/* Left rim grass */}
        <path d="M23 64 Q16 49 26 53 Q27 42 35 55 Q41 47 41 64 Z" />
        {/* Back-left rim grass */}
        <path d="M62 39 Q60 28 68 35 Q73 25 77 37 Q83 31 82 40 Z" />
        {/* Back-right rim grass */}
        <path d="M180 39 Q179 29 187 35 Q192 26 196 38 Q202 32 200 41 Z" />
        {/* Right rim grass */}
        <path d="M219 64 Q220 48 228 55 Q234 43 237 54 Q245 50 238 64 Z" />
        {/* Front subtle blades */}
        <path d="M98 86 Q95 76 102 81 Q106 74 109 86 Z" />
        <path d="M158 86 Q156 76 163 81 Q167 74 170 86 Z" />
      </g>
    </svg>
  )
}

export function GardenCompanionVisual({
  companion,
  companionId,
  mood = 'happy',
  className = 'size-full',
  showGroundShadow = false,
}) {
  const [imgFailed, setImgFailed] = useState(false)
  const resolvedId = companion?.id || companionId
  const imgSrc = !imgFailed
    ? resolveGardenCompanionSrc(companion || { id: resolvedId })
    : null

  if (imgSrc) {
    return (
      <span className={`relative block ${className}`}>
        {showGroundShadow && (
          <span
            className="pointer-events-none absolute right-[18%] bottom-[3%] left-[18%] h-[11%] rounded-full bg-[#1b3a24]/28 blur-[4px] dark:bg-black/45"
            aria-hidden="true"
          />
        )}
        <img
          src={imgSrc}
          alt=""
          aria-hidden="true"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="relative z-[1] block size-full object-contain object-bottom select-none transition-[filter] duration-300 dark:brightness-90"
        />
      </span>
    )
  }

  return (
    <AnimalCompanionSvg
      companionId={resolvedId}
      mood={mood}
      className={className}
    />
  )
}

export function FlatMeadowBackdrop2D({
  language = 'en',
  stageNumber = 0,
  allowTallFrame = false,
  tappedProp = null,
  className = 'size-full',
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const skyLightId = `garden2d-sky-light-${uid}`
  const skyWarmId = `garden2d-sky-warm-${uid}`
  const skyDarkId = `garden2d-sky-dark-${uid}`
  const skyTopLightId = `garden2d-sky-top-light-${uid}`
  const skyTopWarmId = `garden2d-sky-top-warm-${uid}`
  const skyTopDarkId = `garden2d-sky-top-dark-${uid}`
  const groundLightId = `garden2d-ground-light-${uid}`
  const groundWarmId = `garden2d-ground-warm-${uid}`
  const groundDarkId = `garden2d-ground-dark-${uid}`
  const sunGlowId = `garden2d-sun-glow-${uid}`
  const sunRayId = `garden2d-sun-ray-${uid}`
  const signWoodId = `garden2d-sign-wood-${uid}`
  const signWoodDarkId = `garden2d-sign-wood-dark-${uid}`
  const picketLightId = `garden2d-picket-light-${uid}`
  const picketWarmId = `garden2d-picket-warm-${uid}`
  const picketDarkId = `garden2d-picket-dark-${uid}`

  const picketXs = Array.from({ length: 22 }, (_, i) => i * 76 + 8)
  const earlyMeadowFlowers = [
    { x: 185, y: 446, c: '#fff8dc' },
    { x: 642, y: 444, c: '#fff6c4' },
    { x: 1095, y: 446, c: '#ffe3ec' },
    { x: 1245, y: 452, c: '#fff6c4' },
    { x: 1412, y: 448, c: '#ffffff' },
  ]
  const lushMeadowFlowers = [
    { x: 312, y: 454, c: '#ffd9e6' },
    { x: 785, y: 452, c: '#ffffff' },
    { x: 1510, y: 458, c: '#ffd9e6' },
    { x: 205, y: 745, c: '#fff9df' },
    { x: 232, y: 760, c: '#ffd9e6' },
    { x: 1365, y: 748, c: '#fff6c4' },
    { x: 1392, y: 764, c: '#ffffff' },
    { x: 685, y: 792, c: '#fff8dc' },
    { x: 1120, y: 795, c: '#ffe3ec' },
  ]
  const stage = Number(stageNumber) || 0
  const tappedId = tappedProp?.id || null
  const tappedNonce = tappedProp?.nonce || 0
  const fenceTulips = [
    { x: 64, y: 446, c: '#f2727d', s: 1.0 },
    { x: 96, y: 452, c: '#f7c948', s: 0.92 },
    { x: 178, y: 456, c: '#f69eb4', s: 0.96 },
    { x: 256, y: 454, c: '#c7a4f2', s: 0.9 },
    { x: 382, y: 458, c: '#f7c948', s: 0.94 },
    { x: 438, y: 452, c: '#f2727d', s: 0.98 },
    { x: 582, y: 448, c: '#f69eb4', s: 1.0 },
    { x: 626, y: 454, c: '#f7c948', s: 0.92 },
    { x: 678, y: 450, c: '#c7a4f2', s: 0.95 },
    { x: 1172, y: 450, c: '#f2727d', s: 0.96 },
    { x: 1218, y: 456, c: '#f7c948', s: 1.0 },
    { x: 1272, y: 448, c: '#f69eb4', s: 0.92 },
    { x: 1418, y: 452, c: '#c7a4f2', s: 0.96 },
    { x: 1468, y: 448, c: '#f2727d', s: 1.0 },
    { x: 1524, y: 454, c: '#f7c948', s: 0.94 },
  ]
  // Cleanly spaced grass tufts avoiding all flowers, bushes, bench, soil beds, and critters
  const grassTufts = [
    { x: 96, y: 696, s: 1.0, d: '0s' },
    { x: 245, y: 718, s: 0.94, d: '-1.1s' },
    { x: 545, y: 670, s: 0.9, d: '-2.3s' },
    { x: 520, y: 842, s: 1.04, d: '-0.6s' },
    { x: 735, y: 542, s: 0.84, d: '-1.7s' },
    { x: 1068, y: 654, s: 0.94, d: '-2.8s' },
    { x: 1185, y: 846, s: 1.06, d: '-0.9s' },
    { x: 1320, y: 548, s: 0.84, d: '-2.1s' },
    { x: 1525, y: 696, s: 1.02, d: '-1.5s' },
  ]
  const signLabel = language === 'my' ? 'ဥယျာဉ်' : 'Oo Yin'
  const nightSkyStars = [
    { x: 64, y: 46, r: 2.2, c: '#eef5ff', t: true, d: '0s' },
    { x: 118, y: 92, r: 1.5, c: '#c9e0ff', t: false },
    { x: 162, y: 58, r: 2.6, c: '#ffeaa8', t: true, d: '-1.4s' },
    { x: 214, y: 122, r: 1.8, c: '#ffffff', t: false },
    { x: 268, y: 74, r: 2.3, c: '#eef5ff', t: true, d: '-2.6s' },
    { x: 324, y: 42, r: 1.6, c: '#c9e0ff', t: false },
    { x: 356, y: 108, r: 2.5, c: '#ffeaa8', t: true, d: '-0.8s' },
    { x: 428, y: 66, r: 1.9, c: '#ffffff', t: false },
    { x: 472, y: 146, r: 1.6, c: '#c9e0ff', t: false },
    { x: 518, y: 52, r: 2.4, c: '#eef5ff', t: true, d: '-3.1s' },
    { x: 576, y: 118, r: 1.7, c: '#ffffff', t: false },
    { x: 632, y: 78, r: 2.8, c: '#ffeaa8', t: true, d: '-1.9s' },
    { x: 688, y: 168, r: 1.5, c: '#c9e0ff', t: false },
    { x: 742, y: 48, r: 2.1, c: '#ffffff', t: true, d: '-0.5s' },
    { x: 794, y: 132, r: 1.8, c: '#eef5ff', t: false },
    { x: 846, y: 84, r: 2.5, c: '#ffeaa8', t: true, d: '-2.2s' },
    { x: 904, y: 42, r: 1.6, c: '#c9e0ff', t: false },
    { x: 952, y: 148, r: 2.0, c: '#ffffff', t: true, d: '-1.1s' },
    { x: 1018, y: 72, r: 2.6, c: '#eef5ff', t: true, d: '-3.4s' },
    { x: 1072, y: 124, r: 1.7, c: '#ffeaa8', t: false },
    { x: 1126, y: 56, r: 2.2, c: '#ffffff', t: true, d: '-0.9s' },
    { x: 1184, y: 162, r: 1.6, c: '#c9e0ff', t: false },
    { x: 1228, y: 92, r: 2.4, c: '#ffeaa8', t: true, d: '-2.7s' },
    { x: 1286, y: 46, r: 1.8, c: '#eef5ff', t: false },
    { x: 1468, y: 64, r: 2.5, c: '#ffeaa8', t: true, d: '-1.6s' },
    { x: 1528, y: 112, r: 1.9, c: '#ffffff', t: false },
    { x: 1564, y: 44, r: 2.2, c: '#c9e0ff', t: true, d: '-2.9s' },
    { x: 1492, y: 186, r: 1.6, c: '#eef5ff', t: false },
    { x: 642, y: 238, r: 1.6, c: '#c9e0ff', t: false },
    { x: 884, y: 218, r: 1.9, c: '#ffeaa8', t: true, d: '-1.7s' },
    { x: 1094, y: 232, r: 1.6, c: '#eef5ff', t: false },
    { x: 1296, y: 204, r: 1.8, c: '#ffffff', t: false },
  ]
  const nightHighStars = [
    { x: 96, y: -230, r: 2.1, c: '#eef5ff' },
    { x: 240, y: -150, r: 2.6, c: '#ffeaa8' },
    { x: 410, y: -260, r: 1.8, c: '#c9e0ff' },
    { x: 580, y: -110, r: 2.2, c: '#ffffff' },
    { x: 760, y: -210, r: 2.7, c: '#ffeaa8' },
    { x: 940, y: -140, r: 1.9, c: '#eef5ff' },
    { x: 1120, y: -245, r: 2.3, c: '#c9e0ff' },
    { x: 1310, y: -165, r: 2.5, c: '#ffeaa8' },
    { x: 1490, y: -220, r: 2.0, c: '#ffffff' },
  ]
  const nightPineTrees = [
    { x: 35, y: 372, h: 68, w: 32 },
    { x: 78, y: 382, h: 58, w: 28 },
    { x: 122, y: 368, h: 74, w: 34 },
    { x: 568, y: 378, h: 64, w: 30 },
    { x: 614, y: 360, h: 84, w: 36 },
    { x: 662, y: 374, h: 68, w: 32 },
    { x: 710, y: 384, h: 56, w: 26 },
    { x: 762, y: 368, h: 74, w: 34 },
    { x: 816, y: 380, h: 62, w: 28 },
    { x: 1032, y: 378, h: 64, w: 30 },
    { x: 1080, y: 358, h: 86, w: 38 },
    { x: 1132, y: 372, h: 70, w: 32 },
    { x: 1184, y: 382, h: 60, w: 28 },
    { x: 1240, y: 366, h: 76, w: 34 },
    { x: 1456, y: 374, h: 68, w: 32 },
    { x: 1506, y: 356, h: 88, w: 38 },
    { x: 1558, y: 368, h: 74, w: 34 },
  ]
  const nightHillLights = [
    { x: 640, y: 334, r: 2.6 },
    { x: 652, y: 338, r: 2.0 },
    { x: 1098, y: 326, r: 2.8 },
    { x: 1112, y: 330, r: 2.1 },
    { x: 1126, y: 328, r: 2.3 },
    { x: 1478, y: 332, r: 2.5 },
    { x: 1492, y: 336, r: 2.0 },
  ]

  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio={allowTallFrame ? 'xMidYMax meet' : 'xMidYMid slice'}
      className={`pointer-events-none block select-none ${allowTallFrame ? 'overflow-visible' : ''} ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={skyTopLightId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c2dff2" />
          <stop offset="100%" stopColor="#d8ebf8" />
        </linearGradient>
        <linearGradient id={skyTopWarmId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8d6b8" />
          <stop offset="100%" stopColor="#f0e2ca" />
        </linearGradient>
        <linearGradient id={skyTopDarkId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#040714" />
          <stop offset="100%" stopColor="#090f26" />
        </linearGradient>
        <linearGradient id={skyLightId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d8ebf8" />
          <stop offset="46%" stopColor="#e8f4fb" />
          <stop offset="82%" stopColor="#f2f9f7" />
          <stop offset="100%" stopColor="#f9faf0" />
        </linearGradient>
        <linearGradient id={skyWarmId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f0e2ca" />
          <stop offset="48%" stopColor="#f5ebd8" />
          <stop offset="84%" stopColor="#f8f1e4" />
          <stop offset="100%" stopColor="#fbf6ec" />
        </linearGradient>
        <linearGradient id={skyDarkId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#090f26" />
          <stop offset="48%" stopColor="#141d42" />
          <stop offset="82%" stopColor="#202552" />
          <stop offset="100%" stopColor="#2a2b59" />
        </linearGradient>
        <linearGradient id={groundLightId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c7e1b0" />
          <stop offset="45%" stopColor="#b3d39a" />
          <stop offset="100%" stopColor="#98bf80" />
        </linearGradient>
        <linearGradient id={groundWarmId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cfd7a8" />
          <stop offset="46%" stopColor="#bcc893" />
          <stop offset="100%" stopColor="#a3b27a" />
        </linearGradient>
        <linearGradient id={groundDarkId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#173234" />
          <stop offset="48%" stopColor="#11262a" />
          <stop offset="100%" stopColor="#09181d" />
        </linearGradient>
        <radialGradient id={sunGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbe0" stopOpacity="0.96" />
          <stop offset="42%" stopColor="#ffe89c" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ffe89c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={sunRayId} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff8d6" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#fff8d6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={picketLightId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#f6e7cc" />
          <stop offset="58%" stopColor="#e8d1ac" />
          <stop offset="100%" stopColor="#d6b88b" />
        </linearGradient>
        <linearGradient id={picketWarmId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#f0e1c6" />
          <stop offset="58%" stopColor="#dfcaa5" />
          <stop offset="100%" stopColor="#cab085" />
        </linearGradient>
        <linearGradient id={picketDarkId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#634b36" />
          <stop offset="60%" stopColor="#4f3b2a" />
          <stop offset="100%" stopColor="#3c2c1e" />
        </linearGradient>
        <linearGradient id={signWoodId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#eec687" />
          <stop offset="52%" stopColor="#d89e56" />
          <stop offset="100%" stopColor="#b97b38" />
        </linearGradient>
        <linearGradient id={signWoodDarkId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6b4d33" />
          <stop offset="55%" stopColor="#523924" />
          <stop offset="100%" stopColor="#3d2919" />
        </linearGradient>
      </defs>

      {/* Extended Zenith Sky for taller 4:3 phone framing (clipped cleanly on 16:9 desktop) */}
      {allowTallFrame && (
        <g>
          <rect x="0" y="-360" width="1600" height="364" fill={`url(#${skyTopLightId})`} className="warm:hidden dark:hidden" />
          <rect x="0" y="-360" width="1600" height="364" fill={`url(#${skyTopWarmId})`} className="hidden warm:block dark:hidden" />
          <rect x="0" y="-360" width="1600" height="364" fill={`url(#${skyTopDarkId})`} className="hidden dark:block" />
          {/* Soft high-altitude storybook clouds visible in tall phone sky (Day/Warm only) */}
          <g className="garden-cloud-mid fill-white/75 warm:fill-[#fff2d6]/72 dark:hidden">
            <path d="M180 -128 C180 -164 232 -180 274 -162 C298 -196 364 -198 394 -166 C434 -176 476 -152 476 -124 Z" />
            <path d="M980 -170 C980 -202 1028 -216 1066 -200 C1088 -230 1148 -232 1176 -204 C1212 -212 1248 -190 1248 -166 Z" />
          </g>
          {/* High-altitude zenith stars visible in tall phone sky (Night only) */}
          <g className="hidden dark:block">
            {nightHighStars.map((st, idx) => (
              <circle
                key={`high-star-${idx}`}
                cx={st.x}
                cy={st.y}
                r={st.r}
                fill={st.c}
                fillOpacity="0.88"
              />
            ))}
          </g>
        </g>
      )}

      {/* Atmospheric Painterly Sky (~top 48%) */}
      <rect width="1600" height="450" fill={`url(#${skyLightId})`} className="warm:hidden dark:hidden" />
      <rect width="1600" height="450" fill={`url(#${skyWarmId})`} className="hidden warm:block dark:hidden" />
      <rect width="1600" height="450" fill={`url(#${skyDarkId})`} className="hidden dark:block" />

      {/* Warm Sun + Progressive Diagonal Sunbeams (Light & Warm) */}
      <g className="dark:hidden">
        <g
          className="transition-opacity duration-700"
          style={{ opacity: stage >= 9 ? 1 : stage >= 5 ? 0.62 : 0.32 }}
        >
          <polygon points="1390,90 1560,180 1120,660 880,580" fill={`url(#${sunRayId})`} />
          <polygon points="1340,70 1440,120 820,560 660,500" fill={`url(#${sunRayId})`} opacity="0.68" />
          {stage >= 9 && (
            <polygon points="1420,115 1595,245 1290,740 1050,670" fill={`url(#${sunRayId})`} opacity="0.58" />
          )}
        </g>
        <g
          key={tappedId === 'sun-moon' ? `sun-${tappedNonce}` : 'sun-idle'}
          className={tappedId === 'sun-moon' ? 'garden-hop' : ''}
          style={{ transformOrigin: '1375px 112px' }}
        >
          <g className="garden-sun-rays" style={{ transformOrigin: '1375px 112px' }}>
            {Array.from({ length: 12 }, (_, idx) => (
              <line
                key={idx}
                x1="1375"
                y1="52"
                x2="1375"
                y2="34"
                stroke="#fff7cc"
                strokeWidth="4"
                strokeLinecap="round"
                strokeOpacity="0.65"
                transform={`rotate(${idx * 30} 1375 112)`}
              />
            ))}
          </g>
          <circle cx="1375" cy="112" r="40" className="fill-[#fff6c7] warm:fill-[#f7dc96]" />
        </g>
      </g>

      {/* Distant Gliding Birds in Sky (Stages 7–10, Light & Warm) */}
      <g
        className="garden-bird-glide transition-opacity duration-700 dark:hidden"
        style={{ opacity: stage >= 7 ? 0.72 : 0 }}
      >
        <path
          d="M665 138 Q675 128 685 138 Q695 128 705 138"
          className="stroke-[#4b7da0] warm:stroke-[#8b633c]"
          strokeWidth="2.6"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M726 116 Q734 108 742 116 Q750 108 758 116"
          className="stroke-[#4b7da0]/85 warm:stroke-[#8b633c]/85"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      </g>

      {/* Enchanted Midnight Night Sky: Crisp Crescent Moon (no halo circle), Starfield, Constellation, Shooting Star & Stage 10+ Aurora */}
      <g className="hidden dark:block">
        {/* Stage 10+: Soft Flowing Midnight Aurora Ribbons (replaces daytime rainbow at night) */}
        <g
          className="garden-aurora-drift transition-opacity duration-1000"
          style={{ opacity: stage >= 10 ? 1 : 0 }}
        >
          <path
            d="M120 265 C340 165 560 240 820 155 C1060 78 1280 185 1510 118 L1510 175 C1280 240 1050 142 820 218 C560 302 340 228 120 315 Z"
            fill="#4be3b5"
            fillOpacity="0.14"
          />
          <path
            d="M210 215 C460 122 690 210 960 124 C1180 56 1350 142 1540 94 L1540 144 C1350 192 1170 114 960 178 C690 264 460 178 210 262 Z"
            fill="#9e87f5"
            fillOpacity="0.14"
          />
          <path
            d="M360 250 C590 170 840 232 1120 148 C1260 108 1390 156 1500 132 L1500 166 C1385 190 1255 148 1120 186 C840 268 590 208 360 286 Z"
            fill="#66d9ef"
            fillOpacity="0.11"
          />
        </g>

        {/* Delicate Upper-Left Storybook Constellation */}
        <g stroke="#b8d0ff" strokeOpacity="0.22" strokeWidth="1.4" strokeDasharray="4 4" fill="none">
          <polyline points="162,58 214,122 268,74 356,108 428,66" />
        </g>

        {/* Rich Multi-Size Starfield */}
        {nightSkyStars.map((st, idx) => (
          <circle
            key={`nstar-${idx}`}
            cx={st.x}
            cy={st.y}
            r={st.r}
            fill={st.c}
            className={st.t ? 'banner-twinkle' : ''}
            style={st.t ? { '--banner-dur': '3.8s', '--banner-delay': st.d } : undefined}
          />
        ))}

        {/* Crisp 4-Point Twinkling Storybook Star Sparkles */}
        {[
          { x: 268, y: 74, s: 1.0, d: '-0.4s', c: '#fff4c2' },
          { x: 632, y: 78, s: 1.15, d: '-1.8s', c: '#ffe899' },
          { x: 1018, y: 72, s: 1.05, d: '-2.6s', c: '#eef5ff' },
          { x: 1228, y: 92, s: 0.9, d: '-1.1s', c: '#ffe899' },
          { x: 1468, y: 64, s: 1.0, d: '-3.0s', c: '#fff4c2' },
          { x: 428, y: 174, s: 0.85, d: '-2.1s', c: '#c8e0ff' },
        ].map((sp, idx) => (
          <path
            key={`nspark-${idx}`}
            d="M0 -11 L2.4 -2.4 L11 0 L2.4 2.4 L0 11 L-2.4 2.4 L-11 0 L-2.4 -2.4 Z"
            transform={`translate(${sp.x} ${sp.y}) scale(${sp.s})`}
            fill={sp.c}
            className="banner-twinkle"
            style={{ '--banner-dur': '4.2s', '--banner-delay': sp.d }}
          />
        ))}

        {/* Gentle Shooting Star gliding across the Midnight Sky */}
        <g className="garden-shooting-star">
          <line
            x1="760"
            y1="56"
            x2="652"
            y2="112"
            stroke="#fff7d6"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeOpacity="0.82"
          />
          <line
            x1="760"
            y1="56"
            x2="690"
            y2="92"
            stroke="#ffffff"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="652" cy="112" r="3.4" fill="#fffbe0" />
        </g>

        {/* Clean Crisp Sculpted Crescent Moon (No circular halo ring) */}
        <g
          key={tappedId === 'sun-moon' ? `moon-${tappedNonce}` : 'moon-idle'}
          className={tappedId === 'sun-moon' ? 'garden-hop' : ''}
          style={{ transformOrigin: '1384px 108px' }}
        >
          <path
            d="M1392 70 A40 40 0 1 0 1418 142 A31 31 0 1 1 1392 70 Z"
            fill="#fceba8"
          />
        </g>
      </g>

      {/* Painterly Billowing Cumulus Clouds (Light & Warm only — clear starry sky at night) */}
      <g
        key={tappedId === 'cloud-left' ? `cloud-left-${tappedNonce}` : 'cloud-left-idle'}
        className={`dark:hidden ${tappedId === 'cloud-left' ? 'garden-hop' : ''}`}
        style={{ transformOrigin: '202px 140px' }}
      >
        <g className="garden-cloud-slow">
          <path
            d="M42 162 C42 126 74 102 112 106 C132 54 206 46 246 88 C278 78 318 98 322 132 C346 134 362 150 362 168 C362 184 348 194 330 194 H68 C52 194 42 180 42 162 Z"
            className="fill-[#ffffff]/90 warm:fill-[#fffbf2]/86"
          />
          <path
            d="M58 176 C108 164 256 164 344 178 C338 189 326 194 312 194 H76 C66 194 61 187 58 176 Z"
            className="fill-[#dceef8]/60 warm:fill-[#efe0c4]/52"
          />
        </g>
      </g>

      <g
        key={tappedId === 'cloud-mid' ? `cloud-mid-${tappedNonce}` : 'cloud-mid-idle'}
        className={`dark:hidden ${tappedId === 'cloud-mid' ? 'garden-hop' : ''}`}
        style={{ transformOrigin: '918px 175px' }}
      >
        <g className="garden-cloud-mid">
          <path
            d="M798 188 C798 164 820 148 846 152 C864 114 920 108 952 140 C978 134 1006 148 1012 172 C1028 174 1038 186 1038 200 C1038 212 1028 220 1014 220 H816 C804 220 798 208 798 188 Z"
            className="fill-[#ffffff]/88 warm:fill-[#fffbf2]/84"
          />
          <path
            d="M812 206 C868 196 966 196 1024 206 C1020 216 1010 220 998 220 H826 C818 220 814 215 812 206 Z"
            className="fill-[#dceef8]/55 warm:fill-[#efe0c4]/48"
          />
          <path
            d="M538 272 C538 258 552 248 568 250 C580 232 612 228 630 246 C646 244 660 254 662 266 C672 268 678 276 678 284 C678 290 672 294 664 294 H550 C542 294 538 286 538 272 Z"
            className="fill-[#ffffff]/78 warm:fill-[#fffbf2]/74"
          />
        </g>
      </g>

      <g className="garden-cloud-slow dark:hidden" style={{ animationDelay: '-8s' }}>
        <path
          d="M1236 164 C1236 138 1262 118 1292 122 C1312 78 1378 72 1414 110 C1442 104 1474 120 1478 148 C1496 150 1508 162 1508 176 C1508 188 1496 196 1482 196 H1254 C1242 196 1236 184 1236 164 Z"
          className="fill-[#ffffff]/84 warm:fill-[#fffbf2]/80"
        />
        <path
          d="M1252 182 C1308 172 1418 172 1492 182 C1488 192 1478 196 1466 196 H1266 C1258 196 1254 190 1252 182 Z"
          className="fill-[#dceef8]/50 warm:fill-[#efe0c4]/46"
        />
      </g>

      {/* Stage 10: Soft Pastel Storybook Rainbow Arc emerging behind the Distant Mountains (Light & Warm only) */}
      <g
        className="transition-opacity duration-1000 dark:hidden"
        style={{ opacity: stage >= 10 ? 1 : 0 }}
      >
        <g className="opacity-42 warm:opacity-34" fill="none" strokeLinecap="round">
          <path d="M180 390 A640 330 0 0 1 1460 390" stroke="#f28482" strokeWidth="15" />
          <path d="M196 390 A624 316 0 0 1 1444 390" stroke="#f6bd60" strokeWidth="15" />
          <path d="M212 390 A608 302 0 0 1 1428 390" stroke="#f7e386" strokeWidth="15" />
          <path d="M228 390 A592 288 0 0 1 1412 390" stroke="#84d29a" strokeWidth="15" />
          <path d="M244 390 A576 274 0 0 1 1396 390" stroke="#7fc5f2" strokeWidth="15" />
          <path d="M260 390 A560 260 0 0 1 1380 390" stroke="#b6a0ec" strokeWidth="14" />
        </g>
      </g>

      {/* Daytime Distant Mountains & Rolling Sunlit Hills (Light & Warm) */}
      <g className="dark:hidden">
        {/* Layer 1: Misty Distant Mountain Ridge (Atmospheric Depth) */}
        <path
          d="M0 364 Q190 278 410 326 T890 302 T1340 318 T1600 288 V440 H0 Z"
          className="fill-[#cde2e4]/65 warm:fill-[#e2d6c1]/65"
        />

        {/* Layer 2: Sunlit Rolling Mid-Hills & Distant Woodland Silhouette */}
        <path
          d="M0 388 Q260 322 560 356 T1160 338 T1600 364 V445 H0 Z"
          className="fill-[#b6d5b1] warm:fill-[#cbd0a5]"
        />
        {/* Soft distant tree-line domes along the far hill */}
        <g className="fill-[#a2c79d]/65 warm:fill-[#bac295]/65">
          {[610, 650, 695, 748, 1085, 1130, 1180, 1235, 1460, 1515, 1565].map((tx, idx) => (
            <circle key={idx} cx={tx} cy={342 + (idx % 3) * 8} r={22 + (idx % 4) * 6} />
          ))}
        </g>

        {/* Layer 3: Near Meadow Ridge behind Fence */}
        <path
          d="M0 404 Q400 374 820 390 T1600 382 V450 H0 Z"
          className="fill-[#a9ce9d] warm:fill-[#bec899]"
        />
      </g>

      {/* Distinct Night Landscape Silhouette: Starlit Alpine Peaks, Evergreen Pine Forest & Distant Glowing Hill Lights (Dark only) */}
      <g className="hidden dark:block">
        {/* Far Moonlit Alpine Mountain Peaks */}
        <path
          d="M0 368 L135 268 L268 334 L425 244 L592 326 L758 256 L924 328 L1110 238 L1286 318 L1448 252 L1600 310 V444 H0 Z"
          fill="#161f42"
        />
        {/* Subtle Silver Moonlight Rim along Mountain Slopes */}
        <path
          d="M135 268 L268 334 M425 244 L592 326 M758 256 L924 328 M1110 238 L1286 318 M1448 252 L1600 310"
          stroke="#7b96d4"
          strokeOpacity="0.22"
          strokeWidth="2.4"
          fill="none"
        />
        {/* Mid Indigo-Pine Foothills */}
        <path
          d="M0 382 Q240 326 520 352 Q840 318 1140 348 Q1380 324 1600 356 V446 H0 Z"
          fill="#101c34"
        />
        {/* Tiny Warm Glowing Distant Cottage / Hill Village Lights */}
        {nightHillLights.map((lt, idx) => (
          <circle
            key={`hill-light-${idx}`}
            cx={lt.x}
            cy={lt.y}
            r={lt.r}
            fill="#ffe085"
            className="banner-twinkle"
            style={{ '--banner-dur': '5.2s', '--banner-delay': `${-idx * 0.9}s` }}
          />
        ))}
        {/* Silhouetted Evergreen Pine Forest Ridge behind the Fence */}
        <g fill="#0c1a2a">
          {nightPineTrees.map((pine, idx) => (
            <g key={`pine-${idx}`}>
              <polygon
                points={`${pine.x},${pine.y - pine.h} ${pine.x - pine.w * 0.62},${pine.y - pine.h * 0.42} ${pine.x + pine.w * 0.62},${pine.y - pine.h * 0.42}`}
              />
              <polygon
                points={`${pine.x},${pine.y - pine.h * 0.72} ${pine.x - pine.w * 0.85},${pine.y - pine.h * 0.12} ${pine.x + pine.w * 0.85},${pine.y - pine.h * 0.12}`}
              />
              <polygon
                points={`${pine.x},${pine.y - pine.h * 0.46} ${pine.x - pine.w},${pine.y + 38} ${pine.x + pine.w},${pine.y + 38}`}
              />
            </g>
          ))}
        </g>
        {/* Near Dark Midnight Ridge behind Fence */}
        <path
          d="M0 402 Q420 374 840 392 T1600 382 V450 H0 Z"
          fill="#0d2128"
        />
      </g>

      {/* Hand-Painted Warm Cedar Picket Fence (~y=332..434) */}
      <g>
        {/* Horizontal cedar rails */}
        <rect
          x="0"
          y="370"
          width="1600"
          height="14"
          className="fill-[#cf9f63] stroke-[#8f6030]/85 warm:fill-[#c29055] warm:stroke-[#7d5226]/85 dark:fill-[#493625] dark:stroke-[#261b12]"
          strokeWidth="2"
        />
        <rect
          x="0"
          y="406"
          width="1600"
          height="14"
          className="fill-[#c18f54] stroke-[#8f6030]/85 warm:fill-[#b38047] warm:stroke-[#7d5226]/85 dark:fill-[#3e2d1f] dark:stroke-[#261b12]"
          strokeWidth="2"
        />

        {/* Repeating pointed cedar pickets */}
        {picketXs.map((px, idx) => (
          <g key={idx}>
            <path
              d={`M${px} 432 V352 L${px + 20} 332 L${px + 40} 352 V432 Z`}
              fill={`url(#${picketLightId})`}
              className="stroke-[#8c5d2f]/80 warm:hidden dark:hidden"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d={`M${px} 432 V352 L${px + 20} 332 L${px + 40} 352 V432 Z`}
              fill={`url(#${picketWarmId})`}
              className="hidden stroke-[#7c5126]/80 warm:block dark:hidden"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d={`M${px} 432 V352 L${px + 20} 332 L${px + 40} 352 V432 Z`}
              fill={`url(#${picketDarkId})`}
              className="hidden stroke-[#281c13] dark:block"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            {/* Soft sunlit wood highlight */}
            <path
              d={`M${px + 6} 424 V354 L${px + 20} 340`}
              className="stroke-[#fff2d4]/65 warm:stroke-[#fae3b6]/55 dark:stroke-[#7c6047]/45"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
            {/* Subtle nail dots */}
            <circle cx={px + 20} cy="377" r="2.4" className="fill-[#8f5e2e]/70 dark:fill-[#291c12]" />
            <circle cx={px + 20} cy="413" r="2.4" className="fill-[#8f5e2e]/70 dark:fill-[#291c12]" />
          </g>
        ))}
      </g>

      {/* Stage 10: Festive Storybook Garden Bunting Flags along the Cedar Fence */}
      <g
        className="transition-opacity duration-700"
        style={{ opacity: stage >= 10 ? 1 : 0 }}
      >
        <path
          d="M578 352 Q676 396 774 352 M1124 352 Q1246 402 1356 356 M1382 356 Q1490 398 1594 352"
          className="stroke-[#9c6f3e] dark:stroke-[#6c5743]"
          strokeWidth="2.4"
          fill="none"
        />
        {[
          { x: 612, y: 365, c: '#f28482', r: 10 },
          { x: 652, y: 376, c: '#f7d162', r: 3 },
          { x: 694, y: 377, c: '#7bc6e8', r: -3 },
          { x: 734, y: 368, c: '#9cd88f', r: -10 },
          { x: 1162, y: 368, c: '#f7d162', r: 12 },
          { x: 1204, y: 380, c: '#f598b4', r: 5 },
          { x: 1248, y: 383, c: '#7bc6e8', r: -2 },
          { x: 1292, y: 377, c: '#f28482', r: -8 },
          { x: 1330, y: 366, c: '#9cd88f', r: -14 },
          { x: 1418, y: 369, c: '#c5a5f2', r: 10 },
          { x: 1462, y: 379, c: '#f7d162', r: 3 },
          { x: 1508, y: 379, c: '#f598b4', r: -4 },
          { x: 1552, y: 368, c: '#7bc6e8', r: -12 },
        ].map((flag, idx) => (
          <polygon
            key={`bunting-${idx}`}
            points="-13,0 13,0 0,24"
            transform={`translate(${flag.x} ${flag.y}) rotate(${flag.r})`}
            fill={flag.c}
            className="stroke-[#7c532a]/55 dark:opacity-85"
            strokeWidth="1.2"
          />
        ))}
      </g>

      {/* Stage 4: Climbing Ivy & Rose Vines draping across the Cedar Fence */}
      <g
        className="transition-opacity duration-700"
        style={{ opacity: stage >= 4 ? 1 : 0 }}
      >
        <path
          d="M576 418 C612 372 648 398 692 362 C724 338 746 376 774 366 M1124 414 C1168 370 1204 396 1252 358 C1296 334 1340 388 1396 364 C1448 342 1502 384 1564 354"
          className="stroke-[#3d8036] warm:stroke-[#4e7a33] dark:stroke-[#235432]"
          strokeWidth="4.2"
          strokeLinecap="round"
          fill="none"
        />
        {[
          [608, 386], [648, 382], [692, 362], [734, 356], [764, 368],
          [1156, 388], [1198, 380], [1246, 362], [1292, 354], [1348, 372],
          [1404, 362], [1454, 358], [1506, 370], [1548, 358],
        ].map(([vx, vy], idx) => (
          <g key={`vine-${idx}`} transform={`translate(${vx} ${vy})`}>
            <ellipse cx="-9" cy="-4" rx="8" ry="4.5" transform="rotate(-24 -9 -4)" className="fill-[#59a648] stroke-[#2c6626] dark:fill-[#2b6239] dark:stroke-[#163620]" strokeWidth="1.3" />
            <ellipse cx="9" cy="4" rx="8" ry="4.5" transform="rotate(20 9 4)" className="fill-[#6ec058] stroke-[#2c6626] dark:fill-[#337243] dark:stroke-[#163620]" strokeWidth="1.3" />
            {idx % 2 === 0 && (
              <g>
                <circle cx="0" cy="-2" r="6.5" fill={idx % 4 === 0 ? '#f79ab5' : '#ffe9b8'} stroke="#b35472" strokeWidth="1.2" className="dark:opacity-85" />
                <circle cx="0" cy="-2" r="2.4" fill="#f5c64f" />
              </g>
            )}
          </g>
        ))}
      </g>

      {/* Stage 5: Hand-Crafted Cedar Birdhouse on Garden Post (home of the flying blue songbird) */}
      {stage >= 5 && (
        <g transform="translate(-232 0)">
          <g
            key={tappedId === 'birdhouse' || tappedId === 'birds-sing' ? `birdhouse-${tappedNonce}` : 'birdhouse-still'}
            className={tappedId === 'birdhouse' || tappedId === 'birds-sing' ? 'garden-hop' : ''}
            style={{ transformOrigin: '1368px 432px' }}
          >
          {/* Cedar Post */}
          <rect
            x="1359"
            y="334"
            width="18"
            height="108"
            rx="4"
            className="fill-[#b97a3e] stroke-[#6b411b] warm:fill-[#ab6f36] dark:fill-[#543a24] dark:stroke-[#24160b]"
            strokeWidth="2.4"
          />
          {/* House Body */}
          <path
            d="M1332 288 H1404 V342 C1404 346 1400 350 1396 350 H1340 C1336 350 1332 346 1332 342 Z"
            className="fill-[#f1d39d] stroke-[#7c4d21] warm:fill-[#e8c68b] dark:fill-[#6d5339] dark:stroke-[#291b0f]"
            strokeWidth="2.6"
          />
          {/* Shaded side plank */}
          <rect x="1386" y="290" width="16" height="58" className="fill-[#dab072]/65 dark:fill-[#4e3a26]/65" />
          {/* Entrance Hole + Perch Peg */}
          <circle cx="1368" cy="312" r="11" fill="#3a2312" stroke="#7c4d21" strokeWidth="2.2" />
          <line x1="1368" y1="331" x2="1368" y2="337" stroke="#6b411b" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="1368" cy="336" r="3.4" fill="#c98948" stroke="#6b411b" strokeWidth="1.5" />
          {/* Cozy Slanted Storybook Roof */}
          <path
            d="M1318 294 L1368 252 L1418 294 L1410 302 L1368 268 L1326 302 Z"
            className="fill-[#c95b48] stroke-[#752e22] warm:fill-[#b8563c] dark:fill-[#7d3c30] dark:stroke-[#2e140f]"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>
        </g>
      )}

      {/* Lush Multi-Layered Painterly Hedgerow Bushes tucked along the Fence */}
      <g>
        {/* Deep Back Foliage Domes */}
        <path
          d="M0 434 Q46 382 104 406 Q164 374 228 404 Q292 378 358 408 Q426 376 496 406 Q566 378 638 406 Q710 374 782 406 Q856 378 928 406 Q1002 374 1076 406 Q1148 378 1222 406 Q1296 374 1370 406 Q1444 378 1516 406 Q1562 388 1600 404 V446 H0 Z"
          className="fill-[#6fa368] warm:fill-[#839b62] dark:fill-[#163623]"
        />
        {/* Mid-Tone Rounded Shrub Clusters */}
        <path
          d="M0 438 Q56 402 118 420 Q180 392 246 418 Q314 396 384 422 Q452 394 520 420 Q592 396 662 422 Q734 394 806 420 Q878 396 950 422 Q1022 394 1094 420 Q1166 396 1238 422 Q1310 394 1382 420 Q1456 396 1528 422 L1600 412 V448 H0 Z"
          className="fill-[#88b97d] warm:fill-[#99ae74] dark:fill-[#20482e]"
        />
        {/* Sunlit Upper Leaf Highlights & Tiny Bush Blossoms */}
        {[84, 214, 344, 476, 616, 756, 898, 1040, 1182, 1326, 1468].map((bx, idx) => (
          <g key={`hedge-puff-${idx}`}>
            <ellipse
              cx={bx}
              cy={414 + (idx % 2) * 5}
              rx={28 + (idx % 3) * 5}
              ry={12 + (idx % 2) * 3}
              className="fill-[#a9d498]/72 warm:fill-[#b7c68c]/68 dark:fill-[#2d6140]/65"
            />
            {idx % 2 === 1 && (
              <>
                <circle cx={bx - 10} cy={416} r="2.8" fill="#fff7d6" className="dark:opacity-65" />
                <circle cx={bx + 12} cy={420} r="2.4" fill="#ffd9e6" className="dark:opacity-65" />
              </>
            )}
          </g>
        ))}
      </g>

      {/* Open Sunlit Painterly Meadow Lawn (~bottom 52%, y=432..900) */}
      <rect
        x="0"
        y="432"
        width="1600"
        height="468"
        fill={`url(#${groundLightId})`}
        className="warm:hidden dark:hidden"
      />
      <rect
        x="0"
        y="432"
        width="1600"
        height="468"
        fill={`url(#${groundWarmId})`}
        className="hidden warm:block dark:hidden"
      />
      <rect
        x="0"
        y="432"
        width="1600"
        height="468"
        fill={`url(#${groundDarkId})`}
        className="hidden dark:block"
      />

      {/* Soft cast shadow along fence base + warm sunlit lawn pools */}
      <rect
        x="0"
        y="432"
        width="1600"
        height="22"
        className="fill-[#6c9c5e]/16 warm:fill-[#7c8f56]/16 dark:fill-black/32"
      />
      <ellipse
        cx="910"
        cy="610"
        rx="640"
        ry="155"
        className="fill-[#e4f3c4]/34 warm:fill-[#eaedc6]/28 dark:fill-[#336645]/22"
      />
      <ellipse
        cx="800"
        cy="888"
        rx="840"
        ry="112"
        className="fill-[#75a563]/18 warm:fill-[#83965c]/18 dark:fill-[#0c1e13]/48"
      />

      {/* Cozy Winding Stepping Stones leading gently toward the Soil Bed */}
      <g className="fill-[#ece2cc]/82 stroke-[#a89b82]/65 warm:fill-[#ead8b8]/82 warm:stroke-[#9a8360]/65 dark:fill-[#4e4942]/75 dark:stroke-[#2b2722]" strokeWidth="2.2">
        <ellipse cx="905" cy="872" rx="46" ry="15" />
        <ellipse cx="954" cy="832" rx="34" ry="11.5" />
        <ellipse cx="916" cy="798" rx="26" ry="9" />
      </g>

      {/* Stage 3: Blooming Tulip & Daisy Flowerbeds along the Fence Base */}
      <g
        className="transition-opacity duration-700"
        style={{ opacity: stage >= 3 ? 1 : 0 }}
      >
        {fenceTulips.map((fl, idx) => (
          <g key={`tulip-${idx}`} transform={`translate(${fl.x} ${fl.y}) scale(${fl.s})`} className="dark:opacity-80">
            {/* Curved foliage leaves */}
            <path d="M-2 0 Q-12 -12 -16 -22 Q-6 -14 -1 0 Z" fill="#4f9e46" />
            <path d="M2 0 Q12 -10 15 -20 Q6 -12 1 0 Z" fill="#5fb052" />
            {/* Upright stem */}
            <line x1="0" y1="0" x2="0" y2="-26" stroke="#3c8236" strokeWidth="3" strokeLinecap="round" />
            {/* Tulip cup bloom */}
            <path
              d="M-9 -24 C-9 -34 -3 -38 0 -32 C3 -38 9 -34 9 -24 C9 -18 5 -15 0 -15 C-5 -15 -9 -18 -9 -24 Z"
              fill={fl.c}
              stroke="#75413d"
              strokeOpacity="0.45"
              strokeWidth="1.3"
            />
            <ellipse cx="-3" cy="-25" rx="2.2" ry="4" fill="#ffffff" fillOpacity="0.32" />
          </g>
        ))}
      </g>

      {/* Progressive Meadow Wildflowers — Wave 1 (Stage >= 3) */}
      <g className="transition-opacity duration-700" style={{ opacity: stage >= 3 ? 1 : 0 }}>
        {earlyMeadowFlowers.map((fl, idx) => (
          <g key={`early-${idx}`} transform={`translate(${fl.x} ${fl.y})`} className="dark:opacity-65">
            <circle cx="-3" cy="0" r="3.2" fill={fl.c} />
            <circle cx="3" cy="0" r="3.2" fill={fl.c} />
            <circle cx="0" cy="-3" r="3.2" fill={fl.c} />
            <circle cx="0" cy="3" r="3.2" fill={fl.c} />
            <circle cx="0" cy="0" r="2.1" fill="#f3c548" />
          </g>
        ))}
      </g>

      {/* Progressive Meadow Wildflowers — Wave 2 (Stage >= 6) */}
      <g className="transition-opacity duration-700" style={{ opacity: stage >= 6 ? 1 : 0 }}>
        {lushMeadowFlowers.map((fl, idx) => (
          <g key={`lush-${idx}`} transform={`translate(${fl.x} ${fl.y})`} className="dark:opacity-65">
            <circle cx="-3.4" cy="0" r="3.4" fill={fl.c} />
            <circle cx="3.4" cy="0" r="3.4" fill={fl.c} />
            <circle cx="0" cy="-3.4" r="3.4" fill={fl.c} />
            <circle cx="0" cy="3.4" r="3.4" fill={fl.c} />
            <circle cx="0" cy="0" r="2.2" fill="#f3c548" />
          </g>
        ))}
      </g>

      {/* Crafted Storybook Wooden "Oo Yin / ဥယျာဉ်" Signboard on Upper-Left */}
      <g>
        {/* Soft cast shadow on meadow */}
        <ellipse cx="316" cy="468" rx="225" ry="16" className="fill-[#2f6326]/24 dark:fill-black/42" />

        {/* Sturdy Cedar Posts */}
        <rect
          x="130"
          y="184"
          width="44"
          height="282"
          rx="11"
          className="fill-[#c48141] stroke-[#6f3f19] warm:fill-[#b87638] warm:stroke-[#633614] dark:fill-[#563b24] dark:stroke-[#26180d]"
          strokeWidth="3.2"
        />
        <rect
          x="462"
          y="176"
          width="44"
          height="290"
          rx="11"
          className="fill-[#c48141] stroke-[#6f3f19] warm:fill-[#b87638] warm:stroke-[#633614] dark:fill-[#563b24] dark:stroke-[#26180d]"
          strokeWidth="3.2"
        />
        {/* Post sunlit edge highlight */}
        <path d="M140 198 V452 M472 190 V452" className="stroke-[#e5ae6e]/55 dark:stroke-[#78573a]/40" strokeWidth="4" strokeLinecap="round" />

        {/* Graceful Ivy & Sprouting Leaves on Sign Corners */}
        <g className="fill-[#64ad49] stroke-[#316b25] warm:fill-[#76a547] dark:fill-[#2f683c] dark:stroke-[#183820]" strokeWidth="2.8" strokeLinejoin="round">
          <path d="M98 258 C56 238 40 256 56 278 C68 292 88 284 98 258 Z" />
          <path d="M84 294 C40 296 34 322 58 330 C76 334 86 318 84 294 Z" />
          <path d="M94 334 C58 348 58 374 84 372 C98 368 104 352 94 334 Z" />
          <path d="M538 238 C572 214 594 230 578 252 C566 266 548 258 538 238 Z" />
          <path d="M552 276 C594 274 602 298 576 308 C560 312 550 296 552 276 Z" />
        </g>

        {/* Curved Hand-Crafted Wooden Plank Sign */}
        <path
          d="M84 226 C172 198 466 198 546 222 C562 228 570 248 564 276 L554 332 C550 354 536 364 514 364 C410 374 206 374 114 366 C92 364 80 350 76 328 L66 268 C62 246 70 232 84 226 Z"
          fill={`url(#${signWoodId})`}
          className="stroke-[#724018] dark:hidden"
          strokeWidth="3.8"
          strokeLinejoin="round"
        />
        <path
          d="M84 226 C172 198 466 198 546 222 C562 228 570 248 564 276 L554 332 C550 354 536 364 514 364 C410 374 206 374 114 366 C92 364 80 350 76 328 L66 268 C62 246 70 232 84 226 Z"
          fill={`url(#${signWoodDarkId})`}
          className="hidden stroke-[#28180d] dark:block"
          strokeWidth="3.8"
          strokeLinejoin="round"
        />

        {/* Wood grain bevels & subtle inner plank sheen */}
        <path
          d="M98 240 C186 216 450 216 534 236"
          className="stroke-[#fae0ab]/70 dark:stroke-[#8a6544]/40"
          strokeWidth="4.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M118 346 C220 356 410 356 514 346"
          className="stroke-[#9c5d22]/40 dark:stroke-[#24160c]/60"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />

        {/* Four Iron/Bronze Pegs */}
        {[
          [116, 250],
          [520, 246],
          [118, 336],
          [516, 332],
        ].map(([nx, ny], idx) => (
          <circle
            key={idx}
            cx={nx}
            cy={ny}
            r="4.5"
            className="fill-[#8a4d1b] stroke-[#5b300e] dark:fill-[#332113] dark:stroke-[#1c1108]"
            strokeWidth="1.5"
          />
        ))}

        {/* Bilingual Wood-Carved Title ("Oo Yin" / "ဥယျာဉ်") */}
        <text
          x="316"
          y={language === 'my' ? '316' : '314'}
          textAnchor="middle"
          className="fill-[#542c0f] font-story font-extrabold dark:fill-[#f4dfb2]"
          style={{
            fontSize: language === 'my' ? '78px' : '80px',
            letterSpacing: language === 'my' ? '0px' : '1.5px',
          }}
        >
          {signLabel}
        </text>

        {/* Mossy Stones & Soft Grass at Post Bases */}
        <g>
          <path
            d="M112 464 C112 446 134 436 156 438 C178 440 190 450 188 466 C168 474 128 474 112 464 Z"
            className="fill-[#cfc5b0] stroke-[#7c7361] dark:fill-[#5a544c] dark:stroke-[#2e2a26]"
            strokeWidth="2.5"
          />
          <path
            d="M454 464 C454 446 476 436 498 438 C518 440 530 452 528 466 C508 474 470 474 454 464 Z"
            className="fill-[#cfc5b0] stroke-[#7c7361] dark:fill-[#5a544c] dark:stroke-[#2e2a26]"
            strokeWidth="2.5"
          />
          <path
            d="M90 468 Q84 442 100 453 Q104 430 116 453 Q128 442 124 468 Z"
            className="fill-[#59a446] stroke-[#316a26] dark:fill-[#285a35] dark:stroke-[#15351e]"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M522 468 Q520 444 534 453 Q542 432 552 453 Q564 442 558 468 Z"
            className="fill-[#59a446] stroke-[#316a26] dark:fill-[#285a35] dark:stroke-[#15351e]"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        </g>

        {/* Stage 4: Blossoming Rosebuds on the Signboard Ivy Corners */}
        <g className="transition-opacity duration-700" style={{ opacity: stage >= 4 ? 1 : 0 }}>
          {[
            [68, 266, '#f79ab5'],
            [62, 316, '#ffe7a8'],
            [568, 244, '#f79ab5'],
            [574, 294, '#ffd4e2'],
          ].map(([rx, ry, fill], idx) => (
            <g key={`sign-rose-${idx}`} transform={`translate(${rx} ${ry})`} className="dark:opacity-85">
              <circle cx="0" cy="0" r="7.5" fill={fill} stroke="#a84e6b" strokeWidth="1.3" />
              <circle cx="0" cy="0" r="2.8" fill="#f5c64f" />
            </g>
          ))}
        </g>

        {/* Stage 5+: Cozy Resting Little Robin perched on the top-right Cedar Post of the Oo Yin Sign */}
        {stage >= 5 && (
          <g
            key={tappedId === 'sign-bird' || tappedId === 'birds-sing' ? `sign-bird-${tappedNonce}` : 'sign-bird-still'}
            className={tappedId === 'sign-bird' || tappedId === 'birds-sing' ? 'garden-hop' : ''}
            style={{ transformOrigin: '484px 176px' }}
          >
            <g className="garden-sway" style={{ transformOrigin: '484px 176px', animationDelay: '-1.2s' }}>
              {/* Tiny perched feet gripping the wooden post top */}
              <path d="M478 171 V178 M475 178 H482 M489 171 V178 M486 178 H493" stroke="#6b411b" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              {/* Tail feathers */}
              <path d="M500 164 L518 156 L512 170 Z" fill="#a85636" stroke="#5e2e1b" strokeWidth="1.5" strokeLinejoin="round" />
              {/* Plump Warm Robin Body */}
              <ellipse cx="485" cy="161" rx="18" ry="13.5" fill="#c96b43" stroke="#5e2e1b" strokeWidth="1.8" />
              {/* Soft Cream Belly */}
              <ellipse cx="481" cy="166" rx="11" ry="7.5" fill="#fff2db" />
              {/* Folded Wing */}
              <ellipse cx="491" cy="161" rx="10" ry="6" transform="rotate(14 491 161)" fill="#9e4d2e" />
              {/* Round Head */}
              <circle cx="473" cy="149" r="10.5" fill="#c96b43" stroke="#5e2e1b" strokeWidth="1.7" />
              {/* Golden Beak facing left-center toward the garden */}
              <path d="M463 148 L453 151 L463 154 Z" fill="#f7b733" stroke="#a66f14" strokeWidth="1.2" strokeLinejoin="round" />
              {/* Bright Eye */}
              <circle cx="470" cy="147" r="2.2" fill="#172b4d" />
              <circle cx="469.2" cy="146.2" r="0.8" fill="#ffffff" />
            </g>
          </g>
        )}
      </g>

      {/* Stage 8: Upgraded Painterly Berry Bushes & Divided Varied Garden Flowers (clear of Padauk tree & grass) */}
      <g
        className="transition-opacity duration-700"
        style={{ opacity: stage >= 8 ? 1 : 0 }}
      >
        {/* Lush Multi-Layered Left Berry Bush tucked cleanly left of the Wooden Bench */}
        <g transform="translate(106 588)" className="dark:opacity-85">
          <ellipse cx="0" cy="24" rx="74" ry="15" className="fill-[#2e6328]/22 dark:fill-black/38" />
          {/* Deep shade back foliage */}
          <path
            d="M-64 18 C-74 -8 -52 -34 -24 -28 C-10 -50 28 -48 40 -24 C66 -26 78 -2 66 18 Z"
            fill="#347539"
            stroke="#1f4c23"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Mid emerald rounded leaf mounds */}
          <ellipse cx="-32" cy="-4" rx="28" ry="21" fill="#469348" />
          <ellipse cx="28" cy="-2" rx="28" ry="20" fill="#4c9c4d" />
          <ellipse cx="0" cy="-16" rx="32" ry="22" fill="#59ad56" />
          {/* Sunlit upper leaf highlights */}
          <ellipse cx="-14" cy="-24" rx="16" ry="8" fill="#9cd685" fillOpacity="0.55" />
          <ellipse cx="22" cy="-12" rx="13" ry="6.5" fill="#9cd685" fillOpacity="0.48" />
          {/* Glossy Ruby Berries & Tiny White Bush Blossoms */}
          {[
            [-36, 2], [-22, -8], [4, -18], [18, -6], [36, 4], [-6, 6], [10, 10],
          ].map(([bx, by], idx) => (
            <g key={`lberry-${idx}`}>
              <circle cx={bx} cy={by} r="4.8" fill="#d94545" stroke="#852222" strokeWidth="1.1" />
              <circle cx={bx - 1.4} cy={by - 1.4} r="1.4" fill="#ffbfc4" />
            </g>
          ))}
          <circle cx="-12" cy="-14" r="3" fill="#fff8de" />
          <circle cx="28" cy="-16" r="2.8" fill="#fff8de" />
        </g>

        {/* Cozy Far-Right Flowering Garden Shrub behind the Padauk zone */}
        <g transform="translate(1512 508)" className="dark:opacity-85">
          <ellipse cx="0" cy="18" rx="64" ry="12" className="fill-[#2e6328]/20 dark:fill-black/36" />
          <path
            d="M-56 14 C-64 -10 -44 -30 -18 -26 C-6 -44 26 -42 36 -22 C58 -24 68 -2 58 14 Z"
            fill="#377c3c"
            stroke="#1f4c23"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <ellipse cx="-24" cy="-4" rx="24" ry="18" fill="#4b994c" />
          <ellipse cx="22" cy="-4" rx="24" ry="18" fill="#52a352" />
          <ellipse cx="0" cy="-14" rx="28" ry="19" fill="#63b55d" />
          <ellipse cx="-8" cy="-20" rx="14" ry="7" fill="#a8de90" fillOpacity="0.52" />
          {[-26, -6, 14, 30].map((fx, idx) => (
            <g key={`rshrub-fl-${idx}`} transform={`translate(${fx} ${-6 + (idx % 2) * 8})`}>
              <circle cx="0" cy="0" r="4.2" fill={idx % 2 === 0 ? '#ffd4e4' : '#fff5c4'} />
              <circle cx="0" cy="0" r="1.6" fill="#f2b830" />
            </g>
          ))}
        </g>

        {/* Divided Sunflowers (2 well-spaced blooms clear of grass & both trees) */}
        {[
          { x: 598, topY: 432, baseY: 514, scale: 0.8 },
          { x: 1542, topY: 436, baseY: 514, scale: 0.76 },
        ].map((sf, idx) => (
          <g key={`sunflower-${idx}`} className="garden-sway dark:opacity-85" style={{ transformOrigin: `${sf.x}px ${sf.baseY}px` }}>
            <path
              d={`M${sf.x} ${sf.baseY} Q${sf.x + (idx % 2 === 0 ? 5 : -5)} ${(sf.baseY + sf.topY) / 2} ${sf.x} ${sf.topY}`}
              stroke="#3b8234"
              strokeWidth="4.6"
              strokeLinecap="round"
              fill="none"
            />
            <ellipse cx={sf.x - 12} cy={sf.baseY - 28} rx="11" ry="5.5" transform={`rotate(-26 ${sf.x - 12} ${sf.baseY - 28})`} fill="#59a84a" stroke="#2d6627" strokeWidth="1.4" />
            <ellipse cx={sf.x + 12} cy={sf.baseY - 20} rx="11" ry="5.5" transform={`rotate(24 ${sf.x + 12} ${sf.baseY - 20})`} fill="#59a84a" stroke="#2d6627" strokeWidth="1.4" />
            <g transform={`translate(${sf.x} ${sf.topY}) scale(${sf.scale})`}>
              {Array.from({ length: 12 }, (_, pIdx) => (
                <ellipse
                  key={pIdx}
                  cx="0"
                  cy="-20"
                  rx="5.4"
                  ry="11"
                  fill={pIdx % 2 === 0 ? '#f7c536' : '#ffd857'}
                  stroke="#bf8319"
                  strokeWidth="1.2"
                  transform={`rotate(${pIdx * 30})`}
                />
              ))}
              <circle cx="0" cy="0" r="12.5" fill="#6b3e1e" stroke="#472711" strokeWidth="1.8" />
            </g>
          </g>
        ))}

        {/* Purple Lavender Flower Spikes (Left near bench & Right-mid open meadow) */}
        {[
          { x: 174, y: 654 }, { x: 186, y: 660 }, { x: 196, y: 652 },
          { x: 1094, y: 522 }, { x: 1106, y: 528 }, { x: 1118, y: 520 },
        ].map((lv, idx) => (
          <g key={`lavender-${idx}`} transform={`translate(${lv.x} ${lv.y})`} className="dark:opacity-80">
            <line x1="0" y1="0" x2="0" y2="-32" stroke="#4c8c4a" strokeWidth="2.4" strokeLinecap="round" />
            <ellipse cx="-2.5" cy="-16" rx="3.4" ry="4.5" fill="#9c7be0" />
            <ellipse cx="2.5" cy="-21" rx="3.4" ry="4.5" fill="#b194eb" />
            <ellipse cx="-2" cy="-26" rx="3.2" ry="4.2" fill="#9c7be0" />
            <ellipse cx="0" cy="-32" rx="3" ry="4" fill="#c3abf5" />
          </g>
        ))}

        {/* Crimson & Coral Poppies */}
        {[
          { x: 668, y: 522, c: '#eb5e55' },
          { x: 690, y: 528, c: '#f27d52' },
          { x: 1236, y: 514, c: '#eb5e55' },
          { x: 1256, y: 520, c: '#f27d52' },
        ].map((pop, idx) => (
          <g key={`poppy-${idx}`} transform={`translate(${pop.x} ${pop.y})`} className="dark:opacity-80">
            <path d="M0 0 Q3 -14 0 -24" stroke="#3e8538" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <circle cx="-5" cy="-24" r="6" fill={pop.c} />
            <circle cx="5" cy="-24" r="6" fill={pop.c} />
            <circle cx="0" cy="-28" r="6" fill={pop.c} />
            <circle cx="0" cy="-24" r="3" fill="#3a2518" />
          </g>
        ))}

        {/* Sky-Blue Bluebells / Forget-Me-Nots */}
        {[
          { x: 468, y: 518 }, { x: 486, y: 524 }, { x: 1022, y: 536 }, { x: 1040, y: 542 },
        ].map((bb, idx) => (
          <g key={`bluebell-${idx}`} transform={`translate(${bb.x} ${bb.y})`} className="dark:opacity-80">
            <path d="M0 0 Q-2 -12 4 -22" stroke="#428a40" strokeWidth="2.2" strokeLinecap="round" fill="none" />
            <circle cx="4" cy="-22" r="4.5" fill="#78bdf2" stroke="#3e7eb3" strokeWidth="1" />
            <circle cx="-1" cy="-16" r="4" fill="#96cefa" stroke="#3e7eb3" strokeWidth="1" />
            <circle cx="4" cy="-22" r="1.5" fill="#fff6b8" />
          </g>
        ))}
      </g>

      {/* Stage 6: Cozy Wooden Storybook Bench & Stacked Storybooks (Left Meadow) */}
      <g
        className="transition-opacity duration-700"
        style={{ opacity: stage >= 6 ? 1 : 0 }}
      >
        {/* Ground shadow under bench */}
        <ellipse cx="338" cy="672" rx="146" ry="20" className="fill-[#2d6126]/26 dark:fill-black/44" />
        {/* Back & Front Wooden Legs */}
        <rect x="228" y="618" width="14" height="52" rx="3" className="fill-[#8f5526] stroke-[#593314] dark:fill-[#4a311e] dark:stroke-[#21140b]" strokeWidth="2.2" />
        <rect x="434" y="618" width="14" height="52" rx="3" className="fill-[#8f5526] stroke-[#593314] dark:fill-[#4a311e] dark:stroke-[#21140b]" strokeWidth="2.2" />
        <rect x="242" y="556" width="12" height="68" rx="3" className="fill-[#9e612d] stroke-[#593314] dark:fill-[#543822] dark:stroke-[#21140b]" strokeWidth="2" />
        <rect x="422" y="556" width="12" height="68" rx="3" className="fill-[#9e612d] stroke-[#593314] dark:fill-[#543822] dark:stroke-[#21140b]" strokeWidth="2" />
        {/* Backrest Wooden Planks */}
        <rect x="218" y="562" width="240" height="20" rx="6" className="fill-[#d49753] stroke-[#6e411a] warm:fill-[#c78b48] dark:fill-[#6a4c32] dark:stroke-[#291b0f]" strokeWidth="2.5" />
        <rect x="218" y="588" width="240" height="19" rx="6" className="fill-[#c98b48] stroke-[#6e411a] warm:fill-[#bc7f3e] dark:fill-[#5e422a] dark:stroke-[#291b0f]" strokeWidth="2.5" />
        {/* Seat Planks */}
        <path
          d="M210 618 H466 L458 638 H218 Z"
          className="fill-[#e0a862] stroke-[#6e411a] warm:fill-[#d29954] dark:fill-[#765639] dark:stroke-[#291b0f]"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        <line x1="224" y1="625" x2="452" y2="625" className="stroke-[#f7d49e]/65 dark:stroke-[#967352]/40" strokeWidth="2.2" strokeLinecap="round" />
        {/* Cozy Stacked Storybooks resting on the Bench */}
        <g transform="translate(248 594)">
          {/* Bottom Crimson Storybook */}
          <rect x="0" y="13" width="56" height="13" rx="3" fill="#c94f4f" stroke="#6e2323" strokeWidth="1.8" />
          <rect x="6" y="16" width="44" height="6" rx="1.5" fill="#fff7e6" />
          <line x1="12" y1="19" x2="44" y2="19" stroke="#d8c9aa" strokeWidth="1.2" />
          {/* Top Sky-Blue Storybook tilted slightly */}
          <g transform="translate(6 0) rotate(-3)">
            <rect x="0" y="1" width="48" height="12" rx="3" fill="#3f80c9" stroke="#224a7a" strokeWidth="1.8" />
            <rect x="5" y="4" width="38" height="5.5" rx="1.5" fill="#fffaf0" />
            {/* Little Gold Bookmark Ribbon */}
            <path d="M36 12 L36 22 L40 19 L44 22 L44 12 Z" fill="#f5c242" stroke="#996f12" strokeWidth="1.1" />
          </g>
        </g>
      </g>

      {/* Stage 9: Two Warm Glowing Storybook Garden Lanterns flanking the Meadow Path (clear of both trees) */}
      {stage >= 9 && (
        <g>
          {[
            { id: 'lantern-left', postX: 524, lampX: 562, baseY: 642, dir: 1 },
            { id: 'lantern-right', postX: 1154, lampX: 1116, baseY: 646, dir: -1 },
          ].map((lantern) => {
            const isTappedLantern = tappedId === lantern.id || tappedId === 'lantern-both'
            return (
              <g key={lantern.id}>
                {/* Ground Shadow */}
                <ellipse cx={lantern.postX + lantern.dir * 12} cy={lantern.baseY + 4} rx="28" ry="8" className="fill-[#2b5e25]/25 dark:fill-black/45" />
                {/* Shepherd's Hook Iron Post */}
                <path
                  d={`M${lantern.postX} ${lantern.baseY} V498 C${lantern.postX} 472 ${lantern.lampX} 472 ${lantern.lampX} 494 V506`}
                  className="stroke-[#3d444d] warm:stroke-[#4f3d2b] dark:stroke-[#5a636e]"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Swaying Hanging Lantern */}
                <g
                  key={isTappedLantern ? `${lantern.id}-${tappedNonce}` : `${lantern.id}-idle`}
                  className={isTappedLantern ? 'garden-lantern-sway' : ''}
                  style={{ transformOrigin: `${lantern.lampX}px 504px` }}
                >
                  {/* Lantern Cap */}
                  <path
                    d={`M${lantern.lampX - 18} 516 L${lantern.lampX} 503 L${lantern.lampX + 18} 516 Z`}
                    className="fill-[#3d444d] stroke-[#202429] warm:fill-[#54402d] dark:fill-[#4a5159]"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  {/* Glowing Glass Body */}
                  <path
                    d={`M${lantern.lampX - 13} 516 H${lantern.lampX + 13} L${lantern.lampX + 10} 550 H${lantern.lampX - 10} Z`}
                    fill="#fff09c"
                    stroke="#3d444d"
                    strokeWidth="2"
                  />
                  {/* Bright Candle Flame Core */}
                  <ellipse cx={lantern.lampX} cy="534" rx="5.5" ry="9" fill="#fffbe0" />
                  <ellipse cx={lantern.lampX} cy="537" rx="3" ry="5" fill="#ffb830" />
                  {/* Lantern Base */}
                  <rect x={lantern.lampX - 13} y="549" width="26" height="6" rx="2.5" className="fill-[#3d444d] warm:fill-[#54402d] dark:fill-[#4a5159]" />
                </g>
              </g>
            )
          })}
        </g>
      )}

      {/* Stage 2: Sprouting Clover Clusters & Red-Capped Storybook Mushrooms (Left Foreground) */}
      <g
        className="transition-opacity duration-700"
        style={{ opacity: stage >= 2 ? 1 : 0 }}
      >
        <g transform="translate(152 788)" className="dark:opacity-85">
          {/* Soft shadow */}
          <ellipse cx="12" cy="14" rx="58" ry="13" className="fill-[#2d6326]/24 dark:fill-black/40" />
          {/* Three-leaf Clover Tufts */}
          {[-34, 48, 72].map((cx, idx) => (
            <g key={`clover-${idx}`} transform={`translate(${cx} 10)`}>
              <circle cx="-5" cy="-4" r="5" fill="#4da647" />
              <circle cx="5" cy="-4" r="5" fill="#5cb852" />
              <circle cx="0" cy="-10" r="5" fill="#6cc45c" />
            </g>
          ))}
          {/* Tall Storybook Mushroom */}
          <path d="M-8 10 Q-6 -14 -4 -22 H10 Q12 -14 14 10 Z" fill="#f7ebd2" stroke="#8c7150" strokeWidth="2" />
          <path d="M-24 -18 C-24 -42 28 -42 28 -18 C16 -12 -12 -12 -24 -18 Z" fill="#de5448" stroke="#7d2821" strokeWidth="2.2" />
          <circle cx="-10" cy="-26" r="4" fill="#fff7e8" />
          <circle cx="4" cy="-32" r="3.4" fill="#fff7e8" />
          <circle cx="15" cy="-24" r="3.8" fill="#fff7e8" />
          {/* Medium Companion Mushroom */}
          <g transform="translate(34 4) scale(0.72)">
            <path d="M-8 10 Q-6 -14 -4 -22 H10 Q12 -14 14 10 Z" fill="#f7ebd2" stroke="#8c7150" strokeWidth="2.2" />
            <path d="M-24 -18 C-24 -42 28 -42 28 -18 C16 -12 -12 -12 -24 -18 Z" fill="#e66b4c" stroke="#7d2821" strokeWidth="2.4" />
            <circle cx="-8" cy="-26" r="4" fill="#fff7e8" />
            <circle cx="10" cy="-24" r="3.8" fill="#fff7e8" />
          </g>
          {/* Tiny Baby Mushroom */}
          <g transform="translate(-26 6) scale(0.52)">
            <path d="M-7 10 Q-5 -12 -3 -20 H9 Q11 -12 13 10 Z" fill="#f7ebd2" stroke="#8c7150" strokeWidth="2.6" />
            <path d="M-22 -16 C-22 -38 26 -38 26 -16 C14 -10 -10 -10 -22 -16 Z" fill="#de5448" stroke="#7d2821" strokeWidth="2.6" />
            <circle cx="0" cy="-26" r="4.5" fill="#fff7e8" />
          </g>
        </g>
      </g>

      {/* Stage 1: Rustic Enamel Storybook Watering Can resting cleanly beside the Hero Soil Bed */}
      {stage >= 1 && (
        <g transform="translate(-48 0)">
          <g
            key={tappedId === 'watering-can' ? `can-${tappedNonce}` : 'can-still'}
            className={tappedId === 'watering-can' ? 'garden-can-pour' : ''}
            style={{ transformOrigin: '672px 744px' }}
          >
          {/* Cast meadow shadow */}
          <ellipse cx="670" cy="774" rx="46" ry="11" className="fill-[#2b5e25]/26 dark:fill-black/42" />
          {/* Curved Back & Top Handle */}
          <path
            d="M640 726 C616 720 618 758 642 758 M644 714 C644 690 688 690 688 714"
            className="stroke-[#376b94] warm:stroke-[#496e7d] dark:stroke-[#2b516e]"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
          {/* Long Pouring Spout facing right toward the Soil */}
          <path
            d="M686 752 L722 716 L714 708 L684 736 Z"
            className="fill-[#5ba4d6] stroke-[#2b5c82] warm:fill-[#6899ad] warm:stroke-[#385b69] dark:fill-[#3e6d91] dark:stroke-[#1d394f]"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Brass Watering Rose Nozzle */}
          <ellipse
            cx="720"
            cy="710"
            rx="10"
            ry="6.5"
            transform="rotate(42 720 710)"
            fill="#e5b454"
            stroke="#8a611c"
            strokeWidth="2"
          />
          {/* Enamel Can Body */}
          <path
            d="M642 716 H690 L696 766 C696 771 690 774 684 774 H648 C642 774 636 771 636 766 Z"
            className="fill-[#64aee0] stroke-[#2b5c82] warm:fill-[#70a3b8] warm:stroke-[#385b69] dark:fill-[#44769c] dark:stroke-[#1d394f]"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Shaded side + Glossy highlight + Daisy decal */}
          <path d="M678 718 H688 L693 768 H682 Z" fill="#3a7aa8" fillOpacity="0.34" />
          <line x1="649" y1="726" x2="646" y2="762" stroke="#dff3ff" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.72" />
          <ellipse cx="666" cy="716" rx="24" ry="5.5" className="fill-[#88c8f2] stroke-[#2b5c82] warm:fill-[#8fbccb] dark:fill-[#568ab2]" strokeWidth="2.1" />
          {/* Tiny painted daisy on the can */}
          <circle cx="668" cy="746" r="4" fill="#fff8dc" />
          <circle cx="668" cy="746" r="1.8" fill="#f5c242" />
          </g>
        </g>
      )}

      {/* Stage 4: Friendly Green Garden Frog crawling & hopping along the lower-left lawn */}
      {stage >= 4 && (
        <g transform="translate(324 806)">
          <g
            key={tappedId === 'frog' ? `frog-${tappedNonce}` : 'frog-still'}
            className={tappedId === 'frog' ? 'garden-hop' : ''}
            style={{ transformOrigin: '0px 10px' }}
          >
            <g className="garden-frog-crawl" style={{ transformOrigin: '0px 10px' }}>
              <ellipse cx="0" cy="15" rx="22" ry="6" className="fill-[#2b5e25]/26 dark:fill-black/44" />
              {/* Folded Hind Legs */}
              <ellipse cx="-12" cy="7" rx="10" ry="7" fill="#469e48" stroke="#235c26" strokeWidth="1.9" />
              <path d="M-20 12 Q-14 15 -8 13" stroke="#235c26" strokeWidth="2.2" strokeLinecap="round" fill="none" />
              {/* Plump Emerald Body & Warm Cream Belly */}
              <ellipse cx="2" cy="4" rx="17" ry="12" fill="#56b852" stroke="#235c26" strokeWidth="2" />
              <ellipse cx="5" cy="9" rx="11" ry="5.5" fill="#dff2b3" />
              {/* Front Little Foot */}
              <path d="M12 11 L18 14 M15 11 L21 12" stroke="#235c26" strokeWidth="2.1" strokeLinecap="round" fill="none" />
              {/* Big Cheerful Frog Eyes */}
              <circle cx="6" cy="-7" r="6" fill="#56b852" stroke="#235c26" strokeWidth="1.8" />
              <circle cx="14" cy="-6" r="5.5" fill="#56b852" stroke="#235c26" strokeWidth="1.8" />
              <circle cx="7" cy="-7.5" r="3.4" fill="#ffffff" />
              <circle cx="14.8" cy="-6.5" r="3.1" fill="#ffffff" />
              <circle cx="8" cy="-7.5" r="1.8" fill="#182419" />
              <circle cx="15.6" cy="-6.5" r="1.6" fill="#182419" />
              {/* Friendly Smile & Rosy Cheek */}
              <path d="M8 2 Q14 5 18 1" stroke="#235c26" strokeWidth="1.7" strokeLinecap="round" fill="none" />
              <ellipse cx="10" cy="0" rx="2.6" ry="1.5" fill="#f5a3b5" fillOpacity="0.6" />
            </g>
          </g>
        </g>
      )}

      {/* Stage 7: Friendly Meadow Bunny actively jumping around the open center-right lawn */}
      {stage >= 7 && (
        <g transform="translate(1162 768)">
          <g
            key={tappedId === 'bunny' ? `bunny-${tappedNonce}` : 'bunny-still'}
            className={tappedId === 'bunny' ? 'garden-hop' : ''}
            style={{ transformOrigin: '0px 32px' }}
          >
            <g className="garden-rabbit-jump" style={{ transformOrigin: '0px 32px' }}>
              {/* Shadow on grass */}
              <ellipse cx="0" cy="36" rx="40" ry="10" className="fill-[#2b5e25]/26 dark:fill-black/44" />
              {/* Fluffy Cotton Tail */}
              <circle cx="32" cy="18" r="11" fill="#fffaf0" stroke="#997f66" strokeWidth="2" />
              {/* Cozy Plump Body */}
              <ellipse cx="6" cy="16" rx="28" ry="21" fill="#f2dfc4" stroke="#8a6c4e" strokeWidth="2.3" />
              <ellipse cx="-2" cy="20" rx="16" ry="13" fill="#fff6e8" />
              {/* Front Paws */}
              <ellipse cx="-16" cy="31" rx="9" ry="5.5" fill="#fff6e8" stroke="#8a6c4e" strokeWidth="1.9" />
              <ellipse cx="6" cy="32" rx="10" ry="5.5" fill="#edd5b6" stroke="#8a6c4e" strokeWidth="1.9" />
              {/* Long Expressive Rabbit Ears */}
              <ellipse cx="-14" cy="-36" rx="7.5" ry="20" transform="rotate(-12 -14 -36)" fill="#f2dfc4" stroke="#8a6c4e" strokeWidth="2.2" />
              <ellipse cx="-14" cy="-35" rx="3.8" ry="13" transform="rotate(-12 -14 -35)" fill="#f7b6c4" />
              <ellipse cx="0" cy="-37" rx="7.5" ry="20" transform="rotate(10 0 -37)" fill="#f2dfc4" stroke="#8a6c4e" strokeWidth="2.2" />
              <ellipse cx="0" cy="-36" rx="3.8" ry="13" transform="rotate(10 0 -36)" fill="#f7b6c4" />
              {/* Round Head */}
              <circle cx="-12" cy="-8" r="18" fill="#f5e4cb" stroke="#8a6c4e" strokeWidth="2.3" />
              {/* Bright Eye, Rosy Cheek & Cute Pink Nose */}
              <circle cx="-19" cy="-11" r="2.8" fill="#23160d" />
              <circle cx="-20" cy="-12" r="1" fill="#ffffff" />
              <ellipse cx="-12" cy="-3" rx="4.5" ry="2.8" fill="#f5a3b5" fillOpacity="0.62" />
              <ellipse cx="-27" cy="-5" rx="3" ry="2.2" fill="#e8879b" />
            </g>
          </g>
        </g>
      )}

      {/* Gently Swaying Painterly Grass Tufts */}
      {grassTufts.map((tuft, idx) => (
        <g key={idx} transform={`translate(${tuft.x} ${tuft.y}) scale(${tuft.s})`}>
          <path
            d="M-22 0 Q-25 -17 -11 -9 Q-9 -26 0 -9 Q7 -28 13 -9 Q24 -17 20 0 Z"
            className="garden-grass-sway fill-[#86ba73] stroke-[#5b8e4c]/75 warm:fill-[#99ae6c] warm:stroke-[#6c8044]/75 dark:fill-[#265835] dark:stroke-[#163620]"
            strokeWidth="2"
            strokeLinejoin="round"
            style={{ transformOrigin: '0px 0px', animationDelay: tuft.d }}
          />
        </g>
      ))}

      {/* Smooth Mossy Corner River Stones */}
      <g className="stroke-[#7c7361]/85 dark:stroke-[#2b2723]" strokeWidth="2.6">
        <ellipse cx="94" cy="838" rx="70" ry="24" className="fill-[#d4c8b2] dark:fill-[#585148]" />
        <ellipse cx="84" cy="830" rx="44" ry="11" className="fill-[#ebe2cf]/75 stroke-none dark:fill-[#6e665c]/50" />
        <ellipse cx="206" cy="844" rx="26" ry="12" className="fill-[#c7bba4] dark:fill-[#4f4941]" />
        <ellipse cx="1474" cy="838" rx="68" ry="23" className="fill-[#d4c8b2] dark:fill-[#585148]" />
        <ellipse cx="1464" cy="830" rx="42" ry="10" className="fill-[#ebe2cf]/75 stroke-none dark:fill-[#6e665c]/50" />
        <ellipse cx="1562" cy="828" rx="18" ry="9" className="fill-[#c7bba4] dark:fill-[#4f4941]" />
      </g>

      {/* Ambient Drifting Spring Blossom Petals (Stage 8: Blossoming Tree) */}
      {stage === 8 && (
        <g className="dark:opacity-75">
          {[
            { x: 820, y: 310, d: '0s', fill: '#ffc0d8' },
            { x: 960, y: 270, d: '-2.2s', fill: '#ffe3ee' },
            { x: 1030, y: 340, d: '-4.6s', fill: '#ffc0d8' },
            { x: 880, y: 380, d: '-3.1s', fill: '#ffd6e6' },
            { x: 770, y: 350, d: '-5.8s', fill: '#ffe3ee' },
          ].map((petal, idx) => (
            <ellipse
              key={idx}
              cx={petal.x}
              cy={petal.y}
              rx="6"
              ry="3.4"
              fill={petal.fill}
              className="garden-petal-drift"
              style={{ animationDelay: petal.d }}
            />
          ))}
        </g>
      )}

      {/* Butterfly #1: Cream & Gold Storybook Butterfly (Stage >= 4, Light & Warm) */}
      <g
        className="transition-opacity duration-700 dark:hidden"
        style={{ opacity: stage >= 4 ? 1 : 0 }}
      >
        <g
          key={tappedId === 'butterfly-gold' ? `bf-gold-${tappedNonce}` : 'bf-gold-idle'}
          className={tappedId === 'butterfly-gold' ? 'garden-hop' : ''}
          style={{ transformOrigin: '1165px 346px' }}
        >
          <g className="garden-butterfly" style={{ transformOrigin: '1165px 346px' }}>
            <g transform="translate(1165 346)">
              <ellipse cx="-8" cy="-4" rx="9.5" ry="6.5" transform="rotate(-24 -8 -4)" fill="#ffe070" stroke="#ba7e1c" strokeWidth="1.4" />
              <ellipse cx="8" cy="-4" rx="9.5" ry="6.5" transform="rotate(24 8 -4)" fill="#ffea94" stroke="#ba7e1c" strokeWidth="1.4" />
              <ellipse cx="-6" cy="5" rx="6.5" ry="4.6" transform="rotate(18 -6 5)" fill="#f5b858" stroke="#ba7e1c" strokeWidth="1.2" />
              <ellipse cx="6" cy="5" rx="6.5" ry="4.6" transform="rotate(-18 6 5)" fill="#f5b858" stroke="#ba7e1c" strokeWidth="1.2" />
              <ellipse cx="0" cy="0" rx="2.2" ry="7.5" fill="#633c1a" />
            </g>
          </g>
        </g>
      </g>

      {/* Butterfly #2: Soft Sky-Lavender Butterfly (Stage >= 6, Light & Warm) */}
      <g
        className="transition-opacity duration-700 dark:hidden"
        style={{ opacity: stage >= 6 ? 0.95 : 0 }}
      >
        <g
          key={tappedId === 'butterfly-sky' ? `bf-sky-${tappedNonce}` : 'bf-sky-idle'}
          className={tappedId === 'butterfly-sky' ? 'garden-hop' : ''}
          style={{ transformOrigin: '660px 410px' }}
        >
          <g className="garden-butterfly-alt" style={{ transformOrigin: '660px 410px' }}>
            <g transform="translate(660 410) scale(0.88)">
              <ellipse cx="-8" cy="-4" rx="9.5" ry="6.5" transform="rotate(-24 -8 -4)" fill="#b9e2ff" stroke="#4f82b0" strokeWidth="1.4" />
              <ellipse cx="8" cy="-4" rx="9.5" ry="6.5" transform="rotate(24 8 -4)" fill="#d6efff" stroke="#4f82b0" strokeWidth="1.4" />
              <ellipse cx="-6" cy="5" rx="6.5" ry="4.6" transform="rotate(18 -6 5)" fill="#c9b8ff" stroke="#5d529c" strokeWidth="1.2" />
              <ellipse cx="6" cy="5" rx="6.5" ry="4.6" transform="rotate(-18 6 5)" fill="#c9b8ff" stroke="#5d529c" strokeWidth="1.2" />
              <ellipse cx="0" cy="0" rx="2.2" ry="7.5" fill="#463b5e" />
            </g>
          </g>
        </g>
      </g>

      {/* Stage 15: Cheerful Golden Honeybee dancing near the Golden Padauk Tree */}
      <g
        className="transition-opacity duration-700 dark:hidden"
        style={{ opacity: stage >= 15 ? 1 : 0 }}
      >
        <g className="garden-butterfly" style={{ transformOrigin: '1192px 452px', animationDelay: '-3.5s' }}>
          <g transform="translate(1192 452)">
            <ellipse cx="-3" cy="-8" rx="7" ry="4.5" transform="rotate(-18 -3 -8)" fill="#e8f7ff" fillOpacity="0.88" stroke="#8bbcd6" strokeWidth="1.2" />
            <ellipse cx="5" cy="-8" rx="6.5" ry="4.2" transform="rotate(18 5 -8)" fill="#e8f7ff" fillOpacity="0.88" stroke="#8bbcd6" strokeWidth="1.2" />
            <ellipse cx="0" cy="0" rx="10" ry="6.5" fill="#ffd23f" stroke="#593610" strokeWidth="1.6" />
            <line x1="-2" y1="-6" x2="-2" y2="6" stroke="#472a0d" strokeWidth="2.6" />
            <line x1="3.5" y1="-5.5" x2="3.5" y2="5.5" stroke="#472a0d" strokeWidth="2.4" />
            <circle cx="-6" cy="-1" r="1.4" fill="#23160d" />
          </g>
        </g>
      </g>

      {/* Calm Handful of Nighttime Fireflies drifting over the Moonlit Meadow (Dark only) */}
      <g className="hidden dark:block">
        {[
          { x: 340, y: 630, d: '0s', r: 3.1 },
          { x: 780, y: 550, d: '-2.2s', r: 3.2 },
          { x: 1290, y: 640, d: '-1.1s', r: 3.0 },
        ].map((ff, idx) => (
          <circle
            key={`night-ff-${idx}`}
            cx={ff.x}
            cy={ff.y}
            r={ff.r}
            fill="#fff3ad"
            className="garden-mote"
            style={{ animationDelay: ff.d }}
          />
        ))}
      </g>
    </svg>
  )
}
