// Reads the pixels of a PNG, so that a mark can match a picture's background and line up
// with its drawing. 8 bits a channel, not interlaced: what a browser, a screenshot and most tools export.
import { inflateSync } from "node:zlib";

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
/** The bytes of a pixel, by colour type. @type {Record<number, number>} */
const CHANNELS = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 };

/**
 * @typedef {[number, number, number]} Colour
 * @typedef {{ width: number, height: number, at: (x: number, y: number) => Colour }} Picture
 */

/** A PNG's width and height; undefined for anything else. @param {Buffer} file */
export function size(file) {
  if (file.length < 24 || !file.subarray(0, 8).equals(SIGNATURE)) return undefined;
  return { width: file.readUInt32BE(16), height: file.readUInt32BE(20) };
}

/** @param {Buffer} data @param {number} row @param {number} height @param {number} pixel */
function unfilter(data, row, height, pixel) {
  const out = Buffer.alloc(row * height);
  for (let y = 0; y < height; y++) {
    const filter = data[y * (row + 1)];
    for (let x = 0; x < row; x++) {
      const at = y * row + x;
      const left = x < pixel ? 0 : out[at - pixel];
      const up = y ? out[at - row] : 0;
      const corner = y && x >= pixel ? out[at - row - pixel] : 0;
      let guess = 0;
      if (filter === 1) guess = left;
      else if (filter === 2) guess = up;
      else if (filter === 3) guess = (left + up) >> 1;
      else if (filter === 4) {
        const [a, b, c] = [up - corner, left - corner, left + up - 2 * corner].map(Math.abs);
        guess = a <= b && a <= c ? left : b <= c ? up : corner;
      }
      out[at] = data[y * (row + 1) + 1 + x] + guess;
    }
  }
  return out;
}

/**
 * The picture's pixels, drawn on white where it is transparent.
 * @param {Buffer} file @returns {Picture | undefined} undefined when this reader does not know it
 */
export function read(file) {
  const dimensions = size(file);
  const pixel = CHANNELS[file[25]];
  if (!dimensions || file[24] !== 8 || !pixel || file[28] !== 0) return undefined;
  const { width, height } = dimensions;
  /** @type {Buffer[]} */
  const parts = [];
  /** @type {Buffer} */
  let palette = Buffer.alloc(0);
  /** @type {Buffer} */
  let clear = Buffer.alloc(0);
  for (let at = 8; at + 8 <= file.length;) {
    const length = file.readUInt32BE(at);
    const type = file.toString("latin1", at + 4, at + 8);
    const body = file.subarray(at + 8, at + 8 + length);
    if (type === "IDAT") parts.push(body);
    if (type === "PLTE") palette = body;
    if (type === "tRNS") clear = body;
    at += length + 12;
  }
  const row = width * pixel;
  const data = inflateSync(Buffer.concat(parts));
  if (data.length < (row + 1) * height) return undefined;
  const pixels = unfilter(data, row, height, pixel);
  const indexed = file[25] === 3;
  return {
    width,
    height,
    at(x, y) {
      const from = y * row + x * pixel;
      const [source, start] = indexed ? [palette, pixels[from] * 3] : [pixels, from];
      const grey = pixel <= 2 && !indexed;
      const alpha = indexed
        ? (clear[pixels[from]] ?? 255)
        : pixel % 2
          ? 255
          : pixels[from + pixel - 1];
      /** @param {number} channel */
      const value = (channel) =>
        Math.round(255 + ((source[start + (grey ? 0 : channel)] - 255) * alpha) / 255);
      return [value(0), value(1), value(2)];
    },
  };
}

/** @param {Colour} a @param {Colour} b */
const distance = (a, b) => Math.max(...a.map((value, at) => Math.abs(value - b[at])));

/** The colour most of the bottom edge has. @param {Picture} picture @returns {Colour} */
export function background({ width, height, at }) {
  /** @type {Map<string, number>} */
  const seen = new Map();
  for (let x = 0; x < width; x++) {
    const key = at(x, height - 1).join();
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  const [[most]] = [...seen].sort((a, b) => b[1] - a[1]);
  const [red, green, blue] = most.split(",").map(Number);
  return [red, green, blue];
}

/**
 * The box that holds the drawing, soft shadows left out. The whole picture when it has none.
 * @param {Picture} picture @param {Colour} back
 */
export function bounds({ width, height, at }, back) {
  let [left, top, right, bottom] = [width, height, 0, 0];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (distance(at(x, y), back) <= 18) continue;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      top = Math.min(top, y);
      bottom = y + 1;
    }
  }
  return right ? { left, top, right, bottom } : { left: 0, top: 0, right: width, bottom: height };
}
