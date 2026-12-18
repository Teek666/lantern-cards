"use strict";
/* Lantern Cards — art.js
   Every picture is hand-drawn inline SVG: card icons, the hero in his
   fixed outfit, and the lantern ghosts. No image files anywhere. */

/* ---- stroke icons for cards, intents and status chips ---- */
var ICONS = {
  sword: '<path d="M5 19 L15.5 8.5 M14 4 l6 6 -2.5 1 L13 6.5 Z M4 15 l5 5 M3 21 l2-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  heavy: '<path d="M13 3 l8 8 -4.5 4.5 -8-8 Z M10 11 L3.5 17.5 a2.1 2.1 0 1 0 3 3 L13 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  shield: '<path d="M12 3 l7 2.5 V11 c0 4.6-3 8-7 10 c-4-2-7-5.4-7-10 V5.5 Z M12 7 v9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  heart: '<path d="M12 20.5 C6 16 3.5 12.6 3.5 9.3 C3.5 6.4 5.7 4.5 8.2 4.5 c1.6 0 3 .9 3.8 2.2 c.8-1.3 2.2-2.2 3.8-2.2 c2.5 0 4.7 1.9 4.7 4.8 c0 3.3-2.5 6.7-8.5 11.2 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  draw: '<rect x="7" y="4" width="12" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 8 v10 a2 2 0 0 0 2 2 h9 M13 9 l3 3 -3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  poison: '<path d="M10 3 h4 M11 3 v5.2 L6.2 17 a2.4 2.4 0 0 0 2.1 3.6 h7.4 a2.4 2.4 0 0 0 2.1-3.6 L13 8.2 V3 M7.6 14 h8.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="10.6" cy="17.4" r="1" fill="currentColor"/><circle cx="14" cy="18.6" r=".8" fill="currentColor"/>',
  flame: '<path d="M12 3 c1 3.4 5.4 5.6 5.4 10 a5.4 5.4 0 1 1-10.8 0 c0-2.2 1-3.8 2.2-5.4 c.3 1.3 1 2.2 2 2.7 C10.4 8 10.9 5.4 12 3 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  double: '<path d="M4 4 l11 11 M20 4 L9 15 M4 4 v4 M4 4 h4 M20 4 v4 M20 4 h-4 M13 17 l3.5 3.5 M11 17 l-3.5 3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  bolt: '<path d="M13 2.5 L5 13.5 h5 L9.5 21.5 L19 10 h-5.4 Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  drain: '<path d="M12 3 c3.4 4.6 6 8.2 6 11.4 a6 6 0 1 1-12 0 C6 11.2 8.6 7.6 12 3 Z M9.2 14.6 a2.9 2.9 0 0 0 2.4 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  charge: '<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5 v3 M12 18.5 v3 M2.5 12 h3 M18.5 12 h3 M5 5 l2.1 2.1 M16.9 16.9 L19 19 M19 5 l-2.1 2.1 M7.1 16.9 L5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  lantern: '<path d="M9 3 h6 M12 3 v2 M7.5 7.5 h9 M7.5 16.5 h9 M9 21 h6 M12 19 v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M7.5 7.5 c-1.6 2.8-1.6 6.2 0 9 M16.5 7.5 c1.6 2.8 1.6 6.2 0 9 M12 7.5 v9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>'
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || ICONS.sword) + '</svg>';
}

/* ---- the hero, always in his fixed outfit ----
   Round yellow face, big green round eyes with black pupils set in the
   face, a small smile; white shirt, grey waistcoat, long brown
   herringbone overcoat, brown newsboy cap, lantern in hand. */
