import { ReactNode, useEffect, useState, useRef } from "react";
import { Link, useLocation, useRoute } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/lib/adminApi";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  MessageSquare,
  Mail,
  Star,
  HelpCircle,
  LogOut,
  Loader2,
  ListChecks,
  Globe,
  Image as ImageIcon,
  Search,
  Bell,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Settings,
  User,
  Calendar,
  Sparkles,
  Link as LinkIcon,
  CheckCircle,
  FileText,
  Upload,
  MessageCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/courses", label: "Courses", icon: BookOpen },
  { href: "/admin/media", label: "Media Manager", icon: ImageIcon },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/enrollments", label: "Enrollments", icon: Users },
  { href: "/admin/form-fields", label: "Form Fields", icon: ListChecks },
  { href: "/admin/contacts", label: "Messages", icon: MessageSquare },
  { href: "/admin/testimonials", label: "Testimonials", icon: Star },
  { href: "/admin/faqs", label: "FAQs", icon: HelpCircle },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const [isLogin] = useRoute("/admin/login");
  const qc = useQueryClient();
  const { toast } = useToast();

  // Sidebar collapsible state
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return localStorage.getItem("admin_sidebar_collapsed") === "true";
  });

  // Mobile drawer state
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Keyboard shortcut listener for Sidebar collapse (Ctrl + \)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "\\") {
        e.preventDefault();
        setIsCollapsed((prev) => {
          const next = !prev;
          localStorage.setItem("admin_sidebar_collapsed", String(next));
          return next;
        });
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "me"],
    queryFn: () => adminApi.me(),
    retry: false,
    enabled: !isLogin,
  });

  const logoutMut = useMutation({
    mutationFn: () => adminApi.logout(),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["admin"] });
      setLocation("/admin/login");
    },
  });

  useEffect(() => {
    if (!isLoading && (!data || !data.isAdmin) && !isLogin) {
      setLocation("/admin/login");
    }
  }, [isLoading, data, isLogin, setLocation]);

  if (isLogin) {
    return <div className="min-h-screen bg-[#F7F3EA]">{children}</div>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7F3EA] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="font-serif text-sm tracking-wider text-primary/80">Verifying Credentials...</span>
      </div>
    );
  }

  if (!data?.isAdmin) {
    return null;
  }

  // Get current page header details
  const getHeaderDetails = () => {
    const matched = NAV.find((n) => n.exact ? location === n.href : location.startsWith(n.href));
    if (location === "/admin") {
      return {
        title: "Dashboard",
        subtitle: "Welcome back — here’s your academy overview.",
      };
    }
    if (location.startsWith("/admin/courses")) {
      return {
        title: "Course Catalog",
        subtitle: "Manage, update, and design Hareem Academy syllabus sheets.",
      };
    }
    if (location.startsWith("/admin/builder")) {
      return {
        title: "Page Builder",
        subtitle: "Visually design, edit, and publish SEO and campaign landing pages.",
      };
    }

    if (location.startsWith("/admin/media")) {
      return {
        title: "Media Manager",
        subtitle: "Upload and compress assets, graphics, and video content.",
      };
    }
    if (location.startsWith("/admin/settings")) {
      return {
        title: "Platform Control Center",
        subtitle: "Manage academy identity, branding, configurations, domains, and deployments.",
      };
    }
    return {
      title: matched ? matched.label : "Admin Control",
      subtitle: "Academy Operating System Control Center.",
    };
  };

  const header = getHeaderDetails();

  return (
    <div className="min-h-screen flex bg-[#F7F3EA] text-[#0F4D36] relative selection:bg-accent/30 overflow-x-hidden font-sans">
      {/* Background Subtle Geometric Pattern Overlay */}
      <div className="absolute inset-0 bg-arabesque-fade opacity-[0.015] pointer-events-none z-0" />

      {/* Left Sidebar - Desktop */}
      <aside
        className={`hidden md:flex flex-col bg-[#0F4D36] text-white border-r border-[#0F4D36]/10 relative z-20 transition-all duration-500 ease-in-out shadow-2xl ${isCollapsed ? "w-20" : "w-64"
          }`}
      >
        {/* Sidebar Header */}
        <div className={`px-6 py-6 border-b border-white/10 flex items-center justify-between overflow-hidden`}>
          {!isCollapsed ? (
            <Link href="/admin" className="block animate-in fade-in duration-300">
              <div className="font-serif text-xl tracking-wider text-[#D6B25E] font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[#D6B25E] animate-pulse" />
                <span>HAREEM</span>
              </div>
              <div className="text-[10px] uppercase tracking-widest text-[#D6B25E]/60 mt-0.5 font-sans font-medium">
                Academy Admin OS
              </div>
            </Link>
          ) : (
            <Link href="/admin" className="block mx-auto">
              <Sparkles className="w-6 h-6 text-[#D6B25E] animate-pulse" />
            </Link>
          )}

          {/* Toggle Button Inside Sidebar */}
          <button
            onClick={() => {
              setIsCollapsed(!isCollapsed);
              localStorage.setItem("admin_sidebar_collapsed", String(!isCollapsed));
            }}
            className="absolute -right-3 top-7 w-6 h-6 bg-[#D6B25E] text-[#0F4D36] border border-white/20 rounded-full flex items-center justify-center hover:bg-[#ECC565] shadow-lg transition-transform hover:scale-110 z-30"
            title="Toggle Sidebar (Ctrl + \)"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Sidebar Menu Items */}
        <nav className="flex-1 px-3 py-6 space-y-1.5 overflow-y-auto">
          {NAV.map((n) => {
            const active = n.exact ? location === n.href : location.startsWith(n.href);
            const Icon = n.icon;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`flex items-center gap-3.5 px-4 py-3 rounded-lg text-sm font-medium transition-all group relative ${active
                    ? "bg-[#D6B25E] text-[#0F4D36] shadow-md shadow-black/10 font-semibold"
                    : "text-[#FAF7F0]/85 hover:bg-white/10 hover:text-white"
                  }`}
              >
                <Icon className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 duration-300 ${active ? "text-[#0F4D36]" : "text-[#D6B25E]"}`} />
                {!isCollapsed && (
                  <span className="truncate transition-opacity duration-300">{n.label}</span>
                )}
                {isCollapsed && (
                  <div className="absolute left-full ml-3 px-2 py-1 bg-[#0F4D36] text-[#FAF7F0] text-xs rounded border border-white/10 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                    {n.label}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Bottom Operations */}
        <div className="p-4 border-t border-white/10 space-y-2">
          {!isCollapsed && (
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-[#FAF7F0]/80 hover:bg-white/5 hover:text-white transition-colors"
            >
              <LinkIcon className="w-4 h-4 text-[#D6B25E]" />
              <span>Visit Portal →</span>
            </Link>
          )}
          <Button
            variant="ghost"
            className="w-full justify-start gap-3.5 px-4 py-2.5 text-[#FAF7F0]/85 hover:bg-white/10 hover:text-white border-0 cursor-pointer"
            onClick={() => logoutMut.mutate()}
            disabled={logoutMut.isPending}
          >
            <LogOut className="w-4 h-4 text-[#D6B25E]" />
            {!isCollapsed && <span>Logout</span>}
          </Button>
        </div>
      </aside>

      {/* Mobile Menu Drawer Overlay */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="fixed inset-0 bg-black/60 z-30 md:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed inset-y-0 left-0 w-72 bg-[#0F4D36] text-white flex flex-col z-40 md:hidden border-r border-[#0F4D36]/20 shadow-2xl"
            >
              <div className="px-6 py-6 border-b border-white/10 flex items-center justify-between">
                <div>
                  <div className="font-serif text-xl tracking-wider text-[#D6B25E] font-bold flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#D6B25E] animate-pulse" />
                    <span>HAREEM</span>
                  </div>
                  <div className="text-[10px] uppercase tracking-widest text-[#D6B25E]/60 mt-0.5">
                    Academy Admin Panel
                  </div>
                </div>
                <button
                  onClick={() => setIsMobileOpen(false)}
                  className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/10 text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
                {NAV.map((n) => {
                  const active = n.exact ? location === n.href : location.startsWith(n.href);
                  const Icon = n.icon;
                  return (
                    <Link
                      key={n.href}
                      href={n.href}
                      onClick={() => setIsMobileOpen(false)}
                      className={`flex items-center gap-3.5 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${active
                          ? "bg-[#D6B25E] text-[#0F4D36] shadow-lg font-semibold"
                          : "text-[#FAF7F0]/85 hover:bg-white/10"
                        }`}
                    >
                      <Icon className="w-4 h-4 text-[#D6B25E]" />
                      <span>{n.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-white/10 space-y-2">
                <Link
                  href="/"
                  target="_blank"
                  className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-[#FAF7F0]/80 hover:bg-white/5"
                >
                  <LinkIcon className="w-4 h-4 text-[#D6B25E]" />
                  <span>Visit Portal →</span>
                </Link>
                <Button
                  variant="ghost"
                  className="w-full justify-start gap-3.5 px-4 py-2.5 text-[#FAF7F0]/80 hover:bg-white/10"
                  onClick={() => logoutMut.mutate()}
                  disabled={logoutMut.isPending}
                >
                  <LogOut className="w-4 h-4 text-[#D6B25E]" />
                  <span>Logout</span>
                </Button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Container */}
      <div className="flex-1 flex flex-col min-w-0 z-10">
        {["/admin/faqs", "/admin/testimonials", "/admin/contacts", "/admin/form-fields", "/admin/enrollments"].some((p) =>
          location.startsWith(p),
        ) ? (
          <div className="md:hidden px-4 pt-4">
            <button
              onClick={() => setIsMobileOpen(true)}
              className="p-2 rounded-lg hover:bg-[#0F4D36]/5 border border-[#0F4D36]/10 text-[#0F4D36]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        ) : (
        /* Global Header (Top) */
        <header className="sticky top-0 bg-[#F7F3EA]/90 backdrop-blur-md border-b border-[#0F4D36]/10 px-4 md:px-8 py-4 flex items-center justify-between z-10 gap-4">
          <div className="flex items-center gap-4">
            {/* Mobile Burger Menu Button */}
            <button
              onClick={() => setIsMobileOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-[#0F4D36]/5 border border-[#0F4D36]/10 text-[#0F4D36]"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Dynamic Page Header Title & Subtitle */}
            <div className="hidden sm:block">
              <h1 className="font-serif text-2xl text-[#0F4D36] font-bold leading-tight">
                {header.title}
              </h1>
              <p className="text-xs text-[#0F4D36]/65 mt-0.5 font-medium">
                {header.subtitle}
              </p>
            </div>
          </div>

          {/* Right Header Navigation Panel */}
          <div className="flex items-center gap-3">
            {/* Quick Create Button Dropdown (navigates to real pages) */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className="rounded-full bg-[#0F4D36] hover:bg-[#0F4D36]/90 text-white gap-1.5 px-4 text-xs font-semibold h-9 shadow-md cursor-pointer border border-[#D6B25E]/20">
                  <Plus className="w-4 h-4" />
                  <span>Quick Create</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-white border border-[#0F4D36]/15 rounded-xl shadow-xl z-50 p-1">
                <DropdownMenuItem
                  onClick={() => setLocation("/admin/media")}
                  className="rounded-lg text-xs hover:bg-[#FAF7F0] focus:bg-[#FAF7F0] text-[#0F4D36] p-2 flex items-center gap-2 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-[#D6B25E]" />
                  <span>Upload Media</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setLocation("/admin/courses/new")}
                  className="rounded-lg text-xs hover:bg-[#FAF7F0] focus:bg-[#FAF7F0] text-[#0F4D36] p-2 flex items-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#D6B25E]" />
                  <span>Create Course</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setLocation("/admin/testimonials")}
                  className="rounded-lg text-xs hover:bg-[#FAF7F0] focus:bg-[#FAF7F0] text-[#0F4D36] p-2 flex items-center gap-2 cursor-pointer"
                >
                  <Star className="w-3.5 h-3.5 text-[#D6B25E]" />
                  <span>Add Testimonial</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setLocation("/admin/faqs")}
                  className="rounded-lg text-xs hover:bg-[#FAF7F0] focus:bg-[#FAF7F0] text-[#0F4D36] p-2 flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-[#D6B25E]" />
                  <span>Add FAQ</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* 5. Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="w-9 h-9 rounded-full bg-[#0F4D36] text-white border border-[#D6B25E] font-serif text-sm font-bold flex items-center justify-center hover:scale-105 transition-transform shadow-md cursor-pointer">
                  HA
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-white border border-[#0F4D36]/15 rounded-xl shadow-xl z-50 p-1">
                <DropdownMenuLabel className="font-serif text-[#0F4D36] px-3 py-2">
                  <div className="font-bold">Administrator</div>
                  <div className="text-[10px] text-muted-foreground">admin@hareemacademy.com</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => setLocation("/admin/settings")}
                  className="rounded-lg text-xs hover:bg-[#FAF7F0] focus:bg-[#FAF7F0] text-[#0F4D36] p-2.5 flex items-center gap-2 cursor-pointer"
                >
                  <Settings className="w-4.5 h-4.5 text-[#D6B25E]" />
                  <span>System Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setLocation("/admin/form-fields")}
                  className="rounded-lg text-xs hover:bg-[#FAF7F0] focus:bg-[#FAF7F0] text-[#0F4D36] p-2.5 flex items-center gap-2 cursor-pointer"
                >
                  <User className="w-4.5 h-4.5 text-[#D6B25E]" />
                  <span>Manage Access & Forms</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => logoutMut.mutate()}
                  className="rounded-lg text-xs text-red-600 hover:bg-red-50 focus:bg-red-50 p-2.5 flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-4.5 h-4.5" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        )}

        {/* Page Content Shell Wrapper */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

