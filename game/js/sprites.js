'use strict';
/*
 * Lantern Cards — sprites.js
 *
 * All artwork is inline SVG drawn by hand in this file: the little
 * line glyphs printed on cards, 奶蛙 himself in his fixed outfit,
 * and the lantern ghosts. The game ships no image files at all.
 */

/* ------------------------------------------------------------------ */
/* Card glyphs (24x24 stroke icons, drawn with currentColor)           */
/* ------------------------------------------------------------------ */

const GLYPH_PATHS = {
  blade:
    '<path d="M4 20 L14 10 M13 3 l7 7 -3 1.5 L12 6 Z M3 15 l6 6 M2 22 l3-3"/>',
  hammer:
    '<path d="M12 2 l9 9 -5 5 -9-9 Z M9 12 L3 18 a2.2 2.2 0 1 0 3 3 l6-6"/>',
  shield:
    '<path d="M12 2.5 L19 5 v6 c0 4.8-3 8.4-7 10.5 C8 19.4 5 15.8 5 11 V5 Z M12 6.5 V17"/>',
  heart:
    '<path d="M12 21 C5.5 16.4 3 13 3 9.6 C3 6.6 5.2 4.6 7.8 4.6 c1.7 0 3.3 1 4.2 2.4 c.9-1.4 2.5-2.4 4.2-2.4 c2.6 0 4.8 2 4.8 5 c0 3.4-2.5 6.8-9 11.4 Z"/>',
  cards:
    '<rect x="7.5" y="3.5" width="12" height="16.5" rx="2"/><path d="M4 7.5 V18 a2 2 0 0 0 2 2 h9 M13 8.5 l3.5 3.5 L13 15.5"/>',
  flask:
    '<path d="M9.5 2.5 h5 M10.5 2.5 v5.5 L5.8 17 a2.5 2.5 0 0 0 2.2 3.7 h8 a2.5 2.5 0 0 0 2.2-3.7 L13.5 8 V2.5 M7.2 14 h9.6"/>' +
    '<circle cx="10.4" cy="17.6" r="1.05" fill="currentColor" stroke="none"/>' +
    '<circle cx="14.2" cy="18.8" r="0.85" fill="currentColor" stroke="none"/>',
  flame:
    '<path d="M12 2.5 c1.2 3.6 5.6 5.8 5.6 10.2 a5.6 5.6 0 1 1-11.2 0 c0-2.3 1.1-4 2.3-5.6 c.3 1.4 1.1 2.3 2.1 2.8 C10.5 7.8 11 5.2 12 2.5 Z"/>',
  cross:
    '<path d="M3.5 3.5 L15 15 M20.5 3.5 L9 15 M3.5 3.5 V8 M3.5 3.5 H8 M20.5 3.5 V8 M20.5 3.5 H16 M13.5 17.5 l3.5 3.5 M10.5 17.5 L7 21"/>',
  bolt:
    '<path d="M13.5 2 L4.5 13.5 h5.2 L8.8 22 L19.5 10 h-5.6 Z"/>',
  drop:
    '<path d="M12 2.5 c3.6 4.8 6.2 8.5 6.2 11.8 a6.2 6.2 0 1 1-12.4 0 C5.8 11 8.4 7.3 12 2.5 Z M9 14.8 a3 3 0 0 0 2.5 3.2"/>',
  spark:
    '<circle cx="12" cy="12" r="4.2"/><path d="M12 2 v3.2 M12 18.8 V22 M2 12 h3.2 M18.8 12 H22 M4.8 4.8 l2.3 2.3 M16.9 16.9 l2.3 2.3 M19.2 4.8 l-2.3 2.3 M7.1 16.9 l-2.3 2.3"/>',
  lantern:
    '<path d="M8.5 3 h7 M12 3 v2.2 M7 7.5 h10 M7 16.5 h10 M8.5 21 h7 M12 18.8 V21"/>' +
    '<path d="M7 7.5 c-1.8 2.9-1.8 6.1 0 9 M17 7.5 c1.8 2.9 1.8 6.1 0 9 M12 7.5 v9"/>' +
    '<circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none"/>',
};

function glyphSvg(name) {
  const body = GLYPH_PATHS[name] || GLYPH_PATHS.blade;
  return (
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" ' +
    'stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
    'stroke-linejoin="round">' + body + '</svg>'
  );
}

