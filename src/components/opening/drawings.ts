/**
 * Pixel drawings, one letter per pixel. A dot is empty, and the other letters are the colors in `ink`.
 */

export const ink: Record<string, string> = {
  // Hair, brows and pupils
  K: "#000000",
  H: "#4a4a4a",
  // Skin, its shadow and a bit of blush
  S: "#e3a074",
  s: "#b96a40",
  p: "#e58a68",
  m: "#7a2f14",
  // Glasses
  G: "#5f3310",
  W: "#ffffff",
  // Shirt
  C: "#3c3c3c",
  c: "#000000",
  // Graduation cap
  b: "#262626",
  d: "#3f3f3f",
  e: "#8a8a8a",
  t: "#ffd21f",
  // The live score, and the pads of the headphones
  r: "#e0342b",
  // Satellite: solar panels, and gold foil in the shade
  B: "#3f7fe0",
  L: "#a9cdfb",
  a: "#d08a00",
};

/** Krisna, drawn by hand from a photo. 46 by 48. */
export const portrait = [
  "..............................................",
  "................KKKKK...KKKKK.................",
  "..............KKKKKKKKKKKKKKKKK...............",
  ".............KKKKKHHKKKKKHHKKKKK..............",
  "............KKKKHHKKKKKKKKKHHKKKK.............",
  "...........KKKKHKKKHHKKKKHHKKHKKKK............",
  "...........KKKHKKKHKKKKKKKKHKKHKKK............",
  "..........KKKHKKKHKKKsssKKKKHKKHKKK...........",
  "..........KKKHKKHKKKsSSSSSKKKHKHKKK...........",
  ".........KKKHKKHKKKsSSSSSSSKKKHKHKK...........",
  ".........KKKHKKHKKsSSSSSSSSSKKHKKHK...........",
  ".........KKKHKHKKsSSSSSSSSSSSKKHKHKK..........",
  ".........KKKHKHKKsSSSSSSSSSSSSKKKHKK..........",
  ".........KKKKKKKsSSSSSSSSSSSSSSKKKKK..........",
  "..........KKKKKsSSSSSSSSSSSSSSSKKKKK..........",
  "..........KKKKsSKKKKKKSSSSKKKKKSKKK...........",
  "...........KKSSKKKSSSSSSSSSSSSKKSK............",
  ".........SSKSSSSGGGGSSSSSSSGGGGSSKS...........",
  ".........SSSSSSGSSSSGSSSSSGSSSSGSSSS..........",
  "........SSsGGGGSKKKKSGGGGGSKKKKSGGSS..........",
  "........SssSSSGSKWKKSGSSSGSKWKKSGSSS..........",
  "........SssSSSGSKKKKSGSSSGSKKKKSGSSS..........",
  "........SssSSSGSSKKSSGSSSGSSKKSSGSSS..........",
  "........SSsSssSGSSSSGSSSSSGSSSSGSSSS..........",
  ".........SSSssSSGGGGSSSsSSSGGGGSSSS...........",
  ".........SS.ssSSSSSSSSSsSSSSSSSSS.............",
  "............ssSpppSSSSsssSSSSpppS.............",
  "............ssSSSSSSSSSSSSSSSSSSS.............",
  ".............ssSSSSSmSSSSSSmSSSSS.............",
  ".............ssSSSSSSmmmmmmSSSSS..............",
  ".............ssSSSSSSSSSSSSSSSSS..............",
  "..............ssSSSSSSssssSSSSS...............",
  "..............sssSSSSSSSSSSSSSS...............",
  "...............sssSSSSSSSSSSSS................",
  "............CCCssssSSSSSSSSSS.................",
  "............CCCsssssssSSSSSSs.................",
  "...........CCCCCsssssssssssss.................",
  "...........CCCCCsssssssssssssC................",
  "..........CCCCCCsssssssssssssCC...............",
  "........CCcCCCCCCSsssssssssSSCCcC.............",
  "......CCCCCcCCCCCSSSSSSSSSSSSCCcCCC...........",
  "....CCCCCCCcCCCCCCSSSSSSSSSSSCCcCCCCC.........",
  "...CCCCCCCCCcCCCCCCSSSSSSSSSSCCCcCCCCCC.......",
  ".CCCCCCCCCCCcCCCCCCCCSSSSSSSSCCCcCCCCCCCC.....",
  "CCCCCCCCCCCCCcCCCCCCCCSSSSSSCCCCCcCCCCCCCC....",
  "CCCCCCCCCCCCCcCCCCCCccCCSSSSccccccCCCCCCCCC...",
  "CCCCCCCCCCCCCccCCCCccCCCcSSCCCCCccCCCCCCCCC...",
  "CCCCCCCCCCCCCCcCcccCCCCCcSSCCCCCCCCCCCCCCCCC..",
];

