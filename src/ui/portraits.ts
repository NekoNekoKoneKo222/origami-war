import { CharacterId } from '../types';

/**
 * Stylish anime-cel SVG bust portraits for each of the 5 DREAMER characters,
 * pairing their signature headwear, outfit accents, palette, and floating Clone Soul.
 */
export function renderCharacterPortraitSVG(charId: CharacterId, compact = false): string {
  const sizeClass = compact ? 'portrait-svg portrait-svg-compact' : 'portrait-svg portrait-svg-full';
  switch (charId) {
    case 'rei':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="REI portrait">
          <defs>
            <linearGradient id="bg-rei" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0b152a"/>
              <stop offset="100%" stop-color="#172b52"/>
            </linearGradient>
            <linearGradient id="glow-rei" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.45"/>
              <stop offset="100%" stop-color="#0ea5e9" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-rei)"/>
          <path d="M0 150 L180 110 L180 200 L0 200 Z" fill="url(#glow-rei)"/>
          <!-- Cyber grid lines -->
          <g stroke="#38bdf8" stroke-opacity="0.16" stroke-width="1">
            <line x1="0" y1="40" x2="180" y2="40"/>
            <line x1="0" y1="80" x2="180" y2="80"/>
            <line x1="45" y1="0" x2="45" y2="200"/>
            <line x1="135" y1="0" x2="135" y2="200"/>
          </g>
          <!-- Hoodie shoulders & collar -->
          <path d="M24 200 C30 148, 52 132, 90 132 C128 132, 150 148, 156 200 Z" fill="#162038" stroke="#38bdf8" stroke-width="2.5"/>
          <path d="M56 138 L90 166 L124 138 L114 126 L66 126 Z" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
          <path d="M74 160 L90 198 L106 160" fill="none" stroke="#38bdf8" stroke-width="2.5"/>
          <!-- Neck & Head -->
          <rect x="78" y="114" width="24" height="22" rx="8" fill="#f5d5c0"/>
          <ellipse cx="90" cy="84" rx="33" ry="38" fill="#fbe2cf" stroke="#0f172a" stroke-width="2"/>
          <!-- Sharp dark hair -->
          <path d="M54 84 C52 44, 72 34, 92 34 C114 34, 130 48, 127 84 C121 68, 110 62, 98 62 L92 76 L84 62 C70 64, 62 72, 54 84 Z" fill="#1e293b" stroke="#0b0f1e" stroke-width="2"/>
          <!-- Cyber headset & glowing cyan visor -->
          <path d="M54 78 C54 44, 126 44, 126 78" fill="none" stroke="#38bdf8" stroke-width="4"/>
          <rect x="49" y="72" width="11" height="22" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
          <rect x="120" y="72" width="11" height="22" rx="4" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
          <!-- Cool eyes -->
          <path d="M68 85 L82 83 L80 90 L70 90 Z" fill="#0f172a"/>
          <circle cx="76" cy="86" r="2.2" fill="#38bdf8"/>
          <path d="M112 85 L98 83 L100 90 L110 90 Z" fill="#0f172a"/>
          <circle cx="104" cy="86" r="2.2" fill="#38bdf8"/>
          <!-- Subtle smirk -->
          <path d="M84 104 Q91 107 97 103" fill="none" stroke="#7c5a4a" stroke-width="2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Pico -->
          <g transform="translate(144, 42)">
            <circle cx="0" cy="0" r="16" fill="#38bdf8" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/>
            <rect x="-15" y="-14" width="6" height="6" fill="#a3e635"/>
            <rect x="10" y="-12" width="5" height="5" fill="#7dd3fc"/>
            <circle cx="-3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <circle cx="3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <path d="M-3 4 Q0 7 3 4" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'shigure':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="SHIGURE portrait">
          <defs>
            <linearGradient id="bg-shigure" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0d1b34"/>
              <stop offset="100%" stop-color="#1e3a5f"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-shigure)"/>
          <!-- Diagonal rain streaks -->
          <g stroke="#93c5fd" stroke-opacity="0.25" stroke-width="1.5">
            <line x1="28" y1="12" x2="14" y2="62"/>
            <line x1="72" y1="6" x2="58" y2="54"/>
            <line x1="152" y1="18" x2="138" y2="68"/>
            <line x1="168" y1="78" x2="154" y2="128"/>
          </g>
          <!-- Long raincoat & high collar capelet -->
          <path d="M22 200 C30 144, 54 128, 90 128 C126 128, 150 144, 158 200 Z" fill="#1c3152" stroke="#60a5fa" stroke-width="2.5"/>
          <path d="M44 138 L90 162 L136 138 L124 122 L56 122 Z" fill="#274066" stroke="#93c5fd" stroke-width="2"/>
          <line x1="90" y1="162" x2="90" y2="200" stroke="#60a5fa" stroke-width="2"/>
          <!-- Neck & Head -->
          <rect x="79" y="114" width="22" height="20" rx="7" fill="#f6d8c5"/>
          <ellipse cx="90" cy="84" rx="32" ry="37" fill="#fce4d4" stroke="#0f172a" stroke-width="2"/>
          <!-- Silver-blue calm bob hair -->
          <path d="M52 108 C48 52, 66 34, 90 34 C114 34, 132 52, 128 108 L120 96 C120 68, 110 60, 96 62 L88 74 L80 60 C68 62, 60 72, 60 96 Z" fill="#94a3b8" stroke="#1e293b" stroke-width="2"/>
          <!-- Raindrop hairpin -->
          <path d="M114 60 C118 66, 118 72, 114 72 C110 72, 110 66, 114 60 Z" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.2"/>
          <!-- Calm gentle eyes -->
          <path d="M68 86 Q75 81 82 86" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="75" cy="88" r="2.6" fill="#2563eb"/>
          <path d="M98 86 Q105 81 112 86" fill="none" stroke="#1e293b" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="105" cy="88" r="2.6" fill="#2563eb"/>
          <path d="M86 104 Q90 106 94 104" fill="none" stroke="#8c6858" stroke-width="1.8" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Ame -->
          <g transform="translate(144, 42)">
            <circle cx="0" cy="0" r="16" fill="#60a5fa" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11" fill="#60a5fa" stroke="#e0f2fe" stroke-width="1.5"/>
            <path d="M-14 -8 C-11 -3, -11 1, -14 1 C-17 1, -17 -3, -14 -8 Z" fill="#bae6fd"/>
            <path d="M-4 -1 Q-2 -3 0 -1 M2 -1 Q4 -3 6 -1" fill="none" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'signal':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="SIGNAL portrait">
          <defs>
            <linearGradient id="bg-signal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#220d17"/>
              <stop offset="100%" stop-color="#451629"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-signal)"/>
          <!-- Caution hazard stripes -->
          <g fill="#facc15" fill-opacity="0.14">
            <polygon points="0,165 30,165 10,200 -20,200"/>
            <polygon points="50,165 80,165 60,200 30,200"/>
            <polygon points="100,165 130,165 110,200 80,200"/>
            <polygon points="150,165 180,165 160,200 130,200"/>
          </g>
          <!-- Broad shoulders & Traffic safety vest -->
          <path d="M16 200 C24 142, 48 128, 90 128 C132 128, 156 142, 164 200 Z" fill="#3b1724" stroke="#f43f5e" stroke-width="2.5"/>
          <!-- Reflective neon yellow X straps -->
          <path d="M52 134 L126 198 M128 134 L54 198" stroke="#facc15" stroke-width="8" stroke-opacity="0.9"/>
          <rect x="26" y="138" width="22" height="14" rx="4" fill="#f43f5e"/>
          <rect x="132" y="138" width="22" height="14" rx="4" fill="#f43f5e"/>
          <!-- Neck & Head -->
          <rect x="77" y="114" width="26" height="20" rx="6" fill="#f0c8ae"/>
          <ellipse cx="90" cy="86" rx="33" ry="36" fill="#f8d8c2" stroke="#0f172a" stroke-width="2"/>
          <!-- Peaked traffic warden cap -->
          <path d="M50 64 C54 38, 126 38, 130 64 Z" fill="#1e293b" stroke="#f43f5e" stroke-width="2"/>
          <path d="M46 64 Q90 54 134 64 L128 72 Q90 64 52 72 Z" fill="#0f172a" stroke="#facc15" stroke-width="1.5"/>
          <polygon points="90,46 98,58 82,58" fill="#f43f5e" stroke="#fff" stroke-width="1.2"/>
          <!-- Determined eyes -->
          <path d="M66 84 L82 86" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>
          <circle cx="75" cy="90" r="2.6" fill="#e11d48"/>
          <path d="M114 84 L98 86" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>
          <circle cx="105" cy="90" r="2.6" fill="#e11d48"/>
          <line x1="82" y1="106" x2="98" y2="106" stroke="#7c5a4a" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Tomaru -->
          <g transform="translate(144, 42)">
            <circle cx="0" cy="0" r="16" fill="#f43f5e" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11" fill="#f43f5e" stroke="#ffe4e6" stroke-width="1.5"/>
            <polygon points="0,-20 8,-8 -8,-8" fill="#f43f5e" stroke="#fff" stroke-width="1.2"/>
            <line x1="-5" y1="-2" x2="-1" y2="0" stroke="#0f172a" stroke-width="1.6"/>
            <line x1="5" y1="-2" x2="1" y2="0" stroke="#0f172a" stroke-width="1.6"/>
            <path d="M-3 5 L3 5" stroke="#0f172a" stroke-width="1.5"/>
          </g>
        </svg>
      `;

    case 'iroha':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="IROHA portrait">
          <defs>
            <linearGradient id="bg-iroha" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#1f1038"/>
              <stop offset="100%" stop-color="#3b1764"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-iroha)"/>
          <!-- Colorful paint splashes -->
          <circle cx="28" cy="44" r="14" fill="#f472b6" fill-opacity="0.25"/>
          <circle cx="152" cy="148" r="18" fill="#38bdf8" fill-opacity="0.24"/>
          <circle cx="32" cy="156" r="10" fill="#fbbf24" fill-opacity="0.28"/>
          <!-- Painter smock & colorful scarf -->
          <path d="M28 200 C34 148, 56 134, 90 134 C124 134, 146 148, 152 200 Z" fill="#2e154c" stroke="#c084fc" stroke-width="2.5"/>
          <path d="M52 136 Q90 156 128 136 L122 152 Q90 168 58 152 Z" fill="#f472b6" stroke="#fde047" stroke-width="2"/>
          <path d="M110 148 L126 196 L108 196 L98 156 Z" fill="#38bdf8"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="8" fill="#fbe0cc"/>
          <ellipse cx="90" cy="86" rx="31" ry="35" fill="#fde7d7" stroke="#0f172a" stroke-width="2"/>
          <!-- Playful purple hair -->
          <path d="M54 96 C50 56, 68 42, 90 42 C112 42, 130 56, 126 96 C120 74, 108 66, 94 68 L84 78 L76 66 C66 68, 58 78, 54 96 Z" fill="#4c1d95" stroke="#1e1b4b" stroke-width="2"/>
          <!-- Tilted Artist Beret -->
          <path d="M46 60 C46 32, 118 24, 134 52 C112 48, 72 52, 46 60 Z" fill="#c084fc" stroke="#f5d0fe" stroke-width="2"/>
          <circle cx="88" cy="30" r="4.5" fill="#f472b6"/>
          <!-- Bright expressive eyes -->
          <circle cx="75" cy="88" r="4" fill="#7e22ce"/>
          <circle cx="76.5" cy="86.5" r="1.4" fill="#fff"/>
          <circle cx="105" cy="88" r="4" fill="#0ea5e9"/>
          <circle cx="106.5" cy="86.5" r="1.4" fill="#fff"/>
          <!-- Cheerful grin -->
          <path d="M82 102 Q90 110 98 102" fill="none" stroke="#8c5a4c" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Palette -->
          <g transform="translate(144, 42)">
            <circle cx="0" cy="0" r="16" fill="#c084fc" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11" fill="#c084fc" stroke="#f5d0fe" stroke-width="1.5"/>
            <circle cx="-13" cy="-8" r="3.2" fill="#f43f5e"/>
            <circle cx="13" cy="-8" r="3.2" fill="#fbbf24"/>
            <circle cx="0" cy="-15" r="3.2" fill="#38bdf8"/>
            <circle cx="-3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <circle cx="3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <path d="M-3 4 Q0 7 3 4" fill="none" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'rail':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="RAIL portrait">
          <defs>
            <linearGradient id="bg-rail" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#17192d"/>
              <stop offset="100%" stop-color="#312416"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-rail)"/>
          <!-- Speed rail perspective lines -->
          <g stroke="#fbbf24" stroke-opacity="0.2" stroke-width="2">
            <line x1="0" y1="185" x2="180" y2="115"/>
            <line x1="0" y1="196" x2="180" y2="132"/>
          </g>
          <!-- Conductor jacket & golden epaulettes -->
          <path d="M22 200 C28 144, 52 130, 90 130 C128 130, 152 144, 158 200 Z" fill="#1e2238" stroke="#fbbf24" stroke-width="2.5"/>
          <rect x="34" y="136" width="22" height="9" rx="3" fill="#fbbf24"/>
          <rect x="124" y="136" width="22" height="9" rx="3" fill="#fbbf24"/>
          <!-- Conductor golden scarf -->
          <path d="M60 134 Q90 154 120 134 L114 148 Q90 164 66 148 Z" fill="#d97706" stroke="#fde047" stroke-width="1.8"/>
          <circle cx="78" cy="168" r="3" fill="#fbbf24"/>
          <circle cx="102" cy="168" r="3" fill="#fbbf24"/>
          <circle cx="78" cy="184" r="3" fill="#fbbf24"/>
          <circle cx="102" cy="184" r="3" fill="#fbbf24"/>
          <!-- Neck & Head -->
          <rect x="79" y="114" width="22" height="20" rx="7" fill="#f5d4be"/>
          <ellipse cx="90" cy="86" rx="31" ry="36" fill="#fbe1ce" stroke="#0f172a" stroke-width="2"/>
          <!-- Sharp dark navy hair -->
          <path d="M56 88 C54 58, 70 46, 90 46 C110 46, 126 58, 124 88 C118 72, 108 66, 96 68 L90 78 L84 68 C72 68, 62 74, 56 88 Z" fill="#1e1b4b"/>
          <!-- Conductor Peaked Cap with gold trim -->
          <path d="M48 62 C52 34, 128 34, 132 62 Z" fill="#1e2238" stroke="#fbbf24" stroke-width="2"/>
          <rect x="52" y="54" width="76" height="7" fill="#fbbf24"/>
          <path d="M46 62 Q90 54 134 62 L126 70 Q90 62 54 70 Z" fill="#0f172a"/>
          <circle cx="90" cy="47" r="5" fill="#fde047" stroke="#78350f" stroke-width="1.5"/>
          <!-- Focused amber eyes -->
          <path d="M68 85 L82 86" stroke="#0f172a" stroke-width="2.5"/>
          <circle cx="75" cy="90" r="2.6" fill="#d97706"/>
          <path d="M112 85 L98 86" stroke="#0f172a" stroke-width="2.5"/>
          <circle cx="105" cy="90" r="2.6" fill="#d97706"/>
          <path d="M84 105 Q90 107 96 104" fill="none" stroke="#7c5a4a" stroke-width="2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Dia -->
          <g transform="translate(144, 42)">
            <circle cx="0" cy="0" r="16" fill="#fbbf24" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11" fill="#fbbf24" stroke="#fef9c3" stroke-width="1.5"/>
            <ellipse cx="0" cy="-14" rx="8" ry="3" fill="none" stroke="#fde047" stroke-width="2"/>
            <circle cx="-3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <circle cx="3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <path d="M-3 4 Q0 7 3 4" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'unknown':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="UNKNOWN portrait">
          <defs>
            <linearGradient id="bg-unknown" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0b1224"/>
              <stop offset="58%" stop-color="#14192e"/>
              <stop offset="100%" stop-color="#2a0912"/>
            </linearGradient>
            <linearGradient id="leak-unknown" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.35"/>
              <stop offset="55%" stop-color="#991b1b" stop-opacity="0.45"/>
              <stop offset="100%" stop-color="#dc2626" stop-opacity="0.15"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-unknown)"/>
          <path d="M0 155 Q70 115 180 135 L180 200 L0 200 Z" fill="url(#leak-unknown)"/>
          <!-- Irregular leaking crimson-black soul wisps & blue fantasy sparks -->
          <g fill="none" stroke-linecap="round">
            <path d="M36 168 Q18 130 34 96 Q42 74 28 54" stroke="#991b1b" stroke-width="4" stroke-opacity="0.65"/>
            <path d="M36 168 Q22 132 36 98" stroke="#ef4444" stroke-width="1.5" stroke-opacity="0.75"/>
            <path d="M148 176 Q164 140 144 108" stroke="#991b1b" stroke-width="3.5" stroke-opacity="0.6"/>
            <circle cx="28" cy="128" r="3" fill="#3b82f6" fill-opacity="0.75"/>
            <circle cx="48" cy="144" r="2.2" fill="#ef4444" fill-opacity="0.8"/>
          </g>
          <!-- Ordinary boy casual hoodie -->
          <path d="M24 200 C30 148, 52 132, 90 132 C128 132, 150 148, 156 200 Z" fill="#334155" stroke="#64748b" stroke-width="2.2"/>
          <!-- Hoodie collar & drawstrings -->
          <path d="M58 136 Q90 156 122 136 L114 124 Q90 136 66 124 Z" fill="#1e293b" stroke="#3b82f6" stroke-width="1.6"/>
          <line x1="78" y1="146" x2="76" y2="178" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round"/>
          <line x1="102" y1="146" x2="104" y2="176" stroke="#cbd5e1" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="7" fill="#f3d5c0"/>
          <ellipse cx="90" cy="84" rx="31" ry="36" fill="#fae1ce" stroke="#0f172a" stroke-width="2"/>
          <!-- Messy dark hair -->
          <path d="M54 90 C50 48, 68 32, 92 32 C114 32, 130 48, 127 90 C121 72, 110 64, 98 66 L90 79 L82 64 C70 66, 61 74, 54 90 Z" fill="#1e293b" stroke="#0b0f1e" stroke-width="2"/>
          <!-- Slightly tired eyes (blue glow + subtle fatigue line) -->
          <path d="M67 84 L82 85" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="75" cy="89" r="2.7" fill="#3b82f6"/>
          <path d="M70 94 Q75 96 80 94" fill="none" stroke="#94a3b8" stroke-width="1.1"/>
          <path d="M98 85 L113 84" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="105" cy="89" r="2.7" fill="#3b82f6"/>
          <path d="M100 94 Q105 96 110 94" fill="none" stroke="#94a3b8" stroke-width="1.1"/>
          <!-- Tired neutral/sighing mouth -->
          <path d="M84 105 Q90 103 96 106" fill="none" stroke="#7c5a4a" stroke-width="1.9" stroke-linecap="round"/>
          <!-- Leaking crimson-black Rogue Soul -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="18" fill="#7f1d1d" fill-opacity="0.45"/>
            <circle cx="0" cy="0" r="12" fill="#1c060c" stroke="#ef4444" stroke-width="2"/>
            <path d="M-9 -8 L-14 -16 L-4 -11 M9 -8 L14 -16 L4 -11" fill="#991b1b" stroke="#ef4444" stroke-width="1.2"/>
            <path d="M-6 -2 L-1 1 L-5 2 Z" fill="#ef4444"/>
            <path d="M6 -2 L1 1 L5 2 Z" fill="#ef4444"/>
            <path d="M-5 5 Q0 9 5 5" fill="none" stroke="#fca5a5" stroke-width="1.6" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'null':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="NULL portrait">
          <defs>
            <linearGradient id="bg-null" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#090b10"/>
              <stop offset="100%" stop-color="#1e2430"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-null)"/>
          <!-- Pure white geometric imagination lines (NO clone soul) -->
          <g stroke="#ffffff" stroke-opacity="0.22" stroke-width="1.5" fill="none">
            <circle cx="90" cy="84" r="58"/>
            <line x1="24" y1="150" x2="156" y2="20"/>
          </g>
          <!-- Simple monochrome black & white coat -->
          <path d="M24 200 C30 144, 52 130, 90 130 C128 130, 150 144, 156 200 Z" fill="#0f172a" stroke="#f8fafc" stroke-width="2.4"/>
          <path d="M64 134 L90 176 L116 134 L108 122 L72 122 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.8"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="7" fill="#f3e5dc"/>
          <ellipse cx="90" cy="84" rx="31" ry="36" fill="#faf0e8" stroke="#0f172a" stroke-width="2"/>
          <!-- Clean monochrome silver-white hair -->
          <path d="M54 96 C52 50, 68 34, 90 34 C112 34, 128 50, 126 96 C120 74, 110 64, 96 64 L90 76 L82 64 C68 66, 60 76, 54 96 Z" fill="#e2e8f0" stroke="#0f172a" stroke-width="2"/>
          <!-- Cool monochrome eyes -->
          <line x1="68" y1="84" x2="82" y2="84" stroke="#0f172a" stroke-width="2.5"/>
          <circle cx="75" cy="88" r="2.7" fill="#334155"/>
          <line x1="98" y1="84" x2="112" y2="84" stroke="#0f172a" stroke-width="2.5"/>
          <circle cx="105" cy="88" r="2.7" fill="#334155"/>
          <line x1="85" y1="104" x2="95" y2="104" stroke="#64748b" stroke-width="1.8" stroke-linecap="round"/>
          <!-- Pure white manifestation spark (no soul!) -->
          <g transform="translate(144, 42)" opacity="0.85">
            <polygon points="0,-13 4,-4 13,0 4,4 0,13 -4,4 -13,0 -4,-4" fill="#ffffff" fill-opacity="0.85"/>
          </g>
        </svg>
      `;

    case 'mirror':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="MIRROR portrait">
          <defs>
            <linearGradient id="bg-mirror" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0b1018"/>
              <stop offset="50%" stop-color="#1e293b"/>
              <stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-mirror)"/>
          <!-- Symmetric glass shards & center mirror axis -->
          <line x1="90" y1="0" x2="90" y2="200" stroke="#e2e8f0" stroke-opacity="0.22" stroke-width="1.5" stroke-dasharray="4 4"/>
          <g fill="#f8fafc" fill-opacity="0.24">
            <polygon points="18,26 42,46 24,66"/>
            <polygon points="162,26 138,46 156,66"/>
            <polygon points="22,138 46,162 20,178"/>
            <polygon points="158,138 134,162 160,178"/>
          </g>
          <!-- Symmetrical silver-white-black jacket -->
          <path d="M22 200 C30 144, 52 130, 90 130 C128 130, 150 144, 158 200 Z" fill="#0f172a" stroke="#e2e8f0" stroke-width="2.5"/>
          <path d="M90 130 L158 200 L90 200 Z" fill="#1e293b"/>
          <path d="M52 134 L90 174 L128 134 L116 122 L64 122 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="7" fill="#f7dfd0"/>
          <ellipse cx="90" cy="84" rx="31" ry="36" fill="#fdebe0" stroke="#0f172a" stroke-width="2"/>
          <!-- Symmetrical silver-white hair -->
          <path d="M52 104 C48 50, 66 32, 90 32 C114 32, 132 50, 128 104 C120 76, 110 64, 96 64 L90 78 L84 64 C70 64, 60 76, 52 104 Z" fill="#f1f5f9" stroke="#334155" stroke-width="2"/>
          <!-- Confident silver-blue eyes -->
          <circle cx="75" cy="87" r="3.4" fill="#38bdf8"/>
          <circle cx="76" cy="85.8" r="1.2" fill="#fff"/>
          <circle cx="105" cy="87" r="3.4" fill="#38bdf8"/>
          <circle cx="106" cy="85.8" r="1.2" fill="#fff"/>
          <path d="M84 104 Q90 109 96 104" fill="none" stroke="#64748b" stroke-width="2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Kagami (same smug expression) -->
          <g transform="translate(144, 42)">
            <circle cx="0" cy="0" r="16" fill="#e2e8f0" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11" fill="#f8fafc" stroke="#38bdf8" stroke-width="1.8"/>
            <polygon points="0,-20 6,-11 0,-5 -6,-11" fill="#ffffff" stroke="#94a3b8" stroke-width="1.2"/>
            <circle cx="-3.5" cy="-1" r="1.4" fill="#0f172a"/>
            <circle cx="3.5" cy="-1" r="1.4" fill="#0f172a"/>
            <path d="M-3 4 Q0 7 3 4" fill="none" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'click':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="CLICK portrait">
          <defs>
            <linearGradient id="bg-click" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#07131a"/>
              <stop offset="100%" stop-color="#0d2624"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-click)"/>
          <!-- Cyan & lime-green drag-select dashed rectangle -->
          <rect x="16" y="18" width="148" height="164" fill="none" stroke="#22d3ee" stroke-opacity="0.38" stroke-width="2" stroke-dasharray="7 5"/>
          <rect x="24" y="26" width="44" height="28" fill="#a3e635" fill-opacity="0.14" stroke="#a3e635" stroke-opacity="0.45" stroke-width="1.2"/>
          <!-- Black jacket with cyan & lime-green electronic trim -->
          <path d="M22 200 C30 144, 52 130, 90 130 C128 130, 150 144, 158 200 Z" fill="#0f172a" stroke="#22d3ee" stroke-width="2.5"/>
          <path d="M56 134 L90 172 L124 134 L112 122 L68 122 Z" fill="#1e293b" stroke="#a3e635" stroke-width="2"/>
          <line x1="90" y1="172" x2="90" y2="200" stroke="#22d3ee" stroke-width="2.2"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="7" fill="#f6d8c5"/>
          <ellipse cx="90" cy="84" rx="31" ry="36" fill="#fde5d4" stroke="#0f172a" stroke-width="2"/>
          <!-- Spiky dark hair -->
          <path d="M52 94 C48 48, 66 32, 92 32 C116 32, 134 48, 128 94 L118 72 L106 62 L94 74 L84 58 L70 68 Z" fill="#1e293b" stroke="#090d16" stroke-width="2"/>
          <!-- Cyan/lime electronic cursor visor band -->
          <rect x="54" y="60" width="72" height="10" rx="4" fill="#0f172a" stroke="#22d3ee" stroke-width="1.8"/>
          <polygon points="86,62 96,65 89,69" fill="#a3e635"/>
          <!-- Sharp cyan/lime eyes -->
          <circle cx="75" cy="88" r="3.6" fill="#06b6d4"/>
          <circle cx="76.5" cy="86.5" r="1.3" fill="#fff"/>
          <circle cx="105" cy="88" r="3.6" fill="#84cc16"/>
          <circle cx="106.5" cy="86.5" r="1.3" fill="#fff"/>
          <path d="M82 103 Q90 109 98 103" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Pointer (cyan & lime cursor) -->
          <g transform="translate(144, 42)">
            <circle cx="0" cy="0" r="16" fill="#22d3ee" fill-opacity="0.3"/>
            <circle cx="0" cy="0" r="11" fill="#0f172a" stroke="#a3e635" stroke-width="2"/>
            <polygon points="-4,-22 8,-10 1,-10 4,-4 0,-3 -3,-9 -6,-6" fill="#a3e635" stroke="#ffffff" stroke-width="1.2"/>
            <circle cx="-3.5" cy="-1" r="1.4" fill="#22d3ee"/>
            <circle cx="3.5" cy="-1" r="1.4" fill="#22d3ee"/>
            <path d="M-3 4 Q0 7 3 4" fill="none" stroke="#a3e635" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'programmer':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="NORMAL PROGRAMMER portrait">
          <defs>
            <linearGradient id="bg-prog" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#070d16"/>
              <stop offset="55%" stop-color="#0f1d28"/>
              <stop offset="100%" stop-color="#13261b"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-prog)"/>
          <!-- Floating terminal code lines -->
          <g fill="#a3e635" fill-opacity="0.22" font-family="monospace" font-size="10">
            <text x="10" y="28">&gt; hello_world()</text>
            <text x="12" y="172">{ bug: true }</text>
            <text x="108" y="186">v2.0.0</text>
          </g>
          <g stroke="#38bdf8" stroke-opacity="0.2" stroke-width="1.2">
            <rect x="12" y="120" width="38" height="24" fill="none"/>
            <line x1="16" y1="128" x2="44" y2="128"/>
            <line x1="16" y1="135" x2="36" y2="135"/>
          </g>
          <!-- Black hoodie with lime-green & cyan trim -->
          <path d="M22 200 C28 146, 52 130, 90 130 C128 130, 152 146, 158 200 Z" fill="#111827" stroke="#a3e635" stroke-width="2.5"/>
          <path d="M56 134 Q90 156 124 134 L116 122 Q90 136 64 122 Z" fill="#1f2937" stroke="#38bdf8" stroke-width="2"/>
          <line x1="78" y1="146" x2="76" y2="178" stroke="#a3e635" stroke-width="2.4" stroke-linecap="round"/>
          <line x1="102" y1="146" x2="104" y2="178" stroke="#38bdf8" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="7" fill="#f7d9c4"/>
          <ellipse cx="90" cy="85" rx="31" ry="35" fill="#fde5d3" stroke="#0f172a" stroke-width="2"/>
          <!-- Messy energetic dark hair -->
          <path d="M52 92 C48 48, 66 32, 92 32 C116 32, 134 48, 128 92 L118 70 L105 60 L92 75 L80 58 L66 70 Z" fill="#1e293b" stroke="#0b0f1e" stroke-width="2"/>
          <!-- Over-ear headphones (black with lime & cyan LED rings) -->
          <path d="M53 80 C53 38, 127 38, 127 80" fill="none" stroke="#111827" stroke-width="6"/>
          <path d="M53 80 C53 38, 127 38, 127 80" fill="none" stroke="#a3e635" stroke-width="2"/>
          <rect x="47" y="72" width="12" height="24" rx="5" fill="#111827" stroke="#38bdf8" stroke-width="2"/>
          <rect x="121" y="72" width="12" height="24" rx="5" fill="#111827" stroke="#a3e635" stroke-width="2"/>
          <!-- Cheerful carefree middle-schooler eyes & big grin -->
          <circle cx="75" cy="87" r="3.8" fill="#111827"/>
          <circle cx="76.4" cy="85.4" r="1.4" fill="#a3e635"/>
          <circle cx="105" cy="87" r="3.8" fill="#111827"/>
          <circle cx="106.4" cy="85.4" r="1.4" fill="#38bdf8"/>
          <path d="M80 102 Q90 112 100 102" fill="none" stroke="#7c5a4a" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Lint (translucent cyan body, dark-rimmed glasses, debug window) -->
          <g transform="translate(143, 44)">
            <circle cx="0" cy="0" r="17" fill="#38bdf8" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11.5" fill="#38bdf8" fill-opacity="0.78" stroke="#e0f2fe" stroke-width="1.5"/>
            <!-- Strict glasses on the soul -->
            <rect x="-8.5" y="-4" width="7" height="5" rx="1" fill="#0f172a" fill-opacity="0.35" stroke="#0f172a" stroke-width="1.5"/>
            <rect x="1.5" y="-4" width="7" height="5" rx="1" fill="#0f172a" fill-opacity="0.35" stroke="#0f172a" stroke-width="1.5"/>
            <line x1="-1.5" y1="-1.5" x2="1.5" y2="-1.5" stroke="#0f172a" stroke-width="1.4"/>
            <!-- Calm strict mouth -->
            <line x1="-3" y1="5" x2="3" y2="5" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>
            <!-- Mini floating debug window -->
            <rect x="-20" y="-19" width="16" height="10" rx="1.5" fill="#0f172a" stroke="#a3e635" stroke-width="1.2"/>
            <line x1="-17" y1="-14" x2="-7" y2="-14" stroke="#38bdf8" stroke-width="1.2"/>
          </g>
        </svg>
      `;

    case 'editor':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="EDITOR portrait">
          <defs>
            <linearGradient id="bg-editor" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#140924"/>
              <stop offset="55%" stop-color="#271042"/>
              <stop offset="100%" stop-color="#361227"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-editor)"/>
          <!-- Video editing timeline tracks & playhead in backdrop -->
          <g opacity="0.28">
            <rect x="8" y="148" width="54" height="8" rx="2" fill="#a855f7"/>
            <rect x="68" y="148" width="42" height="8" rx="2" fill="#ef4444"/>
            <rect x="116" y="148" width="56" height="8" rx="2" fill="#f8fafc"/>
            <rect x="16" y="162" width="76" height="7" rx="2" fill="#c084fc"/>
            <rect x="98" y="162" width="66" height="7" rx="2" fill="#fb7185"/>
            <line x1="90" y1="138" x2="90" y2="180" stroke="#ef4444" stroke-width="2"/>
            <polygon points="85,138 95,138 90,145" fill="#ef4444"/>
          </g>
          <!-- Red, white, and purple casual video creator jacket -->
          <path d="M22 200 C28 144, 52 130, 90 130 C128 130, 152 144, 158 200 Z" fill="#3b1254" stroke="#a855f7" stroke-width="2.5"/>
          <path d="M54 134 L90 174 L126 134 L116 122 L64 122 Z" fill="#f8fafc" stroke="#ef4444" stroke-width="2"/>
          <path d="M26 176 L58 146 L52 200 L22 200 Z" fill="#ef4444" fill-opacity="0.88"/>
          <path d="M154 176 L122 146 L128 200 L158 200 Z" fill="#ef4444" fill-opacity="0.88"/>
          <!-- Small action camera clipped near chest/shoulder -->
          <rect x="122" y="158" width="18" height="13" rx="3" fill="#0f172a" stroke="#f8fafc" stroke-width="1.5"/>
          <circle cx="131" cy="164.5" r="3.5" fill="#a855f7" stroke="#ef4444" stroke-width="1.2"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="7" fill="#f6d8c5"/>
          <ellipse cx="90" cy="85" rx="31" ry="35" fill="#fde5d4" stroke="#0f172a" stroke-width="2"/>
          <!-- Bright casual dark hair with purple highlight -->
          <path d="M52 94 C48 48, 66 32, 92 32 C116 32, 134 48, 128 94 L118 70 L106 60 L92 74 L80 58 L66 70 Z" fill="#1e293b" stroke="#0b0f1e" stroke-width="2"/>
          <path d="M68 46 Q90 36 112 48" fill="none" stroke="#a855f7" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Signature Black-Rimmed Glasses with glowing editing UI reflected on lenses! -->
          <g>
            <rect x="61" y="77" width="24" height="16" rx="3" fill="#1e1b4b" fill-opacity="0.28" stroke="#0b0f1e" stroke-width="3.2"/>
            <rect x="95" y="77" width="24" height="16" rx="3" fill="#1e1b4b" fill-opacity="0.28" stroke="#0b0f1e" stroke-width="3.2"/>
            <line x1="85" y1="84" x2="95" y2="84" stroke="#0b0f1e" stroke-width="3"/>
            <line x1="65" y1="82" x2="77" y2="82" stroke="#c084fc" stroke-width="1.5"/>
            <line x1="65" y1="87" x2="73" y2="87" stroke="#ef4444" stroke-width="1.5"/>
            <line x1="99" y1="82" x2="113" y2="82" stroke="#c084fc" stroke-width="1.5"/>
            <line x1="99" y1="87" x2="109" y2="87" stroke="#f8fafc" stroke-width="1.5"/>
          </g>
          <!-- Cheerful creator grin -->
          <path d="M81 103 Q90 112 99 103" fill="none" stroke="#7c5a4a" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Telop (translucent purple spirit + orbiting timeline strip) -->
          <g transform="translate(143, 44)">
            <circle cx="0" cy="0" r="17" fill="#a855f7" fill-opacity="0.3"/>
            <circle cx="0" cy="0" r="11.5" fill="#a855f7" fill-opacity="0.78" stroke="#f3e8ff" stroke-width="1.5"/>
            <!-- Mini floating timeline bar above soul -->
            <rect x="-18" y="-19" width="36" height="7" rx="2" fill="#0f172a" stroke="#c084fc" stroke-width="1.2"/>
            <rect x="-15" y="-17.5" width="11" height="4" fill="#ef4444"/>
            <rect x="-2" y="-17.5" width="15" height="4" fill="#a855f7"/>
            <line x1="2" y1="-21" x2="2" y2="-10" stroke="#f8fafc" stroke-width="1.4"/>
            <circle cx="-3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <circle cx="3.5" cy="-1" r="1.5" fill="#0f172a"/>
            <line x1="-3" y1="4.5" x2="3" y2="4.5" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'cattia':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="CATTIA portrait">
          <defs>
            <linearGradient id="bg-cattia" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#172540"/>
              <stop offset="55%" stop-color="#28466e"/>
              <stop offset="100%" stop-color="#4d6f96"/>
            </linearGradient>
            <radialGradient id="glow-cattia" cx="0.5" cy="0.45" r="0.6">
              <stop offset="0%" stop-color="#fef3c7" stop-opacity="0.34"/>
              <stop offset="100%" stop-color="#93c5fd" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-cattia)"/>
          <rect width="180" height="200" fill="url(#glow-cattia)"/>
          <!-- Soft floating paw prints in background -->
          <g fill="#fef3c7" fill-opacity="0.18">
            <circle cx="28" cy="44" r="7"/>
            <circle cx="20" cy="34" r="3"/>
            <circle cx="28" cy="31" r="3"/>
            <circle cx="36" cy="34" r="3"/>
            <circle cx="152" cy="142" r="8"/>
            <circle cx="143" cy="131" r="3.2"/>
            <circle cx="152" cy="128" r="3.2"/>
            <circle cx="161" cy="131" r="3.2"/>
          </g>
          <!-- White & pale-blue cardigan outfit with cream bow -->
          <path d="M22 200 C28 144, 52 130, 90 130 C128 130, 152 144, 158 200 Z" fill="#f8fafc" stroke="#93c5fd" stroke-width="2.5"/>
          <path d="M56 136 L90 172 L124 136 L114 124 L66 124 Z" fill="#93c5fd" stroke="#e0f2fe" stroke-width="2"/>
          <path d="M78 146 L90 156 L102 146 L96 158 L90 154 L84 158 Z" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.2"/>
          <circle cx="90" cy="154" r="3.2" fill="#facc15"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="19" rx="7" fill="#fbe0cc"/>
          <ellipse cx="90" cy="86" rx="31" ry="34" fill="#fee9d8" stroke="#1e293b" stroke-width="2"/>
          <!-- Soft cream-blonde bob hair with pale-blue sheen -->
          <path d="M51 110 C47 56, 64 34, 90 34 C116 34, 133 56, 129 110 L118 98 C120 70, 110 58, 96 62 L88 73 L80 60 C68 62, 60 72, 62 98 Z" fill="#fef3c7" stroke="#64748b" stroke-width="2"/>
          <!-- DREAM WEAPON: Cat-Ear Headband (white arch, cream ears, pale-blue inner ears, golden bell) -->
          <path d="M56 64 C60 36, 120 36, 124 64" fill="none" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
          <polygon points="56,56 50,24 76,42" fill="#fef3c7" stroke="#93c5fd" stroke-width="2"/>
          <polygon points="58,50 55,32 71,43" fill="#93c5fd"/>
          <polygon points="124,56 130,24 104,42" fill="#fef3c7" stroke="#93c5fd" stroke-width="2"/>
          <polygon points="122,50 125,32 109,43" fill="#93c5fd"/>
          <circle cx="118" cy="48" r="4.5" fill="#facc15" stroke="#b45309" stroke-width="1.2"/>
          <!-- Warm gentle cat-like bright eyes -->
          <ellipse cx="75" cy="87" rx="5.2" ry="6" fill="#1e3a8a"/>
          <circle cx="76.5" cy="85" r="2.2" fill="#bae6fd"/>
          <circle cx="73.5" cy="89" r="1.2" fill="#ffffff"/>
          <ellipse cx="105" cy="87" rx="5.2" ry="6" fill="#1e3a8a"/>
          <circle cx="106.5" cy="85" r="2.2" fill="#bae6fd"/>
          <circle cx="103.5" cy="89" r="1.2" fill="#ffffff"/>
          <!-- Cute cat-smile (:3) -->
          <path d="M83 102 Q86.5 106 90 102 Q93.5 106 97 102" fill="none" stroke="#8c6858" stroke-width="2" stroke-linecap="round"/>
          <!-- Floating Cat Clone Soul: Luna (translucent glowing pale-blue & white kitten!) -->
          <g transform="translate(145, 48)">
            <circle cx="0" cy="2" r="18" fill="#93c5fd" fill-opacity="0.32"/>
            <!-- Kitten tail -->
            <path d="M10 8 Q20 2 17 -8" fill="none" stroke="#e0f2fe" stroke-width="3" stroke-linecap="round"/>
            <!-- Kitten ears -->
            <polygon points="-10,-6 -12,-18 -2,-11" fill="#e0f2fe" stroke="#93c5fd" stroke-width="1.3"/>
            <polygon points="10,-6 12,-18 2,-11" fill="#e0f2fe" stroke="#93c5fd" stroke-width="1.3"/>
            <!-- Kitten head/body -->
            <ellipse cx="0" cy="1" rx="12.5" ry="10.5" fill="#bae6fd" fill-opacity="0.88" stroke="#ffffff" stroke-width="1.6"/>
            <circle cx="-4" cy="-1" r="1.7" fill="#1e3a8a"/>
            <circle cx="4" cy="-1" r="1.7" fill="#1e3a8a"/>
            <path d="M-3 3 Q0 5.5 3 3" fill="none" stroke="#1e3a8a" stroke-width="1.3" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'animation':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="ANIMATION portrait">
          <defs>
            <linearGradient id="bg-anim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#18181b"/>
              <stop offset="60%" stop-color="#27272a"/>
              <stop offset="100%" stop-color="#422006"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-anim)"/>
          <!-- Manga speed lines & cel frame corners -->
          <g stroke="#facc15" stroke-opacity="0.25" stroke-width="1.5">
            <line x1="0" y1="0" x2="54" y2="56"/>
            <line x1="180" y1="0" x2="126" y2="56"/>
            <line x1="0" y1="185" x2="48" y2="140"/>
            <line x1="180" y1="185" x2="132" y2="140"/>
            <rect x="10" y="10" width="160" height="180" fill="none" stroke-dasharray="10 6"/>
          </g>
          <!-- Yellow & Black casual hoodie jacket + pocket pencil & flipbook -->
          <path d="M22 200 C28 144, 52 130, 90 130 C128 130, 152 144, 158 200 Z" fill="#18181b" stroke="#facc15" stroke-width="2.6"/>
          <path d="M54 134 L90 174 L126 134 L116 122 L64 122 Z" fill="#facc15" stroke="#09090b" stroke-width="2"/>
          <!-- Pocket flipbook & pencil -->
          <rect x="116" y="160" width="22" height="24" rx="2" fill="#fefce8" stroke="#18181b" stroke-width="1.6"/>
          <line x1="138" y1="150" x2="146" y2="180" stroke="#facc15" stroke-width="4" stroke-linecap="round"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="20" rx="7" fill="#f6d8c5"/>
          <ellipse cx="90" cy="85" rx="31" ry="35" fill="#fde5d4" stroke="#09090b" stroke-width="2.2"/>
          <!-- Energetic spiky black hair with yellow streak -->
          <path d="M50 92 C46 46, 66 30, 92 30 C116 30, 134 46, 130 92 L118 68 L104 58 L92 74 L80 56 L64 68 Z" fill="#18181b" stroke="#09090b" stroke-width="2"/>
          <path d="M68 42 Q88 34 106 46" fill="none" stroke="#facc15" stroke-width="3.2" stroke-linecap="round"/>
          <!-- Bright expressive eyes & wide grin -->
          <circle cx="75" cy="87" r="4" fill="#18181b"/>
          <circle cx="76.5" cy="85.2" r="1.5" fill="#facc15"/>
          <circle cx="105" cy="87" r="4" fill="#18181b"/>
          <circle cx="106.5" cy="85.2" r="1.5" fill="#facc15"/>
          <path d="M80 102 Q90 113 100 102" fill="none" stroke="#7c5a4a" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Koma (cel-frame animator spirit) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="17" fill="#facc15" fill-opacity="0.32"/>
            <rect x="-15" y="-17" width="30" height="22" rx="2" fill="#fefce8" stroke="#18181b" stroke-width="1.5" transform="rotate(-8)"/>
            <circle cx="0" cy="1" r="11" fill="#facc15" stroke="#18181b" stroke-width="1.6"/>
            <circle cx="-3.5" cy="0" r="1.5" fill="#18181b"/>
            <circle cx="3.5" cy="0" r="1.5" fill="#18181b"/>
            <path d="M-3 4.5 Q0 7 3 4.5" fill="none" stroke="#18181b" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'musician':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="MUSICIAN portrait">
          <defs>
            <linearGradient id="bg-music" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0f0a1e"/>
              <stop offset="55%" stop-color="#241247"/>
              <stop offset="100%" stop-color="#0b2a3c"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-music)"/>
          <!-- Equalizer bars & sound wave -->
          <g fill="#22d3ee" fill-opacity="0.22">
            <rect x="14" y="150" width="8" height="36" rx="2"/>
            <rect x="26" y="136" width="8" height="50" rx="2"/>
            <rect x="38" y="158" width="8" height="28" rx="2"/>
            <rect x="134" y="146" width="8" height="40" rx="2"/>
            <rect x="146" y="132" width="8" height="54" rx="2"/>
            <rect x="158" y="154" width="8" height="32" rx="2"/>
          </g>
          <!-- Purple, Cyan & Black street jacket -->
          <path d="M22 200 C28 144, 52 130, 90 130 C128 130, 152 144, 158 200 Z" fill="#1e1b4b" stroke="#a855f7" stroke-width="2.5"/>
          <path d="M56 136 L90 172 L124 136 L114 124 L66 124 Z" fill="#0f172a" stroke="#22d3ee" stroke-width="2"/>
          <path d="M72 158 L90 196 L108 158" fill="none" stroke="#a855f7" stroke-width="2.4"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="19" rx="7" fill="#fbe0cc"/>
          <ellipse cx="90" cy="86" rx="30" ry="34" fill="#fee9d8" stroke="#0f172a" stroke-width="2"/>
          <!-- Stylish purple-indigo bob hair with cyan tips -->
          <path d="M50 112 C46 56, 64 34, 90 34 C116 34, 134 56, 130 112 L118 98 C120 70, 110 60, 96 62 L88 74 L80 60 C68 62, 60 72, 62 98 Z" fill="#312e81" stroke="#0f172a" stroke-width="2"/>
          <!-- DREAM WEAPON: Large Studio Headphones -->
          <path d="M50 82 C50 32, 130 32, 130 82" fill="none" stroke="#0f172a" stroke-width="7"/>
          <path d="M50 82 C50 32, 130 32, 130 82" fill="none" stroke="#22d3ee" stroke-width="2.2"/>
          <rect x="42" y="72" width="15" height="28" rx="6" fill="#a855f7" stroke="#22d3ee" stroke-width="2"/>
          <rect x="123" y="72" width="15" height="28" rx="6" fill="#a855f7" stroke="#22d3ee" stroke-width="2"/>
          <!-- Lively cyan-purple eyes -->
          <circle cx="75" cy="88" r="4.2" fill="#7e22ce"/>
          <circle cx="76.5" cy="86.3" r="1.6" fill="#22d3ee"/>
          <circle cx="105" cy="88" r="4.2" fill="#7e22ce"/>
          <circle cx="106.5" cy="86.3" r="1.6" fill="#22d3ee"/>
          <path d="M83 103 Q90 110 97 103" fill="none" stroke="#8c6858" stroke-width="2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Beat (musical composer spirit + eighth note) -->
          <g transform="translate(145, 44)">
            <circle cx="0" cy="0" r="17" fill="#22d3ee" fill-opacity="0.3"/>
            <circle cx="0" cy="0" r="11" fill="#a855f7" stroke="#22d3ee" stroke-width="1.8"/>
            <text x="-15" y="-12" fill="#22d3ee" font-size="14" font-weight="bold">♪</text>
            <circle cx="-3.5" cy="-1" r="1.5" fill="#fff"/>
            <circle cx="3.5" cy="-1" r="1.5" fill="#fff"/>
            <path d="M-3 4 Q0 6.5 3 4" fill="none" stroke="#22d3ee" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'construction':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="CONSTRUCTION portrait">
          <defs>
            <linearGradient id="bg-const" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#1c1108"/>
              <stop offset="55%" stop-color="#3b1d09"/>
              <stop offset="100%" stop-color="#1e293b"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-const)"/>
          <!-- Blueprint grid & stacked toy blocks in backdrop -->
          <g stroke="#facc15" stroke-opacity="0.2" stroke-width="1">
            <line x1="0" y1="45" x2="180" y2="45"/>
            <line x1="0" y1="90" x2="180" y2="90"/>
            <line x1="45" y1="0" x2="45" y2="200"/>
            <line x1="135" y1="0" x2="135" y2="200"/>
          </g>
          <!-- Orange & Yellow workwear overalls -->
          <path d="M18 200 C24 142, 48 128, 90 128 C132 128, 156 142, 162 200 Z" fill="#ea580c" stroke="#facc15" stroke-width="2.5"/>
          <rect x="60" y="138" width="14" height="62" fill="#facc15"/>
          <rect x="106" y="138" width="14" height="62" fill="#facc15"/>
          <rect x="66" y="156" width="48" height="32" rx="4" fill="#c2410c" stroke="#facc15" stroke-width="2"/>
          <!-- Neck & Head -->
          <rect x="78" y="114" width="24" height="20" rx="7" fill="#f4d1ba"/>
          <ellipse cx="90" cy="86" rx="32" ry="35" fill="#fbe0cb" stroke="#0f172a" stroke-width="2"/>
          <!-- Short dark hair + Yellow Builder Cap -->
          <path d="M54 88 C52 54, 70 42, 90 42 C110 42, 128 54, 126 88 L118 70 L62 70 Z" fill="#334155"/>
          <path d="M48 64 C52 34, 128 34, 132 64 Z" fill="#facc15" stroke="#ea580c" stroke-width="2.2"/>
          <rect x="44" y="60" width="92" height="8" rx="3" fill="#f97316" stroke="#1e293b" stroke-width="1.5"/>
          <!-- Confident bright eyes & grin -->
          <circle cx="75" cy="88" r="3.8" fill="#1e293b"/>
          <circle cx="76.4" cy="86.4" r="1.4" fill="#facc15"/>
          <circle cx="105" cy="88" r="3.8" fill="#1e293b"/>
          <circle cx="106.4" cy="86.4" r="1.4" fill="#facc15"/>
          <path d="M81 103 Q90 112 99 103" fill="none" stroke="#7c5a4a" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Tateru (architect spirit with mini safety helmet) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="17" fill="#f97316" fill-opacity="0.32"/>
            <circle cx="0" cy="2" r="11" fill="#fb923c" stroke="#fef08a" stroke-width="1.6"/>
            <path d="M-12 -5 C-10 -16, 10 -16, 12 -5 Z" fill="#facc15" stroke="#ea580c" stroke-width="1.4"/>
            <line x1="-14" y1="-5" x2="14" y2="-5" stroke="#ea580c" stroke-width="2"/>
            <circle cx="-3.5" cy="1" r="1.5" fill="#1e293b"/>
            <circle cx="3.5" cy="1" r="1.5" fill="#1e293b"/>
            <line x1="-3" y1="6" x2="3" y2="6" stroke="#1e293b" stroke-width="1.5" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'bowler':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="BOWLER portrait">
          <defs>
            <linearGradient id="bg-bowler" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#18090b"/>
              <stop offset="55%" stop-color="#2e1012"/>
              <stop offset="100%" stop-color="#431407"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-bowler)"/>
          <!-- Neon bowling lane stripes & pins in backdrop -->
          <g stroke="#f97316" stroke-opacity="0.24" stroke-width="2">
            <line x1="20" y1="200" x2="62" y2="90"/>
            <line x1="160" y1="200" x2="118" y2="90"/>
            <polygon points="90,18 98,34 82,34" fill="#ef4444" fill-opacity="0.28" stroke="none"/>
          </g>
          <!-- Sporty red & black bowling shirt with orange racing stripe -->
          <path d="M18 200 C24 142, 48 128, 90 128 C132 128, 156 142, 162 200 Z" fill="#18181b" stroke="#ef4444" stroke-width="2.6"/>
          <path d="M54 134 L90 172 L126 134 L114 122 L66 122 Z" fill="#dc2626" stroke="#f97316" stroke-width="2"/>
          <rect x="44" y="142" width="14" height="58" fill="#ef4444" fill-opacity="0.9"/>
          <rect x="122" y="142" width="14" height="58" fill="#ef4444" fill-opacity="0.9"/>
          <line x1="90" y1="172" x2="90" y2="200" stroke="#f97316" stroke-width="2.4"/>
          <!-- Neck & Head -->
          <rect x="78" y="114" width="24" height="20" rx="7" fill="#f5d2bc"/>
          <ellipse cx="90" cy="85" rx="32" ry="35" fill="#fde1ce" stroke="#0f172a" stroke-width="2.2"/>
          <!-- Energetic spiky dark hair with crimson-orange sporty headband -->
          <path d="M52 92 C48 48, 66 30, 92 30 C116 30, 134 48, 128 92 L118 68 L104 58 L92 73 L80 56 L66 68 Z" fill="#18181b" stroke="#09090b" stroke-width="2"/>
          <rect x="54" y="57" width="72" height="9" rx="4" fill="#ef4444" stroke="#f97316" stroke-width="1.6"/>
          <!-- Fired-up amber/red eyes & confident grin -->
          <circle cx="75" cy="87" r="4" fill="#18181b"/>
          <circle cx="76.5" cy="85.2" r="1.6" fill="#f97316"/>
          <circle cx="105" cy="87" r="4" fill="#18181b"/>
          <circle cx="106.5" cy="85.2" r="1.6" fill="#f97316"/>
          <path d="M80 102 Q90 113 100 102" fill="none" stroke="#7c5a4a" stroke-width="2.5" stroke-linecap="round"/>
          <!-- Mini crimson bowling ball held near shoulder -->
          <g transform="translate(36, 158)">
            <circle cx="0" cy="0" r="17" fill="#dc2626" stroke="#18181b" stroke-width="2"/>
            <circle cx="-4" cy="-5" r="2.2" fill="#18181b"/>
            <circle cx="4" cy="-5" r="2.2" fill="#18181b"/>
            <circle cx="0" cy="2" r="2.4" fill="#18181b"/>
          </g>
          <!-- Floating Clone Soul: Pro Bowler Spirit (translucent orange) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="18" fill="#f97316" fill-opacity="0.34"/>
            <circle cx="0" cy="0" r="11.5" fill="#fb923c" fill-opacity="0.82" stroke="#fed7aa" stroke-width="1.6"/>
            <path d="M-9 -6 L9 -6" stroke="#18181b" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="-3.5" cy="-1" r="1.6" fill="#18181b"/>
            <circle cx="3.5" cy="-1" r="1.6" fill="#18181b"/>
            <path d="M-3 5 L3 5" stroke="#18181b" stroke-width="1.5" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'chronos':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="CHRONOS portrait">
          <defs>
            <linearGradient id="bg-chronos" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#071510"/>
              <stop offset="55%" stop-color="#0f291e"/>
              <stop offset="100%" stop-color="#2c2208"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-chronos)"/>
          <!-- Giant golden clock face silhouette behind head -->
          <g stroke="#eab308" stroke-opacity="0.28" fill="none">
            <circle cx="90" cy="86" r="64" stroke-width="2.5"/>
            <circle cx="90" cy="86" r="54" stroke-width="1.2" stroke-dasharray="5 7"/>
            <line x1="90" y1="86" x2="90" y2="36" stroke-width="2.2"/>
            <line x1="90" y1="86" x2="128" y2="66" stroke-width="1.6"/>
          </g>
          <!-- Deep-green & black coat with golden pocket-watch chain -->
          <path d="M20 200 C26 144, 50 130, 90 130 C130 130, 154 144, 160 200 Z" fill="#14532d" stroke="#eab308" stroke-width="2.5"/>
          <path d="M56 134 L90 174 L124 134 L114 122 L66 122 Z" fill="#18181b" stroke="#facc15" stroke-width="2"/>
          <!-- Golden pocket watch chain draped across chest -->
          <path d="M56 156 Q90 180 124 156" fill="none" stroke="#eab308" stroke-width="2.4" stroke-dasharray="4 3"/>
          <circle cx="126" cy="162" r="9" fill="#eab308" stroke="#fef08a" stroke-width="1.6"/>
          <circle cx="126" cy="162" r="6" fill="#fef9c3"/>
          <line x1="126" y1="162" x2="126" y2="158" stroke="#18181b" stroke-width="1.2"/>
          <line x1="126" y1="162" x2="130" y2="162" stroke="#18181b" stroke-width="1.2"/>
          <!-- Neck & Head -->
          <rect x="79" y="114" width="22" height="20" rx="7" fill="#f5d5c0"/>
          <ellipse cx="90" cy="85" rx="31" ry="35" fill="#fde4d2" stroke="#0f172a" stroke-width="2"/>
          <!-- Slightly tousled dark-green/black hair -->
          <path d="M52 94 C48 48, 66 32, 92 32 C116 32, 134 48, 128 94 L118 70 L106 60 L92 75 L80 60 L66 72 Z" fill="#14291d" stroke="#090d0b" stroke-width="2"/>
          <!-- Relaxed bright golden eyes & easygoing smile -->
          <circle cx="75" cy="87" r="3.8" fill="#14532d"/>
          <circle cx="76.5" cy="85.5" r="1.5" fill="#facc15"/>
          <circle cx="105" cy="87" r="3.8" fill="#14532d"/>
          <circle cx="106.5" cy="85.5" r="1.5" fill="#facc15"/>
          <path d="M82 103 Q90 110 98 103" fill="none" stroke="#7c5a4a" stroke-width="2.1" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Clockmaker Spirit (translucent gold with floating gear) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="18" fill="#eab308" fill-opacity="0.32"/>
            <circle cx="-13" cy="-12" r="5" fill="none" stroke="#facc15" stroke-width="2" stroke-dasharray="2 2"/>
            <circle cx="0" cy="0" r="11.5" fill="#facc15" fill-opacity="0.82" stroke="#fef9c3" stroke-width="1.6"/>
            <rect x="-7" y="-3" width="5.5" height="4" rx="1" fill="none" stroke="#18181b" stroke-width="1.2"/>
            <rect x="1.5" y="-3" width="5.5" height="4" rx="1" fill="none" stroke="#18181b" stroke-width="1.2"/>
            <line x1="-3" y1="5" x2="3" y2="5" stroke="#18181b" stroke-width="1.5" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'aquarium':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="AQUARIUM portrait">
          <defs>
            <linearGradient id="bg-aquarium" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#082f49"/>
              <stop offset="100%" stop-color="#0ea5e9"/>
            </linearGradient>
            <radialGradient id="glow-aquarium" cx="0.5" cy="0.45" r="0.6">
              <stop offset="0%" stop-color="#bae6fd" stop-opacity="0.52"/>
              <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-aquarium)"/>
          <rect width="180" height="200" fill="url(#glow-aquarium)"/>
          <!-- Floating bubbles -->
          <g fill="none" stroke="#e0f2fe" stroke-opacity="0.55" stroke-width="1.6">
            <circle cx="32" cy="46" r="8"/>
            <circle cx="48" cy="30" r="4"/>
            <circle cx="152" cy="118" r="6"/>
            <circle cx="28" cy="120" r="5"/>
          </g>
          <!-- White & light-blue aquarium dress -->
          <path d="M22 200 C30 144, 52 132, 90 132 C128 132, 150 144, 158 200 Z" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2.5"/>
          <path d="M58 134 L90 176 L122 134 L110 124 L70 124 Z" fill="#38bdf8" stroke="#ffffff" stroke-width="2"/>
          <!-- Little Fishbowl held in front -->
          <circle cx="90" cy="172" r="22" fill="#7dd3fc" fill-opacity="0.45" stroke="#ffffff" stroke-width="2"/>
          <path d="M70 174 Q90 182 110 174 A20 20 0 0 1 70 174 Z" fill="#38bdf8" fill-opacity="0.65"/>
          <ellipse cx="86" cy="175" rx="6" ry="3.5" fill="#fb923c"/>
          <polygon points="80,175 74,171 74,179" fill="#fb923c"/>
          <!-- Neck & Head -->
          <rect x="79" y="114" width="22" height="20" rx="7" fill="#fde4d2"/>
          <ellipse cx="90" cy="84" rx="30" ry="34" fill="#fee9da" stroke="#0c4a6e" stroke-width="1.8"/>
          <!-- Soft sky-blue wavy hair -->
          <path d="M50 100 C48 48, 66 30, 90 30 C114 30, 132 48, 130 100 L118 72 L104 60 L90 74 L76 60 L62 72 Z" fill="#38bdf8" stroke="#0369a1" stroke-width="2"/>
          <!-- Gentle bright ocean-blue eyes & warm smile -->
          <circle cx="76" cy="87" r="3.8" fill="#0369a1"/>
          <circle cx="77.5" cy="85.5" r="1.5" fill="#ffffff"/>
          <circle cx="104" cy="87" r="3.8" fill="#0369a1"/>
          <circle cx="105.5" cy="85.5" r="1.5" fill="#ffffff"/>
          <path d="M83 102 Q90 108 97 102" fill="none" stroke="#9a6b5c" stroke-width="2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Fin (translucent orange-white goldfish!) -->
          <g transform="translate(142, 46)">
            <circle cx="0" cy="0" r="18" fill="#38bdf8" fill-opacity="0.32"/>
            <ellipse cx="0" cy="0" rx="11" ry="7" fill="#fb923c" fill-opacity="0.9" stroke="#fff7ed" stroke-width="1.5"/>
            <polygon points="10,0 18,-7 16,0 18,7" fill="#fdba74" fill-opacity="0.85"/>
            <circle cx="-4" cy="-1.5" r="1.8" fill="#0f172a"/>
            <circle cx="-13" cy="-8" r="2.5" fill="none" stroke="#e0f2fe" stroke-width="1.3"/>
            <circle cx="-16" cy="-14" r="1.8" fill="none" stroke="#e0f2fe" stroke-width="1.2"/>
          </g>
        </svg>
      `;

    case 'crusher':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="CRUSHER portrait">
          <defs>
            <linearGradient id="bg-crusher" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#141418"/>
              <stop offset="55%" stop-color="#272011"/>
              <stop offset="100%" stop-color="#3b1212"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-crusher)"/>
          <!-- Caution hazard stripes & demolition cracks in backdrop -->
          <g fill="#facc15" fill-opacity="0.18">
            <polygon points="0,166 28,166 8,200 -20,200"/>
            <polygon points="48,166 76,166 56,200 28,200"/>
            <polygon points="96,166 124,166 104,200 76,200"/>
            <polygon points="144,166 172,166 152,200 124,200"/>
          </g>
          <path d="M14 48 L36 62 L24 78 L42 96" fill="none" stroke="#ef4444" stroke-opacity="0.35" stroke-width="2.5"/>
          <!-- Black & Yellow demolition work jacket with red safety harness -->
          <path d="M18 200 C24 142, 48 128, 90 128 C132 128, 156 142, 162 200 Z" fill="#18181b" stroke="#facc15" stroke-width="2.6"/>
          <path d="M54 134 L90 174 L126 134 L116 122 L64 122 Z" fill="#facc15" stroke="#18181b" stroke-width="2"/>
          <!-- Red & Yellow safety harness X-straps -->
          <path d="M54 138 L122 198 M126 138 L58 198" stroke="#ef4444" stroke-width="7.5" stroke-opacity="0.92"/>
          <path d="M54 138 L122 198 M126 138 L58 198" stroke="#facc15" stroke-width="2" stroke-dasharray="6 6"/>
          <!-- Toy Demolition Hammer head resting by shoulder -->
          <g transform="translate(30, 152) rotate(-22)">
            <rect x="-5" y="4" width="10" height="44" rx="3" fill="#18181b" stroke="#ef4444" stroke-width="1.5"/>
            <rect x="-22" y="-14" width="44" height="22" rx="4" fill="#facc15" stroke="#18181b" stroke-width="2"/>
            <rect x="-25" y="-16" width="8" height="26" rx="2" fill="#ef4444" stroke="#18181b" stroke-width="1.5"/>
            <rect x="17" y="-16" width="8" height="26" rx="2" fill="#ef4444" stroke="#18181b" stroke-width="1.5"/>
          </g>
          <!-- Neck & Head -->
          <rect x="78" y="114" width="24" height="20" rx="7" fill="#f5d1b8"/>
          <ellipse cx="90" cy="86" rx="32" ry="35" fill="#fde0cb" stroke="#0f172a" stroke-width="2.2"/>
          <!-- Energetic spiky dark hair -->
          <path d="M52 92 C48 52, 68 38, 92 38 C116 38, 134 52, 128 92 L118 70 L62 70 Z" fill="#18181b"/>
          <!-- Yellow & Black Demolition Hard Hat with red warning emblem -->
          <path d="M46 64 C50 32, 130 32, 134 64 Z" fill="#facc15" stroke="#18181b" stroke-width="2.4"/>
          <rect x="42" y="59" width="96" height="9" rx="3.5" fill="#18181b" stroke="#facc15" stroke-width="1.6"/>
          <rect x="82" y="42" width="16" height="14" rx="2" fill="#ef4444" stroke="#18181b" stroke-width="1.4"/>
          <path d="M87 46 L93 52 M93 46 L87 52" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>
          <!-- Mischievous fired-up eyes & wide grin -->
          <circle cx="75" cy="88" r="4" fill="#18181b"/>
          <circle cx="76.5" cy="86.2" r="1.6" fill="#ef4444"/>
          <circle cx="105" cy="88" r="4" fill="#18181b"/>
          <circle cx="106.5" cy="86.2" r="1.6" fill="#facc15"/>
          <path d="M79 102 Q90 114 101 102" fill="none" stroke="#7c5a4a" stroke-width="2.6" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Kai (veteran demolition spirit with black-yellow helmet & red beacon) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="18" fill="#facc15" fill-opacity="0.32"/>
            <circle cx="0" cy="2" r="11.5" fill="#fde047" fill-opacity="0.9" stroke="#18181b" stroke-width="1.6"/>
            <path d="M-12 -5 C-10 -16, 10 -16, 12 -5 Z" fill="#18181b" stroke="#facc15" stroke-width="1.4"/>
            <circle cx="0" cy="-16" r="3.2" fill="#ef4444" stroke="#fef08a" stroke-width="1"/>
            <line x1="-6" y1="0" x2="-2" y2="1" stroke="#18181b" stroke-width="1.8"/>
            <line x1="6" y1="0" x2="2" y2="1" stroke="#18181b" stroke-width="1.8"/>
            <path d="M-4 6 Q0 8 4 6" fill="none" stroke="#18181b" stroke-width="1.6" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'chemist':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="CHEMIST portrait">
          <defs>
            <linearGradient id="bg-chemist" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#081a1c"/>
              <stop offset="55%" stop-color="#0f2924"/>
              <stop offset="100%" stop-color="#2a0f2c"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-chemist)"/>
          <!-- Glowing molecular hexagons & reagent bubbles -->
          <g fill="none" stroke="#84cc16" stroke-opacity="0.28" stroke-width="1.6">
            <polygon points="28,36 42,28 56,36 56,52 42,60 28,52"/>
            <polygon points="124,132 138,124 152,132 152,148 138,156 124,148"/>
          </g>
          <circle cx="24" cy="144" r="6" fill="#ec4899" fill-opacity="0.35"/>
          <circle cx="38" cy="130" r="4" fill="#22d3ee" fill-opacity="0.4"/>
          <circle cx="154" cy="112" r="5" fill="#84cc16" fill-opacity="0.4"/>
          <!-- White lab coat over casual cyan/magenta inner shirt -->
          <path d="M20 200 C26 142, 50 128, 90 128 C130 128, 154 142, 160 200 Z" fill="#f8fafc" stroke="#84cc16" stroke-width="2.5"/>
          <path d="M62 132 L90 182 L118 132 L110 122 L70 122 Z" fill="#0f172a" stroke="#22d3ee" stroke-width="2"/>
          <!-- Colorful test tubes tucked in lab coat pocket -->
          <rect x="116" y="156" width="26" height="28" rx="3" fill="#e2e8f0" stroke="#94a3b8" stroke-width="1.4"/>
          <rect x="120" y="146" width="5" height="16" rx="2" fill="#ec4899"/>
          <rect x="127" y="144" width="5" height="18" rx="2" fill="#22d3ee"/>
          <rect x="134" y="147" width="5" height="15" rx="2" fill="#84cc16"/>
          <!-- Bubbling flask near shoulder -->
          <g transform="translate(36, 162)">
            <polygon points="0,-14 -14,14 14,14" fill="#84cc16" fill-opacity="0.78" stroke="#f8fafc" stroke-width="2"/>
            <rect x="-4" y="-22" width="8" height="10" fill="#e0f2fe" stroke="#f8fafc" stroke-width="1.5"/>
            <circle cx="-2" cy="-27" r="2.8" fill="#22d3ee"/>
            <circle cx="4" cy="-32" r="2" fill="#ec4899"/>
          </g>
          <!-- Neck & Head -->
          <rect x="79" y="114" width="22" height="19" rx="7" fill="#fbe0cc"/>
          <ellipse cx="90" cy="85" rx="31" ry="34" fill="#fee9da" stroke="#0f172a" stroke-width="2"/>
          <!-- Playful lime-tinted bob hair with twin buns -->
          <circle cx="52" cy="58" r="13" fill="#1e293b" stroke="#84cc16" stroke-width="1.8"/>
          <circle cx="128" cy="58" r="13" fill="#1e293b" stroke="#22d3ee" stroke-width="1.8"/>
          <path d="M52 100 C48 50, 66 34, 90 34 C114 34, 132 50, 128 100 L118 72 L104 60 L90 73 L76 60 L62 72 Z" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
          <!-- Safety goggles perched on forehead -->
          <rect x="58" y="48" width="28" height="14" rx="5" fill="#22d3ee" fill-opacity="0.65" stroke="#f8fafc" stroke-width="2.2"/>
          <rect x="94" y="48" width="28" height="14" rx="5" fill="#ec4899" fill-opacity="0.65" stroke="#f8fafc" stroke-width="2.2"/>
          <line x1="86" y1="55" x2="94" y2="55" stroke="#f8fafc" stroke-width="2.5"/>
          <!-- Sparkling curious eyes & excited grin -->
          <circle cx="75" cy="87" r="4" fill="#0f172a"/>
          <circle cx="76.5" cy="85.2" r="1.6" fill="#84cc16"/>
          <circle cx="105" cy="87" r="4" fill="#0f172a"/>
          <circle cx="106.5" cy="85.2" r="1.6" fill="#ec4899"/>
          <path d="M81 102 Q90 112 99 102" fill="none" stroke="#8c5a4c" stroke-width="2.3" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Labo (cautious researcher spirit with round glasses & instruction manual) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="18" fill="#22d3ee" fill-opacity="0.32"/>
            <circle cx="0" cy="0" r="11.5" fill="#e0f2fe" fill-opacity="0.92" stroke="#84cc16" stroke-width="1.6"/>
            <circle cx="-4" cy="-1" r="3.4" fill="none" stroke="#0f172a" stroke-width="1.5"/>
            <circle cx="4" cy="-1" r="3.4" fill="none" stroke="#0f172a" stroke-width="1.5"/>
            <line x1="-0.6" y1="-1" x2="0.6" y2="-1" stroke="#0f172a" stroke-width="1.4"/>
            <path d="M-3 5 Q0 3 3 5" fill="none" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round"/>
            <!-- Tiny manual book floating above -->
            <rect x="-16" y="-20" width="14" height="10" rx="1.5" fill="#f8fafc" stroke="#22d3ee" stroke-width="1.2"/>
          </g>
        </svg>
      `;

    case 'mousetrap':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="MOUSETRAP portrait">
          <defs>
            <linearGradient id="bg-mousetrap" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#141118"/>
              <stop offset="55%" stop-color="#261a14"/>
              <stop offset="100%" stop-color="#2e1338"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-mousetrap)"/>
          <!-- Caution stripes & mischievous spring coils -->
          <g fill="#f59e0b" fill-opacity="0.16">
            <polygon points="0,165 28,165 8,200 -20,200"/>
            <polygon points="50,165 78,165 58,200 30,200"/>
            <polygon points="100,165 128,165 108,200 80,200"/>
            <polygon points="150,165 178,165 158,200 130,200"/>
          </g>
          <path d="M18 42 Q28 32 38 42 Q48 52 58 42" fill="none" stroke="#a855f7" stroke-width="2.2" stroke-opacity="0.5"/>
          <!-- Dark charcoal prankster hoodie with amber & neon orange trim -->
          <path d="M22 200 C28 144, 52 130, 90 130 C128 130, 152 144, 158 200 Z" fill="#1c1917" stroke="#f59e0b" stroke-width="2.5"/>
          <path d="M56 134 L90 174 L124 134 L114 122 L66 122 Z" fill="#f97316" stroke="#fde047" stroke-width="2"/>
          <circle cx="90" cy="176" r="6" fill="#a855f7" stroke="#fde047" stroke-width="1.5"/>
          <!-- Neck & Head -->
          <rect x="79" y="114" width="22" height="19" rx="7" fill="#f6d8c5"/>
          <ellipse cx="90" cy="86" rx="31" ry="34" fill="#fde5d4" stroke="#1c1917" stroke-width="2"/>
          <!-- Messy dark hair under backwards amber cap -->
          <path d="M52 94 C48 52, 66 36, 90 36 C114 36, 132 52, 128 94 L118 72 L104 62 L90 74 L76 62 L62 72 Z" fill="#292524" stroke="#0c0a09" stroke-width="2"/>
          <!-- Sideways prankster cap with spring antenna -->
          <path d="M50 62 C56 34, 124 34, 130 62 Z" fill="#f59e0b" stroke="#1c1917" stroke-width="2"/>
          <path d="M118 58 L146 66 L142 74 L114 66 Z" fill="#1c1917" stroke="#f97316" stroke-width="1.6"/>
          <path d="M90 36 Q96 26 86 22 Q94 16 90 12" fill="none" stroke="#a855f7" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="90" cy="11" r="4" fill="#f97316"/>
          <!-- Mischievous amber eyes & wide cheeky grin -->
          <path d="M66 84 L82 88" stroke="#1c1917" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="75" cy="90" r="3.4" fill="#f59e0b"/>
          <path d="M114 84 L98 88" stroke="#1c1917" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="105" cy="90" r="3.4" fill="#a855f7"/>
          <path d="M78 103 Q90 114 102 103" fill="none" stroke="#7c5a4a" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Trick (sly glowing amber-purple spirit with mouse-ear silhouette) -->
          <g transform="translate(144, 46)">
            <circle cx="0" cy="0" r="18" fill="#a855f7" fill-opacity="0.32"/>
            <circle cx="-10" cy="-11" r="6" fill="#f59e0b" stroke="#1c1917" stroke-width="1.4"/>
            <circle cx="10" cy="-11" r="6" fill="#f59e0b" stroke="#1c1917" stroke-width="1.4"/>
            <circle cx="0" cy="0" r="11.5" fill="#fde047" stroke="#f97316" stroke-width="1.8"/>
            <path d="M-6 -2 L-2 0 L-6 2" fill="none" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round"/>
            <path d="M6 -2 L2 0 L6 2" fill="none" stroke="#1c1917" stroke-width="1.6" stroke-linecap="round"/>
            <path d="M-4 5 Q0 8 4 5" fill="none" stroke="#7e22ce" stroke-width="1.5" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'switch':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="SWITCH portrait">
          <defs>
            <linearGradient id="bg-switch" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#19090d"/>
              <stop offset="55%" stop-color="#2b1218"/>
              <stop offset="100%" stop-color="#0f2330"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-switch)"/>
          <!-- Glowing cyan & amber circuit traces -->
          <g fill="none" stroke="#22d3ee" stroke-opacity="0.3" stroke-width="2">
            <polyline points="12,38 38,38 52,54"/>
            <polyline points="168,148 138,148 122,166"/>
            <circle cx="12" cy="38" r="3" fill="#22d3ee"/>
            <circle cx="168" cy="148" r="3" fill="#f59e0b"/>
          </g>
          <!-- White & crimson gadget vest with metallic silver shoulder plates -->
          <path d="M20 200 C26 142, 50 128, 90 128 C130 128, 154 142, 160 200 Z" fill="#f8fafc" stroke="#ef4444" stroke-width="2.6"/>
          <path d="M56 134 L90 176 L124 134 L114 122 L66 122 Z" fill="#ef4444" stroke="#cbd5e1" stroke-width="2"/>
          <!-- Giant red push-button chest emblem -->
          <circle cx="90" cy="166" r="12" fill="#cbd5e1" stroke="#334155" stroke-width="2"/>
          <circle cx="90" cy="166" r="8" fill="#ef4444" stroke="#fca5a5" stroke-width="1.5"/>
          <!-- Metallic silver shoulder pads -->
          <rect x="24" y="140" width="22" height="12" rx="4" fill="#cbd5e1" stroke="#22d3ee" stroke-width="1.5"/>
          <rect x="134" y="140" width="22" height="12" rx="4" fill="#cbd5e1" stroke="#f59e0b" stroke-width="1.5"/>
          <!-- Neck & Head -->
          <rect x="79" y="114" width="22" height="19" rx="7" fill="#f7dac6"/>
          <ellipse cx="90" cy="85" rx="31" ry="35" fill="#fde7d7" stroke="#1e293b" stroke-width="2"/>
          <!-- Spiky silver-dark hair with crimson streak -->
          <path d="M50 92 C48 46, 66 30, 90 30 C114 30, 134 46, 130 92 L118 68 L104 58 L90 73 L76 58 L62 68 Z" fill="#334155" stroke="#0f172a" stroke-width="2"/>
          <path d="M68 42 Q90 32 112 44" fill="none" stroke="#ef4444" stroke-width="3.2" stroke-linecap="round"/>
          <!-- Metallic headband with glowing cyan LED -->
          <rect x="54" y="56" width="72" height="9" rx="4" fill="#cbd5e1" stroke="#0f172a" stroke-width="1.8"/>
          <circle cx="90" cy="60.5" r="3.5" fill="#22d3ee"/>
          <!-- Excited eager button-pusher eyes & grin -->
          <circle cx="75" cy="87" r="4" fill="#1e293b"/>
          <circle cx="76.5" cy="85.2" r="1.5" fill="#ef4444"/>
          <circle cx="105" cy="87" r="4" fill="#1e293b"/>
          <circle cx="106.5" cy="85.2" r="1.5" fill="#22d3ee"/>
          <path d="M80 102 Q90 112 100 102" fill="none" stroke="#8c5a4c" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Relay (exasperated clockwork engineer spirit with gear halo) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="18" fill="#22d3ee" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="15" fill="none" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="4 3"/>
            <circle cx="0" cy="0" r="11" fill="#e2e8f0" stroke="#ef4444" stroke-width="1.8"/>
            <line x1="-6" y1="-3" x2="-1" y2="-1" stroke="#0f172a" stroke-width="1.8"/>
            <line x1="6" y1="-3" x2="1" y2="-1" stroke="#0f172a" stroke-width="1.8"/>
            <path d="M-4 5 Q0 2 4 5" fill="none" stroke="#ef4444" stroke-width="1.6" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'slime':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="SLIME portrait">
          <defs>
            <linearGradient id="bg-slime" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#08241d"/>
              <stop offset="55%" stop-color="#0f3d33"/>
              <stop offset="100%" stop-color="#2c1934"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-slime)"/>
          <!-- Translucent mint & pastel pink slime bubbles -->
          <circle cx="26" cy="40" r="13" fill="#34d399" fill-opacity="0.28" stroke="#67e8f9" stroke-width="1.2"/>
          <circle cx="152" cy="146" r="16" fill="#f472b6" fill-opacity="0.25" stroke="#fbcfe8" stroke-width="1.2"/>
          <circle cx="34" cy="158" r="9" fill="#67e8f9" fill-opacity="0.3"/>
          <!-- Oversized mint-white slime parka with pastel pink ribbon -->
          <path d="M20 200 C26 144, 52 130, 90 130 C128 130, 154 144, 160 200 Z" fill="#ecfdf5" stroke="#34d399" stroke-width="2.6"/>
          <path d="M56 136 L90 174 L124 136 L114 124 L66 124 Z" fill="#34d399" stroke="#67e8f9" stroke-width="2"/>
          <!-- Pastel pink bow -->
          <path d="M76 146 L90 156 L104 146 L98 160 L90 155 L82 160 Z" fill="#f472b6" stroke="#fbcfe8" stroke-width="1.4"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="19" rx="7" fill="#fbe2d0"/>
          <ellipse cx="90" cy="86" rx="31" ry="34" fill="#feeadd" stroke="#0f172a" stroke-width="2"/>
          <!-- Glossy mint-cyan bob hair with bouncy slime-drop clip -->
          <path d="M50 112 C46 56, 64 34, 90 34 C116 34, 134 56, 130 112 L118 98 C120 70, 110 58, 96 62 L88 73 L80 60 C68 62, 60 72, 62 98 Z" fill="#34d399" stroke="#065f46" stroke-width="2"/>
          <ellipse cx="64" cy="54" rx="8" ry="6" fill="#f472b6" stroke="#ffffff" stroke-width="1.5"/>
          <!-- Bright gentle eyes & sweet smile -->
          <ellipse cx="75" cy="87" rx="5" ry="5.8" fill="#065f46"/>
          <circle cx="76.5" cy="85" r="2" fill="#67e8f9"/>
          <ellipse cx="105" cy="87" rx="5" ry="5.8" fill="#065f46"/>
          <circle cx="106.5" cy="85" r="2" fill="#f472b6"/>
          <path d="M83 103 Q90 109 97 103" fill="none" stroke="#8c5a4c" stroke-width="2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Melt (squishy translucent mint-pink slime spirit!) -->
          <g transform="translate(144, 46)">
            <circle cx="0" cy="2" r="18" fill="#34d399" fill-opacity="0.32"/>
            <path d="M-13 6 C-15 -6, -6 -15, 0 -15 C6 -15, 15 -6, 13 6 C11 12, -11 12, -13 6 Z" fill="#6ee7b7" fill-opacity="0.88" stroke="#ffffff" stroke-width="1.6"/>
            <circle cx="-4" cy="-1" r="1.8" fill="#065f46"/>
            <circle cx="4" cy="-1" r="1.8" fill="#065f46"/>
            <circle cx="-7" cy="2" r="2.2" fill="#f472b6" fill-opacity="0.65"/>
            <circle cx="7" cy="2" r="2.2" fill="#f472b6" fill-opacity="0.65"/>
            <path d="M-3 3 Q0 6 3 3" fill="none" stroke="#065f46" stroke-width="1.4" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'card_maker':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="CARD MAKER portrait">
          <defs>
            <linearGradient id="bg-cardmaker" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0f102c"/>
              <stop offset="55%" stop-color="#1e1b4b"/>
              <stop offset="100%" stop-color="#312e81"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-cardmaker)"/>
          <!-- Floating blank cards in backdrop -->
          <rect x="14" y="28" width="26" height="36" rx="3" fill="#fef9c3" fill-opacity="0.22" stroke="#6366f1" stroke-width="1.5" transform="rotate(-12 27 46)"/>
          <rect x="140" y="132" width="26" height="36" rx="3" fill="#fef9c3" fill-opacity="0.22" stroke="#f59e0b" stroke-width="1.5" transform="rotate(14 153 150)"/>
          <!-- Indigo designer jacket with gold ink trim -->
          <path d="M22 200 C28 144, 52 130, 90 130 C128 130, 152 144, 158 200 Z" fill="#312e81" stroke="#6366f1" stroke-width="2.6"/>
          <path d="M56 134 L90 176 L124 134 L114 122 L66 122 Z" fill="#fef9c3" stroke="#f59e0b" stroke-width="2"/>
          <line x1="120" y1="150" x2="132" y2="184" stroke="#f59e0b" stroke-width="4" stroke-linecap="round"/>
          <!-- Neck & Head -->
          <rect x="79" y="114" width="22" height="19" rx="7" fill="#f7dac6"/>
          <ellipse cx="90" cy="85" rx="31" ry="35" fill="#fde7d7" stroke="#0f172a" stroke-width="2"/>
          <!-- Stylish dark-indigo hair with golden hairpin -->
          <path d="M52 96 C48 48, 66 32, 90 32 C114 32, 132 48, 128 96 L118 72 L104 60 L90 74 L76 60 L62 72 Z" fill="#1e1b4b" stroke="#090a1a" stroke-width="2"/>
          <rect x="102" y="54" width="16" height="5" rx="2" fill="#f59e0b" transform="rotate(-18 110 56)"/>
          <!-- Creative bright eyes & enthusiastic grin -->
          <circle cx="75" cy="87" r="4" fill="#1e1b4b"/>
          <circle cx="76.5" cy="85.2" r="1.5" fill="#22d3ee"/>
          <circle cx="105" cy="87" r="4" fill="#1e1b4b"/>
          <circle cx="106.5" cy="85.2" r="1.5" fill="#f59e0b"/>
          <path d="M80 102 Q90 112 100 102" fill="none" stroke="#8c5a4c" stroke-width="2.3" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Rule (game designer spirit with red correction pen & card frame) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="18" fill="#6366f1" fill-opacity="0.32"/>
            <rect x="-13" y="-17" width="26" height="34" rx="3" fill="#fef9c3" fill-opacity="0.24" stroke="#f59e0b" stroke-width="1.5"/>
            <circle cx="0" cy="0" r="11" fill="#e0e7ff" stroke="#6366f1" stroke-width="1.8"/>
            <rect x="-8" y="-3.5" width="6.5" height="4.5" rx="1" fill="none" stroke="#1e1b4b" stroke-width="1.4"/>
            <rect x="1.5" y="-3.5" width="6.5" height="4.5" rx="1" fill="none" stroke="#1e1b4b" stroke-width="1.4"/>
            <line x1="-3" y1="5" x2="3" y2="5" stroke="#1e1b4b" stroke-width="1.5"/>
          </g>
        </svg>
      `;

    case 'duelist':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="DUELIST portrait">
          <defs>
            <linearGradient id="bg-duelist" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0b0d24"/>
              <stop offset="55%" stop-color="#1e1b4b"/>
              <stop offset="100%" stop-color="#451018"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-duelist)"/>
          <!-- Glowing Duel Field grid & mana crystals -->
          <g stroke="#eab308" stroke-opacity="0.24" stroke-width="1.4">
            <line x1="0" y1="162" x2="180" y2="132"/>
            <line x1="0" y1="184" x2="180" y2="154"/>
          </g>
          <polygon points="24,42 32,28 40,42 32,56" fill="#38bdf8" fill-opacity="0.35" stroke="#7dd3fc" stroke-width="1.2"/>
          <!-- High-collar navy & royal gold Duelist coat with crimson lining -->
          <path d="M18 200 C24 140, 48 126, 90 126 C132 126, 156 140, 162 200 Z" fill="#1e1b4b" stroke="#eab308" stroke-width="2.8"/>
          <path d="M52 126 L90 180 L128 126 L116 116 L64 116 Z" fill="#dc2626" stroke="#eab308" stroke-width="2.2"/>
          <polygon points="90,148 98,162 90,176 82,162" fill="#38bdf8" stroke="#fef08a" stroke-width="1.6"/>
          <!-- Neck & Head -->
          <rect x="79" y="114" width="22" height="19" rx="7" fill="#f5d4be"/>
          <ellipse cx="90" cy="85" rx="31" ry="35" fill="#fbe1ce" stroke="#0f172a" stroke-width="2"/>
          <!-- Dramatic spiky duelist hair with golden highlight -->
          <path d="M46 92 L54 44 L72 30 L90 42 L108 28 L126 46 L134 92 L118 70 L102 60 L90 74 L76 60 L60 70 Z" fill="#0f172a" stroke="#eab308" stroke-width="1.6"/>
          <!-- Fierce confident eyes & bold smile -->
          <path d="M66 83 L82 86" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="75" cy="89" r="3.4" fill="#eab308"/>
          <path d="M114 83 L98 86" stroke="#0f172a" stroke-width="2.8" stroke-linecap="round"/>
          <circle cx="105" cy="89" r="3.4" fill="#dc2626"/>
          <path d="M81 103 Q90 110 99 102" fill="none" stroke="#7c5a4a" stroke-width="2.3" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Draw (fiery gold & cyan card spirit!) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="18" fill="#eab308" fill-opacity="0.32"/>
            <polygon points="0,-20 11,-4 0,12 -11,-4" fill="#38bdf8" fill-opacity="0.35" stroke="#eab308" stroke-width="1.5"/>
            <circle cx="0" cy="0" r="11" fill="#fef08a" stroke="#dc2626" stroke-width="1.8"/>
            <circle cx="-3.5" cy="-1" r="1.6" fill="#0f172a"/>
            <circle cx="3.5" cy="-1" r="1.6" fill="#0f172a"/>
            <path d="M-4 4 Q0 8 4 4" fill="none" stroke="#dc2626" stroke-width="1.6" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'strider':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="STRIDER portrait">
          <defs>
            <linearGradient id="bg-strider" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#061428"/>
              <stop offset="55%" stop-color="#0e2a47"/>
              <stop offset="100%" stop-color="#083344"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-strider)"/>
          <!-- High-speed diagonal cyan & orange speed lines -->
          <g stroke="#06b6d4" stroke-opacity="0.45" stroke-width="2.2" stroke-linecap="round">
            <line x1="8" y1="42" x2="62" y2="28"/>
            <line x1="112" y1="154" x2="174" y2="138"/>
            <line x1="6" y1="128" x2="48" y2="116"/>
          </g>
          <g stroke="#f97316" stroke-opacity="0.55" stroke-width="2" stroke-linecap="round">
            <line x1="16" y1="54" x2="54" y2="44"/>
            <line x1="124" y1="168" x2="172" y2="156"/>
          </g>
          <!-- Aerodynamic navy & electric cyan runner suit with kinetic orange V-stripes -->
          <path d="M22 200 C28 140, 50 126, 90 126 C130 126, 152 140, 158 200 Z" fill="#0f172a" stroke="#06b6d4" stroke-width="2.6"/>
          <path d="M52 128 L90 176 L128 128" fill="none" stroke="#f97316" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M64 128 L90 160 L116 128" fill="none" stroke="#22d3ee" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
          <!-- Neck & Head -->
          <rect x="79" y="114" width="22" height="18" rx="7" fill="#f5d4be"/>
          <ellipse cx="90" cy="84" rx="30" ry="34" fill="#fbe1ce" stroke="#0f172a" stroke-width="2"/>
          <!-- Wind-swept silver-white runner hair with cyan streak -->
          <path d="M50 84 C52 44, 72 30, 96 32 C122 34, 134 52, 136 82 L120 66 L104 56 L86 68 L70 58 Z" fill="#e2e8f0" stroke="#06b6d4" stroke-width="1.6"/>
          <!-- Aero visor headband resting on forehead -->
          <rect x="61" y="57" width="58" height="11" rx="5.5" fill="#0f172a" stroke="#06b6d4" stroke-width="1.8"/>
          <line x1="68" y1="62.5" x2="112" y2="62.5" stroke="#22d3ee" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Bright determined cyan eyes & energetic grin -->
          <circle cx="76" cy="87" r="3.6" fill="#06b6d4"/>
          <circle cx="104" cy="87" r="3.6" fill="#06b6d4"/>
          <path d="M68 80 L83 82" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M112 80 L97 82" stroke="#0f172a" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M80 101 Q90 110 101 100" fill="none" stroke="#8c5a4c" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Sprint (streamlined cyan-orange speed spirit with trailing aero wings!) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="18" fill="#06b6d4" fill-opacity="0.32"/>
            <path d="M-20 -4 L-6 -10 L-12 0 L-6 10 L-20 4 Z" fill="#f97316" fill-opacity="0.85"/>
            <circle cx="2" cy="0" r="11" fill="#ecfeff" stroke="#06b6d4" stroke-width="2"/>
            <path d="M-2 -2 L6 -2" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/>
            <path d="M0 4 Q4 7 8 4" fill="none" stroke="#f97316" stroke-width="1.8" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'drinker':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="DRINKER portrait">
          <defs>
            <linearGradient id="bg-drinker" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#07223a"/>
              <stop offset="52%" stop-color="#0c4a6e"/>
              <stop offset="100%" stop-color="#7c2d12"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-drinker)"/>
          <!-- Pop carbonated fizz bubbles -->
          <g fill="#ffffff" fill-opacity="0.28">
            <circle cx="24" cy="40" r="7"/>
            <circle cx="38" cy="24" r="4"/>
            <circle cx="152" cy="148" r="9"/>
            <circle cx="164" cy="128" r="4.5"/>
            <circle cx="26" cy="156" r="6"/>
          </g>
          <g fill="#fde047" fill-opacity="0.22">
            <circle cx="136" cy="170" r="6"/>
            <circle cx="44" cy="176" r="5"/>
          </g>
          <!-- Pop colorful street hoodie with sky-blue, orange & lime panels -->
          <path d="M22 200 C28 142, 52 128, 90 128 C128 128, 152 142, 158 200 Z" fill="#0ea5e9" stroke="#fef08a" stroke-width="2.6"/>
          <path d="M26 172 L58 142 L52 200 L22 200 Z" fill="#f97316"/>
          <path d="M154 172 L122 142 L128 200 L158 200 Z" fill="#22c55e"/>
          <path d="M56 132 L90 170 L124 132 L114 120 L66 120 Z" fill="#fef08a" stroke="#f97316" stroke-width="2"/>
          <!-- Mini colorful drink bottles clipped on chest strap -->
          <rect x="66" y="168" width="9" height="18" rx="3" fill="#dc2626" stroke="#fff" stroke-width="1.2"/>
          <rect x="79" y="168" width="9" height="18" rx="3" fill="#38bdf8" stroke="#fff" stroke-width="1.2"/>
          <rect x="92" y="168" width="9" height="18" rx="3" fill="#a855f7" stroke="#fff" stroke-width="1.2"/>
          <rect x="105" y="168" width="9" height="18" rx="3" fill="#22c55e" stroke="#fff" stroke-width="1.2"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="18" rx="7" fill="#f6d8c5"/>
          <ellipse cx="90" cy="85" rx="31" ry="34" fill="#fde5d4" stroke="#0f172a" stroke-width="2"/>
          <!-- Cheerful tousled dark hair with pop cyan & orange highlights -->
          <path d="M50 92 C48 46, 68 30, 92 30 C116 30, 134 46, 130 92 L118 68 L104 58 L92 74 L80 56 L64 68 Z" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
          <path d="M62 46 Q88 34 114 48" fill="none" stroke="#38bdf8" stroke-width="3" stroke-linecap="round"/>
          <!-- Pop backwards cap brim -->
          <path d="M56 54 Q90 42 124 54 L118 62 Q90 52 62 62 Z" fill="#f97316" stroke="#fef08a" stroke-width="1.6"/>
          <!-- Bright lively eyes & big cheerful smile -->
          <circle cx="75" cy="87" r="4" fill="#0284c7"/>
          <circle cx="76.5" cy="85.2" r="1.5" fill="#fff"/>
          <circle cx="105" cy="87" r="4" fill="#ea580c"/>
          <circle cx="106.5" cy="85.2" r="1.5" fill="#fff"/>
          <path d="M79 101 Q90 112 101 101" fill="none" stroke="#7c5a4a" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Fizz (bubbly translucent soda spirit!) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="18" fill="#38bdf8" fill-opacity="0.34"/>
            <circle cx="0" cy="0" r="11.5" fill="#e0f2fe" stroke="#38bdf8" stroke-width="2"/>
            <circle cx="-11" cy="-12" r="3.5" fill="#fde047"/>
            <circle cx="11" cy="-10" r="3" fill="#f97316"/>
            <circle cx="0" cy="-16" r="2.6" fill="#22c55e"/>
            <circle cx="-3.5" cy="-1" r="1.6" fill="#0f172a"/>
            <circle cx="3.5" cy="-1" r="1.6" fill="#0f172a"/>
            <path d="M-4 4 Q0 8 4 4" fill="none" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'chalk':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="CHALK portrait">
          <defs>
            <linearGradient id="bg-chalk" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0f291e"/>
              <stop offset="55%" stop-color="#1f4d3a"/>
              <stop offset="100%" stop-color="#133326"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-chalk)"/>
          <!-- Hand-drawn white chalk doodles on blackboard background -->
          <g fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="28" cy="40" r="13"/>
            <polygon points="154,142 140,168 168,168"/>
            <path d="M18 156 L38 144 M32 142 L38 144 L34 151"/>
            <polygon points="148,18 151,26 160,26 153,31 156,39 148,34 140,39 143,31 136,26 145,26"/>
          </g>
          <!-- School blazer uniform with chalk-dusted sleeves & white shirt collar -->
          <path d="M22 200 C28 142, 52 128, 90 128 C128 128, 152 142, 158 200 Z" fill="#1b3a2e" stroke="#e2e8f0" stroke-width="2.4"/>
          <path d="M62 132 L90 174 L118 132 L110 120 L70 120 Z" fill="#f8fafc" stroke="#94a3b8" stroke-width="1.6"/>
          <path d="M84 142 L90 178 L96 142 Z" fill="#14532d" stroke="#fef08a" stroke-width="1.2"/>
          <!-- Chalk dust smudges on sleeves -->
          <ellipse cx="40" cy="176" rx="12" ry="7" fill="#ffffff" fill-opacity="0.34"/>
          <ellipse cx="140" cy="178" rx="11" ry="6" fill="#ffffff" fill-opacity="0.30"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="18" rx="7" fill="#f6d8c5"/>
          <ellipse cx="90" cy="85" rx="31" ry="34" fill="#fde5d4" stroke="#0f172a" stroke-width="2"/>
          <!-- Tousled student dark hair with white chalk dust fleck -->
          <path d="M52 92 C49 48, 68 32, 92 32 C116 32, 134 48, 128 92 L118 70 L105 60 L92 75 L79 58 L65 70 Z" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
          <circle cx="72" cy="52" r="2.5" fill="#ffffff" fill-opacity="0.8"/>
          <circle cx="108" cy="48" r="2" fill="#ffffff" fill-opacity="0.7"/>
          <!-- Bright curious green-slate eyes & playful grin -->
          <circle cx="75" cy="87" r="3.8" fill="#166534"/>
          <circle cx="76.4" cy="85.4" r="1.4" fill="#fff"/>
          <circle cx="105" cy="87" r="3.8" fill="#166534"/>
          <circle cx="106.4" cy="85.4" r="1.4" fill="#fff"/>
          <path d="M81 102 Q90 110 99 102" fill="none" stroke="#7c5a4a" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Board (chalkboard spirit with wooden frame & pointer) -->
          <g transform="translate(144, 46)">
            <circle cx="0" cy="0" r="18" fill="#ffffff" fill-opacity="0.22"/>
            <rect x="-14" y="-12" width="28" height="22" rx="3" fill="#1f4d3a" stroke="#d97706" stroke-width="2.4"/>
            <circle cx="-4.5" cy="-2" r="1.8" fill="#ffffff"/>
            <circle cx="4.5" cy="-2" r="1.8" fill="#ffffff"/>
            <path d="M-4 4 Q0 7 4 4" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
            <line x1="-18" y1="12" x2="-8" y2="2" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'ren':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="REN portrait">
          <defs>
            <linearGradient id="bg-ren" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#2b0916"/>
              <stop offset="55%" stop-color="#58122b"/>
              <stop offset="100%" stop-color="#1e3112"/>
            </linearGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-ren)"/>
          <!-- Retro red & lime-green signal lines, arrows, and pixel mail icons -->
          <g fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 46 L42 46 L34 38 M42 46 L34 54" stroke="#84cc16" stroke-width="2.4" stroke-opacity="0.55"/>
            <path d="M168 154 L138 154 L146 146 M138 154 L146 162" stroke="#fb7185" stroke-width="2.4" stroke-opacity="0.55"/>
            <rect x="16" y="148" width="24" height="16" rx="2" stroke="#bef264" stroke-width="1.8" stroke-opacity="0.5"/>
            <path d="M16 148 L28 157 L40 148" stroke="#bef264" stroke-width="1.5" stroke-opacity="0.5"/>
          </g>
          <!-- Heisei-retro red cardigan & lime-green ribbon/trim outfit -->
          <path d="M22 200 C28 144, 52 130, 90 130 C128 130, 152 144, 158 200 Z" fill="#e11d48" stroke="#84cc16" stroke-width="2.6"/>
          <path d="M60 132 L90 172 L120 132 L112 120 L68 120 Z" fill="#fff1f2" stroke="#f43f5e" stroke-width="1.8"/>
          <path d="M78 148 L90 158 L102 148 L96 162 L90 156 L84 162 Z" fill="#84cc16" stroke="#ecfccb" stroke-width="1.4"/>
          <!-- Neck & Head -->
          <rect x="80" y="114" width="20" height="18" rx="7" fill="#fae0cc"/>
          <ellipse cx="90" cy="85" rx="31" ry="34" fill="#fee8d8" stroke="#0f172a" stroke-width="2"/>
          <!-- Energetic twin-clip bob hair with crimson & lime hairpins -->
          <path d="M48 112 C46 54, 66 32, 90 32 C114 32, 134 54, 132 112 L120 98 C120 70, 110 58, 96 62 L88 74 L80 60 C68 62, 60 72, 60 98 Z" fill="#3b1224" stroke="#180812" stroke-width="2"/>
          <rect x="110" y="54" width="14" height="5" rx="2.5" fill="#84cc16" stroke="#ecfccb" stroke-width="1" transform="rotate(18 117 56)"/>
          <rect x="56" y="56" width="14" height="5" rx="2.5" fill="#f43f5e" stroke="#ffe4e6" stroke-width="1" transform="rotate(-18 63 58)"/>
          <!-- Bright friendly eyes & cheerful smile -->
          <circle cx="75" cy="87" r="4" fill="#e11d48"/>
          <circle cx="76.5" cy="85.2" r="1.5" fill="#fff"/>
          <circle cx="105" cy="87" r="4" fill="#65a30d"/>
          <circle cx="106.5" cy="85.2" r="1.5" fill="#fff"/>
          <path d="M80 101 Q90 111 100 101" fill="none" stroke="#8c5a4c" stroke-width="2.4" stroke-linecap="round"/>
          <!-- Floating Clone Soul: Call (red & lime-green signal spirit with antenna waves) -->
          <g transform="translate(144, 44)">
            <circle cx="0" cy="0" r="18" fill="#84cc16" fill-opacity="0.28"/>
            <circle cx="0" cy="0" r="11.5" fill="#e11d48" stroke="#bef264" stroke-width="2"/>
            <line x1="6" y1="-10" x2="11" y2="-18" stroke="#e2e8f0" stroke-width="2" stroke-linecap="round"/>
            <circle cx="11.5" cy="-19" r="2.6" fill="#84cc16"/>
            <circle cx="-3.5" cy="-1" r="1.6" fill="#fff"/>
            <circle cx="3.5" cy="-1" r="1.6" fill="#fff"/>
            <path d="M-3.5 4 Q0 7.5 3.5 4" fill="none" stroke="#bef264" stroke-width="1.6" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'patch': return `<svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg"><rect x="20" y="14" width="140" height="172" rx="12" fill="#203b50" stroke="#38bdf8"/><path d="M19 200Q30 131 90 127Q145 135 162 200" fill="#36546b" stroke="#38bdf8" stroke-width="3"/><ellipse cx="90" cy="89" rx="39" ry="46" fill="#edc7af"/><path d="M50 96Q36 27 84 26Q138 21 139 91L112 55 93 77 68 57Z" fill="#28495b"/><rect x="58" y="81" width="28" height="20" rx="4" fill="#38bdf8" fill-opacity=".35" stroke="#38bdf8" stroke-width="3"/><rect x="94" y="81" width="28" height="20" rx="4" fill="#38bdf8" fill-opacity=".35" stroke="#38bdf8" stroke-width="3"/><path d="M86 89H94M77 117Q90 122 104 117" stroke="#314051" stroke-width="3" fill="none"/><rect x="119" y="135" width="29" height="52" rx="5" fill="#25394d" stroke="#38bdf8" stroke-width="3"/><rect x="125" y="124" width="17" height="15" fill="#cbd5e1"/><path d="M127 159L132 166 142 151" stroke="#a3e635" stroke-width="3" fill="none"/><rect x="135" y="27" width="24" height="24" rx="5" fill="#38bdf8"/><path d="M141 39L147 45 155 33" stroke="#a3e635" stroke-width="3" fill="none"/></svg>`;
    case 'aster': return `<svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="200" fill="#24233f"/><g fill="#b8a8ff"><circle cx="20" cy="31" r="2"/><circle cx="151" cy="45" r="3"/><circle cx="138" cy="16" r="2"/><circle cx="42" cy="24" r="2"/></g><path d="M24 200V154Q26 128 64 125H116Q154 130 156 154V200" fill="#37335a" stroke="#15172d" stroke-width="4"/><path d="M62 125L90 170 117 125 112 184 90 195 68 184Z" fill="#7b79bd"/><ellipse cx="90" cy="83" rx="42" ry="50" fill="#f0c9b0" stroke="#29233a" stroke-width="4"/><path d="M43 84Q28 42 66 25Q105 11 133 45L138 78 120 63 104 38 91 70 80 45 61 79 53 63Z" fill="#413650" stroke="#24233f" stroke-width="4"/><ellipse cx="73" cy="91" rx="5" ry="7" fill="#483b68"/><ellipse cx="108" cy="91" rx="5" ry="7" fill="#483b68"/><path d="M80 111Q90 118 100 110" fill="none" stroke="#8d655d" stroke-width="3" stroke-linecap="round"/><circle cx="125" cy="164" r="28" fill="#252646" stroke="#ffcf66" stroke-width="4"/><path d="M110 160L126 149 138 172 116 179Z" fill="none" stroke="#b8a8ff" stroke-width="2"/><g fill="#ffcf66"><circle cx="110" cy="160" r="3"/><circle cx="126" cy="149" r="3"/><circle cx="138" cy="172" r="3"/><circle cx="116" cy="179" r="3"/></g></svg>`;
    case 'collector': return `<svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="200" fill="#244047"/><path d="M12 200Q25 126 90 125Q150 130 170 200" fill="#305b51" stroke="#142b2f" stroke-width="3"/><path d="M68 137L90 162L114 137L126 200H55Z" fill="#e4b84d"/><ellipse cx="90" cy="88" rx="39" ry="45" fill="#efcbb5" stroke="#644331" stroke-width="2"/><path d="M49 92Q32 44 66 28L79 17 91 25 110 17 121 32Q149 45 130 92L116 58 106 75 92 55 73 76 62 59Z" fill="#5c3b24" stroke="#38271e" stroke-width="2"/><ellipse cx="74" cy="91" rx="6" ry="9" fill="#245a54"/><ellipse cx="106" cy="91" rx="6" ry="9" fill="#245a54"/><path d="M78 115Q90 125 102 114" fill="none" stroke="#8e5541" stroke-width="3"/><rect x="98" y="146" width="56" height="40" rx="5" fill="#172b35" stroke="#fbbf24" stroke-width="3"/><g stroke="#e2e8f0" stroke-width="1.5"><circle cx="111" cy="158" r="8" fill="#fbbf24"/><circle cx="126" cy="158" r="8" fill="#2dd4bf"/><circle cx="141" cy="158" r="8" fill="#60a5fa"/><circle cx="111" cy="175" r="8" fill="#f472b6"/><circle cx="126" cy="175" r="8" fill="#a3e635"/><circle cx="141" cy="175" r="8" fill="#fb923c"/></g><circle cx="149" cy="36" r="19" fill="#d6a92b" stroke="#fde68a" stroke-width="3"/><circle cx="149" cy="36" r="13" fill="#e8c76b" stroke="#ad7e1c"/><circle cx="144" cy="34" r="2.4" fill="#594018"/><circle cx="154" cy="34" r="2.4" fill="#594018"/><path d="M144 41Q149 46 154 41" fill="none" stroke="#594018" stroke-width="2"/></svg>`;
    case 'broom': return `<svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="200" fill="#294b40"/><path d="M15 200Q35 128 90 127Q145 129 166 200" fill="#35594e" stroke="#34d399" stroke-width="3"/><ellipse cx="90" cy="91" rx="39" ry="46" fill="#edc7af"/><path d="M50 85Q39 41 65 33Q125 22 137 77L115 56 93 74 69 61Z" fill="#6b492f"/><path d="M42 55Q43 17 90 21Q133 19 140 55Z" fill="#c19b37" stroke="#eab308" stroke-width="3"/><ellipse cx="74" cy="91" rx="6" ry="9" fill="#35594e"/><ellipse cx="108" cy="91" rx="6" ry="9" fill="#35594e"/><path d="M78 115Q90 123 102 115" stroke="#8e5541" stroke-width="3" fill="none"/><path d="M62 139H118L126 200H54Z" fill="#eab308"/><path d="M145 43L130 174" stroke="#a67539" stroke-width="8"/><path d="M115 168L143 172 151 195 101 190Z" fill="#eac558" stroke="#986331" stroke-width="2"/><circle cx="148" cy="30" r="17" fill="#eab308"/><circle cx="143" cy="29" r="3" fill="#35594e"/><circle cx="153" cy="29" r="3" fill="#35594e"/></svg>`;
    case 'bug': return `<svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="200" fill="#171321"/><path d="M17 200Q33 132 90 125Q148 132 164 200Z" fill="#292437" stroke="#a855f7" stroke-width="3"/><ellipse cx="90" cy="91" rx="39" ry="47" fill="#edc6ad"/><path d="M48 95L42 50 58 53 54 27 83 40 94 19 110 39 137 30 133 64 143 74 130 94 115 67 95 84 76 64 63 89Z" fill="#20192b" stroke="#a855f7" stroke-width="2"/><path d="M66 42L77 70 69 84 59 64Z" fill="#a3e635"/><path d="M110 40L101 70 113 80 123 56Z" fill="#a855f7"/><rect x="67" y="89" width="13" height="16" fill="#a3e635"/><rect x="101" y="89" width="13" height="16" fill="#a855f7"/><path d="M80 116Q91 121 104 114" stroke="#804c43" stroke-width="2" fill="none"/><path d="M60 142L90 165 120 142" stroke="#a855f7" stroke-width="7" fill="none"/><rect x="111" y="142" width="43" height="48" rx="3" fill="#4b405b" stroke="#a3e635" stroke-width="2"/><rect x="117" y="148" width="31" height="20" fill="#a855f7"/><path d="M134 143L128 155 139 162 130 187" stroke="#181321" stroke-width="3" fill="none"/><rect x="139" y="20" width="24" height="24" fill="#a855f7"/><rect x="145" y="28" width="5" height="5" fill="#a3e635"/><rect x="155" y="28" width="5" height="5" fill="#a3e635"/><rect x="130" y="14" width="8" height="5" fill="#67e8f9"/><rect x="161" y="48" width="8" height="6" fill="#a3e635"/></svg>`;
    case 'volt': return `<svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg"><rect width="180" height="200" fill="#192231"/><path d="M12 54L38 12 31 48 55 45 26 90 34 55Z M143 103L169 61 162 98 178 94 151 140 156 106Z" fill="#67e8f9" opacity=".5"/><path d="M20 200Q35 132 90 126Q145 132 160 200Z" fill="#242830" stroke="#facc15" stroke-width="3"/><path d="M62 140L90 165 117 140 103 200H77Z" fill="#facc15"/><ellipse cx="90" cy="91" rx="39" ry="47" fill="#f2c8aa" stroke="#40343a" stroke-width="2"/><path d="M47 95L43 48 60 57 55 22 80 43 96 14 110 41 137 27 129 58 144 66 132 95 116 69 95 83 82 65 62 88Z" fill="#facc15" stroke="#20242c" stroke-width="3"/><path d="M55 79L60 55 80 43 68 73 83 65 92 79 106 52 117 70 132 66 130 93 117 77 96 91 80 79 65 97Z" fill="#262934"/><ellipse cx="74" cy="95" rx="7" ry="10" fill="#67e8f9"/><ellipse cx="108" cy="95" rx="7" ry="10" fill="#67e8f9"/><circle cx="75" cy="93" r="3" fill="white"/><circle cx="109" cy="93" r="3" fill="white"/><path d="M80 116Q91 125 103 113" fill="none" stroke="#8a5140" stroke-width="3"/><rect x="113" y="142" width="35" height="49" rx="5" fill="#252831" stroke="#facc15" stroke-width="3"/><path d="M132 150L122 168H132L127 181 141 161H132Z" fill="#facc15"/><circle cx="148" cy="35" r="19" fill="#facc15" opacity=".25"/><path d="M149 15L134 36 148 34 139 57 163 31 149 32Z" fill="#fde047" stroke="#67e8f9" stroke-width="2"/><circle cx="145" cy="32" r="2" fill="#20242c"/><circle cx="153" cy="31" r="2" fill="#20242c"/></svg>`;
    case 'lightbearer':
      return `
        <svg class="${sizeClass}" viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-label="LIGHTBEARER portrait">
          <defs>
            <linearGradient id="bg-lb" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0b1026"/>
              <stop offset="55%" stop-color="#1e2749"/>
              <stop offset="100%" stop-color="#3b2667"/>
            </linearGradient>
            <radialGradient id="lb-glow" cx="50%" cy="78%" r="48%">
              <stop offset="0%" stop-color="#ffd84d" stop-opacity="0.72"/>
              <stop offset="55%" stop-color="#ffd84d" stop-opacity="0.18"/>
              <stop offset="100%" stop-color="#ffd84d" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="180" height="200" fill="url(#bg-lb)"/>
          <!-- Starry night sky dots -->
          <g fill="#fef08a" opacity="0.75">
            <circle cx="22" cy="24" r="1.5"/>
            <circle cx="48" cy="18" r="1.1"/>
            <circle cx="152" cy="22" r="1.4"/>
            <circle cx="164" cy="58" r="1.2"/>
            <circle cx="18" cy="76" r="1.3"/>
            <polygon points="34,42 36,47 41,49 36,51 34,56 32,51 27,49 32,47" fill="#ffd84d" opacity="0.85"/>
          </g>
          <!-- Warm golden illumination aura from the Stellar Lantern -->
          <rect width="180" height="200" fill="url(#lb-glow)"/>
          <!-- Star-patterned navy & purple celestial cloak -->
          <path d="M24 200 C30 144, 54 128, 90 128 C126 128, 150 144, 156 200 Z" fill="#1e2749" stroke="#5c3c92" stroke-width="2.5"/>
          <path d="M40 200 C46 154, 64 136, 90 136 C116 136, 134 154, 140 200 Z" fill="#31245b" opacity="0.85"/>
          <!-- Tiny gold stars on cloak -->
          <circle cx="52" cy="164" r="1.8" fill="#ffd84d"/>
          <circle cx="128" cy="166" r="1.8" fill="#ffd84d"/>
          <circle cx="44" cy="184" r="1.3" fill="#fef08a"/>
          <circle cx="136" cy="184" r="1.3" fill="#fef08a"/>
          <!-- Long flowing navy-indigo scarf -->
          <path d="M56 128 Q90 146 124 128 L128 144 Q90 160 52 144 Z" fill="#2c3a6e" stroke="#ffd84d" stroke-width="1.4"/>
          <path d="M114 140 C128 154, 134 176, 128 198 L112 198 C116 178, 112 158, 102 144 Z" fill="#25315e" stroke="#5c3c92" stroke-width="1.4"/>
          <!-- Head & gentle face -->
          <rect x="81" y="114" width="18" height="16" rx="6" fill="#fae2cc"/>
          <ellipse cx="90" cy="86" rx="28" ry="31" fill="#ffebd8" stroke="#1e2749" stroke-width="2"/>
          <!-- Soft dark indigo hair under hood -->
          <path d="M62 88 C62 66, 74 56, 90 56 C106 56, 118 66, 118 88 L110 74 L98 68 L90 77 L82 68 L70 74 Z" fill="#26254a"/>
          <!-- Celestial pointed star-hood / traveler hat in navy & purple -->
          <path d="M48 76 C50 42, 70 30, 90 30 C110 30, 130 42, 132 76 Q90 66 48 76 Z" fill="#1e2749" stroke="#ffd84d" stroke-width="1.8"/>
          <!-- Pointed celestial ear-tufts on hood -->
          <path d="M56 56 L46 28 L72 44 Z" fill="#2b2d5c" stroke="#ffd84d" stroke-width="1.5"/>
          <path d="M124 56 L134 28 L108 44 Z" fill="#2b2d5c" stroke="#ffd84d" stroke-width="1.5"/>
          <path d="M44 77 Q90 65 136 77 Q90 83 44 77 Z" fill="#5c3c92" stroke="#ffd84d" stroke-width="1.3"/>
          <!-- Large glowing golden-yellow gentle eyes -->
          <ellipse cx="77" cy="89" rx="5.2" ry="5.6" fill="#ffd84d" stroke="#1e2749" stroke-width="1.5"/>
          <circle cx="77" cy="89.5" r="2.2" fill="#432818"/>
          <circle cx="78.8" cy="87.2" r="1.4" fill="#ffffff"/>
          <ellipse cx="103" cy="89" rx="5.2" ry="5.6" fill="#ffd84d" stroke="#1e2749" stroke-width="1.5"/>
          <circle cx="103" cy="89.5" r="2.2" fill="#432818"/>
          <circle cx="104.8" cy="87.2" r="1.4" fill="#ffffff"/>
          <!-- Gentle soft sleepy smile -->
          <path d="M85 103 Q90 107 95 103" fill="none" stroke="#8a604c" stroke-width="1.8" stroke-linecap="round"/>
          <!-- Large glowing yellow light bulb cradled in front -->
          <g transform="translate(90, 164)">
            <circle r="29" fill="#ffd84d" opacity="0.28"/>
            <path d="M0 -25 C-29 -25 -29 1 -15 12 L-9 20 H9 L15 12 C29 1 29 -25 0 -25Z" fill="#ffe87c" stroke="#f59e0b" stroke-width="2.2"/>
            <path d="M-6 20 V3 L-12 -5 L0 1 L12 -5 L6 3 V20" fill="none" stroke="#fffbea" stroke-width="2"/>
            <rect x="-9" y="20" width="18" height="11" rx="2" fill="#94a3b8" stroke="#475569" stroke-width="1.2"/>
            <path d="M-8 23H8M-8 27H8" stroke="#475569" stroke-width="1.4"/>
          </g>
          <!-- Floating Star-Spirit Guide: Astra -->
          <g transform="translate(145, 44)">
            <circle cx="0" cy="0" r="18" fill="#ffd84d" fill-opacity="0.28"/>
            <polygon points="0,-16 4.5,-5 16,0 4.5,5 0,16 -4.5,5 -16,0 -4.5,-5" fill="#fff3b0" stroke="#ffd84d" stroke-width="1.6"/>
            <circle cx="-3" cy="-1" r="1.3" fill="#1e2749"/>
            <circle cx="3" cy="-1" r="1.3" fill="#1e2749"/>
            <path d="M-2.5 3.2 Q0 5.5 2.5 3.2" fill="none" stroke="#1e2749" stroke-width="1.3" stroke-linecap="round"/>
          </g>
        </svg>
      `;
  }
}