/* ------------------------------------------------------------------ */
/* 奶蛙, always in the same outfit                                     */
/*                                                                     */
/* Round yellow face; two big perfectly round GREEN eyes with black   */
/* pupils set into the face (never on stalks); a small smile. White   */
/* shirt, grey buttoned waistcoat, long brown herringbone overcoat,   */
/* brown newsboy cap, lantern in his left hand.                        */
/* ------------------------------------------------------------------ */

function heroSvg(tag) {
  const weave = 'weave-' + tag;
  const glow = 'glow-' + tag;
  const coat =
    'M62 118 Q110 100 158 118 L172 220 Q110 234 48 220 Z';
  const frontL = 'M62 118 Q82 106 88 112 L76 202 L50 220 Q48 160 62 118 Z';
  const frontR = 'M158 118 Q138 106 132 112 L144 202 L170 220 Q172 160 158 118 Z';
  const capTop = 'M64 46 Q68 14 110 13 Q152 14 156 46 Q110 33 64 46 Z';

  return (
    '<svg viewBox="0 0 220 240" aria-hidden="true">' +
    '<defs>' +
      '<pattern id="' + weave + '" width="13" height="11" patternUnits="userSpaceOnUse">' +
        '<path d="M0 8 L6.5 2.5 L13 8" fill="none" stroke="rgba(43,26,10,.42)" stroke-width="2.3"/>' +
        '<path d="M-6.5 13.5 L0 8 L6.5 13.5 M6.5 13.5 L13 8 L19.5 13.5" fill="none" stroke="rgba(255,228,182,.15)" stroke-width="2.3"/>' +
      '</pattern>' +
      '<radialGradient id="' + glow + '" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0%" stop-color="#ffedae" stop-opacity=".9"/>' +
        '<stop offset="55%" stop-color="#ffbc52" stop-opacity=".3"/>' +
        '<stop offset="100%" stop-color="#ffbc52" stop-opacity="0"/>' +
      '</radialGradient>' +
    '</defs>' +

    // ground shadow and shoes peeking under the coat
    '<ellipse cx="110" cy="230" rx="58" ry="8.5" fill="rgba(0,0,0,.4)"/>' +
    '<ellipse cx="85" cy="226" rx="16" ry="6.5" fill="#2c1e12"/>' +
    '<ellipse cx="135" cy="226" rx="16" ry="6.5" fill="#2c1e12"/>' +

    // the long overcoat, herringbone over a plain base
    '<path d="' + coat + '" fill="#8a5f36"/>' +
    '<path d="' + coat + '" fill="url(#' + weave + ')"/>' +

    // white shirt showing in the middle
    '<path d="M90 110 L130 110 L124 194 L96 194 Z" fill="#fdfaf1"/>' +
    '<path d="M90 110 L110 130 L100 110 Z" fill="#eae3d1"/>' +
    '<path d="M130 110 L110 130 L120 110 Z" fill="#eae3d1"/>' +

    // grey waistcoat, two panels, three buttons a side
    '<path d="M84 110 L105 124 L100 196 L74 196 Q70 144 84 110 Z" fill="#6b707c"/>' +
    '<path d="M136 110 L115 124 L120 196 L146 196 Q150 144 136 110 Z" fill="#6b707c"/>' +
    '<circle cx="102" cy="142" r="2.9" fill="#3a3e46"/>' +
    '<circle cx="101" cy="161" r="2.9" fill="#3a3e46"/>' +
    '<circle cx="101" cy="180" r="2.9" fill="#3a3e46"/>' +
    '<circle cx="118" cy="142" r="2.9" fill="#3a3e46"/>' +
    '<circle cx="119" cy="161" r="2.9" fill="#3a3e46"/>' +
    '<circle cx="119" cy="180" r="2.9" fill="#3a3e46"/>' +

    // open coat fronts folded back over the waistcoat
    '<path d="' + frontL + '" fill="#7a5230"/>' +
    '<path d="' + frontL + '" fill="url(#' + weave + ')"/>' +
    '<path d="' + frontR + '" fill="#7a5230"/>' +
    '<path d="' + frontR + '" fill="url(#' + weave + ')"/>' +

    // sleeves and yellow hands
    '<path d="M66 128 Q44 152 40 178" fill="none" stroke="#7a5230" stroke-width="20" stroke-linecap="round"/>' +
    '<path d="M66 128 Q44 152 40 178" fill="none" stroke="url(#' + weave + ')" stroke-width="20" stroke-linecap="round"/>' +
    '<circle cx="39" cy="185" r="10.5" fill="#ffc93c"/>' +
    '<path d="M154 128 Q176 142 184 158" fill="none" stroke="#7a5230" stroke-width="20" stroke-linecap="round"/>' +
    '<path d="M154 128 Q176 142 184 158" fill="none" stroke="url(#' + weave + ')" stroke-width="20" stroke-linecap="round"/>' +
    '<circle cx="186" cy="163" r="9.5" fill="#ffc93c"/>' +

    // the lantern swinging from his left hand
    '<circle cx="188" cy="196" r="33" fill="url(#' + glow + ')"/>' +
    '<path d="M186 166 q2 7 2 11" fill="none" stroke="#382a15" stroke-width="3"/>' +
    '<rect x="176" y="177" width="25" height="7" rx="3" fill="#382a15"/>' +
    '<rect x="178" y="184" width="21" height="26" rx="7" fill="#ffcf6e" stroke="#382a15" stroke-width="3"/>' +
    '<path d="M188 188 q5 7 0 13 q-5-6 0-13" fill="#fff3c4"/>' +
    '<rect x="176" y="210" width="25" height="6" rx="3" fill="#382a15"/>' +

    // round yellow face
    '<circle cx="110" cy="70" r="45" fill="#ffc93c"/>' +
    '<ellipse cx="76" cy="88" rx="7.5" ry="4.2" fill="#ff9d76" opacity=".5"/>' +
    '<ellipse cx="144" cy="88" rx="7.5" ry="4.2" fill="#ff9d76" opacity=".5"/>' +

    // big green round eyes in the face, black pupils, white glints
    '<circle cx="92" cy="70" r="13.5" fill="#22a447" stroke="#147a33" stroke-width="2.4"/>' +
    '<circle cx="128" cy="70" r="13.5" fill="#22a447" stroke="#147a33" stroke-width="2.4"/>' +
    '<circle cx="93" cy="71" r="5.8" fill="#141414"/>' +
    '<circle cx="129" cy="71" r="5.8" fill="#141414"/>' +
    '<circle cx="90.5" cy="67.5" r="2" fill="#ffffff"/>' +
    '<circle cx="126.5" cy="67.5" r="2" fill="#ffffff"/>' +

    // nostrils and the little smile
    '<circle cx="104" cy="86" r="1.5" fill="#c98a1b"/>' +
    '<circle cx="116" cy="86" r="1.5" fill="#c98a1b"/>' +
    '<path d="M96 93 Q110 102 124 93" fill="none" stroke="#8a5a12" stroke-width="3.1" stroke-linecap="round"/>' +

    // brown newsboy cap: panelled crown, short brim, button on top
    '<path d="' + capTop + '" fill="#7a5230"/>' +
    '<path d="' + capTop + '" fill="url(#' + weave + ')"/>' +
    '<path d="M110 15 Q89 24 78 41 M110 15 Q110 27 110 37 M110 15 Q131 24 142 41" fill="none" stroke="rgba(43,26,10,.5)" stroke-width="2.1"/>' +
    '<path d="M62 46 Q110 32 158 46 Q164 54 150 56 Q110 46 70 56 Q56 54 62 46 Z" fill="#5b3c21"/>' +
    '<circle cx="110" cy="14" r="4.8" fill="#5b3c21"/>' +
    '</svg>'
  );
}

