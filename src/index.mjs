// codescape: procedural nature landscapes as pure SVG strings. No dependencies, works in Node and browsers.
import { svgUret, SAHNE_ADLARI } from './core.mjs';

const NAMES = {
  mountain: 'dag', lake: 'gol', forest: 'orman', autumn: 'sonbahar', winter: 'kis', beach: 'kumsal', underwater: 'denizalti',
  'polar-bay': 'kutup', 'morning-lake': 'gecegolu', 'cherry-blossom': 'sakura', desert: 'col', canyon: 'kanyon', 'tropical-island': 'tropik',
  savanna: 'savana', lavender: 'lavanta', waterfall: 'selale', sunflower: 'aycicegi', karst: 'karst', 'rice-terraces': 'teras',
  'salt-flat': 'tuzgolu', fjord: 'fiyort', baobab: 'baobab', marsh: 'sazlik', glacier: 'buzul', volcano: 'volkan2', 'sea-cliffs': 'kayalik',
  'rainbow-hills': 'renkli', redwood: 'kizilagac', mangrove: 'mangrov', travertine: 'traverten', 'death-valley': 'oluvadi',
  'sea-of-clouds': 'bulutdenizi', tepui: 'tepui', birch: 'hus', rainforest: 'yagmur', iceberg: 'buzdagi', tulips: 'lale',
  'tea-hills': 'cay', steppe: 'bozkir', tundra: 'tundra', 'rainbow-mountains': 'gokkusagi', oasis: 'vaha'
};
const TIMES = { day: '', sunrise: 'safak', sunset: 'aksam' };

/** All scene names. */
export const SCENES = Object.keys(NAMES).filter(k => SAHNE_ADLARI.includes(NAMES[k]));
/** Supported times of day. */
export const TIMES_OF_DAY = Object.keys(TIMES);

/**
 * Render a landscape.
 * @param {string} scene one of SCENES
 * @param {{time?: 'day'|'sunrise'|'sunset', seed?: number, idPrefix?: string}} [opts] seed picks a variation (integer, default 0); idPrefix overrides the prefix added to internal ids
 * @returns {string} SVG document, 375x812 viewBox (portrait phone); scale freely.
 */
export function renderLandscape(scene, opts = {}) {
  const id = NAMES[scene];
  if (!id) throw new Error(`Unknown scene "${scene}". Use one of: ${SCENES.join(', ')}`);
  const time = opts.time || 'day';
  if (!(time in TIMES)) throw new Error(`Unknown time "${time}". Use day, sunrise or sunset.`);
  const svg = svgUret(id, TIMES[time], opts.seed | 0);
  /* ids are prefixed so several SVGs can live inline in one HTML page without clashing */
  const pre = opts.idPrefix ?? `cs-${scene}-${time}-${opts.seed | 0}-`;
  return svg.replace(/id="([^"]+)"/g, `id="${pre}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${pre}$1)`).replace(/href="#([^"]+)"/g, `href="#${pre}$1"`);
}
