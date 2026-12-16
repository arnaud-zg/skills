#!/usr/bin/env node
// Puts the person's GitHub login in the article's main picture: one huge upright GitHub logo filled
// with rows of the login, like the microprinting of a banknote, and one signature at the bottom
// right. It makes the name harder to remove, never impossible.
//
// 1. Build it into the drawing. Prints two SVG groups to paste into the picture's source:
//    node watermark.mjs --login <GitHub login> --logo <x>,<y>,<diameter> --sign <right>,<y>[,<size>]
//         [--background <#colour>]
// 2. Only for a finished PNG with no source. Draws both over a copy, the signature in a band added
//    below it in its own background colour:
//    node watermark.mjs <source.png> <signed.png> --login <GitHub login> [--right <x>]
//         [--logo <x>,<y>,<diameter>] [--font <file>] [--browser <path>]
//
// Sizes are in the picture's own units. In the second form the logo only tints the background, and
// is placed on the drawing unless --logo says where; the source is only read, so keep it, and sign
// from it each time. An installed Chrome, Chromium or Edge draws the copy; --browser or CHROME_PATH
// names another. Exit 0 when it is done, 2 otherwise. Node only, no dependencies.
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import { background, bounds, read, size } from "./png.mjs";

// GitHub's logo, from its Octicons, on a 16 by 16 grid.
const LOGO =
  "M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z";
const BROWSERS = [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/microsoft-edge",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
];

/** @param {string} message @returns {never} */
function stop(message) {
  console.error(`✗ ${message}`);
  process.exit(2);
}

function options() {
  try {
    const string = /** @type {const} */ ({ type: "string" });
    return parseArgs({
      allowPositionals: true,
      options: {
        login: string,
        right: string,
        logo: string,
        sign: string,
        background: string,
        font: string,
        browser: string,
      },
    });
  } catch (error) {
    return stop(/** @type {Error} */ (error).message);
  }
}

/** @typedef {import("./png.mjs").Colour} Colour */

/** @param {Colour} colour */
const css = (colour) => `rgb(${colour.join(" ")})`;

/** @param {Colour} on */
const isLight = (on) => on[0] * 0.3 + on[1] * 0.59 + on[2] * 0.11 > 110;

/**
 * A muted ink: the background moved towards black, or towards white on a dark one.
 * @param {Colour} on @param {number} share
 */
const ink = (on, share) => {
  const end = isLight(on) ? 22 : 245;
  const [red, green, blue] = on.map((value) => Math.round(value + (end - value) * share));
  return css([red, green, blue]);
};

// The login's width for a letter height of 1. The browser fits the text to it, so the space a mark
// takes is known before it is drawn, whatever the font.
/** @param {string} login */
const textWidth = (login) =>
  [...login].reduce((sum, letter) => {
    if (/[fijlrt1-]/.test(letter)) return sum + 0.36;
    return sum + (/[mwA-Z]/.test(letter) ? 0.78 : 0.57);
  }, 0);
const GAP = 1.3;

/**
 * A signature: `right` is where it ends, `y` its middle.
 * @param {string} login @param {number} right @param {number} y @param {number} px @param {Colour} back
 */
function signature(login, right, y, px, back) {
  const left = right - px * (GAP + textWidth(login));
  const fill = ink(back, 0.7);
  return `<g><path transform="translate(${left} ${y - px / 2}) scale(${px / 16})" d="${LOGO}" style="fill:${fill}"/><text x="${left + px * GAP}" y="${y + px * 0.34}" textLength="${px * textWidth(login)}" style="fill:${fill};font-size:${px}px;font-weight:600">${login}</text></g>`;
}

/**
 * One huge logo filled with rows of the login: `x` and `y` are its middle.
 * @param {string} login @param {number[]} place @param {Colour} back @param {string} [blend]
 */
function microprint(login, [x, y, across], back, blend = "") {
  const [left, start] = [x - across / 2, y - across / 2];
  const px = across / 62;
  const word = textWidth(login) + 0.3;
  const line = `${login} `.repeat(Math.ceil(across / px / word) + 3).trim();
  // The style sits on each row, so that a rule of the picture for its own words does not win.
  const style = `fill:${ink(back, 0.08)};font-size:${px}px;font-weight:700`;
  const rows = Array.from({ length: 63 }, (_, row) => {
    const from = left - (row % 2 ? px * word * 0.5 : 0);
    return `<text x="${from}" y="${start + row * px * 1.02}" style="${style}">${line}</text>`;
  });
  return `<clipPath id="signed-logo"><path transform="translate(${left} ${start}) scale(${across / 16})" d="${LOGO}"/></clipPath><g clip-path="url(#signed-logo)" aria-hidden="true"${blend && ` style="mix-blend-mode:${blend}"`}>${rows.join("")}</g>`;
}

