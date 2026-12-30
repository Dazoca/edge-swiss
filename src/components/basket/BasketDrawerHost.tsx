import { playRows, discountTiers } from "@/lib/data/rows";
import { worldOf } from "@/lib/worlds";
import { DealBar } from "./Deals";
import { BasketDrawer, type DrawerRow } from "./BasketDrawer";

/**
 * Server side of the basket drawer: reads the live prizes and their prices, then hands
 * them to the client drawer so it can render lines and totals without another request.
 */
export async function BasketDrawerHost() {
  const [rows, tiers] = await Promise.all([playRows(), discountTiers()]);
  const live: DrawerRow[] = rows
    .filter((r) => r.live)
    .map((r) => ({
      slug: r.slug,
      prizeSlug: r.prizeSlug,
      prizeName: r.prizeName,
      number: r.number,
      priceCents: r.priceCents,
      valueCents: r.valueCents,
      photo: r.photo,
      world: worldOf(rows, r.slug),
    }));
  if (live.length === 0) return null;
  return <><BasketDrawer rows={live} tiers={tiers} /><DealBar rows={live} tiers={tiers} /></>;
}
