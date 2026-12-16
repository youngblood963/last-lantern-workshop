// Official chapter title art. Each illustration is shared across presentation surfaces.
export const chapterIllustrations = Object.freeze([
  'chapter-title-tutorial',
  'chapter-title-one',
  'chapter-title-two',
  'chapter-title-three',
  'chapter-title-four',
  'chapter-title-five',
  'chapter-title-six'
]);
export const chapterIllustration = number => chapterIllustrations[number] ?? null;
export const musicIllustration = (index, original) => chapterIllustration(index) ?? original;
