import { useState, useEffect } from "react";
import {
  ALL_COUNTRIES,
  formatPhoneAsYouType,
  getPhoneRule,
  resolveCountryIso,
} from "@/lib/countries";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface WhatsAppNumberInputProps {
  id?: string;
  countryCode: string;
  onCountryCodeChange: (code: string, isoCode?: string) => void;
  phoneDigits: string;
  onPhoneDigitsChange: (formattedOrDigits: string) => void;
  triggerClassName?: string;
  inputClassName?: string;
}

/**
 * Reusable WhatsApp phone input supporting all 245 countries via libphonenumber-js,
 * with a country code selector and live country-specific number formatting.
 */
export function WhatsAppNumberInput({
  id = "whatsappNumber",
  countryCode,
  onCountryCodeChange,
  phoneDigits,
  onPhoneDigitsChange,
  triggerClassName = "w-[130px] sm:w-[140px] shrink-0 h-10 rounded-xl border-gray-300 bg-[#f8f9fa] px-2 font-sans text-xs",
  inputClassName = "h-10 rounded-xl border-gray-300 bg-[#f8f9fa] flex-1 font-sans text-xs md:text-sm text-[#191c1d]",
}: WhatsAppNumberInputProps) {
  const [selectedIso, setSelectedIso] = useState<string>(
    () => resolveCountryIso(countryCode) || "IN",
  );

  // Sync selectedIso if parent resets countryCode externally
  useEffect(() => {
    const current = ALL_COUNTRIES.find((c) => c.isoCode === selectedIso);
    if (!current || current.code !== countryCode) {
      const matched = resolveCountryIso(countryCode);
      if (matched) setSelectedIso(matched);
    }
  }, [countryCode, selectedIso]);

  const activeRule = getPhoneRule(selectedIso);
  const displayValue = formatPhoneAsYouType(selectedIso, phoneDigits);

  return (
    <div className="flex gap-2">
      <Select
        value={selectedIso}
        onValueChange={(iso) => {
          setSelectedIso(iso);
          const country = ALL_COUNTRIES.find((c) => c.isoCode === iso);
          if (country) {
            onCountryCodeChange(country.code, country.isoCode);
          }
          const digits = phoneDigits.replace(/\D/g, "");
          onPhoneDigitsChange(formatPhoneAsYouType(iso, digits));
        }}
      >
        <SelectTrigger className={triggerClassName} aria-label="Country code">
          <SelectValue placeholder="Code" />
        </SelectTrigger>
        <SelectContent className="max-h-64">
          {ALL_COUNTRIES.map((c) => (
            <SelectItem key={c.isoCode} value={c.isoCode}>
              <span className="flex items-center gap-1.5 text-xs">
                <span>{c.flag}</span>
                <span className="font-mono font-semibold">{c.code}</span>
                <span className="text-muted-foreground text-[10px] truncate max-w-[110px]">
                  ({c.name})
                </span>
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Input
        id={id}
        type="tel"
        inputMode="numeric"
        value={displayValue}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 15);
          onPhoneDigitsChange(formatPhoneAsYouType(selectedIso, digits));
        }}
        placeholder={`e.g. ${activeRule.example}`}
        autoComplete="tel-national"
        className={inputClassName}
      />
    </div>
  );
}
