/** Main Imports */
import React from "react";

/** Components */
import RightNavBar from "@/components/RightNavBar";
import CoffeeLog from "@/components/CoffeeLog";

/** Data */
import { coffeeSpots } from "@/data/coffee";
import { pinSpots, summarize } from "@/lib/coffee";

/** Fonts */
import { Inter } from 'next/font/google';
import { GeistPixelLine } from 'geist/font/pixel';

const inter = Inter({ subsets: ['latin'] });

const spots = pinSpots(coffeeSpots);

export default function Coffee() {
  return (
    <div className={`min-h-screen bg-white ${inter.className}`}>
      <RightNavBar />
      <main className="lg:ml-64 container mx-auto px-6 sm:px-8 lg:px-12 py-16 max-w-4xl">
        <div className="space-y-10">
          {/* Header Section */}
          <div className="space-y-2">
            <h1 className={`text-4xl sm:text-5xl font-medium tracking-tight ${GeistPixelLine.className} leading-tight text-[#212121]`}>
              Coffee Map
            </h1>
            <p className={`text-base sm:text-lg text-[#212121]/70 font-light tracking-wide ${inter.className}`}>
              Places I&apos;ve had good coffee, and enjoyed it
            </p>
            {spots.length > 0 && (
              <p className="pt-2 text-sm text-[#212121]/50 font-light tracking-wide">
                {summarize(spots)}
              </p>
            )}
          </div>

          <CoffeeLog spots={spots} />
        </div>
      </main>
    </div>
  );
}
