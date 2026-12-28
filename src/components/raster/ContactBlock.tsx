import { SUPPORT_EMAIL, COMPANY_NAME, COMPANY_REG, ADDRESS, isPlaceholder } from "@/lib/site-config";
import { getBrand } from "@/lib/skin";

/** Contact details. Pending values render once, greyed and in brackets, until filled in site-config.ts. */
export async function ContactBlock() {
  const { name } = await getBrand();
  const v = (s: string) => (isPlaceholder(s) ? <span className="text-ink-faint">{s}</span> : s);
  return (
    <dl className="mt-4 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-[15px] leading-[24px]">
      <dt className="text-ink-muted">Email</dt><dd><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></dd>
      <dt className="text-ink-muted">Company</dt><dd>{name}</dd>
      <dt className="text-ink-muted">Registration</dt><dd>{v(COMPANY_REG)}</dd>
      <dt className="text-ink-muted">Address</dt><dd>{v(ADDRESS)}</dd>
    </dl>
  );
}
