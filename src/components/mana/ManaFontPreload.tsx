/** Preloads the two Mana faces (light display + body) so first paint never swaps metrics. */
export function ManaFontPreload() {
  return (
    <>
      <link rel="preload" href="/fonts/archivo-latin-200-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      <link rel="preload" href="/fonts/instrument-sans-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
    </>
  );
}
