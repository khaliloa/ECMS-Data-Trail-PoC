export const CHARACTER_ASSETS = {
  amir: {
    id: 'amir',
    name: 'Amir',
    role: 'You (Operations Analyst)',
    portraitUrl: null,
    skin: '#E3A884',
    skinShadow: '#CD8E68',
    hair: '#0F131A',
    hairHighlight: '#222938',
    shirt: '#A9C8EC',
    blazer: '#222629',
    lapel: '#15181B',
    tie: '#202428',
    glasses: true,
    headband: false,
    beard: false,
    mapColor: '#20419A'
  },
  mei: {
    id: 'mei',
    name: 'Mei',
    role: 'Marketing (Transferred from Finance)',
    portraitUrl: null,
    skin: '#F9D6B5',
    skinShadow: '#E4BA94',
    hair: '#221712',
    hairHighlight: '#36261E',
    shirt: '#CED8E0',
    blazer: '#6A8394',
    lapel: '#576F80',
    tie: null,
    glasses: false,
    headband: true,
    beard: false,
    mapColor: '#763F98'
  },
  raju: {
    id: 'raju',
    name: 'Raju',
    role: 'Marketing Executive',
    portraitUrl: null,
    skin: '#8F5321',
    skinShadow: '#733F15',
    hair: '#4D2C0F',
    hairHighlight: '#7C4B1B',
    shirt: '#E8F3F5',
    blazer: '#1E2025',
    lapel: '#111317',
    tie: '#00A19C',
    glasses: false,
    headband: false,
    beard: true,
    mapColor: '#00A19C'
  },
  sam: {
    id: 'sam',
    name: 'Sam',
    role: 'Events & Comms Coordinator',
    portraitUrl: null,
    skin: '#D6996E',
    skinShadow: '#BC7F55',
    hair: '#3B281E',
    hairHighlight: '#593E30',
    shirt: '#FEF3C7',
    blazer: '#20419A',
    lapel: '#18327A',
    tie: '#FDB924',
    glasses: false,
    headband: false,
    beard: false,
    mapColor: '#FDB924'
  }
};

