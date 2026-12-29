import Image from "next/image";
import { cutoutFor } from "@/lib/worlds";

/** A prize on its colour: the cut-out when we have one, else the photo filling the space. */
export function PrizeArt({ photo, alt, word, sizes, eager }: { photo?: string; alt: string; word?: string; sizes: string; eager?: boolean }) {
  const cut = cutoutFor(photo), loading = eager ? "eager" : "lazy";
  if (cut) return <Image className="pz-cut" src={cut.src} width={cut.w} height={cut.h} alt={alt} sizes={sizes} loading={loading} />;
  if (photo) return <Image className="pz-photo" src={photo} fill alt={alt} sizes={sizes} loading={loading} />;
  return <span className="pz-word">{word ?? alt}</span>;
}