/* ------------------------------------------------------------------ */
/* A lantern ghost                                                     */
/*                                                                     */
/* Sheet body with a wavy hem, hollow eyes lit amber from inside,     */
/* its own little lantern. Headwear tells the five apart: bare, hood, */
/* horns, flame hair, crown.                                           */
/* ------------------------------------------------------------------ */

function ghostHatSvg(ghost) {
  switch (ghost.hat) {
    case 'hood':
      return '<path d="M59 68 Q110 8 161 68 L149 76 Q110 32 71 76 Z" fill="' + ghost.trim + '"/>';
    case 'horns':
      return (
        '<path d="M71 42 Q53 24 57 5 Q75 15 81 34 Z" fill="' + ghost.trim + '"/>' +
        '<path d="M149 42 Q167 24 163 5 Q145 15 139 34 Z" fill="' + ghost.trim + '"/>'
      );
    case 'flames':
      return '<path d="M85 36 Q81 13 97 5 Q97 19 107 25 Q113 9 125 3 Q127 19 137 27 Q143 15 149 11 Q153 29 141 39 Q110 27 85 36 Z" fill="#ff8a3d"/>';
    case 'crown':
      return (
        '<path d="M83 32 L87 11 L101 23 L110 7 L119 23 L133 11 L137 32 Q110 24 83 32 Z" ' +
        'fill="#f5c542" stroke="#c99612" stroke-width="2"/>' +
        '<circle cx="110" cy="21" r="3.3" fill="#e5484d"/>'
      );
    default:
      return '';
  }
}

