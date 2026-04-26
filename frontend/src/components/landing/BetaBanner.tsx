"use client";

interface Props {
  spotsRemaining?: number;
}

export function BetaBanner({ spotsRemaining = 7 }: Props) {
  return (
    <section className="py-20 px-6 border-t border-[#2a2a38]">
      <div className="max-w-4xl mx-auto">
        <div className="relative rounded-[12px] bg-[#d5ff5f]/5 border border-[#d5ff5f]/30 p-10 text-center overflow-hidden">
          {/* Glow */}
          <div
            aria-hidden
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(ellipse at center, rgba(213,255,95,0.06) 0%, transparent 70%)",
            }}
          />
          <span className="inline-block px-3 py-1 rounded-full border border-[#d5ff5f]/30 bg-[#d5ff5f]/10 text-[#d5ff5f] text-xs font-mono font-semibold mb-6">
            LIMITED — Beta Founders
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#f0f0f8] mb-3">
            Join as a Beta Founder
          </h2>
          <p className="text-[#6b6b7e] text-base mb-2">
            ₹299/month · 300 credits · RTX 3080 + RTX 4090 · Direct founder access
          </p>
          <div className="flex items-center justify-center gap-2 mb-8">
            <div className="flex gap-1">
              {Array.from({ length: 10 }).map((_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full border ${
                    i < 10 - spotsRemaining
                      ? "bg-[#d5ff5f] border-[#d5ff5f]"
                      : "bg-transparent border-[#3a3a4f]"
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-[#6b6b7e]">
              <span className="text-[#d5ff5f] font-bold">{spotsRemaining}</span> of 10 spots remaining
            </span>
          </div>
          <a
            href="#waitlist"
            className="btn-lime inline-flex items-center gap-2 px-8 py-3.5 rounded-[10px] text-base font-bold"
          >
            Claim Your Spot →
          </a>
          <p className="text-xs text-[#42424f] mt-4 font-mono">
            Locked-in pricing · Beta Founder badge · Personal onboarding call
          </p>
        </div>
      </div>
    </section>
  );
}
