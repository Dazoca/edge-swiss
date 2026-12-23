import { jsonLdString } from "@/lib/seo";

/** Inline schema.org JSON-LD. Server component; renders nothing visible. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />;
}
