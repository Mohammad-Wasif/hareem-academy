import { Course } from "@workspace/api-client-react";
import {
  CreditCard,
  Headphones,
  Phone,
  Users,
} from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import EnrollmentModal from "@/components/EnrollmentModal";
import { Button } from "@/components/ui/button";
import { useWhatsApp } from "@/hooks/use-whatsapp";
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
      <div className="px-5 py-4 bg-[#f7f9fb] border-b border-[#e6e8ea]">
        <h2 className="font-serif font-bold text-base text-[#003527] uppercase tracking-wide flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-[#006b5f]" />
          Fee Structure
        </h2>
        <p className="text-[11px] text-[#5c6660] font-sans mt-0.5">
          Select your region for monthly tuition
        </p>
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
              {admissionFee ?? "Free of cost"}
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
            <EnrollmentModal mode="trial" defaultCourseSlug={course.slug}>
              <Button className="w-full h-11 rounded-xl bg-[#003527] hover:bg-[#064e3b] text-white font-sans text-xs font-semibold shadow-sm cursor-pointer">
                Book Free Trial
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
            Enquire on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

export function EligibilityFormatCard({ course }: { course: Course }) {
  const isUrdu =
    course.language?.toLowerCase() === "urdu" ||
    course.slug?.toLowerCase().includes("urdu");
  const isIntermediate =
    course.slug?.toLowerCase().includes("intermediate") ||
    course.level?.toLowerCase().includes("intermediate");

  const prerequisites = isUrdu
    ? "No Prior Urdu Knowledge Required"
    : isIntermediate
      ? "Basic Arabic Knowledge Required"
      : "Prior Urdu Knowledge Required";

  return (
    <div className="bg-white rounded-2xl border border-[#e6e8ea] p-4 space-y-3 shadow-xs">
      <h3 className="font-serif font-bold text-sm text-[#003527] uppercase tracking-wide flex items-center gap-2">
        <Users className="w-4 h-4 text-[#006b5f]" />
        Eligibility &amp; Format
      </h3>
      <div className="space-y-2 text-xs text-[#404944]">
        <div className="flex justify-between gap-2">
          <span className="text-[#5c6660]">Eligibility</span>
          <span className="font-medium text-[#191c1e] text-right">
            Girls &amp; Women Only
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#5c6660]">Prerequisites</span>
          <span className="font-medium text-[#191c1e] text-right">
            {prerequisites}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#5c6660]">Delivery</span>
          <span className="font-medium text-[#191c1e] text-right">
            Live Online Classes
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-[#5c6660]">Platform</span>
          <span className="font-medium text-[#191c1e] text-right">
            Google Meet / Zoom
          </span>
        </div>
      </div>
    </div>
  );
}

export function AdmissionsSupportCard({
  whatsappUrl,
}: {
  whatsappUrl: string;
}) {
  const { whatsappNumber } = useWhatsApp();
  const cleanPhone = whatsappNumber.replace(/[^0-9]/g, "");

  return (
    <div className="bg-white rounded-2xl border border-[#e6e8ea] p-4 space-y-3 shadow-xs">
      <div className="space-y-1">
        <h3 className="font-serif font-bold text-sm text-[#003527] uppercase tracking-wide flex items-center gap-2">
          <Headphones className="w-4 h-4 text-[#006b5f]" />
          Admissions Support
        </h3>
        <p className="text-xs text-[#404944] leading-relaxed">
          Unsure before enrolling? Have questions about batch timings or
          prerequisites? Our team is here to guide you at every step. Get
          personalised assistance for all course related needs below.
        </p>
      </div>

      <div className="space-y-2 pt-0.5">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full h-10 rounded-xl bg-[#003527] hover:bg-[#064e3b] text-white font-sans text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
        >
          <FaWhatsapp className="w-4 h-4 text-[#ffe088]" />
          Chat With Us
        </a>
        <a
          href={`tel:+${cleanPhone}`}
          className="w-full h-10 rounded-xl bg-[#f7f9fb] hover:bg-[#eceef0] text-[#003527] border border-[#e0e3e5] font-sans text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Phone className="w-3.5 h-3.5 text-[#006b5f]" />
          Call Our Team
        </a>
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
      <EligibilityFormatCard course={course} />
      <AdmissionsSupportCard whatsappUrl={whatsappUrl} />
    </div>
  );
}