/** @param {string} name @param {string} value @param {string} form @param {number} least */
function sizes(name, value, form, least) {
  const found = value.split(",").map(Number);
  const most = form.split(",").length;
  if (found.length < least || found.length > most || !found.every((size) => size > 0)) {
    stop(`--${name} is ${form}, in the picture's units`);
  }
  return found;
}

const { values, positionals } = options();
const [source, signed] = positionals;
const { login = "" } = values;
if (!/^[a-z\d](?:-?[a-z\d]){0,38}$/i.test(login)) stop("--login is a GitHub login, without the @");
const logo =
  values.logo === undefined ? undefined : sizes("logo", values.logo, "<x>,<y>,<diameter>", 3);

if (!source) {
  if (!logo || !values.sign) stop("give --logo and --sign for a drawing, or a source and a copy");
  const [end, y, px = 30] = sizes("sign", values.sign, "<right>,<y>,<size>", 2);
  const { background: colour = "#ffffff" } = values;
  if (!/^#[\da-f]{6}$/i.test(colour)) stop("--background is a colour such as #f7f5f0");
  const [red, green, blue] = [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16));
  /** @type {Colour} */
  const on = [red, green, blue];
  console.info(
    "<!-- watermark: after the cards, before the outlines, the arrows and the words -->",
  );
  console.info(microprint(login, logo, on));
  console.info("<!-- signature: last -->");
  console.info(signature(login, end, y, px, on));
  process.exit(0);
}

if (!signed) stop("usage: watermark.mjs <source.png> <signed.png> --login <login>");
if (!existsSync(source)) stop(`${source} does not exist`);
if (resolve(source) === resolve(signed))
  stop("the signed copy needs its own path: keep the source");
if (values.font && !existsSync(values.font)) stop(`${values.font} does not exist`);

const file = readFileSync(source);
const picture = read(file) ?? stop(`${source} is not a PNG of 8 bits a channel → export it as one`);
const back = background(picture);
const unit = Math.min(picture.width, picture.height) / 1080;

const drawing = bounds(picture, back);
const right =
  values.right === undefined
    ? Math.min(drawing.right, picture.width - 30 * unit)
    : Number(values.right);
if (!(right > 0 && right <= picture.width)) stop("--right is a number of pixels in the picture");
// A long login is drawn smaller, never cut.
const large = Math.min(30 * unit, (right * 0.9) / (GAP + textWidth(login)));
const band = Math.ceil(large * 1.95);
const wanted = { width: picture.width, height: picture.height + band };
// A little wider than the drawing. The title is at the top, so the logo ends with the drawing.
const across = Math.min(picture.width * 0.95, drawing.bottom - drawing.top);
const place = logo ?? [(drawing.left + drawing.right) / 2, drawing.bottom - across / 2, across];
const marks = [
  microprint(login, place, back, isLight(back) ? "darken" : "lighten"),
  signature(login, right, picture.height + band / 2 - large * 0.35, large, back),
];

/** @param {Buffer} [font] The page the browser draws. */
function page(font) {
  const { width, height } = wanted;
  const own = font
    ? `@font-face{font-family:Own;font-weight:100 900;src:url(data:application/octet-stream;base64,${font.toString("base64")})}`
    : "";
  return `<!doctype html><meta charset="utf-8"><style>${own}*{margin:0}svg{display:block}
text{font-family:${font ? "Own," : ""}system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
</style><svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect y="${picture.height}" width="${width}" height="${band}" fill="${css(back)}"/><image href="data:image/png;base64,${file.toString("base64")}" width="${width}" height="${picture.height}"/>${marks.join("")}</svg>`;
}

const browser =
  values.browser ?? process.env.CHROME_PATH ?? BROWSERS.find((path) => existsSync(path));
if (!browser || !existsSync(browser)) {
  stop("no Chrome, Chromium or Edge found → install one, or give its path with --browser");
}

const folder = mkdtempSync(join(tmpdir(), "watermark-"));
let problem = "";
try {
  const html = join(folder, "page.html");
  const shot = join(folder, "shot.png");
  const font = values.font ? readFileSync(values.font) : undefined;
  writeFileSync(html, page(font));
  const { error, stderr } = spawnSync(
    browser,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--force-device-scale-factor=1",
      `--window-size=${wanted.width},${wanted.height}`,
      `--screenshot=${shot}`,
      pathToFileURL(html).href,
    ],
    { encoding: "utf8", timeout: 60_000 },
  );
  const drawn = existsSync(shot) ? size(readFileSync(shot)) : undefined;
  if (!drawn) {
    problem = `the browser drew nothing: ${error?.message ?? stderr.trim().split("\n").pop()}`;
  } else if (drawn.width !== wanted.width || drawn.height !== wanted.height) {
    problem = `the browser drew ${drawn.width}x${drawn.height}, not ${wanted.width}x${wanted.height}`;
  } else {
    mkdirSync(dirname(resolve(signed)), { recursive: true });
    copyFileSync(shot, signed);
  }
} finally {
  rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
if (problem) stop(problem);
console.info(`✓ signed ${signed} → look at it at full size and at 360 px wide`);
