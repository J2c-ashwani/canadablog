'use client';

import React from 'react';
import { Compass, CheckCircle2, Info, ArrowDownCircle } from 'lucide-react';
import Link from 'next/link';

export function CTRTrap() {
    return (
        <div className="bg-green-50/80 border border-green-200 rounded-xl p-5 mb-8 shadow-sm text-left">
            <div className="flex items-center text-green-900 font-bold mb-1.5 text-base md:text-lg">
                <Compass className="w-5 h-5 mr-2 flex-shrink-0 text-green-700" />
                Explore Business Funding Opportunities
            </div>
            <p className="text-gray-700 text-sm md:text-base mb-4">
                Discover grants, tax credits, business loans and government-backed financing options.
            </p>

            <ul className="space-y-2 mb-4">
                <li className="flex items-start text-gray-700 text-sm md:text-base">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mr-2 mt-1 flex-shrink-0" />
                    <span>Explore available funding programs by location and industry.</span>
                </li>
                <li className="flex items-start text-gray-700 text-sm md:text-base">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mr-2 mt-1 flex-shrink-0" />
                    <span>Compare funding eligibility and repayment requirements.</span>
                </li>
                <li className="flex items-start text-gray-700 text-sm md:text-base">
                    <CheckCircle2 className="w-4 h-4 text-green-600 mr-2 mt-1 flex-shrink-0" />
                    <span>Access official funding resources where available.</span>
                </li>
            </ul>

            <p className="flex items-center text-xs md:text-sm text-gray-600 mb-5">
                <Info className="w-4 h-4 mr-1.5 flex-shrink-0 text-gray-500" />
                Application windows and eligibility requirements vary by program.
            </p>

            <Link
                href="#programs"
                data-google-vignette="false"
                className="inline-flex items-center justify-center w-full sm:w-auto px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                onClick={(e) => {
                    const target = document.getElementById('programs');
                    if (target) {
                        e.preventDefault();
                        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        if (window.location.hash !== '#programs') {
                            window.history.replaceState(null, '', '#programs');
                        }
                    }
                }}
            >
                Explore Funding Programs
                <ArrowDownCircle className="w-4 h-4 ml-2" />
            </Link>
        </div>
    );
}