function naiwaSVG(suffix) {
  var pat = 'herring' + suffix;
  return '' +
  '<svg viewBox="0 0 220 240" aria-hidden="true">' +
    '<defs>' +
      '<pattern id="' + pat + '" width="14" height="12" patternUnits="userSpaceOnUse">' +
        '<path d="M0 9 L7 3 L14 9" fill="none" stroke="rgba(46,28,12,.4)" stroke-width="2.4"/>' +
        '<path d="M-7 15 L0 9 L7 15 M7 15 L14 9 L21 15" fill="none" stroke="rgba(255,226,180,.16)" stroke-width="2.4"/>' +
      '</pattern>' +
      '<radialGradient id="lampGlow' + suffix + '" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0%" stop-color="#ffe9a8" stop-opacity=".85"/>' +
        '<stop offset="55%" stop-color="#ffb84d" stop-opacity=".32"/>' +
        '<stop offset="100%" stop-color="#ffb84d" stop-opacity="0"/>' +
      '</radialGradient>' +
    '</defs>' +
    '<ellipse cx="108" cy="230" rx="60" ry="9" fill="rgba(0,0,0,.38)"/>' +
    /* shoes */
    '<ellipse cx="84" cy="227" rx="17" ry="7" fill="#2e2015"/>' +
    '<ellipse cx="134" cy="227" rx="17" ry="7" fill="#2e2015"/>' +
    /* long herringbone overcoat */
    '<path d="M60 116 Q110 100 160 116 L174 222 Q110 235 46 222 Z" fill="#8a5f36"/>' +
    '<path d="M60 116 Q110 100 160 116 L174 222 Q110 235 46 222 Z" fill="url(#' + pat + ')"/>' +
    /* white shirt */
    '<path d="M88 108 L132 108 L126 196 L94 196 Z" fill="#fdfaf2"/>' +
    '<path d="M88 108 L110 128 L98 108 Z" fill="#e9e2d2"/>' +
    '<path d="M132 108 L110 128 L122 108 Z" fill="#e9e2d2"/>' +
    /* grey waistcoat panels + buttons */
    '<path d="M82 108 L104 122 L99 198 L72 198 Q68 142 82 108 Z" fill="#6d7280"/>' +
    '<path d="M138 108 L116 122 L121 198 L148 198 Q152 142 138 108 Z" fill="#6d7280"/>' +
    '<circle cx="101" cy="140" r="3" fill="#3c4048"/><circle cx="100" cy="160" r="3" fill="#3c4048"/><circle cx="100" cy="180" r="3" fill="#3c4048"/>' +
    '<circle cx="119" cy="140" r="3" fill="#3c4048"/><circle cx="120" cy="160" r="3" fill="#3c4048"/><circle cx="120" cy="180" r="3" fill="#3c4048"/>' +
    /* coat open fronts / lapels */
    '<path d="M60 116 Q80 106 86 110 L74 204 L48 222 Q46 158 60 116 Z" fill="#7a5230"/>' +
    '<path d="M60 116 Q80 106 86 110 L74 204 L48 222 Q46 158 60 116 Z" fill="url(#' + pat + ')"/>' +
    '<path d="M160 116 Q140 106 134 110 L146 204 L172 222 Q174 158 160 116 Z" fill="#7a5230"/>' +
    '<path d="M160 116 Q140 106 134 110 L146 204 L172 222 Q174 158 160 116 Z" fill="url(#' + pat + ')"/>' +
    '<path d="M74 204 L146 204" stroke="rgba(46,28,12,.45)" stroke-width="3"/>' +
    /* arms + yellow hands */
    '<path d="M64 126 Q42 150 38 178" fill="none" stroke="#7a5230" stroke-width="21" stroke-linecap="round"/>' +
    '<path d="M64 126 Q42 150 38 178" fill="none" stroke="url(#' + pat + ')" stroke-width="21" stroke-linecap="round"/>' +
    '<circle cx="37" cy="185" r="11" fill="#ffc93c"/>' +
    '<path d="M156 126 Q178 140 186 158" fill="none" stroke="#7a5230" stroke-width="21" stroke-linecap="round"/>' +
    '<path d="M156 126 Q178 140 186 158" fill="none" stroke="url(#' + pat + ')" stroke-width="21" stroke-linecap="round"/>' +
    '<circle cx="188" cy="163" r="10" fill="#ffc93c"/>' +
    /* the lantern he carries */
    '<circle cx="190" cy="196" r="34" fill="url(#lampGlow' + suffix + ')"/>' +
    '<path d="M188 166 q2 8 2 12" fill="none" stroke="#3a2a16" stroke-width="3"/>' +
    '<rect x="178" y="178" width="25" height="7" rx="3" fill="#3a2a16"/>' +
    '<rect x="180" y="185" width="21" height="26" rx="7" fill="#ffcf6e" stroke="#3a2a16" stroke-width="3"/>' +
    '<path d="M190 189 q5 7 0 13 q-5-6 0-13" fill="#fff3c4"/>' +
    '<rect x="178" y="211" width="25" height="6" rx="3" fill="#3a2a16"/>' +
    /* round yellow face */
    '<circle cx="110" cy="68" r="46" fill="#ffc93c"/>' +
    '<ellipse cx="75" cy="86" rx="8" ry="4.5" fill="#ff9d76" opacity=".5"/>' +
    '<ellipse cx="145" cy="86" rx="8" ry="4.5" fill="#ff9d76" opacity=".5"/>' +
    /* big green round eyes in the face, black pupils */
    '<circle cx="91" cy="68" r="14" fill="#22a447" stroke="#147a33" stroke-width="2.5"/>' +
    '<circle cx="129" cy="68" r="14" fill="#22a447" stroke="#147a33" stroke-width="2.5"/>' +
    '<circle cx="92" cy="69" r="6" fill="#141414"/>' +
    '<circle cx="130" cy="69" r="6" fill="#141414"/>' +
    '<circle cx="89.5" cy="65.5" r="2.1" fill="#ffffff"/>' +
    '<circle cx="127.5" cy="65.5" r="2.1" fill="#ffffff"/>' +
    /* nostrils + subtle smile */
    '<circle cx="104" cy="85" r="1.6" fill="#c98a1b"/><circle cx="116" cy="85" r="1.6" fill="#c98a1b"/>' +
    '<path d="M95 92 Q110 102 125 92" fill="none" stroke="#8a5a12" stroke-width="3.2" stroke-linecap="round"/>' +
    /* brown newsboy cap */
    '<path d="M63 44 Q66 12 110 11 Q154 12 157 44 Q110 31 63 44 Z" fill="#7a5230"/>' +
    '<path d="M63 44 Q66 12 110 11 Q154 12 157 44 Q110 31 63 44 Z" fill="url(#' + pat + ')"/>' +
    '<path d="M110 13 Q88 22 76 40 M110 13 Q110 26 110 36 M110 13 Q132 22 144 40" fill="none" stroke="rgba(46,28,12,.5)" stroke-width="2.2"/>' +
    '<path d="M60 44 Q110 30 160 44 Q166 53 151 55 Q110 45 69 55 Q54 53 60 44 Z" fill="#5d3d22"/>' +
    '<circle cx="110" cy="12" r="5" fill="#5d3d22"/>' +
  '</svg>';
}

