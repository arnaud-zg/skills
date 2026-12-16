import { spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { deflateSync } from "node:zlib";
import { afterEach, beforeEach, expect, test } from "vitest";

// The script as a person runs it, on drawings made here. A stand-in browser keeps the page it was
// given and writes a picture of the size asked for: how a real one draws it is not tested.

type Colour = [number, number, number];
const CREAM: Colour = [247, 245, 240];
const NIGHT: Colour = [17, 17, 20];

let home: string;
const at = (name: string) => path.join(home, name);
beforeEach(() => {
  home = realpathSync(mkdtempSync(path.join(os.tmpdir(), "article-watermark-")));
  const browser = `#!${process.execPath}
const { copyFileSync, writeFileSync } = require("node:fs");
const { fileURLToPath } = require("node:url");
const value = (name) => process.argv.find((arg) => arg.startsWith(name)).slice(name.length);
const [width, height] = value("--window-size=").split(",").map(Number);
copyFileSync(fileURLToPath(process.argv.at(-1)), ${JSON.stringify(at("page.html"))});
const png = Buffer.alloc(33);
Buffer.from("89504e470d0a1a0a0000000d49484452", "hex").copy(png);
png.writeUInt32BE(width, 16);
png.writeUInt32BE(height - Number(process.env.SHORT ?? 0), 20);
writeFileSync(value("--screenshot="), png);
`;
  writeFileSync(at("browser.cjs"), browser);
  chmodSync(at("browser.cjs"), 0o755);
});
afterEach(() => rmSync(home, { recursive: true, force: true }));

/** A 600 by 900 drawing: one box from 100,200 to 500,700 on a plain background. */
function drawing(name: string, back: Colour, filter = 0) {
  const [width, height] = [600, 900];
  // The script does not read the checksums, so they stay empty.
  const chunk = (type: string, data: Buffer) => {
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    return Buffer.concat([length, Buffer.from(type), data, Buffer.alloc(4)]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2], 8);
  const plain = Array.from({ length: width }, () => back).flat();
  const boxed = plain.map((value, at) => (at >= 300 && at < 1500 ? [200, 30, 40][at % 3] : value));
  const line = (y: number) => (y >= 200 && y < 700 ? boxed : plain);
  const rows = Array.from({ length: height }, (_, y) => {
    const up = filter && y ? line(y - 1) : [];
    return Buffer.from([filter, ...line(y).map((value, i) => (value - (up[i] ?? 0)) & 255)]);
  });
  const file = Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(rows))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  writeFileSync(at(name), file);
  return at(name);
}

function watermark(args: string[], env: Record<string, string> = {}) {
  const script = path.join(import.meta.dirname, "watermark.mjs");
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [script, ...args, "--browser", at("browser.cjs")],
    { encoding: "utf8", env: { ...process.env, ...env } },
  );
  return { status, stdout, stderr };
}
const page = () => readFileSync(at("page.html"), "utf8");
/** Where the signature's words start and end. */
const signature = (text = page()) => {
  const [, x, width] = /<text x="([\d.]+)"[^>]*textLength="([\d.]+)"/.exec(text) ?? [];
  return { left: Number(x), right: Number(x) + Number(width) };
};

const PLACED = ["--logo", "540,755,1020", "--sign", "1035,1268", "--background", "#f7f5f0"];

test("given a drawing with a source, then the watermark and the signature are printed to build in", () => {
  const { status, stdout } = watermark(["--login", "octo-cat", ...PLACED]);
  expect(status).toBe(0);
  const [first, mark, last, sign] = stdout.trim().split("\n");
  expect(first).toContain("after the cards, before the outlines, the arrows and the words");
  expect(mark).toContain('transform="translate(30 245) scale(63.75)"');
  expect(mark).toContain("fill:rgb(229 227 223)");
  expect(mark).toContain('aria-hidden="true"');
  expect(mark).not.toMatch(/blend|rotate/);
  expect(mark.match(/octo-cat/g)?.length).toBeGreaterThan(500);
  expect(last).toContain("last");
  expect(signature(sign).right).toBeCloseTo(1035, 0);
  expect(existsSync(at("page.html"))).toBe(false);
});

