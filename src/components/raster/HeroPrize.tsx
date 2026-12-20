import { ImageFrame } from "./ImageFrame";
import { randShort } from "@/lib/utils";
import type { Prize } from "@/lib/data/types";

export function HeroPrize({ prize }: { prize: Prize }) {
  return (
    <ImageFrame
      alt={`${prize.brand} ${prize.model} — the live prize`}
      ratio="portrait"
      meta={{ left: "{02}", right: "4:5" }}
      caption={`${prize.brand} ${prize.model} · ${randShort(prize.rrpCents)}`}
    />
  );
}
