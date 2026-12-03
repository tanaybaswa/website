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
              The coffee shops I&apos;ve been lucky to call home
            </p>
            <p className="max-w-2xl pt-6 text-base text-[#212121] font-light leading-relaxed tracking-wide">
              Everywhere I go, I end up at a coffee shop: to work, to meet
              people, to relax, to drink coffee. These aren&apos;t the best
              coffee shops in the world. They&apos;re the ones I keep going back
              to, where I see the same faces, characters, and baristas again and
              again, until it feels like I&apos;m a regular at all of them at
              once. Yes, even the Starbucks.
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
