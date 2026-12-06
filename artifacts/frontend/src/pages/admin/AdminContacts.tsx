import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/adminApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Trash2, Search, MessageCircle, Mail, Phone } from "lucide-react";

export default function AdminContacts() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "contacts"],
    queryFn: () => adminApi.listContacts(),
  });

  const delMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteContact(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "contacts"] });
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast({
        title: "Message Deleted",
        description: "The contact submission has been removed.",
      });
    },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data ?? [];
    return (data ?? []).filter(
      (m) =>
        m.fullName.toLowerCase().includes(q) ||
        (m.email ?? "").toLowerCase().includes(q) ||
        (m.whatsappNumber ?? "").toLowerCase().includes(q) ||
        (m.subject ?? "").toLowerCase().includes(q) ||
        m.message.toLowerCase().includes(q),
    );
  }, [data, search]);

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-primary font-bold">Messages</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {data?.length ?? 0} Contact Us form submission{data?.length === 1 ? "" : "s"}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, subject..."
            className="pl-9 bg-white text-sm"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : !filtered.length ? (
        <div className="bg-white rounded-xl border border-border/50 p-10 text-center text-muted-foreground">
          {search ? "No messages match your search." : "No Contact Us messages yet."}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-xl border border-border/50 p-5 shadow-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <div className="font-serif font-bold text-lg text-[#0F4D36]">{m.fullName}</div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground mt-1">
                    {m.email && (
                      <a
                        href={`mailto:${m.email}`}
                        className="inline-flex items-center gap-1 hover:text-[#0F4D36]"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>{m.email}</span>
                      </a>
                    )}
                    {m.whatsappNumber && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" />
                        <span>{m.whatsappNumber}</span>
                      </span>
                    )}
                    <span>{new Date(m.createdAt).toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {m.whatsappNumber && (
                    <a
                      href={`https://wa.me/${m.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(
                        `Assalamu Alaikum ${m.fullName}, thank you for contacting Hareem Academy.`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button size="sm" variant="outline" className="text-xs gap-1.5 cursor-pointer">
                        <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                        Reply on WhatsApp
                      </Button>
                    </a>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive hover:text-destructive cursor-pointer"
                    onClick={() => {
                      if (confirm(`Delete message from ${m.fullName}?`))
                        delMut.mutate(m.id);
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              {m.subject && (
                <div className="inline-block text-xs font-semibold bg-[#FAF7F0] text-[#0F4D36] border border-[#0F4D36]/10 px-2.5 py-1 rounded-md mb-2">
                  {m.subject}
                </div>
              )}
              <p className="text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed">
                {m.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
