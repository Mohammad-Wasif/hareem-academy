import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi, AdminFaq, AdminFaqInput } from "@/lib/adminApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Plus, Pencil, Trash2, FolderOpen, Sparkles } from "lucide-react";

const EMPTY: AdminFaqInput = {
  question: "",
  question_ur: "",
  question_ar: "",
  answer: "",
  answer_ur: "",
  answer_ar: "",
  category: "General",
  sortOrder: 0,
};

const STARTER_FAQS: AdminFaqInput[] = [
  {
    category: "General",
    sortOrder: 1,
    question: "Who can join Hareem Academy?",
    answer:
      "Hareem Academy is exclusively for girls and women — sisters only. We welcome learners from different ages and backgrounds, whether you're starting from the basics or looking to strengthen your existing skills.",
  },
  {
    category: "General",
    sortOrder: 2,
    question: "Do I need any prior knowledge of Arabic or Urdu?",
    answer:
      "Our Urdu course is beginner-friendly and starts from the basics.\n\nFor Arabic courses, students should be comfortable reading basic Urdu, as lessons and explanations are supported in Urdu to make learning Arabic easier and more effective.",
  },
  {
    category: "Admissions",
    sortOrder: 3,
    question: "Are the courses available for Indian sisters living abroad?",
    answer:
      "Yes. Hareem Academy is designed to serve sisters in India as well as Indian families living abroad. Join our live online classes from the UAE, UK, or wherever you are, and learn comfortably with teachers familiar with the language and cultural background of Indian students.",
  },
  {
    category: "Classes",
    sortOrder: 4,
    question: "How are the classes conducted?",
    answer:
      "Classes are held live online through Google Meet. You can interact with your teacher in real time, ask questions, practice during the lesson, and receive guidance throughout the class.",
  },
  {
    category: "Classes",
    sortOrder: 5,
    question: "What are the class timings?",
    answer:
      "Each course has its own schedule. For example, Arabic Foundations currently runs Monday to Friday from 8:00 PM to 9:00 PM IST.\n\nPlease check the individual course page for the latest timings and batch availability.",
  },
  {
    category: "Classes",
    sortOrder: 6,
    question: "What if I miss a class?",
    answer:
      "We understand that sometimes you may not be able to attend a class. If you miss a lesson, you can connect with your teacher or our team to understand what was covered and stay on track with the course.",
  },
  {
    category: "Admissions",
    sortOrder: 7,
    question: "Is there a free trial?",
    answer:
      "Yes! Every course offers a free trial class, allowing you to experience the teaching style and classroom environment before enrolling.\n\nSimply click “Book Your Free Trial” on the relevant course page to get started.",
  },
  {
    category: "Admissions",
    sortOrder: 8,
    question: "How much do the courses cost?",
    answer:
      "Fees vary depending on the course and level. You can find the latest pricing and course details on each individual course page.",
  },
  {
    category: "Admissions",
    sortOrder: 9,
    question: "How do I enroll?",
    answer:
      "Choose the course you're interested in and click “Book Your Free Trial” or “Enroll Now.” Submit your details, and our team will contact you on WhatsApp to guide you through the next steps and confirm your place.",
  },
];

const PRESET_CATEGORIES = ["General", "Admissions", "Classes", "Fees & Payments"];

