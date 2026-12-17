// The article's length: how many words it has, and how that compares with the length planned in the
// workbook. The levels are editorial defaults, not a standard: the person changes them on the
// blueprint's "Length" line, such as "3,000-4,000 words (OK from 2,000)".

export const WORDS_A_MINUTE = 238;

/** @typedef {{ ok: number, great: number, most?: number }} Length `most` is the range's high end. */

const NUMBER = String.raw`\d{1,3}(?:[,.\s]\d{3})+(?!\d)|\d+`;
const RANGE = String.raw`(${NUMBER})(?:\s*(?:-|–|—|to)\s*(${NUMBER}))?`;
const RANGE_ONLY = new RegExp(String.raw`^\W*${RANGE}\W*$`);
const OK_FROM = new RegExp(String.raw`OK from (${NUMBER})`, "i");

/** @param {string} text */
const number = (text) => Number(text.replace(/\D/g, ""));

/**
 * Reads a length such as "3,000-4,000 words (OK from 2,000)". Great is the range, and OK half of its
 * low end unless the line says otherwise. A single number has no high end.
 * @param {string} text @returns {Length | undefined}
 */
export function parseLength(text) {
  const own = OK_FROM.exec(text)?.[1];
  const range = text.replace(OK_FROM, "");
  // A line can also give minutes, so a number followed by "words" comes first.
  const found = new RegExp(String.raw`${RANGE}\s*words`, "i").exec(range) ?? RANGE_ONLY.exec(range);
  if (!found) return undefined;
  const great = number(found[1]);
  const most = found[2] === undefined ? undefined : number(found[2]);
  const ok = own === undefined ? Math.round(great / 2) : number(own);
  if (!great || !ok || ok > great || (most !== undefined && most < great)) return undefined;
  return { ok, great, ...(most === undefined ? {} : { most }) };
}

/**
 * The text without its code blocks.
 * @param {string} text
 */
export function withoutCode(text) {
  let fence = "";
  return text
    .split(/\r?\n/)
    .filter((line) => {
      const [, mark = "", rest = ""] = /^[\s>]*(`{3,}|~{3,})(.*)$/.exec(line) ?? [];
      if (fence) {
        if (mark.startsWith(fence) && !rest.trim()) fence = "";
        return false;
      }
      if (!mark || (mark.startsWith("`") && rest.includes("`"))) return true;
      fence = mark;
      return false;
    })
    .join("\n");
}

const ADDRESS = String.raw`\((?:\\.|[^()\\]|\([^()]*\))*\)`;
const LABEL = String.raw`\[((?:\\.|[^[\]\\])*)\]`;

/**
 * The text a reader reads, still in its lines: text, headings, captions and tables. Code blocks,
 * pictures with their alt text, picture placeholders and link addresses are left out. The mark of a
 * numbered item becomes a bullet, so that its number is no word.
 * @param {string} markdown
 */
export const readable = (markdown) =>
  withoutCode(markdown)
    .replace(/<!--[^]*?-->/g, " ")
    .replace(new RegExp(String.raw`!${LABEL}(?:${ADDRESS}|\[[^\]]*\])`, "g"), " ")
    .replace(/^\s*\[[^\]]+\]:\s+\S+.*$/gm, " ")
    .replace(new RegExp(String.raw`(?<!\\)${LABEL}(?:${ADDRESS}|\[[^\]]*\])`, "g"), "$1")
    .replace(/(?:\\?\[|&#91;)Image(?: to add)?:[^\]]*?(?:\]|&#93;)/gi, " ")
    .replace(/\\?\[Claude\\?\]/g, " ")
    .replace(/<?https?:\/\/[^\s|)>]+>?/g, " ")
    .replace(/(?<!\\)<[/!?a-z](?:"[^"]*"|'[^']*'|[^'">])*>/gi, "")
    .replace(/&(?:#\d+|#x[\da-f]+|[a-z]+);/gi, " ")
    .replace(/^([ \t>]*)\d+[.)][ \t]/gm, "$1- ");

/** The words of a readable text. @param {string} text */
export const words = (text) => text.split(/[\s|—]+/).filter((word) => /[\p{L}\p{N}]/u.test(word));

/** @param {string} markdown */
export const countWords = (markdown) => words(readable(markdown)).length;

/** @param {number} words */
export const minutes = (words) => (words ? Math.max(1, Math.round(words / WORDS_A_MINUTE)) : 0);

/** @param {number} value */
export const shown = (value) => value.toLocaleString("en-US");

/**
 * The verdict on a length, in words and in minutes. Both follow the words, so they never disagree.
 * @param {number} words @param {Length} [length]
 */
export function verdict(words, length) {
  if (!words) return { words: "No draft yet", minutes: "No draft yet" };
  if (!length) return { words: "No length planned yet", minutes: "No length planned yet" };
  const { ok, great, most = Infinity } = length;
  if (words > most) {
    const over = minutes(words) - minutes(most);
    return {
      words: `Too long by ${shown(words - most)} ${words - most === 1 ? "word" : "words"}`,
      minutes: `Too long by ${over ? `about ${over} min` : "less than a minute"}`,
    };
  }
  if (words >= great) return { words: "Great", minutes: "Great" };
  const [level, next, name] =
    words < ok ? ["Not enough", ok, "OK"] : ["Good enough", great, "great"];
  const left = next - words;
  const time = minutes(next) - minutes(words);
  return {
    words: `${level}. ${shown(left)} more ${left === 1 ? "word" : "words"} for ${name}`,
    minutes: `${level}. ${time > 0 ? `About ${time} more min` : "Under a minute more"} for ${name}`,
  };
}
