/** Main Imports */
import React from "react";
import Link from "next/link";

/** Components */
import RightNavBar from "@/components/RightNavBar";
import SocialIconDeck from "@/components/SocialIconDeck";
// import YinYangParticles from "@/components/YinYangParticles";

/** Fonts */
import { Inter } from 'next/font/google';
import { GeistPixelLine } from 'geist/font/pixel';

const inter = Inter({ subsets: ['latin'] });

export default function Home() {
  return (
    <div className={`min-h-screen bg-white ${inter.className}`}>
      <RightNavBar />
      <main className="lg:ml-64 container mx-auto px-6 sm:px-8 lg:px-12 pt-16 pb-24 max-w-4xl">
        <div className="max-w-2xl">
          <h1 className={`text-4xl sm:text-5xl font-medium tracking-tight ${GeistPixelLine.className} leading-tight text-[#212121]`}>
            Tanay Baswa
          </h1>

          <div className="mt-24 space-y-8">
            <p className="text-base text-[#212121] font-light leading-relaxed tracking-wide">
              Interests: Longevity, Neurotech, AI, Insurance,{" "}
              <Link
                href="/coffee"
                className="border-b border-[#212121]/20 hover:border-[#212121] transition-colors"
              >
                Espresso
              </Link>
            </p>
            <p className="text-base text-[#212121] font-light leading-relaxed tracking-wide">
              I&apos;m Co-Founder and CTO at{" "}
              <a
                href="https://vizco.co"
                target="_blank"
                rel="noopener noreferrer"
                className="border-b border-[#212121]/20 hover:border-[#212121] transition-colors"
              >
                VizCo
              </a>
              , building insurable AI.
            </p>
            <p className="text-base text-[#212121] font-light leading-relaxed tracking-wide">
              Insurance made fire, electricity, and the automobile safe enough
              to live with.
              <br />
              Intelligence is next.
            </p>
            <p className="text-base text-[#212121] font-light leading-relaxed tracking-wide">
              Previously, I was the first hire at Enkrypt AI, which has been{" "}
              <a
                href="https://www.anaconda.com/press/anaconda-acquires-enkrypt-ai"
                target="_blank"
                rel="noopener noreferrer"
                className="border-b border-[#212121]/20 hover:border-[#212121] transition-colors"
              >
                acquired by Anaconda
              </a>
              .
            </p>
            <p className="text-base text-[#212121] font-light leading-relaxed tracking-wide">
              There, I broke some of the world&apos;s most important AI systems
              before anyone else could, and learned how a company is built from
              zero.
            </p>
          </div>

          <div className="mt-32">
            <SocialIconDeck />
          </div>
        </div>
      </main>
      
      {/* Particle Animation - Right Side (Fixed Overlay) - Currently Hidden */}
      {/* <div className="hidden lg:block fixed right-8 top-0 w-96 h-screen pointer-events-none z-10">
        <div className="w-full h-full relative pointer-events-auto">
          <YinYangParticles 
            particleCount={6000}
            interactionRadius={120}
            className="w-full h-full"
          />
        </div>
      </div> */}
    </div>
  );
}