export default function AdminFaqs() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [editing, setEditing] = useState<AdminFaq | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<AdminFaqInput>(EMPTY);
  const [selectedGroup, setSelectedGroup] = useState<string>("All");
  const [isSeeding, setIsSeeding] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "faqs"],
    queryFn: () => adminApi.listFaqs(),
  });

  const saveMut = useMutation({
    mutationFn: () =>
      editing
        ? adminApi.updateFaq(editing.id, form)
        : adminApi.createFaq(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "faqs"] });
      qc.invalidateQueries({ queryKey: ["/api/faqs"] });
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      setOpen(false);
      toast({
        title: editing ? "FAQ Updated" : "FAQ Created",
        description: "Changes are live on the FAQs page.",
      });
    },
  });

  const delMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteFaq(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "faqs"] });
      qc.invalidateQueries({ queryKey: ["/api/faqs"] });
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast({ title: "FAQ Deleted" });
    },
  });

  const groupedFaqs = useMemo(() => {
    const groups: Record<string, AdminFaq[]> = {};
    for (const f of data ?? []) {
      const cat = f.category?.trim() || "General";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(f);
    }
    return groups;
  }, [data]);

  const groupNames = useMemo(() => Object.keys(groupedFaqs), [groupedFaqs]);

  const suggestedCategories = useMemo(() => {
    const set = new Set<string>([...PRESET_CATEGORIES, ...groupNames]);
    return Array.from(set);
  }, [groupNames]);

  function openNew(defaultCategory?: string) {
    setEditing(null);
    setForm({
      ...EMPTY,
      category: defaultCategory || (selectedGroup !== "All" ? selectedGroup : "General"),
      sortOrder: (data?.length ?? 0) + 1,
    });
    setOpen(true);
  }

  function openEdit(f: AdminFaq) {
    setEditing(f);
    const { id: _id, ...rest } = f;
    setForm({
      ...rest,
      category: rest.category ?? "General",
      question_ur: rest.question_ur ?? "",
      question_ar: rest.question_ar ?? "",
      answer_ur: rest.answer_ur ?? "",
      answer_ar: rest.answer_ar ?? "",
    });
    setOpen(true);
  }

  async function handleSeedStarterFaqs() {
    setIsSeeding(true);
    try {
      for (const item of STARTER_FAQS) {
        await adminApi.createFaq(item);
      }
      qc.invalidateQueries({ queryKey: ["admin", "faqs"] });
      qc.invalidateQueries({ queryKey: ["/api/faqs"] });
      qc.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast({
        title: "Starter FAQs Imported",
        description: "9 FAQs added and grouped by General, Admissions, and Classes.",
      });
    } catch {
      toast({
        title: "Failed to import FAQs",
        variant: "destructive",
      });
    } finally {
      setIsSeeding(false);
    }
  }

  const visibleGroups =
    selectedGroup === "All"
      ? groupNames
      : groupNames.filter((g) => g === selectedGroup);

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-primary font-bold">FAQs</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Add, edit, delete, and group FAQs shown on the public FAQs page.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!isLoading && (!data || data.length === 0) && (
            <Button
              variant="outline"
              onClick={handleSeedStarterFaqs}
              disabled={isSeeding}
              className="cursor-pointer"
            >
              {isSeeding ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 mr-2" />
              )}
              Import Starter FAQs
            </Button>
          )}
          <Button onClick={() => openNew()} className="cursor-pointer">
            <Plus className="w-4 h-4 mr-2" /> New FAQ
          </Button>
        </div>
      </div>

      {/* Group Filter Pills */}
      {groupNames.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedGroup("All")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${selectedGroup === "All"
                ? "bg-[#0F4D36] text-white"
                : "bg-white border border-border/60 text-foreground/70 hover:bg-[#FAF7F0]"
              }`}
          >
            All ({data?.length ?? 0})
          </button>
          {groupNames.map((group) => (
            <button
              key={group}
              onClick={() => setSelectedGroup(group)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${selectedGroup === group
                  ? "bg-[#0F4D36] text-white"
                  : "bg-white border border-border/60 text-foreground/70 hover:bg-[#FAF7F0]"
                }`}
            >
              {group} ({groupedFaqs[group]?.length ?? 0})
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="py-16 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : !data?.length ? (
        <div className="bg-white rounded-xl border border-border/50 p-10 text-center space-y-3">
          <p className="text-muted-foreground">No FAQs yet.</p>
          <p className="text-xs text-muted-foreground">
            Click <strong>New FAQ</strong> to create one or <strong>Import Starter FAQs</strong> to load the default set.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {visibleGroups.map((group) => (
            <div key={group} className="space-y-3">
              <div className="flex items-center justify-between border-b border-border/60 pb-2">
                <div className="flex items-center gap-2 text-[#0F4D36] font-serif font-bold text-lg">
                  <FolderOpen className="w-4 h-4 text-[#D6B25E]" />
                  <span>{group}</span>
                  <span className="text-xs font-sans font-semibold bg-[#0F4D36]/10 text-[#0F4D36] px-2 py-0.5 rounded-full">
                    {groupedFaqs[group].length}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-xs cursor-pointer"
                  onClick={() => openNew(group)}
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Add to {group}
                </Button>
              </div>

              {groupedFaqs[group].map((f) => (
                <div
                  key={f.id}
                  className="bg-white rounded-xl border border-border/50 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="text-xs text-muted-foreground mb-1">
                        #{f.sortOrder} · {f.category || "General"}
                      </div>
                      <div className="font-medium mb-1">{f.question}</div>
                      <p className="text-sm text-foreground/70 whitespace-pre-line">{f.answer}</p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => openEdit(f)}
                        className="cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive cursor-pointer"
                        onClick={() => {
                          if (confirm("Delete this FAQ?")) delMut.mutate(f.id);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-primary">
              {editing ? "Edit FAQ" : "New FAQ"}
            </DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveMut.mutate();
            }}
            className="space-y-4"
          >
            <Tabs defaultValue="en" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-4">
                <TabsTrigger value="en">English</TabsTrigger>
                <TabsTrigger value="ur">اردو (Urdu)</TabsTrigger>
                <TabsTrigger value="ar">العربية (Arabic)</TabsTrigger>
              </TabsList>

              <TabsContent value="en" className="space-y-4">
                <div className="space-y-2">
                  <Label>Question (English)</Label>
                  <Input
                    value={form.question}
                    onChange={(e) =>
                      setForm({ ...form, question: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Answer (English)</Label>
                  <Textarea
                    value={form.answer}
                    rows={4}
                    onChange={(e) => setForm({ ...form, answer: e.target.value })}
                    required
                  />
                </div>
              </TabsContent>

              <TabsContent value="ur" className="space-y-4">
                <div className="space-y-2">
                  <Label className="block text-right font-urdu">سوال (Urdu)</Label>
                  <Input
                    className="text-right font-urdu"
                    dir="rtl"
                    value={form.question_ur ?? ""}
                    onChange={(e) =>
                      setForm({ ...form, question_ur: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label className="block text-right font-urdu">جواب (Urdu)</Label>
                  <Textarea
                    className="text-right font-urdu min-h-[100px]"
                    dir="rtl"
                    value={form.answer_ur ?? ""}
                    onChange={(e) =>
                      setForm({ ...form, answer_ur: e.target.value })
                    }
                  />
                </div>
              </TabsContent>

              <TabsContent value="ar" className="space-y-4">
                <div className="space-y-2">
                  <Label className="block text-right font-serif">السؤال (Arabic)</Label>
                  <Input
                    className="text-right font-serif"
                    dir="rtl"
                    value={form.question_ar ?? ""}
                    onChange={(e) =>
                      setForm({ ...form, question_ar: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label className="block text-right font-serif">الإجابة (Arabic)</Label>
                  <Textarea
                    className="text-right font-serif min-h-[100px]"
                    dir="rtl"
                    value={form.answer_ar ?? ""}
                    onChange={(e) =>
                      setForm({ ...form, answer_ar: e.target.value })
                    }
                  />
                </div>
              </TabsContent>
            </Tabs>

            <div className="space-y-2 pt-2">
              <Label>Group / Category</Label>
              <Input
                value={form.category ?? ""}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
                placeholder="e.g. General, Admissions, Classes"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {suggestedCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForm({ ...form, category: cat })}
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border cursor-pointer transition-colors ${form.category === cat
                        ? "bg-[#0F4D36] text-white border-[#0F4D36]"
                        : "bg-[#FAF7F0] text-[#0F4D36] border-[#0F4D36]/15 hover:bg-[#0F4D36]/10"
                      }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Sort Order</Label>
              <Input
                type="number"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: Number(e.target.value) })
                }
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saveMut.isPending}>
                {saveMut.isPending && (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                )}
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
