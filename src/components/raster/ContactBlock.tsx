import { SUPPORT_EMAIL, COMPANY_NAME, COMPANY_REG, ADDRESS, isPlaceholder } from "@/lib/site-config";

/** Contact details. Details still in brackets in site-config.ts are left out until they are filled in. */
export function ContactBlock() {
  return (
    <dl className="mt-4 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-[15px] leading-[24px]">
      <dt className="text-ink-muted">Email</dt><dd><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></dd>
      <dt className="text-ink-muted">Company</dt><dd>{COMPANY_NAME}</dd>
      {isPlaceholder(COMPANY_REG) ? null : <><dt className="text-ink-muted">Registration</dt><dd>{COMPANY_REG}</dd></>}
      {isPlaceholder(ADDRESS) ? null : <><dt className="text-ink-muted">Address</dt><dd>{ADDRESS}</dd></>}
    </dl>
  );
}
