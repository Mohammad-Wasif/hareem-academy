import { Link } from "wouter";
import { Clock, GraduationCap, ArrowRight, CreditCard } from "lucide-react";
import { Course } from "@workspace/api-client-react";
import PremiumImage from "@/components/PremiumImage";
import EnrollmentModal from "@/components/EnrollmentModal";

const COURSE_SHORT_DESCRIPTIONS = {
  urdu: "A comprehensive 6-month programme covering Urdu reading, writing, grammar and vocabulary, guiding learners from beginner to advanced proficiency.",
  arabicFoundations:
    "Build a strong foundation in Arabic through structured lessons covering vocabulary, grammar, pronunciation and reading comprehension.",
  arabicIntermediate:
    "Strengthen your Arabic skills through deeper grammar, vocabulary development, sentence formation and reading comprehension.",
};

function OrnamentalCorner({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 28"
      fill="none"
      className={`pointer-events-none absolute w-7 h-7 text-[#003527] z-20 ${className}`}
    >
      {/* Subtle scalloped corner arch */}
      <path
        d="M 2 22 C 2 14, 6 10, 10 10 C 10 6, 14 2, 22 2"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.65"
        strokeLinecap="round"
      />
      <circle cx="10" cy="10" r="1.1" fill="currentColor" fillOpacity="0.6" />
    </svg>
  );
}

