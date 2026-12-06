import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/adminApi";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  Users,
  MessageSquare,
  Mail,
  Star,
  HelpCircle,
  Loader2,
  Globe,
  ImageIcon,
  Search,
  Plus,
  Check,
  MessageCircle,
  X,
  Trash2,
  Eye,
  Settings,
  FileText,
} from "lucide-react";

interface LeadRecord {
  id: number;
  fullName: string;
  course: string;
  country: string;
  time: string;
  status: "New" | "Enrolled";
  whatsappNumber: string;
  assignee?: string;
  isEnrollment: boolean;
}

export default function AdminDashboard() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const { data: realData, isLoading: isRealLoading } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => adminApi.dashboard(),
  });

  const { data: dbContacts } = useQuery({
    queryKey: ["admin", "contacts"],
    queryFn: () => adminApi.listContacts(),
  });

  const { data: dbEnrollments, refetch: refetchEnrollments } = useQuery({
    queryKey: ["admin", "enrollments"],
    queryFn: () => adminApi.listEnrollments(),
  });

  const deleteContactMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteContact(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "contacts"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast({ title: "Message Deleted", description: "Successfully removed contact message." });
    },
    onError: () => toast({ title: "Error", description: "Failed to delete message.", variant: "destructive" }),
  });

  const deleteEnrollmentMut = useMutation({
    mutationFn: (id: number) => adminApi.deleteEnrollment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "enrollments"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      toast({ title: "Enrollment Deleted", description: "Successfully removed enrollment record." });
    },
    onError: () => toast({ title: "Error", description: "Failed to delete enrollment.", variant: "destructive" }),
  });

  const [leadsSearch, setLeadsSearch] = useState("");
  const [leadsStatusFilter, setLeadsStatusFilter] = useState<"All" | "Message" | "Enrolled">("All");
  const [leadsPage, setLeadsPage] = useState(1);

  // Task checklist state - Persisted in Database
  const { data: dbTasks } = useQuery({
    queryKey: ["admin", "tasks"],
    queryFn: () => adminApi.listTasks(),
  });

  const tasks =
    dbTasks?.map((t: any) => ({
      id: t.id,
      text: t.text,
      checked: t.completed,
    })) || [];

  const [newTaskText, setNewTaskText] = useState("");

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    try {
      await adminApi.createTask(newTaskText.trim());
      queryClient.invalidateQueries({ queryKey: ["admin", "tasks"] });
      setNewTaskText("");
      toast({ title: "Task Added", description: "Successfully added to your checklist." });
    } catch {
      toast({ title: "Error", description: "Failed to add task.", variant: "destructive" });
    }
  };

  const handleDeleteTask = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await adminApi.deleteTask(id);
      queryClient.invalidateQueries({ queryKey: ["admin", "tasks"] });
      toast({ title: "Task Removed", description: "Removed task from checklist." });
    } catch {
      toast({ title: "Error", description: "Failed to delete task.", variant: "destructive" });
    }
  };

  const handleToggleTask = async (id: number) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    try {
      await adminApi.updateTask(id, { completed: !task.checked });
      queryClient.invalidateQueries({ queryKey: ["admin", "tasks"] });
    } catch {
      toast({ title: "Error", description: "Failed to update task.", variant: "destructive" });
    }
  };

  const handleAssignLead = async (id: number, isEnrollment: boolean) => {
    if (!isEnrollment) return;
    const currentRecord = dbEnrollments?.find((item) => item.id === id);
    const current = currentRecord?.assignedTo || "Unassigned";

    const assignees = ["Teacher Ayesha", "Teacher Zainab", "Admin", "Unassigned"];
    const next = assignees[(assignees.indexOf(current) + 1) % assignees.length];

    try {
      await adminApi.assignEnrollment(id, next === "Unassigned" ? null : next);
      refetchEnrollments();
      toast({
        title: "Assignee Updated",
        description: `Inquiry successfully assigned to ${next}.`,
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to update assignee in database.",
        variant: "destructive",
      });
    }
  };

  const leads = useMemo(() => {
    const list: {
      id: number;
      fullName: string;
      course: string;
      country: string;
      time: string;
      status: "Message" | "Enrolled";
      whatsappNumber: string;
      assignee?: string;
      isEnrollment: boolean;
    }[] = [];

    if (dbContacts) {
      dbContacts.forEach((c) => {
        list.push({
          id: c.id,
          fullName: c.fullName,
          course: c.subject || "Contact Form",
          country: c.email || "—",
          time: new Date(c.createdAt).toLocaleDateString(),
          status: "Message",
          whatsappNumber: c.whatsappNumber || "",
          assignee: "—",
          isEnrollment: false,
        });
      });
    }

    if (dbEnrollments) {
      dbEnrollments.forEach((e) => {
        list.push({
          id: e.id,
          fullName: e.fullName,
          course: e.courseSlug.replace(/-/g, " "),
          country: e.country || e.city || "—",
          time: new Date(e.createdAt).toLocaleDateString(),
          status: "Enrolled",
          whatsappNumber: e.whatsappNumber,
          assignee: e.assignedTo || "Unassigned",
          isEnrollment: true,
        });
      });
    }

    return list;
  }, [dbContacts, dbEnrollments]);

  const handleLeadAction = (id: number, isEnrollment: boolean, action: "Assign" | "WhatsApp" | "Archive" | "Open") => {
    const target = leads.find((l) => l.id === id && l.isEnrollment === isEnrollment);
    if (!target) return;

    if (action === "Archive") {
      if (target.isEnrollment) {
        deleteEnrollmentMut.mutate(target.id);
      } else {
        deleteContactMut.mutate(target.id);
      }
    } else if (action === "WhatsApp" && target.whatsappNumber) {
      window.open(
        `https://wa.me/${target.whatsappNumber.replace(/\D/g, "")}?text=Assalamu%20Alaikum%20${encodeURIComponent(target.fullName)},%20this%20is%20Hareem%20Academy.`,
        "_blank",
      );
    } else if (action === "Assign") {
      handleAssignLead(target.id, target.isEnrollment);
    } else if (action === "Open") {
      toast({
        title: `${target.fullName}`,
        description: `${target.course} | Type: ${target.status}${target.whatsappNumber ? ` | WhatsApp: ${target.whatsappNumber}` : ""}`,
      });
    }
  };

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      const matchesSearch =
        l.fullName.toLowerCase().includes(leadsSearch.toLowerCase()) ||
        l.course.toLowerCase().includes(leadsSearch.toLowerCase()) ||
        l.country.toLowerCase().includes(leadsSearch.toLowerCase());
      const matchesStatus = leadsStatusFilter === "All" || l.status === leadsStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [leads, leadsSearch, leadsStatusFilter]);

  const paginatedLeads = useMemo(() => {
    const start = (leadsPage - 1) * 6;
    return filteredLeads.slice(start, start + 6);
  }, [filteredLeads, leadsPage]);

  const maxPages = Math.ceil(filteredLeads.length / 6) || 1;

  const kpiCards = [
    {
      key: "courses",
      title: "Courses",
      value: realData?.counts?.courses ?? 0,
      icon: BookOpen,
      href: "/admin/courses",
    },
    {
      key: "enrollments",
      title: "Enrollments",
      value: realData?.counts?.enrollments ?? 0,
      icon: Users,
      href: "/admin/enrollments",
    },
    {
      key: "contacts",
      title: "Messages",
      value: realData?.counts?.contacts ?? 0,
      icon: Mail,
      href: "/admin/contacts",
    },
    {
      key: "testimonials",
      title: "Testimonials",
      value: realData?.counts?.testimonials ?? 0,
      icon: Star,
      href: "/admin/testimonials",
    },
    {
      key: "faqs",
      title: "FAQs",
      value: realData?.counts?.faqs ?? 0,
      icon: HelpCircle,
      href: "/admin/faqs",
    },
  ];

  if (isRealLoading) {
    return (
      <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-8 space-y-8 animate-pulse text-[#0F4D36]">
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {Array(6)
            .fill(0)
            .map((_, i) => (
              <div key={i} className="bg-white border border-[#0F4D36]/5 p-5 rounded-xl space-y-3">
                <Skeleton className="h-4 w-16 bg-[#0F4D36]/10" />
                <Skeleton className="h-8 w-24 bg-[#0F4D36]/10" />
              </div>
            ))}
        </div>
        <div className="py-12 flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#0F4D36]" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-8 space-y-8">
      {/* SECTION 1 — LIVE DATABASE COUNTS */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {kpiCards.map((kpi) => (
          <button
            key={kpi.key}
            onClick={() => setLocation(kpi.href)}
            className="text-left bg-white p-5 rounded-xl border border-[#0F4D36]/10 hover:border-[#D6B25E]/60 shadow-xs hover:shadow-md transition-all cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F4D36]/60 group-hover:text-[#0F4D36]">
                {kpi.title}
              </span>
              <kpi.icon className="w-4 h-4 text-[#D6B25E]" />
            </div>
            <div className="mt-3 font-serif text-3xl font-bold text-[#0F4D36]">
              {kpi.value}
            </div>
          </button>
        ))}
      </div>

      {/* MAIN GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
        {/* LEFT/CENTER: REAL LEADS & ENROLLMENTS TABLE */}
        <div className="xl:col-span-3 space-y-8">
          <Card className="bg-white border border-[#0F4D36]/10 rounded-2xl shadow-sm flex flex-col justify-between">
            <CardHeader className="border-b border-[#0F4D36]/5 py-4 bg-[#FAF7F0]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <CardTitle className="font-serif text-base font-bold text-[#0F4D36]">
                  Recent Enrollments & Messages
                </CardTitle>
                <p className="text-[10px] text-muted-foreground">
                  Live submissions from enrollment and Contact Us forms.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-[#0F4D36]/40" />
                  <input
                    type="text"
                    placeholder="Filter leads..."
                    value={leadsSearch}
                    onChange={(e) => {
                      setLeadsSearch(e.target.value);
                      setLeadsPage(1);
                    }}
                    className="pl-8 pr-3 py-1.5 text-[10px] rounded-lg border border-[#0F4D36]/10 bg-white focus:outline-none text-[#0F4D36]"
                  />
                </div>

                <select
                  value={leadsStatusFilter}
                  onChange={(e) => {
                    setLeadsStatusFilter(e.target.value as any);
                    setLeadsPage(1);
                  }}
                  className="pl-2 pr-6 py-1.5 text-[10px] rounded-lg border border-[#0F4D36]/10 bg-white text-[#0F4D36]"
                >
                  <option value="All">All Types</option>
                  <option value="Message">Messages</option>
                  <option value="Enrolled">Enrollments</option>
                </select>
              </div>
            </CardHeader>

            <CardContent className="p-0 flex-1 flex flex-col justify-between">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="text-left text-[9px] uppercase tracking-wider text-muted-foreground border-b border-[#0F4D36]/5 bg-[#FAF7F0]/20">
                      <th className="px-5 py-3 font-semibold">Student</th>
                      <th className="px-5 py-3 font-semibold">Course / Source</th>
                      <th className="px-5 py-3 font-semibold">Assignee</th>
                      <th className="px-5 py-3 font-semibold">Type</th>
                      <th className="px-5 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0F4D36]/5">
                    {paginatedLeads.length > 0 ? (
                      paginatedLeads.map((lead) => (
                        <tr
                          key={`${lead.isEnrollment ? "enroll" : "lead"}-${lead.id}`}
                          className="hover:bg-[#FAF7F0]/20 transition-colors"
                        >
                          <td className="px-5 py-3">
                            <div className="font-bold text-[#0F4D36]">{lead.fullName}</div>
                            <div className="text-[9px] text-muted-foreground flex items-center gap-1 mt-0.5">
                              <span className="font-semibold uppercase tracking-wider">{lead.country}</span>
                              <span>•</span>
                              <span>{lead.time}</span>
                            </div>
                          </td>
                          <td className="px-5 py-3 text-[#0F4D36]/80 capitalize">{lead.course}</td>
                          <td className="px-5 py-3">
                            <span className="text-[10px] px-2 py-0.5 bg-[#FAF7F0] border border-[#0F4D36]/5 rounded text-[#0F4D36]/80 font-medium">
                              {lead.assignee || "Unassigned"}
                            </span>
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${lead.status === "Message"
                                ? "bg-blue-50 text-blue-700 border border-blue-100"
                                : "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                }`}
                            >
                              {lead.status}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleLeadAction(lead.id, lead.isEnrollment, "Open")}
                                className="p-1 rounded hover:bg-[#0F4D36]/5 text-[#0F4D36]/60 hover:text-[#0F4D36] cursor-pointer"
                                title="View Details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleLeadAction(lead.id, lead.isEnrollment, "Assign")}
                                className="p-1 rounded hover:bg-[#0F4D36]/5 text-[#0F4D36]/60 hover:text-[#0F4D36] cursor-pointer"
                                title="Cycle Assignee"
                              >
                                <Users className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleLeadAction(lead.id, lead.isEnrollment, "WhatsApp")}
                                className="p-1 rounded hover:bg-[#0F4D36]/5 text-[#0F4D36]/60 hover:text-emerald-700 cursor-pointer"
                                title="Chat on WhatsApp"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleLeadAction(lead.id, lead.isEnrollment, "Archive")}
                                className="p-1 rounded hover:bg-red-50 text-[#0F4D36]/60 hover:text-red-600 cursor-pointer"
                                title="Delete"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="px-5 py-10 text-center text-xs text-muted-foreground bg-[#FAF7F0]/10">
                          No enrollments or messages found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="px-5 py-3 border-t border-[#0F4D36]/5 flex items-center justify-between text-[10px] text-muted-foreground bg-[#FAF7F0]/10">
                <span>
                  Showing page {leadsPage} of {maxPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    disabled={leadsPage === 1}
                    onClick={() => setLeadsPage((p) => Math.max(1, p - 1))}
                    variant="outline"
                    className="h-7 text-[10px] px-2.5 py-0 border-[#0F4D36]/10"
                  >
                    Previous
                  </Button>
                  <Button
                    disabled={leadsPage === maxPages}
                    onClick={() => setLeadsPage((p) => Math.min(maxPages, p + 1))}
                    variant="outline"
                    className="h-7 text-[10px] px-2.5 py-0 border-[#0F4D36]/10"
                  >
                    Next
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* QUICK NAVIGATION */}
          <Card className="bg-white border border-[#0F4D36]/10 rounded-2xl shadow-sm">
            <CardHeader className="border-b border-[#0F4D36]/5 py-4 bg-[#FAF7F0]/40">
              <CardTitle className="font-serif text-base font-bold text-[#0F4D36]">Quick Navigation</CardTitle>
              <p className="text-[10px] text-muted-foreground">Jump directly to any management tool.</p>
            </CardHeader>
            <CardContent className="p-5">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                {[
                  { label: "Manage Media", icon: ImageIcon, href: "/admin/media" },
                  { label: "Create Course", icon: BookOpen, href: "/admin/courses/new" },
                  { label: "Testimonials", icon: Star, href: "/admin/testimonials" },
                  { label: "Form Fields", icon: FileText, href: "/admin/form-fields" },
                  { label: "Settings", icon: Settings, href: "/admin/settings" },
                ].map((act) => (
                  <button
                    key={act.href}
                    onClick={() => setLocation(act.href)}
                    className="p-3.5 bg-[#FAF7F0] border border-[#0F4D36]/10 rounded-xl text-center space-y-1.5 hover:border-[#D6B25E]/60 cursor-pointer transition-all group"
                  >
                    <act.icon className="w-5 h-5 text-[#D6B25E] mx-auto group-hover:scale-110 transition-transform" />
                    <div className="text-xs font-bold text-[#0F4D36]">{act.label}</div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT SIDEBAR: REAL TASK CHECKLIST (DB-PERSISTED) */}
        <div className="space-y-8">
          <Card className="bg-white border border-[#0F4D36]/10 rounded-2xl shadow-sm">
            <CardHeader className="border-b border-[#0F4D36]/5 py-4 bg-[#FAF7F0]/40 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="font-serif text-base font-bold text-[#0F4D36]">Task Checklist</CardTitle>
                <p className="text-[10px] text-muted-foreground">Saved in database.</p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-[#0F4D36]/5 text-[#0F4D36] rounded">
                {tasks.filter((t) => !t.checked).length} pending
              </span>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <form onSubmit={handleAddTask} className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Add operational task..."
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  className="flex-1 text-xs h-8 px-2.5 rounded-lg border border-[#0F4D36]/10 focus:outline-none focus:border-[#D6B25E]/50 focus:ring-1 focus:ring-[#D6B25E]/20"
                />
                <Button
                  type="submit"
                  size="sm"
                  className="h-8 px-3 bg-[#0F4D36] text-[#D6B25E] hover:bg-[#0F4D36]/90 border border-transparent"
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </form>

              {tasks.length === 0 ? (
                <div className="text-center py-4 text-xs text-muted-foreground">No tasks left! Add one above.</div>
              ) : (
                <div className="space-y-1">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => handleToggleTask(task.id)}
                      className="group flex items-center justify-between p-1.5 rounded-lg hover:bg-[#FAF7F0] cursor-pointer transition-colors"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <button
                          type="button"
                          className={`w-4.5 h-4.5 rounded border flex items-center justify-center shrink-0 mt-0.5 ${task.checked
                            ? "bg-[#0F4D36] border-[#0F4D36] text-white"
                            : "border-[#0F4D36]/20 bg-white"
                            }`}
                        >
                          {task.checked && <Check className="w-3 h-3" />}
                        </button>
                        <span
                          className={`text-xs text-[#0F4D36] truncate ${task.checked ? "line-through opacity-50" : "font-medium"
                            }`}
                        >
                          {task.text}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteTask(task.id, e)}
                        className="p-1 hover:bg-red-50 text-muted-foreground hover:text-red-600 rounded opacity-0 group-hover:opacity-100 transition-all shrink-0"
                        title="Delete Task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
