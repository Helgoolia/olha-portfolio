/**
 * Where the character sits inside each picture (alpha bounding box, as fractions of the picture: x0, y0, x1, y1).
 * The lightbox zoom flies the character itself from its card to the centre, so the full picture (card, desktop
 * lightbox) and the cropped one (mobile lightbox) line up. Generated from public/monsters/*.webp on 11 Dec 2026;
 * regenerate if a picture changes.
 */
export type Box = [number, number, number, number];
export const FULL_SIZE: [number, number] = [1600, 1200];
export const MONSTER_FIGURES: Record<number, { full: Box; crop: Box; cropSize: [number, number] }> = {
  1: { full: [0.2356, 0.1292, 0.7756, 0.8725], crop: [0.0355, 0.0344, 0.9645, 0.9656], cropSize: [930, 958] },
  2: { full: [0.3806, 0.1308, 0.6194, 0.8692], crop: [0.0737, 0.0347, 0.9263, 0.9653], cropSize: [448, 952] },
  3: { full: [0.2644, 0.1292, 0.7375, 0.88], crop: [0.0401, 0.0341, 0.9599, 0.9659], cropSize: [823, 967] },
  4: { full: [0.2756, 0.1333, 0.725, 0.8692], crop: [0.042, 0.0348, 0.958, 0.9652], cropSize: [785, 949] },
  5: { full: [0.2863, 0.1317, 0.7144, 0.87], crop: [0.0439, 0.0347, 0.9561, 0.9653], cropSize: [751, 952] },
  6: { full: [0.3525, 0.1292, 0.6488, 0.8708], crop: [0.0611, 0.0335, 0.9389, 0.9644], cropSize: [540, 956] },
  7: { full: [0.1519, 0.1417, 0.8419, 0.8583], crop: [0.035, 0.044, 0.965, 0.956], cropSize: [1000, 795] },
  8: { full: [0.2531, 0.1367, 0.7462, 0.8708], crop: [0.0386, 0.0348, 0.9614, 0.9652], cropSize: [855, 947] },
  9: { full: [0.3331, 0.1308, 0.6669, 0.8667], crop: [0.055, 0.0348, 0.945, 0.9652], cropSize: [600, 949] },
  10: { full: [0.2263, 0.1283, 0.775, 0.87], crop: [0.035, 0.0345, 0.965, 0.9655], cropSize: [944, 956] },
  11: { full: [0.3156, 0.1325, 0.6844, 0.8725], crop: [0.0503, 0.0346, 0.9497, 0.9654], cropSize: [656, 954] },
  12: { full: [0.2375, 0.1492, 0.7631, 0.8733], crop: [0.0354, 0.0343, 0.9646, 0.9657], cropSize: [905, 933] },
};
