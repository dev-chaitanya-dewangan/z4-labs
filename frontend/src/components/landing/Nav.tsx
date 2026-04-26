"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

const NAV_LINKS = [
  { label: "How It Works", href: "#how-it-works" },
  { label: "Models", href: "#models" },
  { label: "Pricing", href: "#pricing" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-[#2a2a38] bg-[#060608]/95 backdrop-blur-md"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-[6px] bg-[#d5ff5f] flex items-center justify-center flex-shrink-0">
            <span className="font-mono font-black text-[#060608] text-sm leading-none">Z4</span>
          </div>
          <span className="font-mono font-bold text-[#f0f0f8] text-base tracking-tight">
            Z4-LAB
          </span>
        </Link>

        {/* Center links — hidden mobile */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm text-[#6b6b7e] hover:text-[#f0f0f8] transition-colors font-medium"
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* Right CTAs */}
        <div className="flex items-center gap-3">
          <Link
            href="#waitlist"
            className="hidden sm:inline-flex text-sm text-[#6b6b7e] hover:text-[#f0f0f8] transition-colors font-medium"
          >
            Sign in
          </Link>
          <Link
            href="#waitlist"
            className="btn-lime px-4 py-2 rounded-[6px] text-sm font-bold inline-flex items-center gap-1"
          >
            Start Free →
          </Link>
        </div>
      </div>
    </nav>
  );
}
