import { useQuery } from "@tanstack/react-query";

export function useWhatsApp() {
  const { data: settings } = useQuery<Record<string, any>>({
    queryKey: ["/api/public-settings"],
    queryFn: async () => {
      try {
        const res = await fetch("/api/public-settings");
        if (!res.ok) return {};
        return await res.json();
      } catch {
        return {};
      }
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });

  const generalSettings = settings?.["general"] || settings?.["settings_v1"] || settings || {};
  const commSettings = settings?.["communication"] || {};

  const rawNumber =
    commSettings?.supportWhatsApp ||
    generalSettings?.supportWhatsApp ||
    settings?.supportWhatsApp ||
    "919315118289";

  const isEnabled =
    generalSettings?.whatsappEnabled !== false &&
    commSettings?.whatsappEnabled !== false &&
    settings?.whatsappEnabled !== false;

  const whatsappNumber = String(rawNumber);
  const cleanNumber = whatsappNumber.replace(/[^0-9]/g, "");
  const whatsappMessage = "Assalamu alaikum, I'd like to know more about Hareem Academy.";
  const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(whatsappMessage)}`;

  return {
    whatsappNumber,
    whatsappUrl,
    isEnabled,
  };
}
