"use client";

import Link from "next/link";

const LINKS = [
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "Waitlist", href: "#waitlist" },
];

export function Footer() {
  return (
    <footer className="border-t border-[#2a2a38] py-10 px-6">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Logo + tagline */}
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-[5px] bg-[#d5ff5f] flex items-center justify-center flex-shrink-0">
            <span className="font-mono font-black text-[#060608] text-xs">Z4</span>
          </div>
          <div>
            <p className="font-mono font-bold text-[#f0f0f8] text-sm">Z4-LAB</p>
            <p className="text-xs text-[#42424f] font-mono">Train any robot. No PhD required.</p>
          </div>
        </div>

        {/* Links */}
        <div className="flex items-center gap-6">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-xs text-[#42424f] hover:text-[#6b6b7e] transition-colors font-mono"
            >
              {l.label}
            </Link>
          ))}
        </div>

        {/* Made in India */}
        <p className="text-xs text-[#42424f] font-mono text-center sm:text-right">
          Built for Industry 5.0 · Made in India 🇮🇳
        </p>
      </div>
    </footer>
  );
}
