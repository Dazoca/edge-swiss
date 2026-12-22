/**
 * Company and contact details, used by the footer, /help, /responsible-play and /terms.
 * PLACEHOLDERS: COMPANY_REG and ADDRESS are not filled in yet. Replace the bracketed values;
 * isPlaceholder() keeps them visibly marked on the site until then.
 */
export const SUPPORT_EMAIL = "support@edgeswiss.co.za";
export const COMPANY_NAME = "Edge Swiss";
export const COMPANY_REG = "[Reg. no. pending]";
export const ADDRESS = "[Address pending]";

/** NRGP helpline (toll-free, 24h). */
export const HELPLINE = { name: "National Responsible Gambling Programme", phone: "0800 006 008", tel: "0800006008", url: "https://responsiblegambling.org.za" };

export const isPlaceholder = (v: string) => v.startsWith("[") && v.endsWith("]");
