import { Course } from "@workspace/api-client-react";
import {
  CheckCircle2,
  Info,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import EnrollmentModal from "@/components/EnrollmentModal";
import { Button } from "@/components/ui/button";
import {
  REGIONAL_PRICING_OPTIONS,
  RegionKey,
  buildCourseWhatsAppUrl,
  formatAdmissionFee,
  formatMonthlyPrice,
  getRegionalOption,
} from "@/lib/coursePricing";

interface FeeStructureCardProps {
  course: Course;
  region: RegionKey;
  onRegionChange: (region: RegionKey) => void;
  whatsappUrl: string;
}

export function FeeStructureCard({
  course,
  region,
  onRegionChange,
  whatsappUrl,
}: FeeStructureCardProps) {
  const selectedOption = getRegionalOption(region);
  const monthly = formatMonthlyPrice(region, course.feeMonthly);
  const admissionFee = formatAdmissionFee(region);
  const isClosed = (course as { enrollmentStatus?: string }).enrollmentStatus === "closed";
  const courseWhatsappUrl = buildCourseWhatsAppUrl(
    whatsappUrl,
    course.title,
    selectedOption.label,
    monthly.currencyCode,
  );

  return (
    <div className="bg-white rounded-2xl border border-[#e6e8ea] shadow-[0_8px_30px_rgba(0,53,39,0.06)] overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 bg-[#f7f9fb] border-b border-[#e6e8ea] flex items-center justify-between gap-2">
        <div>
          <h2 className="font-serif font-bold text-base text-[#003527]">
            Fee Structure
          </h2>
          <p className="text-[11px] text-[#5c6660] font-sans">
            Select your region for monthly tuition
          </p>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#003527]/10 text-[#003527] font-sans text-[10px] font-semibold">
          <ShieldCheck className="w-3 h-3" />
          Official Fee
        </span>
      </div>

      <div className="p-5 space-y-5">
        {/* Region Selectors */}
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#5c6660] mb-2">
            Choose Region
          </span>
          <div
            role="radiogroup"
            aria-label="Select pricing region"
            className="grid grid-cols-2 gap-2"
          >
            {REGIONAL_PRICING_OPTIONS.map((opt) => {
              const active = opt.key === region;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onRegionChange(opt.key)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                    active
                      ? "bg-[#003527] text-white border-[#003527] shadow-sm"
                      : "bg-[#f7f9fb] text-[#191c1e] border-[#e6e8ea] hover:border-[#003527]/40 hover:bg-[#f2f4f6]"
                  }`}
                >
                  <span className="font-sans text-xs font-semibold truncate">
                    {opt.label}
                  </span>
                  <span
                    className={`font-sans text-[11px] font-bold shrink-0 ml-1 ${
                      active ? "text-[#ffe088]" : "text-[#006b5f]"
                    }`}
                  >
                    {opt.currencyCode} ({opt.symbol})
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Large Monthly Price */}
        <div className="p-4 rounded-xl bg-[#f7f9fb] border border-[#e6e8ea] transition-all duration-200">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <div>
              <span className="text-[11px] font-medium text-[#5c6660] block">
                Monthly Tuition ({selectedOption.label})
              </span>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="font-serif text-2xl sm:text-3xl font-bold text-[#003527] tracking-tight">
                  {monthly.formatted}
                </span>
                <span className="text-xs font-medium text-[#5c6660]">
                  / month
                </span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-md bg-white border border-[#e6e8ea] text-[10px] font-semibold text-[#003527]">
              {monthly.currencyCode}
            </span>
          </div>

          <div className="mt-3 pt-3 border-t border-[#e6e8ea] flex items-center justify-between text-xs">
            <span className="text-[#5c6660]">Admission Fee</span>
            <span className="font-medium text-[#191c1e] text-right">
              {admissionFee ?? "Available on enquiry"}
            </span>
          </div>
        </div>

        {/* Primary & Secondary CTAs */}
        <div className="space-y-2.5">
          {isClosed ? (
            <Button
              disabled
              className="w-full h-11 rounded-xl bg-[#e6e8ea] text-[#5c6660] font-sans text-xs font-semibold cursor-not-allowed"
            >
              Admissions Currently Closed
            </Button>
          ) : (
            <EnrollmentModal mode="enroll" defaultCourseSlug={course.slug}>
              <Button className="w-full h-11 rounded-xl bg-[#003527] hover:bg-[#064e3b] text-white font-sans text-xs font-semibold shadow-sm cursor-pointer">
                Apply for Admission
              </Button>
            </EnrollmentModal>
          )}

          <a
            href={courseWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-10 rounded-xl bg-[#f7f9fb] hover:bg-[#eceef0] text-[#003527] border border-[#e0e3e5] font-sans text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <FaWhatsapp className="w-4 h-4 text-[#006b5f]" />
            Consult via WhatsApp
          </a>
        </div>

        {/* Trust Indicators */}
        <div className="pt-3 border-t border-[#e6e8ea] space-y-1.5">
          {[
            "Exclusively for girls & women (Sisters Only)",
            "100% live interactive classes — no recordings",
            "Qualified female teachers",
          ].map((item) => (
            <div
              key={item}
              className="flex items-center gap-2 text-[11px] text-[#404944]"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-[#006b5f] shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdditionalSidebarCards({
  course,
  whatsappUrl,
}: {
  course: Course;
  whatsappUrl: string;
}) {
  return (
    <div className="space-y-4">
      {/* Eligibility & Learning Format */}
      <div className="bg-white rounded-2xl border border-[#e6e8ea] p-4 space-y-3 shadow-xs">
        <h3 className="font-serif font-bold text-sm text-[#003527] flex items-center gap-2">
          <Users className="w-4 h-4 text-[#006b5f]" />
          Eligibility &amp; Format
        </h3>
        <div className="space-y-2 text-xs text-[#404944]">
          <div className="flex justify-between gap-2">
            <span className="text-[#5c6660]">Eligibility</span>
            <span className="font-medium text-[#191c1e] text-right">
              {course.forWhom || "Girls & Women"}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#5c6660]">Level</span>
            <span className="font-medium text-[#191c1e] text-right">
              {course.level}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-[#5c6660]">Delivery</span>
            <span className="font-medium text-[#191c1e] text-right">
              {course.platform}
            </span>
          </div>
        </div>
      </div>

      {/* Important Admission Info */}
      <div className="bg-white rounded-2xl border border-[#e6e8ea] p-4 space-y-2.5 shadow-xs">
        <h3 className="font-serif font-bold text-sm text-[#003527] flex items-center gap-2">
          <Info className="w-4 h-4 text-[#735c00]" />
          Admission &amp; Trial Info
        </h3>
        <p className="text-xs text-[#404944] leading-relaxed">
          Unsure before enrolling? Book a complimentary trial session to meet
          your teacher and experience our live classroom style.
        </p>
        <EnrollmentModal mode="trial" defaultCourseSlug={course.slug}>
          <Button
            variant="outline"
            className="w-full h-9 rounded-xl border-[#003527]/25 text-[#003527] hover:bg-[#f2f4f6] text-xs font-semibold cursor-pointer"
          >
            Book a Free Trial Class
          </Button>
        </EnrollmentModal>
      </div>

      {/* Support Contact */}
      <div className="bg-white rounded-2xl border border-[#e6e8ea] p-4 space-y-2 shadow-xs">
        <h3 className="font-serif font-bold text-sm text-[#003527]">
          Admissions Support
        </h3>
        <p className="text-xs text-[#404944]">
          Have questions about batch timings or prerequisites?
        </p>
        <div className="space-y-1.5 pt-1 text-xs">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-[#006b5f] hover:underline font-medium"
          >
            <FaWhatsapp className="w-3.5 h-3.5" />
            Chat with Admissions on WhatsApp
          </a>
          <a
            href="mailto:hareem.educational.academy@gmail.com"
            className="flex items-center gap-2 text-[#404944] hover:text-[#003527] font-medium break-all"
          >
            <Mail className="w-3.5 h-3.5 text-[#006b5f] shrink-0" />
            hareem.educational.academy@gmail.com
          </a>
        </div>
      </div>
    </div>
  );
}
