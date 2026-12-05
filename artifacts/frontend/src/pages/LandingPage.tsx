import React, { useState, useEffect } from "react";
import { useParams, Link } from "wouter";
import { SEO } from "@/components/SEO";
import { adminApi } from "@/lib/adminApi";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import EnrollmentModal from "@/components/EnrollmentModal";
import { useWhatsApp } from "@/hooks/use-whatsapp";
import NotFound from "./not-found";
import {
  CheckCircle2,
  BookOpen,
  Heart,
  Sparkles,
  HelpCircle,
  MessageSquare,
  ArrowRight,
  Star,
  Quote,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function LandingPage() {
  const params = useParams();
  const slug = params.slug || "";
  const { whatsappUrl } = useWhatsApp();

  const [page, setPage] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setIsLoading(true);
    setIsError(false);

    adminApi
      .getLandingPage(slug)
      .then((data) => {
        if (!data || !data.slug) {
          setIsError(true);
        } else {
          setPage(data);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch landing page:", err);
        setIsError(true);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [slug]);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-24 space-y-6 max-w-4xl font-sans">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-64 w-full rounded-3xl" />
      </div>
    );
  }

  if (isError || !page) {
    return <NotFound />;
  }

  const config = page.config || {};
  const title = page.title || config.heroTitle || "Course Program | Hareem Academy";
  const metaDescription =
    page.metaDescription ||
    config.heroSubtitle ||
    "Join live, interactive Islamic & Language classes taught exclusively by qualified female teachers at Hareem Academy.";

  const heroTitle = config.heroTitle || page.title;
  const heroSubtitle = config.heroSubtitle;
  const benefits = Array.isArray(config.benefits) ? config.benefits : [];
  const curriculum = Array.isArray(config.curriculum) ? config.curriculum : [];
  const faqs = Array.isArray(config.faqs) ? config.faqs : [];
  const testimonials = Array.isArray(config.testimonials) ? config.testimonials : [];

  return (
    <>
      <SEO
        title={title}
        description={metaDescription}
        url={`https://hareemacademy.com/p/${slug}`}
        canonicalUrl={`https://hareemacademy.com/p/${slug}`}
      />

      <div className="min-h-screen bg-[#fbf9f4] font-sans text-gray-900">
        {/* 1. HERO SECTION */}
        <section className="relative bg-[#003527] text-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="max-w-4xl mx-auto text-center space-y-6 relative z-10">
            <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#003527] bg-[#ffe088] px-3.5 py-1.5 rounded-full">
              Sisters-Only Program
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white">
              {heroTitle}
            </h1>
            {heroSubtitle && (
              <p className="text-sm sm:text-base md:text-lg text-[#d0e5d8] max-w-2xl mx-auto leading-relaxed">
                {heroSubtitle}
              </p>
            )}

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                onClick={() => setIsEnrollModalOpen(true)}
                className="w-full sm:w-auto bg-[#ffe088] text-[#003527] hover:bg-[#e9c349] font-bold text-sm sm:text-base px-8 py-3 rounded-full shadow-lg transition-transform hover:scale-105"
              >
                Enroll in Program <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto"
              >
                <Button
                  variant="outline"
                  className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10 font-semibold text-sm sm:text-base px-6 py-3 rounded-full"
                >
                  <FaWhatsapp className="w-4 h-4 mr-2 text-[#ffe088]" /> Ask on WhatsApp
                </Button>
              </a>
            </div>
          </div>
        </section>

        {/* 2. PROSE CONTENT (IF APPLICABLE) */}
        {config.proseBody && (
          <section className="max-w-3xl mx-auto px-4 py-12 prose prose-emerald">
            {config.proseTitle && (
              <h2 className="font-serif text-2xl font-bold text-[#003527]">{config.proseTitle}</h2>
            )}
            <div className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-gray-700">
              {config.proseBody}
            </div>
          </section>
        )}

        {/* 3. KEY BENEFITS */}
        {benefits.length > 0 && (
          <section className="py-12 sm:py-16 px-4 max-w-5xl mx-auto">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#003527] text-center mb-8">
              {config.benefitsTitle || "Why Choose This Course"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {benefits.map((b: any, idx: number) => (
                <div
                  key={idx}
                  className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-full bg-[#003527]/10 flex items-center justify-center text-[#003527] shrink-0 mt-0.5">
                    <CheckCircle2 className="w-5 h-5 text-[#003527]" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-[#003527] mb-1">{b.title}</h3>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {b.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4. CURRICULUM HIGHLIGHTS */}
        {curriculum.length > 0 && (
          <section className="py-12 sm:py-16 px-4 bg-white border-y border-gray-100">
            <div className="max-w-4xl mx-auto">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#003527] text-center mb-8">
                {config.curriculumTitle || "What You Will Learn"}
              </h2>
              <div className="space-y-4">
                {curriculum.map((c: any, idx: number) => (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-[#fbf9f4] border border-gray-200/60 flex items-start gap-4"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#003527] text-[#ffe088] text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div>
                      <h3 className="font-bold text-base text-[#003527] mb-1">{c.title}</h3>
                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                        {c.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 5. TESTIMONIALS */}
        {testimonials.length > 0 && (
          <section className="py-12 sm:py-16 px-4 max-w-5xl mx-auto">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#003527] text-center mb-8">
              Student Experiences
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((t: any, idx: number) => (
                <div
                  key={idx}
                  className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-3"
                >
                  <div className="flex gap-1 text-[#f59e0b]">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <p className="text-xs sm:text-sm text-gray-700 italic leading-relaxed">
                    "{t.quote}"
                  </p>
                  <div className="pt-2 border-t border-gray-100 flex justify-between items-center text-xs text-muted-foreground">
                    <span className="font-semibold text-gray-800">{t.name}</span>
                    <span>{t.location}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. FAQS */}
        {faqs.length > 0 && (
          <section className="py-12 sm:py-16 px-4 bg-white border-t border-gray-100">
            <div className="max-w-3xl mx-auto">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#003527] text-center mb-8">
                Frequently Asked Questions
              </h2>
              <Accordion type="single" collapsible className="space-y-3">
                {faqs.map((f: any, idx: number) => (
                  <AccordionItem
                    key={idx}
                    value={`item-${idx}`}
                    className="border border-gray-200/80 rounded-2xl px-5 py-1 bg-[#fbf9f4]"
                  >
                    <AccordionTrigger className="font-serif font-bold text-sm sm:text-base text-[#003527] hover:no-underline text-left">
                      {f.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-xs sm:text-sm text-gray-600 leading-relaxed pt-1 pb-3">
                      {f.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </section>
        )}

        {/* 7. BOTTOM CTA */}
        <section className="bg-[#003527] text-white py-14 px-4 text-center">
          <div className="max-w-2xl mx-auto space-y-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#ffe088]">
              Ready to Begin Your Learning Journey?
            </h2>
            <p className="text-xs sm:text-sm text-[#d0e5d8]">
              Join sisters from around the world learning Arabic and Quran with certified female teachers.
            </p>
            <div className="pt-2">
              <Button
                onClick={() => setIsEnrollModalOpen(true)}
                className="bg-[#ffe088] text-[#003527] hover:bg-[#e9c349] font-bold text-sm sm:text-base px-8 py-3 rounded-full shadow-lg"
              >
                Enroll Today
              </Button>
            </div>
          </div>
        </section>
      </div>

      <EnrollmentModal
        open={isEnrollModalOpen}
        onOpenChange={setIsEnrollModalOpen}
        defaultCourseSlug={config.targetCourseSlug || "arabic-foundations-level-1"}
      />
    </>
  );
}
