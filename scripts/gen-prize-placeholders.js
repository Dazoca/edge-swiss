/**
 * Generates SVG placeholder images for each prize.
 * Run once: node scripts/gen-prize-placeholders.js
 * Replace each file with a real photo when assets are ready.
 * Recommended: 4:5 portrait, minimum 1200×1500px, JPG.
 */

const fs = require("fs");
const path = require("path");

const prizes = [
  // Cars
  { slug: "polo-gti",          label: "Volkswagen\nPolo GTI",          category: "CAR",     color: "#1a1a1a" },
  { slug: "hilux",             label: "Toyota\nHilux Legend",          category: "CAR",     color: "#1a1a1a" },
  { slug: "cooper",            label: "MINI\nCooper S",                category: "CAR",     color: "#1a1a1a" },
  { slug: "mercedes-c200",     label: "Mercedes-Benz\nC 200 AMG Line", category: "CAR",     color: "#1a1a1a" },
  // Gold
  { slug: "krugerrand-10oz",   label: "Krugerrand\n10 oz Gold",        category: "GOLD",    color: "#2a1f00" },
  { slug: "gold-bar-100g",     label: "Rand Refinery\n100 g Gold Bar", category: "GOLD",    color: "#2a1f00" },
  // Tech
  { slug: "apple-pro-setup",   label: "Apple\nPro Setup",              category: "TECH",    color: "#0a0a14" },
  { slug: "sony-cinema",       label: "Sony\nBravia Theatre",          category: "TECH",    color: "#0a0a14" },
  // Travel
  { slug: "maldives-velaa",    label: "Velaa Private Island\nMaldives", category: "TRAVEL", color: "#001a14" },
  { slug: "la-residence",      label: "La Residence\nFranschhoek",     category: "TRAVEL",  color: "#001a14" },
  // Watch
  { slug: "rolex-submariner",  label: "Rolex\nSubmariner Date",        category: "WATCH",   color: "#0a0a0a" },
  // Art
  { slug: "sa-art-collection", label: "SA Art\nCollection",            category: "ART",     color: "#0f0a14" },
  // Cash
  { slug: "cash-100k",         label: "R100,000\nCash",                category: "CASH",    color: "#001400" },
  // Luxury
  { slug: "lv-wardrobe",       label: "Louis Vuitton\nWardrobe",       category: "LUXURY",  color: "#14000a" },
];

const outDir = path.join(__dirname, "../public/prizes");
fs.mkdirSync(outDir, { recursive: true });

for (const p of prizes) {
  const lines = p.label.split("\n");
  const lineY1 = lines.length === 2 ? 44 : 50;
  const lineY2 = 62;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" width="400" height="500">
  <rect width="400" height="500" fill="${p.color}"/>
  <!-- Grid lines -->
  <line x1="0" y1="125" x2="400" y2="125" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
  <line x1="0" y1="250" x2="400" y2="250" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
  <line x1="0" y1="375" x2="400" y2="375" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
  <line x1="100" y1="0" x2="100" y2="500" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
  <line x1="200" y1="0" x2="200" y2="500" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
  <line x1="300" y1="0" x2="300" y2="500" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
  <!-- Category label -->
  <text x="20" y="28" font-family="monospace" font-size="10" letter-spacing="3" fill="rgba(255,255,255,0.3)" text-anchor="start">${p.category}</text>
  <!-- Prize name -->
  <text x="20" y="${lineY1}" font-family="Georgia, serif" font-size="22" fill="rgba(255,255,255,0.85)" text-anchor="start">${lines[0]}</text>
  ${lines[1] ? `<text x="20" y="${lineY2}" font-family="Georgia, serif" font-size="22" fill="rgba(255,255,255,0.5)" text-anchor="start">${lines[1]}</text>` : ""}
  <!-- Placeholder indicator -->
  <text x="20" y="490" font-family="monospace" font-size="9" fill="rgba(255,255,255,0.2)" text-anchor="start">REPLACE WITH REAL PHOTO · 4:5 · MIN 1200×1500px</text>
  <!-- Signal dot -->
  <circle cx="380" cy="480" r="4" fill="#e8442a" opacity="0.6"/>
</svg>`;

  const filePath = path.join(outDir, `${p.slug}.jpg`);
  // Write as SVG with .jpg extension — browsers handle it, Next.js img tag works
  // For production: replace with actual JPG photographs
  fs.writeFileSync(filePath, svg, "utf8");
  console.log(`✓ ${p.slug}.jpg`);
}

console.log(`\n${prizes.length} placeholders written to public/prizes/`);
console.log("Replace each file with a real photograph before launch.");
