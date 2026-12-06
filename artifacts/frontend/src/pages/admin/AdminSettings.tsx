import { useState, useEffect, useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { adminApi } from "@/lib/adminApi";
import {
  Save,
  RotateCcw,
  Download,
  Upload,
  Loader2,
  MessageCircle,
} from "lucide-react";

interface SettingsState {
  supportWhatsApp: string;
  whatsappEnabled: boolean;
}

const DEFAULT_SETTINGS: SettingsState = {
  supportWhatsApp: "919315118289",
  whatsappEnabled: true,
};

export default function AdminSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [settings, setSettings] = useState<SettingsState>(DEFAULT_SETTINGS);
  const [draftSettings, setDraftSettings] = useState<SettingsState>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    adminApi
      .getSettings()
      .then((rows) => {
        if (!active) return;
        const dbRow = rows.find((r) => r.key === "general") || rows.find((r) => r.key === "settings_v1");
        if (dbRow?.value) {
          const val: SettingsState = {
            supportWhatsApp: String(dbRow.value.supportWhatsApp || DEFAULT_SETTINGS.supportWhatsApp),
            whatsappEnabled: dbRow.value.whatsappEnabled !== false,
          };
          setSettings(val);
          setDraftSettings(val);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch settings:", err);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const isDirty = useMemo(() => {
    return JSON.stringify(settings) !== JSON.stringify(draftSettings);
  }, [settings, draftSettings]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await Promise.all([
        adminApi.updateSettings("general", draftSettings),
        adminApi.updateSettings("settings_v1", draftSettings),
      ]);
      setSettings(draftSettings);
      queryClient.invalidateQueries({ queryKey: ["/api/public-settings"] });
      toast({
        title: "Settings Saved",
        description: "WhatsApp configuration updated in PostgreSQL and applied to the live website.",
      });
    } catch (err: any) {
      toast({
        title: "Save Failed",
        description: err?.message || "Could not save settings.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    setDraftSettings(settings);
    toast({
      title: "Draft Reset",
      description: "Reverted changes back to last saved settings.",
    });
  };

  const handleExport = () => {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(draftSettings, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `hareem-settings-${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        setDraftSettings({
          supportWhatsApp: String(parsed.supportWhatsApp || DEFAULT_SETTINGS.supportWhatsApp),
          whatsappEnabled: parsed.whatsappEnabled !== false,
        });
        toast({
          title: "Settings Imported",
          description: "Loaded configuration into draft. Click Save Changes to apply.",
        });
      } catch {
        toast({
          title: "Import Error",
          description: "Invalid JSON configuration file.",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
  };

  if (isLoading) {
    return (
      <div className="py-20 flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#0F4D36]" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 py-8 space-y-6 text-[#0F4D36]">
      <div className="bg-white border border-[#0F4D36]/10 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div>
          <h2 className="font-serif text-xl font-bold">Site Settings</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Live configuration stored in PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="file"
            accept=".json"
            id="import-settings-json"
            className="hidden"
            onChange={handleImport}
          />
          <Button
            onClick={() => document.getElementById("import-settings-json")?.click()}
            variant="outline"
            className="text-xs h-9 border-[#0F4D36]/15 cursor-pointer gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            Import
          </Button>
          <Button
            onClick={handleExport}
            variant="outline"
            className="text-xs h-9 border-[#0F4D36]/15 cursor-pointer gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </Button>
          <Button
            onClick={handleReset}
            disabled={!isDirty}
            variant="outline"
            className="text-xs h-9 border-[#0F4D36]/15 cursor-pointer gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </Button>
          <Button
            onClick={handleSave}
            disabled={!isDirty || isSaving}
            className="text-xs h-9 bg-[#0F4D36] hover:bg-[#0F4D36]/90 text-white font-semibold cursor-pointer gap-1.5"
          >
            {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Save Changes
          </Button>
        </div>
      </div>

      <div className="bg-white border border-[#0F4D36]/10 rounded-2xl p-6 shadow-sm space-y-6">
        <div className="flex items-center gap-3 border-b border-[#0F4D36]/10 pb-4">
          <div className="w-10 h-10 rounded-xl bg-[#0F4D36]/10 flex items-center justify-center text-[#0F4D36]">
            <MessageCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-bold">WhatsApp Communication</h3>
            <p className="text-xs text-muted-foreground">
              Controls the WhatsApp number and floating widget across the public website.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="supportWhatsApp"
              className="text-[11px] font-bold uppercase tracking-wider text-[#0F4D36]/70"
            >
              Support WhatsApp Number (with country code, digits only)
            </label>
            <input
              id="supportWhatsApp"
              type="text"
              value={draftSettings.supportWhatsApp}
              onChange={(e) =>
                setDraftSettings((prev) => ({
                  ...prev,
                  supportWhatsApp: e.target.value,
                }))
              }
              placeholder="e.g. 919315118289"
              className="w-full p-2.5 mt-1.5 border border-[#0F4D36]/15 rounded-lg bg-[#FAF7F0]/30 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-[#0F4D36]"
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-[#FAF7F0] border border-[#0F4D36]/10">
            <div>
              <div className="font-bold text-sm">Show Floating WhatsApp Button</div>
              <div className="text-xs text-muted-foreground">
                Display the floating WhatsApp chat icon on public pages.
              </div>
            </div>
            <input
              type="checkbox"
              checked={draftSettings.whatsappEnabled}
              onChange={(e) =>
                setDraftSettings((prev) => ({
                  ...prev,
                  whatsappEnabled: e.target.checked,
                }))
              }
              className="w-4 h-4 accent-[#0F4D36] cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