function OrnamentalCardFrame() {
  return (
    <>
      {/* Subtle scalloped gold corner accents aligned to the card border */}
      <OrnamentalCorner className="top-1.5 left-1.5" />
      <OrnamentalCorner className="top-1.5 right-1.5 scale-x-[-1]" />
      <OrnamentalCorner className="bottom-1.5 left-1.5 scale-y-[-1]" />
      <OrnamentalCorner className="bottom-1.5 right-1.5 scale-x-[-1] scale-y-[-1]" />

      {/* Islamic geometric bottom flourish centered directly on the bottom border */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[9px] left-1/2 -translate-x-1/2 z-20 bg-white px-2.5 flex items-center gap-1.5"
      >
        <span className="w-3 h-[0.75px] bg-[#003527]/75" />
        <span className="w-1.5 h-1.5 rotate-45 border border-[#003527]/80" />
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          className="text-[#003527]"
        >
          <rect
            x="5.5"
            y="5.5"
            width="13"
            height="13"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeOpacity="0.9"
          />
          <rect
            x="5.5"
            y="5.5"
            width="13"
            height="13"
            transform="rotate(45 12 12)"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeOpacity="0.9"
          />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" fillOpacity="0.85" />
        </svg>
        <span className="w-1.5 h-1.5 rotate-45 border border-[#003527]/80" />
        <span className="w-3 h-[0.75px] bg-[#003527]/75" />
      </div>
    </>
  );
}

export default function CourseCard({
  course,
  variant = "default",
}: {
  course: Course;
  variant?: "default" | "courses";
}) {
  const isUrduCourse =
    course.language?.toLowerCase() === "urdu" ||
    course.slug?.toLowerCase().includes("urdu");

  const isIntermediateCourse =
    course.slug?.toLowerCase().includes("intermediate") ||
    course.level?.toLowerCase().includes("intermediate");

  const courseAssetKey = isUrduCourse
    ? "course_urdu"
    : isIntermediateCourse
      ? "course_arabic_intermediate"
      : "course_arabic";

  const courseFallback = isUrduCourse ? "/course-urdu.webp" : "/course-arabic.webp";

  const currencySymbol = course.currency === "INR" ? "₹" : "$";
  const formattedFee = course.feeMonthly
    ? `${currencySymbol}${course.feeMonthly.toLocaleString()} / month`
    : "Contact for fee";

  if (variant === "courses") {
    const shortDescription = isUrduCourse
      ? COURSE_SHORT_DESCRIPTIONS.urdu
      : isIntermediateCourse
        ? COURSE_SHORT_DESCRIPTIONS.arabicIntermediate
        : COURSE_SHORT_DESCRIPTIONS.arabicFoundations;

    const levelBadge = isUrduCourse
      ? "Beginner to Advanced"
      : isIntermediateCourse
        ? "Intermediate Level 2"
        : "Beginner Level 1";

    return (
      <div className="relative bg-white text-[#003527] rounded-3xl border border-[#003527]/75 shadow-[0_4px_20px_rgba(0,53,39,0.06)] hover:shadow-[0_12px_35px_rgba(0,53,39,0.14)] hover:border-[#003527] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full group">
        <OrnamentalCardFrame />
        <div>
          {/* Image Header */}
          <Link href={`/courses/${course.slug}`} className="block h-48 relative overflow-hidden rounded-t-[23px] bg-[#f3f4f5]">
            <div className="w-full h-full relative group-hover:scale-105 transition-transform duration-700 overflow-hidden">
              <PremiumImage
                assetKey={courseAssetKey}
                fallback={courseFallback}
                alt={course.title}
                className="w-full h-full object-cover"
                widthClass="w-full"
                heightClass="h-full"
                width={480}
              />
            </div>
          </Link>

          {/* Content Details (overlapping image bottom with rounded top corners) */}
          <div className="relative z-10 -mt-5 bg-white rounded-t-3xl p-5 pt-6 space-y-3">
            <div className="inline-flex items-center space-x-1.5 bg-[#003527] text-white px-3 py-1 rounded-full font-sans text-[10px] font-bold tracking-wide uppercase">
              <GraduationCap className="w-3.5 h-3.5 text-white" />
              <span>{levelBadge}</span>
            </div>
            <Link href={`/courses/${course.slug}`} className="block">
              <h3 className="font-serif font-bold text-lg md:text-xl text-[#003527] leading-snug group-hover:text-[#00450d] transition-colors">
                {course.title}
              </h3>
            </Link>
            <p className="text-[#00450d]/85 font-sans text-xs leading-relaxed text-justify [text-align-last:left]">
              {shortDescription}
            </p>
          </div>
        </div>

        {/* Separate Action Buttons: View Course Details & Book Free Trial */}
        <div className="relative z-10 px-5 pt-2 pb-7 flex flex-col gap-2.5">
          <Link
            href={`/courses/${course.slug}`}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-[#003527] text-[#003527] hover:bg-[#003527]/5 font-sans text-xs font-bold transition-colors"
          >
            <span>View Course Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <EnrollmentModal mode="trial" defaultCourseSlug={course.slug}>
            <button
              type="button"
              className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-xl bg-[#003527] text-white hover:bg-[#00450d] font-sans text-xs font-bold transition-colors shadow-xs cursor-pointer"
            >
              Book Free Trial
            </button>
          </EnrollmentModal>
        </div>
      </div>
    );
  }

  return (
    <Link href={`/courses/${course.slug}`} className="block h-full cursor-pointer group">
      <div className="bg-[#003527] text-white rounded-t-[44px] rounded-b-2xl overflow-hidden shadow-[0_4px_20px_rgba(0,53,39,0.12)] hover:shadow-[0_12px_35px_rgba(0,53,39,0.25)] border border-[#003527] hover:border-white/20 group-hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full">
        <div>
          {/* Image Header */}
          <div className="h-44 relative overflow-hidden bg-[#00281d]">
            <div className="w-full h-full relative group-hover:scale-105 transition-transform duration-700 overflow-hidden">
              <PremiumImage
                assetKey={courseAssetKey}
                fallback={courseFallback}
                alt={course.title}
                className="w-full h-full object-cover"
                widthClass="w-full"
                heightClass="h-full"
                width={480}
              />
            </div>
            <div className="absolute top-3.5 right-4 bg-[#001f16]/90 backdrop-blur-xs text-[#86d881] border border-white/10 px-2.5 py-0.5 rounded-full font-sans text-[10px] font-bold shadow-xs uppercase tracking-wider z-10">
              {course.language || "Language"}
            </div>
          </div>

          {/* Content Details */}
          <div className="p-5 space-y-3">
            <div className="flex items-center space-x-1.5 text-[#ffe088] font-sans text-[11px] font-bold tracking-wide uppercase">
              <GraduationCap className="w-3.5 h-3.5 text-[#ffe088]" />
              <span>{course.level}</span>
            </div>
            <h3 className="font-serif font-bold text-lg md:text-xl text-white leading-snug group-hover:text-[#ffe088] transition-colors">
              {course.title}
            </h3>
            <p className="text-white/80 font-sans text-xs leading-relaxed line-clamp-3">
              {course.summary}
            </p>

            {/* Prominent Course Meta: Duration & Fee */}
            <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-white/10 font-sans">
              <div className="bg-white/10 p-2 rounded-xl border border-white/10 flex flex-col justify-center">
                <div className="text-[10px] font-medium text-white/70 flex items-center gap-1 mb-0.5">
                  <Clock className="w-3 h-3 text-[#ffe088]" />
                  <span>Duration</span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-white">
                  {course.durationMonths} Months
                </div>
              </div>

              <div className="bg-[#ffe088]/15 p-2 rounded-xl border border-[#ffe088]/20 flex flex-col justify-center">
                <div className="text-[10px] font-medium text-[#ffe088] flex items-center gap-1 mb-0.5">
                  <CreditCard className="w-3 h-3 text-[#ffe088]" />
                  <span>Monthly Fee</span>
                </div>
                <div className="text-[11px] min-[360px]:text-xs sm:text-sm font-bold text-[#ffe088] truncate">
                  {formattedFee}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div className="p-5 pt-0">
          <div className="pt-3 flex items-center justify-end border-t border-white/10">
            <span className="text-[#ffe088] group-hover:text-white font-sans text-xs font-bold flex items-center transition-colors">
              Enroll Now{" "}
              <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
