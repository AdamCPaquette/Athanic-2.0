/**
 * Plain-text comparison shared by the recommender and the fact check. Product names reach us
 * typed three ways (the store's title, the brief, the email's copy), so comparison ignores
 * case, accents, trademark signs, punctuation and a plural "s".
 */

/** Lower-cased, accents and symbols removed, every run of other characters one space. */
export function fold(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[™®©℠]/g, "")
    .toLowerCase()
    .replace(/['’‘`]s\b/g, "")
    .replace(/['’‘`]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** "sneakers" and "sneaker" are one word; "glass" and "plus" are left alone. */
const singular = (word: string) =>
  word.length > 3 && word.endsWith("s") && !/(ss|us|is)$/.test(word) ? word.slice(0, -1) : word;

export function words(text: string): string[] {
  const folded = fold(text);
  return folded ? folded.split(" ").map(singular) : [];
}

/** Words that say nothing about which product is meant. */
export const STOPWORDS = new Set(
  `a an and are as at be but by for from has have in into is it its of on or our so that the
   their this to was we were will with you your not no all any can more most new now only out
   up us than then they them these those over under off per via also just get got make made`.split(
    /\s+/,
  ),
);

export const contentWords = (text: string) =>
  words(text).filter((w) => w.length > 1 && !STOPWORDS.has(w));

/**
 * The product a listing belongs to, without the colour, size or pack that many stores append
 * to make each variation its own listing: "Men's Varsity Airy - Mushroom (Blizzard Sole)" is
 * a "Men's Varsity Airy".
 */
export function familyName(title: string): string {
  const cut = title.search(/\s[-–—|]\s|\s\(|,\s/);
  const family = (cut > 0 ? title.slice(0, cut) : title).trim();
  return family || title.trim();
}
