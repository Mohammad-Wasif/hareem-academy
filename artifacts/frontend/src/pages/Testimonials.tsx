import { useListTestimonials } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/SEO";
import { motion, type Variants } from "framer-motion";
import { Star, Quote, Sparkles, ArrowRight, MapPin } from "lucide-react";
import { useWhatsApp } from "@/hooks/use-whatsapp";
import { FaWhatsapp } from "react-icons/fa";

const staggerContainer: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
    },
  },
};

export default function Testimonials() {
  const { data: testimonials = [], isLoading } = useListTestimonials();
  const { whatsappUrl } = useWhatsApp();

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://hareemacademy.com"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Testimonials",
        "item": "https://hareemacademy.com/testimonials"
      }
    ]
  };

  const reviewSchemas = testimonials.map((testimonial) => ({
    "@context": "https://schema.org",
    "@type": "Review",
    "itemReviewed": {
      "@type": "Course",
      "name": testimonial.course || "Quran & Arabic Classes",
      "provider": {
        "@type": "Organization",
        "name": "Hareem Academy"
      }
    },
    "reviewRating": {
      "@type": "Rating",
      "ratingValue": testimonial.rating || 5,
      "bestRating": 5
    },
    "author": {
      "@type": "Person",
      "name": testimonial.studentName
    },
    "reviewBody": testimonial.quote
  }));

  function getCleanCourseName(course?: string) {
    if (!course) return course;
    const lower = course.toLowerCase();
    if (lower.includes("urdu")) return "Urdu Essentials";
    if (lower.includes("intermediate") || lower.includes("advanced") || lower.includes("level 2")) return "Intermediate Arabic";
    if (lower.includes("arabic") || lower.includes("quran") || lower.includes("foundations") || lower.includes("basic") || lower.includes("level 1")) return "Arabic Foundations";
    return course;
  }

  const aggregateRatingSchema =
    testimonials.length > 0
      ? {
        "@context": "https://schema.org",
        "@type": "EducationalOrganization",
        "name": "Hareem Academy",
        "url": "https://hareemacademy.com",
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "4.9",
          "reviewCount": String(testimonials.length),
          "bestRating": "5",
          "worstRating": "1"
        }
      }
      : null;

  return (
    <div className="min-h-screen bg-[#f7f9fb] text-[#191c1e] font-sans antialiased selection:bg-[#064e3b] selection:text-[#80bea6] pt-6 pb-4 md:pb-6">
      <SEO
        title="Student Reviews & Stories"
        description="Discover real stories and experiences from sisters around the world who have transformed their Arabic and Quranic studies at Hareem Academy."
        keywords={[
          "hareem academy reviews",
          "student testimonials arabic classes",
          "sister reviews online quran academy",
          "urdu class reviews",
          "female teacher feedback",
          "hareem academy student results"
        ]}
        schema={[
          breadcrumbSchema,
          ...(aggregateRatingSchema ? [aggregateRatingSchema] : []),
          ...reviewSchemas,
        ]}
      />

      <style>{`
        .bg-pattern {
          background-image: radial-gradient(rgba(0, 53, 39, 0.05) 1px, transparent 1px);
          background-size: 24px 24px;
        }
      `}</style>

      <main className="pt-4 md:pt-6 pb-4">
        {/* Hero Section */}
        <section className="px-4 md:px-12 max-w-[1280px] mx-auto mb-8 md:mb-10 relative">
          <div className="absolute inset-0 bg-pattern opacity-50 pointer-events-none -z-10" />
          <div className="max-w-3xl mx-auto text-center space-y-2">
            <span className="inline-block text-[11px] font-bold tracking-widest uppercase text-[#003527] bg-[#003527]/5 px-3 py-0.5 rounded-full border border-[#003527]/10 font-sans">
              Testimonials
            </span>
            <h1 className="font-serif font-bold text-xl sm:text-2xl md:text-3xl text-[#003527] tracking-tight leading-tight">
              Our Community Stories
            </h1>
            <p className="font-sans text-xs md:text-xs text-[#404944] max-w-xl mx-auto leading-relaxed">
              Discover the transformative academic journeys and personal growth of women who have found their intellectual home at Hareem Academy.
            </p>
          </div>
        </section>

        {/* Compact Testimonials Bento Grid */}
        <section className="px-4 md:px-12 max-w-[1280px] mx-auto mb-8 md:mb-10">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <Skeleton className="md:col-span-8 h-48 rounded-xl" />
              <Skeleton className="md:col-span-4 h-48 rounded-xl" />
              <Skeleton className="md:col-span-4 h-48 rounded-xl" />
              <Skeleton className="md:col-span-8 h-48 rounded-xl" />
            </div>
          ) : testimonials.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 border border-gray-200/80 text-center text-sm text-[#404944]">
              Student testimonials will appear here soon.
            </div>
          ) : (
            <motion.div
              className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch"
              variants={staggerContainer}
              initial="hidden"
              animate="show"
            >
              {testimonials.map((t, idx) => {
                const mod = idx % 4;
                const isWide = mod === 0 || mod === 3;
                const isDark = mod === 2;
                const rating = t.rating || 5;

                return (
                  <motion.div
                    key={t.id || idx}
                    variants={fadeUp}
                    className={`${isWide ? "md:col-span-8 p-5 md:p-6" : "md:col-span-4 p-5"} ${isDark
                        ? "bg-[#003527] text-white shadow-[0_4px_20px_rgba(0,53,39,0.08)]"
                        : "bg-white border border-gray-200/80 shadow-[0_4px_20px_rgba(0,53,39,0.04)] hover:shadow-[0_8px_25px_rgba(0,53,39,0.07)]"
                      } rounded-xl transition-transform duration-300 hover:-translate-y-1 relative overflow-hidden flex flex-col justify-between`}
                  >
                    {mod === 0 && (
                      <div className="absolute top-0 right-0 w-20 h-20 bg-[#003527]/5 rounded-bl-full pointer-events-none" />
                    )}
                    <div className="relative z-10">
                      {isDark ? (
                        <div className="flex gap-1 text-[#cca72f] mb-2.5">
                          {[...Array(rating)].map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-[#cca72f]" />
                          ))}
                        </div>
                      ) : (
                        <Quote
                          className={`${isWide ? "w-6 h-6 text-[#cca72f] mb-3" : "w-5 h-5 text-[#003527] mb-2.5"} opacity-40`}
                        />
                      )}
                      <p
                        className={`${isWide
                            ? `font-serif font-semibold text-xs sm:text-sm md:text-base ${isDark ? "text-white" : "text-[#003527]"} mb-4`
                            : `font-sans text-xs ${isDark ? "text-white" : "text-[#191c1e]"} mb-3`
                          } leading-relaxed`}
                      >
                        "{t.quote}"
                      </p>
                    </div>
                    <div className={`relative z-10 pt-2.5 border-t ${isDark ? "border-white/10" : "border-gray-100"}`}>
                      <div
                        className={`font-sans font-bold text-xs flex items-center gap-1.5 flex-wrap ${isDark ? "text-white" : "text-[#191c1e]"
                          }`}
                      >
                        <span>{t.studentName}</span>
                        {t.location && (
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-normal px-1.5 py-0.5 rounded-md ${isDark ? "text-[#62fae3] bg-[#62fae3]/15" : "text-[#007165] bg-[#007165]/10"
                              }`}
                          >
                            <MapPin className="w-2.5 h-2.5" />
                            {t.location}
                          </span>
                        )}
                      </div>
                      {t.course && (
                        <div
                          className={`font-sans text-[10px] md:text-[11px] mt-0.5 ${isDark ? "text-[#80bea6]" : "text-[#404944]"
                            }`}
                        >
                          {getCleanCourseName(t.course)}
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </section>

        {/* CTA Section */}
        <section className="px-4 md:px-12 max-w-[1280px] mx-auto text-center mt-6 md:mt-8">
          <div className="bg-[#f2f4f6] rounded-2xl p-5 md:p-7 border border-gray-200 flex flex-col items-center max-w-3xl mx-auto shadow-xs">
            <Sparkles className="w-6 h-6 text-[#003527] mb-2" />
            <h2 className="font-serif font-bold text-lg md:text-xl text-[#003527] mb-1">
              Your story could be next.
            </h2>
            <p className="font-sans text-xs text-[#404944] mb-4 max-w-md leading-relaxed">
              Book a free trial and experience the difference for yourself.
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#003527] text-white font-sans font-bold text-xs px-5 py-3 rounded-xl hover:-translate-y-0.5 transition-all shadow-md cursor-pointer"
            >
              <span>Book Your Free Trial</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