function ghostSvg(ghost) {
  return (
    '<svg viewBox="0 0 220 240" aria-hidden="true">' +
    '<defs>' +
      '<radialGradient id="ghost-glow" cx="50%" cy="50%" r="50%">' +
        '<stop offset="0%" stop-color="#ffedae" stop-opacity=".9"/>' +
        '<stop offset="55%" stop-color="#ffbc52" stop-opacity=".32"/>' +
        '<stop offset="100%" stop-color="#ffbc52" stop-opacity="0"/>' +
      '</radialGradient>' +
    '</defs>' +
    '<ellipse cx="110" cy="226" rx="50" ry="7.5" fill="rgba(0,0,0,.36)"/>' +

    // wispy arms reaching out of the sheet
    '<path d="M59 118 Q35 128 31 152 Q45 146 53 152 Q51 132 63 126 Z" fill="' + ghost.cloth + '"/>' +
    '<path d="M161 118 Q185 126 189 148 Q175 144 167 150 Q169 130 157 126 Z" fill="' + ghost.cloth + '"/>' +

    // sheet body, wavy hem, a soft belly highlight
    '<path d="M110 27 C147 27 167 59 167 102 L167 197 L148 178 L129 199 L110 180 L91 199 L72 178 L53 197 L53 102 C53 59 73 27 110 27 Z" fill="' + ghost.cloth + '"/>' +
    '<ellipse cx="110" cy="141" rx="33" ry="41" fill="rgba(255,255,255,.2)"/>' +
    '<path d="M67 71 q-6 59 2 110" fill="none" stroke="rgba(255,255,255,.32)" stroke-width="5" stroke-linecap="round"/>' +

    ghostHatSvg(ghost) +

    // hollow eyes with the lantern light inside them
    '<ellipse cx="90" cy="87" rx="9.5" ry="13.5" fill="#1b1026"/>' +
    '<ellipse cx="130" cy="87" rx="9.5" ry="13.5" fill="#1b1026"/>' +
    '<circle cx="90" cy="91" r="3.5" fill="#ffd166"/>' +
    '<circle cx="130" cy="91" r="3.5" fill="#ffd166"/>' +
    '<ellipse cx="110" cy="117" rx="7.5" ry="9.5" fill="#1b1026"/>' +
    '<ellipse cx="110" cy="121" rx="4.2" ry="3.8" fill="#7a2e4d"/>' +
    '<ellipse cx="71" cy="109" rx="7.5" ry="4.2" fill="rgba(255,140,160,.42)"/>' +
    '<ellipse cx="149" cy="109" rx="7.5" ry="4.2" fill="rgba(255,140,160,.42)"/>' +

    // a stitched patch, because the sheet has seen things
    '<path d="M137 141 l10 10 M147 141 l-10 10" stroke="' + ghost.trim + '" stroke-width="2.5" stroke-linecap="round"/>' +

    // its lantern, carried low on the left
    '<circle cx="31" cy="186" r="35" fill="url(#ghost-glow)"/>' +
    '<path d="M33 151 q-2 9-2 15" fill="none" stroke="#2c2138" stroke-width="3"/>' +
    '<rect x="19" y="166" width="25" height="7" rx="3" fill="#2c2138"/>' +
    '<rect x="21" y="173" width="21" height="27" rx="7" fill="#ffcf6e" stroke="#2c2138" stroke-width="3"/>' +
    '<path d="M31 178 q5 7 0 13 q-5-6 0-13" fill="#fff3c4"/>' +
    '<rect x="19" y="200" width="25" height="6" rx="3" fill="#2c2138"/>' +
    '</svg>'
  );
}
