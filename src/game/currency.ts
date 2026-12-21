/** Brazilian reais input -> integer cents, without floating point multiplication. */
export function parseBRL(input: string): number | null {
  const raw = input
    .trim()
    .replace(/^R\$\s*/, "")
    .trim();
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{0,2})?$/.test(raw)) return null;
  const [whole, decimal = ""] = raw.replaceAll(".", "").split(",");
  const cents = Number(whole) * 100 + Number(decimal.padEnd(2, "0"));
  return Number.isSafeInteger(cents) && cents >= 0 ? cents : null;
}
/** Groups the whole part while preserving a comma/partial cents during typing. */
export function maskBRL(input: string): string {
  const raw = input
    .trim()
    .replace(/^R\$\s*/, "")
    .trim();
  if (!raw) return "";
  if (!/^[\d.]+(?:,\d{0,2})?$/.test(raw) || parseBRL(raw) === null)
    return input;
  const [whole, decimal] = raw.replaceAll(".", "").split(",");
  const grouped = whole
    .replace(/^0+(?=\d)/, "")
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `R$ ${grouped}${decimal === undefined ? "" : "," + decimal}`;
}
