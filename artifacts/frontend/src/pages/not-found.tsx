import { Link } from "wouter";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { BookOpen, Home, MessageSquare, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <>
      <SEO
        title="Page Not Found | Hareem Academy"
        description="The requested page could not be found. Explore our structured online Arabic, Urdu, and Quran courses designed exclusively for sisters."
        canonicalUrl="https://hareemacademy.com/404"
        noindex={true}
      />
      <div className="min-h-[70vh] w-full flex items-center justify-center bg-[#fbf9f4] px-4 py-20 font-sans">
        <div className="w-full max-w-xl text-center bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-[#0F4D36]/10">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#003527] bg-[#ffe088]/30 px-3 py-1 rounded-full mb-4">
            404 Error
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-[#003527] mb-4">
            Page Not Found
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base leading-relaxed mb-8 max-w-md mx-auto">
            The page you are looking for may have been moved, renamed, or is temporarily unavailable. Let us help you find your way back.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/" className="w-full sm:w-auto">
              <Button className="w-full sm:w-auto bg-[#003527] text-[#ffe088] hover:bg-[#003527]/90 rounded-full px-6 py-2.5 font-semibold text-sm">
                <Home className="w-4 h-4 mr-2" /> Return to Home
              </Button>
            </Link>
            <Link href="/courses" className="w-full sm:w-auto">
              <Button variant="outline" className="w-full sm:w-auto border-[#003527]/30 text-[#003527] hover:bg-[#003527]/5 rounded-full px-6 py-2.5 font-semibold text-sm">
                <BookOpen className="w-4 h-4 mr-2" /> Explore Courses
              </Button>
            </Link>
            <Link href="/contact" className="w-full sm:w-auto">
              <Button variant="ghost" className="w-full sm:w-auto text-[#003527] hover:bg-[#003527]/5 rounded-full px-4 py-2.5 font-semibold text-sm">
                <MessageSquare className="w-4 h-4 mr-2" /> Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
