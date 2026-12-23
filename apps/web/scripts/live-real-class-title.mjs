const UUID_SUFFIX=/[—–|·-]\s*[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ARABIC_DIGITS='٠١٢٣٤٥٦٧٨٩';
const PERSIAN_DIGITS='۰۱۲۳۴۵۶۷۸۹';

/** Return the customer-visible title, excluding only a trailing internal UUID suffix. */
export function visibleSessionTitle(value){
 return String(value??'').replace(UUID_SUFFIX,'').trim();
}

/** Normalize Arabic/Persian digits and whitespace for visible-title assertions. */
export function normalizeVisibleSessionTitle(value){
 return String(value??'')
  .replace(/[٠-٩]/g,digit=>String(ARABIC_DIGITS.indexOf(digit)))
  .replace(/[۰-۹]/g,digit=>String(PERSIAN_DIGITS.indexOf(digit)))
  .replace(/\s+/g,' ')
  .trim();
}
