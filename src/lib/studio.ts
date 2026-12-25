/**
 * Studio-hero rule (2026-12-25): the live site shows only prizes whose hero photo is a
 * studio product shot — the object alone on a seamless neutral backdrop.
 *
 * Hand-held shots, on-location lifestyle scenes and interior details read as editorial
 * rather than luxury-gallery, so those prizes stay in the database but are held back
 * from the public grid until a studio shot replaces the hero image.
 *
 * The list is by hero path: the first uploaded photo in prizes.images.
 */
const NON_STUDIO_HEROES = new Set([
  // on-location scenes
  "/prizes/maldives-velaa.jpg",
  "/prizes/la-residence.jpg",
  "/prizes/mercedes-c200.jpg",
  "/prizes/hilux.jpg",
  "/prizes/cash-100k.jpg",
  // hand-held shots
  "/prizes/candle-lantern-hand.jpg",
  "/prizes/sand-vial.jpg",
  "/prizes/mokoro-boat.jpg",
  "/prizes/atelier-07-woodencup.jpg",
  // interior detail (no studio shot of the car exists yet)
  "/prizes/w123-interior.jpg",
]);

/** True when the prize has a studio hero photo. */
export function isStudioPrize(hero: string | undefined): boolean {
  if (!hero) return true; // no photo yet: keep (placeholder field), do not silently hide
  return !NON_STUDIO_HEROES.has(hero);
}