/** A thumbs-up that can also hold something. 14 by 21. */
export const fist = [
  "....SSS.......",
  "...SSSSS......",
  "...SSSSs......",
  "...SSSSs......",
  "...SSSSs......",
  "..SSSSSs......",
  "..SSSSSSSSSS..",
  ".SSSSSSSSSSSS.",
  "SSSSSSSSssssss",
  "SSSSSSSSSSSSSS",
  "SSSSSSSSssssss",
  "SSSSSSSSSSSSSS",
  "SSSSSSSSssssss",
  "SSSSSSSSSSSSS.",
  "sSSSSSSSsssss.",
  ".sSSSSSSSSSS..",
  "..sSSSSSSSs...",
  "..sSSSSSSSs...",
  "..sSSSSSSSs...",
  "..sSSSSSSSs...",
  "..sSSSSSSSs...",
];

/** A graduation cap. 48 by 16. */
export const gradCap = [
  "...................bbbbbbbb.....................",
  ".............bbbbbbbbbbbbbbbbbbbb...............",
  ".......bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb.........",
  "..bbbbbbbbbbbbbbbbbbbbttttttbbbbbbbbbbbbbbbb....",
  "..eeeeebbbbbbbbbbbbbbbbbbbbbttttttttbbbeeeee....",
  ".......eeeeeebbbbbbbbbbbbbbbbbbbbeeetttt........",
  ".............eeeeeebbbbbbbbeeeeee......t........",
  "............dddddddeeeeeeeedddddd......t........",
  "............ddddddddddddddddddddd......t........",
  "............ddddddddddddddddddddd......t........",
  "............ddddddddddddddddddddd......t........",
  "...........ddddddddddddddddddddddd....ttt.......",
  "...........dddd...............dddd....ttt.......",
  "......................................ttt.......",
  "......................................ttt.......",
  "......................................ttt.......",
];

/** A satellite, with a white edge so that it stands out from the letters. 42 by 13. */
export const satellite = [
  "....................WW....................",
  "...................WKKW...................",
  ".WWWWWWWWWWWWW...WWWKKWWW...WWWWWWWWWWWWW.",
  "WKKKKKKKKKKKKKW.WKKKKKKKKW.WKKKKKKKKKKKKKW",
  "WKBBBKLBBKBBBKW.WKWWWWWeKW.WKBBBKBBLKBBBKW",
  "WKBBBKBLBKBBBKWWKKKKKKKKKKWWKBBBKBLBKBBBKW",
  "WKKKKKKKKKKKKKKKKtattttaaKKKKKKKKKKKKKKKKW",
  "WKBBBKBBBKLBBKWWKttattaaaKWWKBBLKBBBKBBBKW",
  "WKBBBKBBBKBLBKWWKtttaaataKWWKBLBKBBBKBBBKW",
  "WKKKKKKKKKKKKKWWKKKKKKKKKKWWKKKKKKKKKKKKKW",
  ".WWWWWWWWWWWWW..WWWKeWKWWW..WWWWWWWWWWWWW.",
  "..................WKKKKW..................",
  "...................WWWW...................",
];
