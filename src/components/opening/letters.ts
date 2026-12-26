/**
 * Science Gothic has a width axis that runs from 50 to 200. Letters get wider at a different pace
 * below and above 100, so every length here is written down at three widths: 53, 100 and 200.
 * All lengths are in em.
 */
export type AtWidths = readonly [narrow: number, normal: number, wide: number];

export const NARROWEST = 53;

/** How long something is when the letters are set to `width`. */
export const lengthAt = ([narrow, normal, wide]: AtWidths, width: number) =>
  width < 100
    ? narrow + ((normal - narrow) * (width - NARROWEST)) / (100 - NARROWEST)
    : normal + ((wide - normal) * (width - 100)) / 100;

/** The width the letters need for something to be `length` long. */
export const widthFor = ([narrow, normal, wide]: AtWidths, length: number) =>
  length <= normal
    ? Math.max(NARROWEST, NARROWEST + ((length - narrow) / (normal - narrow)) * (100 - NARROWEST))
    : Math.min(200, 100 + ((length - normal) / (wide - normal)) * 100);