test.each([
  [["--logo", "540,755,1020"]],
  [["--sign", "1035,1268"]],
  [["--logo", "540,755", "--sign", "1035,1268"]],
  [["--logo", "540,755,1020", "--sign", "1035"]],
  [[...PLACED, "--background", "cream"]],
])("given %j for a drawing, then it stops and prints nothing", (args) => {
  const { status, stdout } = watermark(["--login", "octo-cat", ...args]);
  expect(status).toBe(2);
  expect(stdout).toBe("");
});

test("given a finished picture, then a copy is signed and the source is untouched", () => {
  const source = drawing("clean.png", CREAM);
  const before = readFileSync(source);
  const { status, stdout } = watermark([source, at("assets/signed.png"), "--login", "octo-cat"]);
  expect(status).toBe(0);
  expect(stdout).toContain("360 px");
  expect(existsSync(at("assets/signed.png"))).toBe(true);
  expect(readFileSync(source)).toEqual(before);
});

test.each([0, 2])(
  "given a drawing stored with row filter %i, then the band takes its background and the signature ends at its right edge",
  (filter) => {
    watermark([drawing("a.png", CREAM, filter), at("b.png"), "--login", "octo-cat"]);
    expect(page()).toMatch(/<rect y="900" width="600" height="\d+" fill="rgb\(247 245 240\)"\/>/);
    expect(signature().right).toBeCloseTo(500, 0);
  },
);

test("given --right, then the signature ends there instead", () => {
  watermark([drawing("a.png", CREAM), at("b.png"), "--login", "octo-cat", "--right", "560"]);
  expect(signature().right).toBeCloseTo(560, 0);
});

test("given a finished picture, then one upright logo covers the drawing, ends with it and only tints the background", () => {
  watermark([drawing("a.png", CREAM), at("b.png"), "--login", "octo-cat"]);
  expect(page().match(/<clipPath/g)).toHaveLength(1);
  expect(page()).toContain('transform="translate(50 200) scale(31.25)"');
  expect(page()).toContain("mix-blend-mode:darken");
  expect(page()).not.toContain("rotate");
});

test("given --logo, then the logo goes where it says", () => {
  const args = [drawing("a.png", CREAM), at("b.png"), "--login", "octo-cat", "--logo"];
  watermark([...args, "300,400,320"]);
  expect(page()).toContain('transform="translate(140 240) scale(20)"');
  expect(watermark([...args, "300,400"]).status).toBe(2);
});

test("given a dark drawing, then both marks are lighter than the background", () => {
  watermark([drawing("a.png", NIGHT), at("b.png"), "--login", "octo-cat"]);
  expect(page()).toContain("mix-blend-mode:lighten");
  const reds = new Set([...page().matchAll(/style="fill:rgb\((\d+)/g)].map((mark) => mark[1]));
  expect(reds.size).toBe(2);
  for (const red of reds) expect(Number(red)).toBeGreaterThan(NIGHT[0]);
});

test("given the longest login, then it is drawn smaller and stays in the picture", () => {
  const login = "m".repeat(39);
  expect(watermark([drawing("a.png", CREAM), at("b.png"), "--login", login]).status).toBe(0);
  expect(signature().left).toBeGreaterThan(0);
  expect(signature().right).toBeLessThanOrEqual(500.5);
});

test("given a wrong login, a file that is no PNG, or the source as the copy, then nothing is written", () => {
  const source = drawing("a.png", CREAM);
  const before = readFileSync(source);
  writeFileSync(at("photo.jpg"), "not a png");
  for (const args of [
    [source, at("b.png")],
    [source, at("b.png"), "--login", '"><script>'],
    [at("photo.jpg"), at("b.png"), "--login", "octo-cat"],
    [source, source, "--login", "octo-cat"],
  ]) {
    expect(watermark(args).status).toBe(2);
  }
  expect(existsSync(at("b.png"))).toBe(false);
  expect(readFileSync(source)).toEqual(before);
});

test("given a browser that draws another size, then the copy is not saved", () => {
  const args = [drawing("a.png", CREAM), at("b.png"), "--login", "octo-cat"];
  const { status, stderr } = watermark(args, { SHORT: "87" });
  expect(status).toBe(2);
  expect(stderr).toContain("the browser drew");
  expect(existsSync(at("b.png"))).toBe(false);
});
