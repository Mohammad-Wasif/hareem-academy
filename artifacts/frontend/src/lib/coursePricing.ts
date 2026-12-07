export type RegionKey = "india" | "gulf" | "america" | "europe";

export interface RegionalPricingOption {
  key: RegionKey;
  label: string;
  currencyCode: string;
  symbol: string;
  monthlyFee: number;
  admissionFee?: number;
  timeZoneLabel: string;
}

export const REGIONAL_PRICING_OPTIONS: readonly RegionalPricingOption[] = [
  {
    key: "india",
    label: "India",
    currencyCode: "INR",
    symbol: "₹",
    monthlyFee: 1000,
    timeZoneLabel: "IST (UTC+5:30)",
  },
  {
    key: "gulf",
    label: "Gulf",
    currencyCode: "AED",
    symbol: "AED",
    monthlyFee: 25,
    timeZoneLabel: "GST / AST (Live IST)",
  },
  {
    key: "america",
    label: "America",
    currencyCode: "USD",
    symbol: "$",
    monthlyFee: 35,
    timeZoneLabel: "EST / CST (Live IST)",
  },
  {
    key: "europe",
    label: "Europe",
    currencyCode: "EUR",
    symbol: "€",
    monthlyFee: 25,
    timeZoneLabel: "CET / GMT (Live IST)",
  },
] as const;

export function getRegionalOption(region: RegionKey): RegionalPricingOption {
  return (
    REGIONAL_PRICING_OPTIONS.find((opt) => opt.key === region) ??
    REGIONAL_PRICING_OPTIONS[0]!
  );
}

export function formatMonthlyPrice(
  region: RegionKey,
  courseFeeInr?: number | null,
): { formatted: string; amount: number; currencyCode: string; symbol: string } {
  const opt = getRegionalOption(region);
  const amount =
    region === "india" && typeof courseFeeInr === "number" && courseFeeInr > 0
      ? courseFeeInr
      : opt.monthlyFee;

  const formattedNumber = amount.toLocaleString("en-IN");
  const formatted =
    opt.symbol === "AED"
      ? `AED ${formattedNumber}`
      : `${opt.symbol}${formattedNumber}`;

  return {
    formatted,
    amount,
    currencyCode: opt.currencyCode,
    symbol: opt.symbol,
  };
}

export function formatAdmissionFee(region: RegionKey): string | null {
  const opt = getRegionalOption(region);
  if (typeof opt.admissionFee !== "number") {
    return null;
  }
  const num = opt.admissionFee.toLocaleString("en-IN");
  return opt.symbol === "AED" ? `AED ${num}` : `${opt.symbol}${num}`;
}

export function buildCourseCode(course: {
  id: number;
  language?: string | null;
}): string {
  const langPrefix = (course.language || "HA").slice(0, 2).toUpperCase();
  return `HA-${langPrefix}-${String(course.id).padStart(3, "0")}`;
}

export function buildCourseWhatsAppUrl(
  baseWhatsappUrl: string,
  courseTitle: string,
  regionLabel: string,
  currencyCode: string,
): string {
  const message = `Assalamu Alaikum! I would like to enquire about the ${courseTitle} (${regionLabel} - ${currencyCode}).`;
  try {
    const url = new URL(baseWhatsappUrl);
    url.searchParams.set("text", message);
    return url.toString();
  } catch {
    const base = baseWhatsappUrl.split("?")[0] || baseWhatsappUrl;
    return `${base}?text=${encodeURIComponent(message)}`;
  }
}
