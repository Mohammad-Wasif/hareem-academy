import { useState } from "react";
import { useListFaqs } from "@workspace/api-client-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import { SEO } from "@/components/SEO";
import { ChevronRight, Headphones, ArrowRight, HelpCircle } from "lucide-react";
import { useWhatsApp } from "@/hooks/use-whatsapp";

export default function Faqs() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const { whatsappUrl } = useWhatsApp();
  const { data: faqs = [], isLoading } = useListFaqs();

  const normalizedFaqs = faqs.map((f) => ({
    ...f,
    category: f.category?.trim() || "General",
  }));

  const categoriesSet = new Set<string>(["All"]);
  normalizedFaqs.forEach((item) => {
    if (item.category) categoriesSet.add(item.category);
  });
  const categories = Array.from(categoriesSet);

  const filteredFaqs =
    activeCategory === "All"
      ? normalizedFaqs
      : normalizedFaqs.filter((f) => f.category === activeCategory);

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
        "name": "FAQs",
        "item": "https://hareemacademy.com/faqs"
      }
    ]
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": normalizedFaqs.map((faq) => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-[#191c1d] flex flex-col pt-10 pb-16">
      <SEO
        title="Frequently Asked Questions"
        description="Find answers to common questions about Hareem Academy: live online batches, sisters-only privacy, timings, certification, and free trials."
        keywords={[
          "hareem academy faqs",
          "online quran class questions",
          "female arabic tutor queries",
          "sisters only arabic classes timings",
          "online urdu classes questions",
          "free trial arabic class"
        ]}
        schema={[breadcrumbSchema, faqSchema]}
      />

      <main className="flex-grow flex flex-col items-center px-4 md:px-12 max-w-[1280px] mx-auto w-full">
        {/* Header Section */}
        <div className="max-w-3xl w-full text-center mb-10 md:mb-12">
          <span className="inline-block text-[11px] font-bold tracking-widest uppercase text-[#00450d] bg-[#00450d]/5 px-3 py-0.5 rounded-full border border-[#00450d]/10 mb-3 font-sans">
            Frequently Asked Questions
          </span>
          <h1 className="font-serif font-bold text-2xl md:text-4xl text-[#00450d] mb-3 leading-tight">
            We've got answers.
          </h1>
          <p className="font-sans text-xs md:text-sm text-[#41493e] leading-relaxed">
            Everything you need to know about Hareem Academy — from enrollment to class schedules.
          </p>
        </div>

        {/* FAQ Layout Grid */}
        <div className="w-full grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-10">
          {/* Categories Sidebar */}
          <aside className="md:col-span-4 flex flex-col">
            <div className="bg-white rounded-2xl p-4 md:p-5 shadow-[0_12px_40px_rgba(0,53,39,0.03)] border border-gray-200/80 md:sticky md:top-28">
              <h3 className="font-serif text-base md:text-lg font-bold text-[#00450d] mb-3 md:mb-4 pb-2 md:pb-2.5 border-b border-gray-100 flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#00450d]" />
                Categories
              </h3>
              <ul className="flex md:flex-col overflow-x-auto pb-1 md:pb-0 gap-1.5 md:space-y-1.5 scrollbar-none">
                {categories.map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <li key={cat} className="shrink-0">
                      <button
                        onClick={() => setActiveCategory(cat)}
                        className={`w-auto md:w-full whitespace-nowrap text-left px-3.5 py-2 md:py-2.5 rounded-xl font-sans text-xs md:text-sm font-semibold transition-all flex justify-between items-center gap-2 group cursor-pointer ${isActive
                            ? "bg-[#00450d] text-white shadow-sm"
                            : "text-[#41493e] hover:bg-[#f3f4f5] hover:text-[#00450d] bg-gray-50 md:bg-transparent"
                          }`}
                      >
                        <span>{cat}</span>
                        <ChevronRight
                          className={`hidden md:block w-3.5 h-3.5 transition-transform ${isActive
                              ? "text-white"
                              : "opacity-0 group-hover:opacity-100 transition-opacity"
                            }`}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          {/* Accordion List */}
          <div className="md:col-span-8 flex flex-col space-y-3">
            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((n) => (
                  <Skeleton key={n} className="h-16 w-full rounded-2xl" />
                ))}
              </div>
            ) : filteredFaqs.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-gray-200/70 text-center text-sm text-[#41493e]">
                No FAQs available in this category yet.
              </div>
            ) : (
              <Accordion type="single" collapsible className="w-full space-y-3">
                {filteredFaqs.map((faq, index) => (
                  <AccordionItem
                    key={faq.id || index}
                    value={`item-${faq.id || index}`}
                    className="bg-white rounded-2xl shadow-[0_4px_16px_rgba(0,53,39,0.03)] border border-gray-200/70 overflow-hidden transition-all duration-200"
                  >
                    <AccordionTrigger className="w-full flex justify-between items-center p-4 sm:p-5 text-left font-serif font-semibold text-base sm:text-lg bg-[#003527] text-white [&>svg]:text-white hover:no-underline cursor-pointer">
                      <span>{faq.question}</span>
                    </AccordionTrigger>
                    <AccordionContent className="bg-white text-[#00450d] p-4 sm:p-5 text-xs sm:text-sm leading-relaxed border-t border-gray-200/70 whitespace-pre-line text-justify [text-align-last:left]">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </div>
        </div>

        {/* Still Have Questions CTA */}
        <div className="mt-14 w-full max-w-4xl lg:max-w-5xl relative rounded-2xl overflow-hidden p-5 sm:p-7 md:p-10 text-center bg-white border border-gray-200/80 shadow-[0_16px_40px_rgba(0,53,39,0.05)]">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/40 via-white to-amber-50/30 opacity-70 pointer-events-none" />
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-[#00450d]/10 flex items-center justify-center mb-4 text-[#00450d]">
              <Headphones className="w-6 h-6" />
            </div>
            <h2 className="font-serif font-bold text-xl md:text-2xl text-[#00450d] mb-2">
              Still have questions?
            </h2>
            <p className="font-sans text-xs sm:text-[13px] md:text-sm text-[#41493e] mb-6 w-full max-w-5xl mx-auto leading-relaxed text-center">
              <span className="min-[560px]:whitespace-nowrap inline-block">
                We're happy to help. If you're unsure which course is right for you, have questions about timings,
              </span>
              <br className="hidden min-[560px]:inline" />{" "}
              <span className="min-[560px]:whitespace-nowrap inline-block">
                or simply want to know more about Hareem Academy, speak with our team on WhatsApp.
              </span>
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center font-sans font-bold text-xs md:text-sm bg-[#00450d] text-white px-6 py-3 rounded-xl hover:bg-[#00450d]/90 transition-all shadow-md shadow-[#00450d]/10 hover:-translate-y-0.5 cursor-pointer"
              >
                Contact Us
                <ArrowRight className="ml-2 w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
