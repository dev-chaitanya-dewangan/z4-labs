"use client";

import Link from "next/link";

const ROBOT_TYPES = [
  { label: "Franka Emika", tag: "7-DOF arm" },
  { label: "AgileX NERO", tag: "6-DOF arm" },
  { label: "Octapedal", tag: "16-DOF legged" },
  { label: "Custom URDF", tag: "any robot" },
];

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center dot-grid overflow-hidden pt-16">
      {/* Lime glow orb top right */}
      <div
        aria-hidden
        className="absolute top-[-100px] right-[-100px] w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(213,255,95,0.08) 0%, transparent 70%)",
        }}
      />
      {/* Lime glow orb bottom left */}
      <div
        aria-hidden
        className="absolute bottom-[-100px] left-[-100px] w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(213,255,95,0.05) 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        {/* Status badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#2a2a38] bg-[#111114] mb-8">
          <span className="w-1.5 h-1.5 rounded-full bg-[#d5ff5f] animate-pulse" />
          <span className="text-xs font-mono text-[#6b6b7e]">
            Pre-MVP · Waitlist Open · 10 Beta Spots
          </span>
        </div>

        {/* H1 */}
        <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight mb-6 leading-[1.05]">
          Your robot.{" "}
          <span className="lime-gradient">Trained by AI.</span>
        </h1>

        {/* Subheadline */}
        <p className="text-lg sm:text-xl text-[#6b6b7e] max-w-2xl mx-auto mb-10 leading-relaxed">
          Upload your robot model, describe what it should do, and watch it
          learn — no coding required.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-16">
          <Link
            href="#waitlist"
            id="hero-cta-primary"
            className="btn-lime px-7 py-3.5 rounded-[10px] text-base font-bold inline-flex items-center justify-center gap-2"
          >
            Start Training Free
            <svg
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 16 16"
              aria-hidden
            >
              <path
                d="M3 8h10M9 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
          <Link
            href="#how-it-works"
            id="hero-cta-secondary"
            className="btn-ghost px-7 py-3.5 rounded-[10px] text-base font-medium inline-flex items-center justify-center gap-2"
          >
            See how it works
          </Link>
        </div>

        {/* Robot type strip */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="text-xs font-mono text-[#42424f] uppercase tracking-widest">
            Supports
          </span>
          {ROBOT_TYPES.map((r) => (
            <div
              key={r.label}
              className="flex items-center gap-2 px-3 py-1.5 rounded-[6px] bg-[#111114] border border-[#2a2a38]"
            >
              <span className="text-xs font-bold text-[#f0f0f8]">{r.label}</span>
              <span className="text-xs font-mono text-[#6b6b7e]">
                {r.tag}
              </span>
            </div>
          ))}
        </div>

        {/* Social proof strip */}
        <div className="mt-12 flex items-center justify-center gap-6 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="flex -space-x-1.5">
              {["🤖", "🦾", "🦿", "🎮", "🔬"].map((e, i) => (
                <div
                  key={i}
                  className="w-7 h-7 rounded-full bg-[#1e1e28] border border-[#2a2a38] flex items-center justify-center text-sm"
                >
                  {e}
                </div>
              ))}
            </div>
            <span className="text-sm text-[#6b6b7e]">
              <span className="text-[#f0f0f8] font-semibold">340+</span> on waitlist
            </span>
          </div>
          <div className="w-px h-4 bg-[#2a2a38] hidden sm:block" />
          <span className="text-sm text-[#6b6b7e]">
            First <span className="text-[#d5ff5f] font-semibold">50 minutes</span> free
          </span>
          <div className="w-px h-4 bg-[#2a2a38] hidden sm:block" />
          <span className="text-sm text-[#6b6b7e]">
            No credit card required
          </span>
        </div>
      </div>
    </section>
  );
}