export function renderCharacterSVG(charId, expression = 'neutral', options = {}) {
  const c = CHARACTER_ASSETS[charId] || CHARACTER_ASSETS.amir;
  const animClass = options.talking ? 'char-talking' : (options.idle !== false ? 'char-idle' : '');

  if (c.portraitUrl) {
    return `<img class="char-svg ${animClass}" src="${c.portraitUrl}" alt="${c.name}" style="width:100%;height:auto;display:block;" />`;
  }

  let browL = 'M 79 88 Q 88 85 96 88';
  let browR = 'M 108 88 Q 116 85 125 88';
  let mouth = 'M 94 127 Q 103 132 112 126';
  let eyeH = 10;
  let eyeY = 98;
  let mouthFill = 'none';
  let sweatDrop = '';
  let blush = '';

  if (expression === 'happy') {
    browL = 'M 79 85 Q 88 81 96 85';
    browR = 'M 108 85 Q 116 81 125 85';
    mouth = 'M 91 125 Q 103 137 115 125';
    blush = `<ellipse cx="80" cy="116" rx="7" ry="3.5" fill="#F472B6" opacity="0.22"/><ellipse cx="124" cy="116" rx="7" ry="3.5" fill="#F472B6" opacity="0.22"/>`;
  } else if (expression === 'confused') {
    browL = 'M 79 90 Q 88 88 96 90';
    browR = 'M 108 83 Q 116 79 125 84';
    mouth = 'M 95 129 Q 102 126 111 129';
  } else if (expression === 'surprised') {
    browL = 'M 79 81 Q 88 76 96 81';
    browR = 'M 108 81 Q 116 76 125 81';
    eyeH = 12;
    eyeY = 97;
    mouth = 'M 98 128 A 5 5 0 1 0 108 128 A 5 5 0 1 0 98 128';
    mouthFill = '#7C2D12';
  } else if (expression === 'concerned') {
    browL = 'M 79 91 Q 88 87 96 85';
    browR = 'M 108 85 Q 116 87 125 91';
    mouth = 'M 95 131 Q 103 125 111 131';
    sweatDrop = `<path d="M 136 90 Q 141 98 136 103 Q 131 98 136 90 Z" fill="#60A5FA" opacity="0.88"/>`;
  } else if (expression === 'relieved') {
    browL = 'M 79 86 Q 88 83 96 86';
    browR = 'M 108 86 Q 116 83 125 86';
    eyeH = 4.5;
    eyeY = 101;
    mouth = 'M 93 126 Q 103 135 113 126';
  }

  let hairBack = '';
  let hairTop = '';
  let accessories = '';
  let outfitExtra = '';

  if (charId === 'mei') {
    hairBack = `<path d="M 65 76 Q 60 125 56 165 L 146 165 Q 141 125 137 76 Q 128 45 101 45 Q 74 45 65 76 Z" fill="${c.hair}"/>`;
    hairTop = `
      <path d="M 68 85 Q 72 55 101 53 Q 130 55 134 85 Q 122 65 101 64 Q 80 65 68 85 Z" fill="${c.hair}"/>
      <path d="M 66 84 Q 76 52 102 52 Q 128 52 136 84" fill="none" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="round"/>
    `;
    outfitExtra = `
      <path d="M 82 142 L 122 142 L 126 196 L 78 196 Z" fill="${c.shirt}"/>
      <rect x="85" y="135" width="32" height="14" rx="5" fill="${c.shirt}" stroke="#B9C6D0" stroke-width="1.2"/>
    `;
  } else if (charId === 'amir') {
    hairTop = `
      <path d="M 68 92 Q 62 66 77 52 Q 95 40 124 44 Q 140 50 135 72 Q 126 76 105 76 L 76 78 L 72 95 Z" fill="${c.hair}"/>
      <path d="M 134 52 Q 143 60 135 72" fill="none" stroke="${c.hair}" stroke-width="5" stroke-linecap="round"/>
    `;
    outfitExtra = `
      <path d="M 80 144 L 102 166 L 124 144 L 124 196 L 80 196 Z" fill="${c.shirt}"/>
      <polygon points="102,163 95,171 99,196 105,196 109,171" fill="${c.tie}"/>
      <path d="M 82 144 L 96 162 L 102 156 M 122 144 L 108 162 L 102 156" fill="none" stroke="#85AEDB" stroke-width="1.8"/>
    `;
  } else if (charId === 'raju') {
    hairTop = `
      <path d="M 68 92 Q 63 65 80 51 Q 99 39 124 47 Q 139 54 134 74 Q 120 66 102 68 L 77 79 L 73 95 Z" fill="${c.hair}"/>
      <path d="M 78 65 Q 96 50 120 55 M 86 58 Q 106 46 126 52" fill="none" stroke="${c.hairHighlight}" stroke-width="2.3" stroke-linecap="round"/>
    `;
    accessories += `
      <path d="M 89 124 Q 89 144 103 144 Q 117 144 117 124 Q 112 119 103 119 Q 94 119 89 124 Z" fill="none" stroke="${c.hair}" stroke-width="4.5"/>
      <path d="M 99 138 L 107 138 L 105 145 L 101 145 Z" fill="${c.hair}"/>
    `;
    outfitExtra = `
      <path d="M 80 144 L 102 164 L 124 144 L 124 196 L 80 196 Z" fill="${c.shirt}"/>
      <polygon points="102,158 95,167 99,196 105,196 109,167" fill="${c.tie}"/>
    `;
  } else {
    hairTop = `<path d="M 69 90 Q 67 56 101 52 Q 134 54 134 88 Q 124 72 101 72 Q 78 72 69 90 Z" fill="${c.hair}"/>`;
    outfitExtra = `
      <path d="M 80 144 L 102 164 L 124 144 L 124 196 L 80 196 Z" fill="${c.shirt}"/>
      <polygon points="102,159 96,168 99,196 105,196 108,168" fill="${c.tie}"/>
    `;
  }

  if (c.glasses) {
    accessories += `
      <circle cx="88" cy="102" r="13" fill="rgba(255,255,255,0.14)" stroke="#111827" stroke-width="2.6"/>
      <circle cx="117" cy="102" r="13" fill="rgba(255,255,255,0.14)" stroke="#111827" stroke-width="2.6"/>
      <path d="M 101 101 Q 102.5 98 104 101" fill="none" stroke="#111827" stroke-width="2.4"/>
      <line x1="68" y1="100" x2="75" y2="101" stroke="#111827" stroke-width="2.4"/>
    `;
  }

  const lipStroke = charId === 'mei' ? '#B96467' : '#8C4E2C';

  return `
    <svg class="char-svg ${animClass}" viewBox="0 0 200 196" xmlns="http://www.w3.org/2000/svg" aria-label="${c.name}">
      <path d="M 28 96 Q 22 40 94 36 Q 172 32 174 98 Q 176 150 104 156 Q 34 152 28 96 Z" fill="#EDF2FA"/>
      ${hairBack}
      <g class="char-body">
        <rect x="88" y="130" width="26" height="28" rx="8" fill="${c.skin}"/>
        <path d="M 88 136 Q 103 145 114 136 L 114 145 Q 101 148 88 142 Z" fill="${c.skinShadow}" opacity="0.55"/>
        <path d="M 22 196 Q 38 152 78 144 L 126 144 Q 166 152 180 196 Z" fill="${c.blazer}"/>
        ${outfitExtra}
        <polygon points="78,144 92,196 68,196 66,162" fill="${c.lapel}" opacity="0.45"/>
        <polygon points="126,144 112,196 136,196 138,162" fill="${c.lapel}" opacity="0.45"/>
      </g>
      <g class="char-head">
        <ellipse cx="68" cy="104" rx="7" ry="9.5" fill="${c.skin}"/>
        <path d="M 67 100 Q 71 103 68 108" fill="none" stroke="${c.skinShadow}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M 70 84 Q 70 60 102 60 Q 134 60 134 86 L 134 113 Q 134 139 102 139 Q 72 139 70 112 Z" fill="${c.skin}"/>
        ${hairTop}
        ${blush}
        <path d="${browL}" fill="none" stroke="#18181B" stroke-width="3.2" stroke-linecap="round"/>
        <path d="${browR}" fill="none" stroke="#18181B" stroke-width="3.2" stroke-linecap="round"/>
        <rect x="85" y="${eyeY}" width="6" height="${eyeH}" rx="3" fill="#18181B"/>
        <rect x="113" y="${eyeY}" width="6" height="${eyeH}" rx="3" fill="#18181B"/>
        <path d="M 103 105 L 106 114 Q 106 117 101 117" fill="none" stroke="${c.skinShadow}" stroke-width="2" stroke-linecap="round"/>
        <path class="char-mouth" d="${mouth}" fill="${mouthFill}" stroke="${lipStroke}" stroke-width="2.6" stroke-linecap="round"/>
        ${accessories}
        ${sweatDrop}
      </g>
    </svg>
  `;
}
