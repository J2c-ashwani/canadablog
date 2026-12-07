"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { X, Sparkles } from "lucide-react";
import { isPaidDistributionContentRoute } from "@/lib/products/distribution";

export function MobileStickyCTA() {
    const pathname = usePathname();
    const [isVisible, setIsVisible] = useState(false);
    const [isDismissed, setIsDismissed] = useState(false);
    const [isObstructed, setIsObstructed] = useState(false);
    // Avoid overlapping with EngagedReaderProductCTA on paid-distribution routes
    const isSuppressedRoute = isPaidDistributionContentRoute(pathname || "/");

    useEffect(() => {
        if (isSuppressedRoute) return;
        // Check if user has previously dismissed the CTA in this session
        const dismissed = sessionStorage.getItem("fsi_mobile_cta_dismissed");
        if (dismissed === "true") {
            setIsDismissed(true);
            return;
        }

        const handleScroll = () => {
            if (isDismissed) return;

            const scrollPosition = window.scrollY;
            const windowHeight = window.innerHeight;
            const fullHeight = document.documentElement.scrollHeight;
            const scrollable = fullHeight - windowHeight;
            const scrollPercentage = scrollable > 0 ? (scrollPosition / scrollable) * 100 : 0;

            if (scrollPercentage > 20 && scrollPercentage < 85) {
                setIsVisible(true);
            } else {
                setIsVisible(false);
            }
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();

        const avoidTargets = Array.from(document.querySelectorAll("footer, #programs, [data-cohort-revenue-cta]"));
        let observer: IntersectionObserver | null = null;
        if (avoidTargets.length > 0 && typeof IntersectionObserver !== "undefined") {
            observer = new IntersectionObserver(
                (entries) => {
                    setIsObstructed(entries.some((entry) => entry.isIntersecting));
                },
                { threshold: 0.05 }
            );
            avoidTargets.forEach((el) => observer?.observe(el));
        }

        return () => {
            window.removeEventListener("scroll", handleScroll);
            observer?.disconnect();
        };
    }, [isDismissed, isSuppressedRoute]);

    const handleDismiss = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsVisible(false);
        setIsDismissed(true);
        sessionStorage.setItem("fsi_mobile_cta_dismissed", "true");
    };

    if (isSuppressedRoute || !isVisible || isDismissed || isObstructed) return null;

    return (
        <div className="fixed bottom-14 left-0 right-0 z-40 px-3 pb-2 md:hidden animate-in slide-in-from-bottom-full duration-500">
            <div className="bg-white rounded-xl shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.15)] border border-gray-200 p-3 relative overflow-hidden">
                <button
                    onClick={handleDismiss}
                    className="absolute top-2 right-2 p-1.5 text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-full transition-colors z-10"
                    aria-label="Dismiss"
                >
                    <X className="w-4 h-4" />
                </button>

                <div className="pr-7">
                    <div className="flex items-center gap-1.5 mb-1">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <h4 className="text-xs font-bold text-gray-900">Free 60s Grant Eligibility Check</h4>
                    </div>
                    <Link
                        href={`/calculator?utm_source=mobile_sticky&utm_medium=onsite&utm_campaign=${encodeURIComponent(pathname || 'blog')}`}
                        className="block w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-3 rounded-lg shadow-sm text-xs text-center transition-all active:scale-[0.98]"
                    >
                        Check My Eligibility Free ➔
                    </Link>
                </div>
            </div>
        </div>
    );
}
