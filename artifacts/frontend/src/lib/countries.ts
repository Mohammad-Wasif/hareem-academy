import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  isValidPhoneNumber,
  type CountryCode,
} from "libphonenumber-js";
import examples from "libphonenumber-js/mobile/examples";

export interface CountryItem {
  name: string;
  code: string;
  isoCode: CountryCode;
  flag: string;
}

const PRIORITY_ISO_CODES: CountryCode[] = [
  "IN",
  "AE",
  "SA",
  "GB",
  "US",
  "CA",
  "QA",
  "OM",
  "KW",
  "BH",
  "PK",
  "BD",
  "MY",
  "SG",
  "AU",
];

const regionNames =
  typeof Intl !== "undefined" && typeof Intl.DisplayNames !== "undefined"
    ? new Intl.DisplayNames(["en"], { type: "region" })
    : null;

function isoToFlag(isoCode: string): string {
  return isoCode
    .toUpperCase()
    .replace(/./g, (char) => String.fromCodePoint(127397 + char.charCodeAt(0)));
}

function getCountryName(isoCode: CountryCode): string {
  try {
    return regionNames?.of(isoCode) || isoCode;
  } catch {
    return isoCode;
  }
}

/**
 * All 245 countries & calling codes sourced dynamically from libphonenumber-js,
 * with priority countries sorted first for quick selection.
 */
export const ALL_COUNTRIES: CountryItem[] = (() => {
  const priorityRank = new Map<string, number>(
    PRIORITY_ISO_CODES.map((iso, idx) => [iso, idx]),
  );

  const items: CountryItem[] = getCountries().map((isoCode) => ({
    name: getCountryName(isoCode),
    code: `+${getCountryCallingCode(isoCode)}`,
    isoCode,
    flag: isoToFlag(isoCode),
  }));

  return items.sort((a, b) => {
    const rankA = priorityRank.get(a.isoCode);
    const rankB = priorityRank.get(b.isoCode);
    if (rankA !== undefined && rankB !== undefined) return rankA - rankB;
    if (rankA !== undefined) return -1;
    if (rankB !== undefined) return 1;
    return a.name.localeCompare(b.name);
  });
})();

export const CALLING_CODES = ALL_COUNTRIES.map((c) => ({
  code: c.code,
  label: `${c.code} (${c.name})`,
  flag: c.flag,
  countryName: c.name,
  isoCode: c.isoCode,
}));

export interface StateItem {
  name: string;
  isoCode: string;
  countryCode: string;
}

const STATES_BY_COUNTRY: Record<string, string[]> = {
  IN: [
    "Andhra Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Delhi",
    "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir",
    "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Madhya Pradesh", "Maharashtra",
    "Manipur", "Meghalaya", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu",
    "Telangana", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  ],
  AE: [
    "Abu Dhabi", "Ajman", "Dubai", "Fujairah", "Ras Al Khaimah", "Sharjah", "Umm Al Quwain",
  ],
  SA: [
    "Al Bahah", "Al Jawf", "Al Madinah", "Al Qasim", "Asir", "Eastern Province",
    "Ha'il", "Jazan", "Makkah", "Najran", "Northern Borders", "Riyadh", "Tabuk",
  ],
  US: [
    "California", "Texas", "Florida", "New York", "Illinois", "Pennsylvania",
    "Ohio", "Georgia", "North Carolina", "Michigan", "New Jersey", "Virginia",
    "Washington", "Massachusetts", "Indiana", "Maryland", "Missouri", "Wisconsin",
  ],
  CA: [
    "Alberta", "British Columbia", "Manitoba", "New Brunswick", "Newfoundland and Labrador",
    "Nova Scotia", "Ontario", "Prince Edward Island", "Quebec", "Saskatchewan",
  ],
  GB: [
    "England", "Scotland", "Wales", "Northern Ireland", "Greater London", "West Midlands", "Greater Manchester",
  ],
  AU: [
    "New South Wales", "Victoria", "Queensland", "Western Australia", "South Australia", "Tasmania", "Australian Capital Territory",
  ],
};

export function getStatesByCountry(countryNameOrIso: string): StateItem[] {
  if (!countryNameOrIso) return [];
  const query = countryNameOrIso.trim().toLowerCase();
  const found = ALL_COUNTRIES.find(
    (c) => c.isoCode.toLowerCase() === query || c.name.toLowerCase() === query,
  );
  if (!found) return [];

  const raw = STATES_BY_COUNTRY[found.isoCode] || [];
  return raw.map((s) => ({
    name: s,
    isoCode: s,
    countryCode: found.isoCode,
  }));
}

export interface CountryCityData {
  majorCities: string[];
  allCities: string[];
  totalCount: number;
}

export function getCountryCityData(_countryNameOrIso?: string, _stateNameOrCode?: string): CountryCityData {
  return { majorCities: [], allCities: [], totalCount: 0 };
}

export function getCitiesByCountry(_countryNameOrIso?: string, _stateNameOrCode?: string): string[] {
  return [];
}

export interface CountryPhoneRule {
  isoCode?: CountryCode;
  min: number;
  max: number;
  exact?: number;
  example: string;
}

export function resolveCountryIso(isoCodeOrCountryCode?: string): CountryCode | undefined {
  if (!isoCodeOrCountryCode) return undefined;
  const clean = isoCodeOrCountryCode.trim().toUpperCase();
  const byIso = ALL_COUNTRIES.find((c) => c.isoCode === clean);
  if (byIso) return byIso.isoCode;
  const byCode = ALL_COUNTRIES.find((c) => c.code === isoCodeOrCountryCode.trim());
  return byCode?.isoCode;
}

/**
 * Derives national phone number example & length bounds from libphonenumber-js
 * for any of the 245 supported countries.
 */
export function getPhoneRule(isoCodeOrCountryCode?: string): CountryPhoneRule {
  const iso = resolveCountryIso(isoCodeOrCountryCode);
  if (!iso) {
    return { min: 4, max: 15, example: "phone number without country code" };
  }

  try {
    const exampleNum = getExampleNumber(iso, examples);
    if (exampleNum) {
      const formatted = exampleNum.formatNational();
      const digitLen = exampleNum.nationalNumber.length;
      return {
        isoCode: iso,
        min: Math.max(4, digitLen - 2),
        max: 15,
        example: formatted,
      };
    }
  } catch {
    // Fallback if example lookup fails for a territory
  }

  return { isoCode: iso, min: 4, max: 15, example: "phone number (4-15 digits)" };
}

/**
 * Formats national digits as the user types according to the selected country's format.
 */
export function formatPhoneAsYouType(isoCodeOrCountryCode: string, rawDigits: string): string {
  const digits = rawDigits.replace(/\D/g, "").slice(0, 15);
  if (!digits) return "";
  const iso = resolveCountryIso(isoCodeOrCountryCode);
  if (!iso) return digits;
  return new AsYouType(iso).input(digits);
}

/**
 * Validates a national phone number against libphonenumber-js for the selected country.
 */
export function validatePhoneForCountry(isoCodeOrCountryCode: string, rawInput: string): string | null {
  const digits = rawInput.replace(/\D/g, "");
  if (!digits) {
    return "WhatsApp number is required";
  }

  const iso = resolveCountryIso(isoCodeOrCountryCode);
  if (!iso) {
    return digits.length >= 7 && digits.length <= 15
      ? null
      : "Please enter a valid phone number (7-15 digits)";
  }

  if (isValidPhoneNumber(digits, iso)) {
    return null;
  }

  const rule = getPhoneRule(iso);
  return `Please enter a valid ${getCountryName(iso)} WhatsApp number (e.g. ${rule.example})`;
}
