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
            {/* Soft luminous sunlit aura behind the Wonder Tree crown */}
            <ellipse cx="70" cy="56" rx="64" ry="52" fill="#ffe994" fillOpacity="0.22" />
            <ellipse cx="70" cy="54" rx="46" ry="38" fill="#fff6c4" fillOpacity="0.22" />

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
                <circle cx={gx} cy={gy} r="8.2" fill="#ffe68c" fillOpacity="0.28" />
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
  const grassTufts = [
    { x: 112, y: 584, s: 1.0, d: '0s' },
    { x: 274, y: 692, s: 1.18, d: '-1.1s' },
    { x: 438, y: 534, s: 0.88, d: '-2.3s' },
    { x: 520, y: 780, s: 1.08, d: '-0.6s' },
    { x: 725, y: 518, s: 0.84, d: '-1.7s' },
    { x: 1068, y: 682, s: 1.04, d: '-2.8s' },
    { x: 1220, y: 825, s: 1.15, d: '-0.9s' },
    { x: 1335, y: 504, s: 0.88, d: '-2.1s' },
    { x: 1466, y: 578, s: 1.08, d: '-1.5s' },
    { x: 348, y: 846, s: 1.0, d: '-3.1s' },
  ]
  const signLabel = language === 'my' ? 'ဥယျာဉ်' : 'Ou Yin'

  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio={allowTallFrame ? 'xMidYMax meet' : 'xMidYMid slice'}
      className={`pointer-events-none block select-none ${allowTallFrame ? 'overflow-visible' : ''} ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={skyTopLightId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3c8cd2" />
          <stop offset="100%" stopColor="#5aa6e2" />
        </linearGradient>
        <linearGradient id={skyTopWarmId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c48148" />
          <stop offset="100%" stopColor="#d6985e" />
        </linearGradient>
        <linearGradient id={skyTopDarkId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#070e1c" />
          <stop offset="100%" stopColor="#0c1628" />
        </linearGradient>
        <linearGradient id={skyLightId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5aa6e2" />
          <stop offset="44%" stopColor="#94d2f4" />
          <stop offset="80%" stopColor="#d4f1ee" />
          <stop offset="100%" stopColor="#f3f5dc" />
        </linearGradient>
        <linearGradient id={skyWarmId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d6985e" />
          <stop offset="48%" stopColor="#ebc289" />
          <stop offset="84%" stopColor="#f6dfb4" />
          <stop offset="100%" stopColor="#f3ead1" />
        </linearGradient>
        <linearGradient id={skyDarkId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0c1628" />
          <stop offset="52%" stopColor="#162840" />
          <stop offset="100%" stopColor="#213b3d" />
        </linearGradient>
        <linearGradient id={groundLightId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#99ce6e" />
          <stop offset="42%" stopColor="#7eb95c" />
          <stop offset="100%" stopColor="#5d9947" />
        </linearGradient>
        <linearGradient id={groundWarmId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a7bb68" />
          <stop offset="45%" stopColor="#8ba451" />
          <stop offset="100%" stopColor="#6c873e" />
        </linearGradient>
        <linearGradient id={groundDarkId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#274d37" />
          <stop offset="45%" stopColor="#1e3d2b" />
          <stop offset="100%" stopColor="#142b1e" />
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
          <stop offset="0%" stopColor="#f2d6a4" />
          <stop offset="58%" stopColor="#deb87d" />
          <stop offset="100%" stopColor="#c5975a" />
        </linearGradient>
        <linearGradient id={picketWarmId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#e8c48d" />
          <stop offset="58%" stopColor="#cfa468" />
          <stop offset="100%" stopColor="#b28246" />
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
          {/* Soft high-altitude storybook clouds visible in tall phone sky */}
          <g className="garden-cloud-mid fill-white/75 warm:fill-[#fff2d6]/72 dark:fill-[#274060]/42">
            <path d="M180 -128 C180 -164 232 -180 274 -162 C298 -196 364 -198 394 -166 C434 -176 476 -152 476 -124 Z" />
            <path d="M980 -170 C980 -202 1028 -216 1066 -200 C1088 -230 1148 -232 1176 -204 C1212 -212 1248 -190 1248 -166 Z" />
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
        <circle cx="1375" cy="112" r={stage >= 9 ? 185 : 165} fill={`url(#${sunGlowId})`} />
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
              strokeOpacity="0.55"
              transform={`rotate(${idx * 30} 1375 112)`}
            />
          ))}
        </g>
        <circle cx="1375" cy="112" r="40" className="fill-[#fff9d4] warm:fill-[#f7d887]" />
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

      {/* Velvety Crescent Moon (Dark) */}
      <g className="hidden dark:block">
        <circle cx="1375" cy="112" r="115" fill="#f7e39c" fillOpacity="0.14" />
        <circle cx="1375" cy="112" r="64" fill="#f7e39c" fillOpacity="0.1" />
        <path
          d="M1388 78 A37 37 0 1 0 1412 144 A29 29 0 1 1 1388 78 Z"
          fill="#f9e9a8"
          fillOpacity="0.95"
        />
      </g>

      {/* Painterly Billowing Cumulus Clouds (Soft Layered Highlights & Shading) */}
      <g className="garden-cloud-slow">
        <path
          d="M42 162 C42 126 74 102 112 106 C132 54 206 46 246 88 C278 78 318 98 322 132 C346 134 362 150 362 168 C362 184 348 194 330 194 H68 C52 194 42 180 42 162 Z"
          className="fill-[#fffdf7]/95 warm:fill-[#fff6e3]/92 dark:fill-[#283c54]/55"
        />
        <path
          d="M58 176 C108 164 256 164 344 178 C338 189 326 194 312 194 H76 C66 194 61 187 58 176 Z"
          className="fill-[#c7e4f5]/68 warm:fill-[#e8cfa5]/62 dark:fill-[#1b2b3f]/55"
        />
      </g>

      <g className="garden-cloud-mid">
        <path
          d="M798 188 C798 164 820 148 846 152 C864 114 920 108 952 140 C978 134 1006 148 1012 172 C1028 174 1038 186 1038 200 C1038 212 1028 220 1014 220 H816 C804 220 798 208 798 188 Z"
          className="fill-[#fffdf7]/92 warm:fill-[#fff5e2]/88 dark:fill-[#263a52]/48"
        />
        <path
          d="M812 206 C868 196 966 196 1024 206 C1020 216 1010 220 998 220 H826 C818 220 814 215 812 206 Z"
          className="fill-[#c7e4f5]/62 warm:fill-[#e8cfa5]/55 dark:fill-[#1a2a3d]/50"
        />
        <path
          d="M538 272 C538 258 552 248 568 250 C580 232 612 228 630 246 C646 244 660 254 662 266 C672 268 678 276 678 284 C678 290 672 294 664 294 H550 C542 294 538 286 538 272 Z"
          className="fill-[#fffdf7]/82 warm:fill-[#fff4e0]/78 dark:fill-[#24374d]/42"
        />
      </g>

      <g className="garden-cloud-slow" style={{ animationDelay: '-8s' }}>
        <path
          d="M1236 164 C1236 138 1262 118 1292 122 C1312 78 1378 72 1414 110 C1442 104 1474 120 1478 148 C1496 150 1508 162 1508 176 C1508 188 1496 196 1482 196 H1254 C1242 196 1236 184 1236 164 Z"
          className="fill-[#fffdf7]/90 warm:fill-[#fff5e2]/86 dark:fill-[#283c54]/50"
        />
        <path
          d="M1252 182 C1308 172 1418 172 1492 182 C1488 192 1478 196 1466 196 H1266 C1258 196 1254 190 1252 182 Z"
          className="fill-[#c7e4f5]/58 warm:fill-[#e8cfa5]/55 dark:fill-[#1b2b3f]/48"
        />
      </g>

      {/* Layer 1: Misty Distant Mountain Ridge (Atmospheric Depth) */}
      <path
        d="M0 364 Q190 278 410 326 T890 302 T1340 318 T1600 288 V440 H0 Z"
        className="fill-[#9bc9cc]/75 warm:fill-[#c4b190]/75 dark:fill-[#182c3a]"
      />

      {/* Layer 2: Sunlit Rolling Mid-Hills & Distant Woodland Silhouette */}
      <path
        d="M0 388 Q260 322 560 356 T1160 338 T1600 364 V445 H0 Z"
        className="fill-[#80ba7c] warm:fill-[#9aa96c] dark:fill-[#1d3934]"
      />
      {/* Soft distant tree-line domes along the far hill */}
      <g className="fill-[#6ca96a]/75 warm:fill-[#889a5c]/75 dark:fill-[#18312c]">
        {[610, 650, 695, 748, 1085, 1130, 1180, 1235, 1460, 1515, 1565].map((tx, idx) => (
          <circle key={idx} cx={tx} cy={342 + (idx % 3) * 8} r={22 + (idx % 4) * 6} />
        ))}
      </g>

      {/* Layer 3: Near Meadow Ridge behind Fence */}
      <path
        d="M0 404 Q400 374 820 390 T1600 382 V450 H0 Z"
        className="fill-[#74b266] warm:fill-[#8ca259] dark:fill-[#1e3e2f]"
      />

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

      {/* Organic Scalloped Hedgerow Bushes tucked along the Fence */}
      <path
        d="M0 434 Q42 394 92 414 Q142 384 198 412 Q252 388 308 414 Q368 386 424 414 Q484 388 542 414 Q598 386 656 412 Q718 390 778 414 Q842 386 904 412 Q964 388 1022 414 Q1084 384 1146 412 Q1206 388 1266 414 Q1328 384 1390 412 Q1454 388 1518 414 Q1562 396 1600 412 V446 H0 Z"
        className="fill-[#4d9346] warm:fill-[#5e8940] dark:fill-[#1b4129]"
      />
      <path
        d="M0 438 Q56 408 114 424 Q172 402 236 424 Q298 406 364 426 Q430 404 494 424 Q556 406 620 426 Q688 404 752 424 Q820 406 888 426 Q952 404 1018 424 Q1084 406 1152 426 Q1218 404 1286 424 Q1352 406 1420 426 Q1492 404 1554 424 L1600 418 V448 H0 Z"
        className="fill-[#64ad52] warm:fill-[#769f4b] dark:fill-[#245134]"
      />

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
        className="fill-[#3e7b35]/24 warm:fill-[#4a6b29]/24 dark:fill-black/32"
      />
      <ellipse
        cx="910"
        cy="610"
        rx="640"
        ry="155"
        className="fill-[#c4e686]/34 warm:fill-[#d6dc88]/26 dark:fill-[#336645]/22"
      />
      <ellipse
        cx="800"
        cy="888"
        rx="840"
        ry="112"
        className="fill-[#437f35]/28 warm:fill-[#516d2b]/28 dark:fill-[#0c1e13]/48"
      />

      {/* Cozy Winding Stepping Stones leading gently toward the Soil Bed */}
      <g className="fill-[#ece2cc]/82 stroke-[#a89b82]/65 warm:fill-[#ead8b8]/82 warm:stroke-[#9a8360]/65 dark:fill-[#4e4942]/75 dark:stroke-[#2b2722]" strokeWidth="2.2">
        <ellipse cx="905" cy="872" rx="46" ry="15" />
        <ellipse cx="954" cy="832" rx="34" ry="11.5" />
        <ellipse cx="916" cy="798" rx="26" ry="9" />
      </g>

      {/* Golden Wonder Shimmer Pool on Meadow at Stage 10 */}
      <ellipse
        cx="928"
        cy="742"
        rx="290"
        ry="76"
        className="fill-[#fff2a8]/35 transition-opacity duration-700 dark:fill-[#ffe082]/14"
        style={{ opacity: stage >= 10 ? 1 : 0 }}
      />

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

      {/* Crafted Storybook Wooden "Ou Yin / ဥယျာဉ်" Signboard on Upper-Left */}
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

        {/* Bilingual Wood-Carved Title ("Ou Yin" / "ဥယျာဉ်") */}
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
      </g>

      {/* Gently Swaying Painterly Grass Tufts */}
      {grassTufts.map((tuft, idx) => (
        <g key={idx} transform={`translate(${tuft.x} ${tuft.y}) scale(${tuft.s})`}>
          <path
            d="M-22 0 Q-25 -17 -11 -9 Q-9 -26 0 -9 Q7 -28 13 -9 Q24 -17 20 0 Z"
            className="garden-grass-sway fill-[#5ea648] stroke-[#37722b]/85 warm:fill-[#6f9740] warm:stroke-[#476926]/85 dark:fill-[#265835] dark:stroke-[#163620]"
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

      {/* Butterfly #2: Soft Sky-Lavender Butterfly (Stage >= 6, Light & Warm) */}
      <g
        className="transition-opacity duration-700 dark:hidden"
        style={{ opacity: stage >= 6 ? 0.95 : 0 }}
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
    </svg>
  )
}
