// Turns whatever the owner typed into a clean international number (India default).
export function digits(value?: string | null): string {
  const d = (value || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.length === 10) return "91" + d;
  if (d.length === 11 && d.startsWith("0")) return "91" + d.slice(1);
  return d;
}

export function telHref(value?: string | null): string | null {
  const d = digits(value);
  return d ? `tel:+${d}` : null;
}

export function waHref(value?: string | null, message?: string): string | null {
  const d = digits(value);
  if (!d) return null;
  return `https://wa.me/${d}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

export function formatPrice(value: number | string): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value));
}
