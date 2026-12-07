import { useState } from "react";
import { Link, useParams } from "wouter";
import {
  useGetCourse,
  getGetCourseQueryKey,
} from "@workspace/api-client-react";
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  GraduationCap,
  HelpCircle,
  Lock,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { SEO } from "@/components/SEO";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import EnrollmentModal from "@/components/EnrollmentModal";
import PremiumImage from "@/components/PremiumImage";
import {
  AdditionalSidebarCards,
  AdmissionsSupportCard,
  EligibilityFormatCard,
  FeeStructureCard,
} from "@/components/course/FeeStructureSidebar";
import { useWhatsApp } from "@/hooks/use-whatsapp";
import { useToast } from "@/hooks/use-toast";
import {
  RegionKey,
  buildCourseCode,
  buildCourseWhatsAppUrl,
  formatMonthlyPrice,
  getRegionalOption,
} from "@/lib/coursePricing";
import NotFound from "./not-found";

export default function CourseDetail() {
  const params = useParams();
  const slug = params.slug || "";
  const { whatsappUrl } = useWhatsApp();
  const { toast } = useToast();
  const [region, setRegion] = useState<RegionKey>("india");

  const {
    data: course,
    isLoading,
    isError,
  } = useGetCourse(slug, {
    query: {
      enabled: !!slug,
      queryKey: getGetCourseQueryKey(slug),
    },
  });

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-64 w-full rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-8 h-96 rounded-2xl" />
          <Skeleton className="lg:col-span-4 h-96 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !course) return <NotFound />;

  const isUrdu =
    course.language?.toLowerCase() === "urdu" ||
    course.slug?.toLowerCase().includes("urdu");
  const isIntermediate =
    course.slug?.toLowerCase().includes("intermediate") ||
    course.level?.toLowerCase().includes("intermediate");
  const isClosed =
    (course as { enrollmentStatus?: string }).enrollmentStatus === "closed";

  const courseAssetKey = isUrdu
    ? "course_urdu"
    : isIntermediate
      ? "course_arabic_intermediate"
      : "course_arabic";
  const courseFallback = isUrdu ? "/course-urdu.webp" : "/course-arabic.webp";
  const courseImage = `https://hareemacademy.com${courseFallback}`;
  const courseCode = buildCourseCode(course);

  const selectedOption = getRegionalOption(region);
  const monthlyPrice = formatMonthlyPrice(region, course.feeMonthly);
  const courseWhatsappUrl = buildCourseWhatsAppUrl(
    whatsappUrl,
    course.title,
    selectedOption.label,
    monthlyPrice.currencyCode,
  );

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${course.title} | Hareem Academy`,
          text: course.summary,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or share unsupported; fall back to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast({
        title: "Course link copied",
        description: "You can now share this course page.",
      });
    } catch {
      toast({
        title: "Share link",
        description: shareUrl,
      });
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://hareemacademy.com",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Courses",
        item: "https://hareemacademy.com/courses",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: course.title,
        item: `https://hareemacademy.com/courses/${course.slug}`,
      },
    ],
  };

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.summary,
    provider: {
      "@type": "Organization",
      name: "Hareem Academy",
      sameAs: "https://hareemacademy.com",
    },
    educationalLevel: course.level,
    timeRequired: `P${course.durationMonths}M`,
    offers: {
      "@type": "Offer",
      price: String(course.feeMonthly || 1000),
      priceCurrency: course.currency || "INR",
      category: "Education",
      availability: isClosed
        ? "https://schema.org/SoldOut"
        : "https://schema.org/InStock",
      url: `https://hareemacademy.com/courses/${course.slug}`,
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Online",
      courseWorkload: course.timings,
      instructor: {
        "@type": "Person",
        name: "Qualified Female Educator",
        jobTitle: "Language Instructor",
      },
    },
  };

  const courseKeywords = isUrdu
    ? [
      course.title,
      "learn urdu online",
      "urdu classes for sisters",
      "urdu course for beginners",
      "female urdu teacher online",
      "hareem academy",
    ]
    : [
      course.title,
      "learn arabic online",
      "arabic classes for sisters",
      "female arabic tutor online",
      "quranic arabic classes",
      "hareem academy",
    ];

  const highlights = Array.isArray(course.highlights) ? course.highlights : [];

  return (
    <div className="w-full bg-[#f7f9fb] text-[#191c1e] font-sans antialiased pb-20 lg:pb-0">
      <SEO
        title={`${course.title} | Hareem Academy`}
        description={course.summary}
        keywords={courseKeywords}
        imageUrl={courseImage}
        url={`https://hareemacademy.com/courses/${course.slug}`}
        schema={[breadcrumbSchema, courseSchema]}
      />

      {/* A. Breadcrumb Navigation */}
      <section className="w-full px-4 sm:px-6 lg:px-8 pt-6 pb-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-[#5c6660] font-medium overflow-x-auto whitespace-nowrap py-1"
          >
            <Link href="/" className="hover:text-[#003527] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#8a948e] shrink-0" />
            <Link
              href="/courses"
              className="hover:text-[#003527] transition-colors"
            >
              Courses
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-[#8a948e] shrink-0" />
            <span className="text-[#003527] font-semibold truncate max-w-[200px] sm:max-w-xs">
              {course.title}
            </span>
          </nav>

          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#003527] hover:text-[#006b5f] bg-white border border-[#e6e8ea] px-3 py-1.5 rounded-full shadow-2xs transition-colors shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Go Back to Courses
          </Link>
        </div>
      </section>

      {/* B. Course Hero Section */}
      <section className="w-full px-4 sm:px-6 lg:px-8 pb-6">
        <div className="max-w-6xl mx-auto bg-white rounded-2xl border border-[#e6e8ea] shadow-[0_8px_30px_rgba(0,53,39,0.05)] p-5 sm:p-7 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-4">
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#003527]/10 text-[#003527] text-[11px] font-semibold">
                  {course.language}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#f2f4f6] text-[#404944] border border-[#e6e8ea] text-[11px] font-medium">
                  <GraduationCap className="w-3 h-3 text-[#006b5f]" />
                  {course.level}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#f2f4f6] text-[#404944] border border-[#e6e8ea] text-[11px] font-medium">
                  <Clock className="w-3 h-3 text-[#006b5f]" />
                  {course.durationMonths} Months
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${isClosed
                    ? "bg-rose-50 text-rose-700 border border-rose-200"
                    : "bg-emerald-50 text-[#003527] border border-emerald-200"
                    }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${isClosed ? "bg-rose-500" : "bg-emerald-600"
                      }`}
                  />
                  {isClosed ? "Admissions Closed" : "Admissions Open"}
                </span>
              </div>

              {/* Title & Overview */}
              <div className="space-y-2.5">
                <h1 className="font-serif text-xl sm:text-2xl lg:text-3xl font-bold text-[#003527] tracking-tight leading-snug">
                  {course.title}
                </h1>
                <p className="text-xs sm:text-sm text-[#404944] leading-relaxed max-w-2xl">
                  {course.summary}
                </p>
              </div>

              {/* Share */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5c6660] hover:text-[#003527] transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Share Course
                </button>
              </div>
            </div>

            {/* Right Column: Course Image */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-[#e6e8ea] bg-[#f2f4f6] aspect-[16/10] shadow-xs">
                <PremiumImage
                  assetKey={courseAssetKey}
                  fallback={courseFallback}
                  alt={course.title}
                  className="w-full h-full object-cover"
                  widthClass="w-full"
                  heightClass="h-full"
                  width={640}
                  fetchPriority="high"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. Main Two-Column Content & Sticky Sidebar */}
      <section className="w-full px-4 sm:px-6 lg:px-8 pb-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column (60–65% -> 8/12 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Section 1: Course Overview */}
            <div className="bg-white rounded-2xl border border-[#e6e8ea] p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[#f0f2f4] pb-3">
                <h2 className="font-serif text-base sm:text-lg font-bold text-[#003527] uppercase tracking-wide flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-[#006b5f]" />
                  Course Overview
                </h2>
                <span className="text-[11px] font-mono text-[#5c6660] bg-[#f7f9fb] px-2.5 py-0.5 rounded-md border border-[#e6e8ea]">
                  {courseCode}
                </span>
              </div>

              <p className="text-xs sm:text-[13px] text-[#404944] leading-relaxed">
                {course.summary}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-[#f7f9fb] border border-[#e6e8ea]">
                  <span className="block text-[10px] uppercase tracking-wider text-[#5c6660] font-semibold">
                    Academy
                  </span>
                  <span className="text-xs font-semibold text-[#191c1e]">
                    Hareem Academy (Sisters Only)
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f9fb] border border-[#e6e8ea]">
                  <span className="block text-[10px] uppercase tracking-wider text-[#5c6660] font-semibold">
                    Class Schedule &amp; Timing
                  </span>
                  <span className="text-xs font-semibold text-[#191c1e]">
                    {course.timings}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f9fb] border border-[#e6e8ea]">
                  <span className="block text-[10px] uppercase tracking-wider text-[#5c6660] font-semibold">
                    Classroom Platform
                  </span>
                  <span className="text-xs font-semibold text-[#191c1e]">
                    {course.platform}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#f7f9fb] border border-[#e6e8ea]">
                  <span className="block text-[10px] uppercase tracking-wider text-[#5c6660] font-semibold">
                    Next Batch
                  </span>
                  <span className="text-xs font-semibold text-[#003527]">
                    {course.startDate || "Enrolling for upcoming cohort"}
                  </span>
                </div>
              </div>
            </div>

            {/* Section 2: What You Will Learn */}
            {highlights.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#e6e8ea] p-5 sm:p-6 shadow-2xs space-y-4">
                <h2 className="font-serif text-base sm:text-lg font-bold text-[#003527] uppercase tracking-wide border-b border-[#f0f2f4] pb-3 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#006b5f]" />
                  What You Will Learn
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {highlights.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-[#f7f9fb] border border-[#e6e8ea]/80"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#006b5f] shrink-0 mt-0.5" />
                      <span className="text-xs text-[#191c1e] leading-relaxed">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Mobile: Eligibility & Format (after What You Will Learn) */}
            <div className="lg:hidden">
              <EligibilityFormatCard course={course} />
            </div>

            {/* Section 4: How Classes Work */}
            <div className="bg-white rounded-2xl border border-[#e6e8ea] p-5 sm:p-6 shadow-2xs space-y-4">
              <h2 className="font-serif text-base sm:text-lg font-bold text-[#003527] uppercase tracking-wide border-b border-[#f0f2f4] pb-3 flex items-center gap-2">
                <Video className="w-4 h-4 text-[#006b5f]" />
                How Classes Work
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-3.5 rounded-xl bg-[#f7f9fb] border border-[#e6e8ea] space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#003527]">
                    <Video className="w-4 h-4 text-[#006b5f]" />
                    Live Online Classes
                  </div>
                  <p className="text-xs text-[#404944] leading-relaxed">
                    All sessions are taught live ({course.platform}) with
                    real-time explanation, recitation, and Q&amp;A.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#f7f9fb] border border-[#e6e8ea] space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#003527]">
                    <Users className="w-4 h-4 text-[#006b5f]" />
                    Interactive Teacher Guidance
                  </div>
                  <p className="text-xs text-[#404944] leading-relaxed">
                    Learn in a dedicated sisters-only cohort with qualified
                    female educators and direct pronunciation feedback.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#f7f9fb] border border-[#e6e8ea] space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#003527]">
                    <BookOpen className="w-4 h-4 text-[#006b5f]" />
                    Structured Materials &amp; Practice
                  </div>
                  <p className="text-xs text-[#404944] leading-relaxed">
                    Guided lesson exercises and practice tasks help reinforce
                    reading, grammar, and vocabulary every week.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#f7f9fb] border border-[#e6e8ea] space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#003527]">
                    <Lock className="w-4 h-4 text-[#735c00]" />
                    Live Attendance &amp; Privacy Policy
                  </div>
                  <p className="text-xs text-[#404944] leading-relaxed">
                    To protect student privacy and encourage live
                    participation, Hareem Academy does not provide class
                    recordings.
                  </p>
                </div>
              </div>
            </div>

            {/* Mobile: Fee Structure & Admissions Support (after How Classes Work) */}
            <div className="lg:hidden space-y-6">
              <FeeStructureCard
                course={course}
                region={region}
                onRegionChange={setRegion}
                whatsappUrl={whatsappUrl}
              />
              <AdmissionsSupportCard whatsappUrl={courseWhatsappUrl} />
            </div>
          </div>

          {/* Right Sticky Sidebar (Desktop) */}
          <aside className="hidden lg:block lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <FeeStructureCard
              course={course}
              region={region}
              onRegionChange={setRegion}
              whatsappUrl={whatsappUrl}
            />
            <AdditionalSidebarCards
              course={course}
              whatsappUrl={courseWhatsappUrl}
            />
          </aside>
        </div>
      </section>

      {/* Full-Width Frequently Asked Questions (Desktop full width, Mobile last) */}
      <section className="w-full px-4 sm:px-6 lg:px-8 pb-10">
        <div className="max-w-6xl mx-auto bg-white rounded-2xl border border-[#e6e8ea] p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center gap-2 border-b border-[#f0f2f4] pb-3">
            <HelpCircle className="w-4 h-4 text-[#006b5f]" />
            <h2 className="font-serif text-base sm:text-lg font-bold text-[#003527] uppercase tracking-wide">
              Frequently Asked Questions
            </h2>
          </div>

          <Accordion type="single" collapsible className="space-y-2">
            {[
              {
                id: 1,
                question: "Who can enroll in this course?",
                answer: `This course is designed for girls and women who want to learn and improve their ${isUrdu ? "Urdu" : "Arabic"} skills, whether they are complete beginners or have prior knowledge.`,
              },
              {
                id: 2,
                question: "Do I need any prior knowledge to join?",
                answer:
                  "No. Beginners are welcome. Our courses follow a structured learning approach, starting with the fundamentals and progressing step by step.",
              },
              {
                id: 3,
                question: "Are classes live or pre-recorded?",
                answer:
                  "All classes are conducted live online, allowing students to interact directly with their teachers and ask questions during lessons. Classes are not recorded.",
              },
              {
                id: 4,
                question: "How can I enrol in the course?",
                answer:
                  "You can book a free trial class through our website. Our team will guide you through the course details, available batches and admission process.",
              },
              {
                id: 5,
                question: "Can I join from outside India?",
                answer:
                  "Absolutely! We have students from the UAE & UK. Classes are on Zoom, so you can join from anywhere in the world.",
              },
            ].map((faq) => (
              <AccordionItem
                key={faq.id}
                value={`faq-${faq.id}`}
                className="rounded-xl border border-[#e6e8ea] bg-[#f7f9fb] px-4"
              >
                <AccordionTrigger className="py-3 hover:no-underline text-left font-serif font-semibold text-xs sm:text-sm text-[#003527]">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="pb-3 pt-1 text-xs text-[#404944] leading-relaxed">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Final Admission CTA */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-12 bg-[#003527] text-white">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#ffe088] text-[11px] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            Sisters-Only Online Academy
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold">
            Ready to Begin {course.title}?
          </h2>
          <p className="text-xs sm:text-sm text-[#cde6dc] max-w-xl mx-auto leading-relaxed">
            Reserve your seat in the upcoming live cohort or book a free trial
            class to experience our teaching approach first.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            {!isClosed && (
              <EnrollmentModal mode="trial" defaultCourseSlug={course.slug}>
                <Button className="w-full sm:w-auto h-11 px-7 rounded-xl bg-[#ffe088] hover:bg-[#e9c349] text-[#241a00] font-sans text-xs font-bold cursor-pointer">
                  Book Free Trial
                </Button>
              </EnrollmentModal>
            )}
            <a
              href={courseWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto h-11 px-6 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/25 font-sans text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <FaWhatsapp className="w-4 h-4" />
              Enquire on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Mobile Sticky Bottom Admission CTA */}
      {!isClosed && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#e6e8ea] px-4 py-2.5 flex items-center justify-between gap-3 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
          <div className="min-w-0">
            <span className="block text-[10px] text-[#5c6660] truncate">
              {selectedOption.label} Monthly Fee
            </span>
            <span className="font-serif text-base font-bold text-[#003527]">
              {monthlyPrice.formatted}
              <span className="font-sans text-[10px] font-normal text-[#5c6660]">
                /mo
              </span>
            </span>
          </div>
          <EnrollmentModal mode="trial" defaultCourseSlug={course.slug}>
            <Button className="h-10 px-5 rounded-xl bg-[#003527] hover:bg-[#064e3b] text-white text-xs font-semibold shrink-0 cursor-pointer">
              Book Free Trial
            </Button>
          </EnrollmentModal>
        </div>
      )}
    </div>
  );
}
