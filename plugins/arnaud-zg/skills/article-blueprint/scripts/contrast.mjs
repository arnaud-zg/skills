#!/usr/bin/env node
// Measures the contrast of a picture's colours, by the WCAG formula.
//
// Usage: node contrast.mjs <text|large|graphic>:<#colour>:<#background> ...
//
// Normal text needs 4.5:1. Large text (24 px and up, or 19 px bold, at the size it is shown) and
// graphics such as arrows need 3:1. Exit 0 when every pair holds, 1 when one is too weak, 2 on a
// wrong value. Node only, no dependencies.

/** @type {Record<string, number>} */
const NEEDED = { text: 4.5, large: 3, graphic: 3 };
const PAIR = /^(text|large|graphic):#([\da-f]{6}):#([\da-f]{6})$/i;

/** @param {string} hex */
function luminance(hex) {
  const [red, green, blue] = [0, 2, 4].map((at) => {
    const value = parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

const pairs = process.argv.slice(2).map((arg) => {
  const [, kind, colour, back] = PAIR.exec(arg) ?? [];
  if (!kind) {
    console.error(`✗ ${arg} is not such as text:#16181d:#ffffff`);
    process.exit(2);
  }
  const [dark, light] = [luminance(colour), luminance(back)].sort((a, b) => a - b);
  return { arg, needed: NEEDED[kind.toLowerCase()], ratio: (light + 0.05) / (dark + 0.05) };
});
if (!pairs.length) {
  console.error("✗ usage: contrast.mjs text:#16181d:#ffffff graphic:#6f7684:#f7f5f0");
  process.exit(2);
}
for (const { arg, needed, ratio } of pairs) {
  // Rounded down, so that 4.49 never reads as a pass.
  const shown = Math.floor(ratio * 100) / 100;
  console.info(`${ratio >= needed ? "✓" : "✗"} ${arg} ${shown}:1, needs ${needed}:1`);
}
process.exit(pairs.every(({ needed, ratio }) => ratio >= needed) ? 0 : 1);