/* ---- a lantern ghost: sheet body, hollow amber eyes, its own lantern.
   Variants: 0 plain, 1 hood, 2 horns, 3 flame hair, 4 crown. ---- */
function ghostSVG(def) {
  var accessory = '';
  if (def.variant === 1) { /* hood */
    accessory = '<path d="M58 66 Q110 6 162 66 L150 74 Q110 30 70 74 Z" fill="' + def.dark + '"/>';
  } else if (def.variant === 2) { /* horns */
    accessory = '<path d="M70 40 Q52 22 56 4 Q74 14 80 32 Z" fill="' + def.dark + '"/>' +
                '<path d="M150 40 Q168 22 164 4 Q146 14 140 32 Z" fill="' + def.dark + '"/>';
  } else if (def.variant === 3) { /* flame hair */
    accessory = '<path d="M84 34 Q80 12 96 4 Q96 18 106 24 Q112 8 124 2 Q126 18 136 26 Q142 14 148 10 Q152 28 140 38 Q110 26 84 34 Z" fill="#ff8a3d"/>';
  } else if (def.variant === 4) { /* crown */
    accessory = '<path d="M82 30 L86 10 L100 22 L110 6 L120 22 L134 10 L138 30 Q110 22 82 30 Z" fill="#f5c542" stroke="#c99612" stroke-width="2"/>' +
                '<circle cx="110" cy="20" r="3.4" fill="#e5484d"/>';
  }
  return '' +
  '<svg viewBox="0 0 220 240" aria-hidden="true">' +
    '<defs><radialGradient id="ghostGlow" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="#ffe9a8" stop-opacity=".9"/>' +
      '<stop offset="55%" stop-color="#ffb84d" stop-opacity=".34"/>' +
      '<stop offset="100%" stop-color="#ffb84d" stop-opacity="0"/>' +
    '</radialGradient></defs>' +
    '<ellipse cx="110" cy="226" rx="52" ry="8" fill="rgba(0,0,0,.35)"/>' +
    /* wispy arms */
    '<path d="M58 118 Q34 128 30 152 Q44 146 52 152 Q50 132 62 126 Z" fill="' + def.body + '"/>' +
    '<path d="M162 118 Q186 126 190 148 Q176 144 168 150 Q170 130 158 126 Z" fill="' + def.body + '"/>' +
    /* sheet body with wavy hem */
    '<path d="M110 26 C148 26 168 58 168 102 L168 198 L148 179 L129 200 L110 181 L91 200 L72 179 L52 198 L52 102 C52 58 72 26 110 26 Z" fill="' + def.body + '"/>' +
    '<ellipse cx="110" cy="140" rx="34" ry="42" fill="rgba(255,255,255,.22)"/>' +
    '<path d="M66 70 q-6 60 2 112" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="5" stroke-linecap="round"/>' +
    accessory +
    /* dark hollow eyes with amber glow, small mouth */
    '<ellipse cx="89" cy="86" rx="10" ry="14" fill="#1b1026"/>' +
    '<ellipse cx="131" cy="86" rx="10" ry="14" fill="#1b1026"/>' +
    '<circle cx="89" cy="90" r="3.6" fill="#ffd166"/>' +
    '<circle cx="131" cy="90" r="3.6" fill="#ffd166"/>' +
    '<ellipse cx="110" cy="116" rx="8" ry="10" fill="#1b1026"/>' +
    '<ellipse cx="110" cy="120" rx="4.5" ry="4" fill="#7a2e4d"/>' +
    '<ellipse cx="70" cy="108" rx="8" ry="4.5" fill="rgba(255,140,160,.45)"/>' +
    '<ellipse cx="150" cy="108" rx="8" ry="4.5" fill="rgba(255,140,160,.45)"/>' +
    /* stitches */
    '<path d="M138 140 l10 10 M148 140 l-10 10" stroke="' + def.dark + '" stroke-width="2.6" stroke-linecap="round"/>' +
    /* the lantern it carries */
    '<circle cx="30" cy="186" r="36" fill="url(#ghostGlow)"/>' +
    '<path d="M32 150 q-2 10 -2 16" fill="none" stroke="#2c2138" stroke-width="3"/>' +
    '<rect x="18" y="166" width="25" height="7" rx="3" fill="#2c2138"/>' +
    '<rect x="20" y="173" width="21" height="27" rx="7" fill="#ffcf6e" stroke="#2c2138" stroke-width="3"/>' +
    '<path d="M30 178 q5 7 0 13 q-5-6 0-13" fill="#fff3c4"/>' +
    '<rect x="18" y="200" width="25" height="6" rx="3" fill="#2c2138"/>' +
  '</svg>';
}
