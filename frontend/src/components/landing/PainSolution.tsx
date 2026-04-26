"use client";

const PAINS = [
  {
    icon: "⏱️",
    pain: "Setting up simulation software takes a whole weekend.",
    solution: "Z4-LAB runs on our servers. Open browser, start training.",
    tag: "Zero setup",
  },
  {
    icon: "🧠",
    pain: "Writing the code that teaches a robot is a PhD-level skill.",
    solution: "Describe what you want in plain English. AI writes the code.",
    tag: "AI-generated",
  },
  {
    icon: "💸",
    pain: "GPU servers cost more than most laptops.",
    solution: "Pay only for the minutes you use. First 50 minutes free.",
    tag: "Pay-per-use",
  },
];

export function PainSolution() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Section label */}
        <div className="mb-12 text-center">
          <span className="text-xs font-mono text-[#6b6b7e] uppercase tracking-widest">
            Why Z4-LAB exists
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {PAINS.map((item) => (
            <div
              key={item.tag}
              className="relative rounded-[10px] bg-[#111114] border border-[#2a2a38] p-6 flex flex-col gap-6 group hover:border-[#3a3a4f] transition-colors duration-200"
            >
              {/* Tag */}
              <div className="inline-flex self-start">
                <span className="px-2 py-0.5 rounded-[4px] bg-[#d5ff5f]/10 text-[#d5ff5f] text-xs font-mono font-semibold">
                  {item.tag}
                </span>
              </div>

              {/* Pain */}
              <div className="flex flex-col gap-2">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-[6px] bg-[#1e1e28] border border-[#2a2a38] flex items-center justify-center text-base flex-shrink-0 mt-0.5">
                    ✗
                  </div>
                  <p className="text-sm text-[#6b6b7e] leading-relaxed">{item.pain}</p>
                </div>
              </div>

              {/* Divider */}
              <div className="h-px bg-[#2a2a38]" />

              {/* Solution */}
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-[6px] bg-[#d5ff5f]/10 border border-[#d5ff5f]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-[#d5ff5f] font-bold text-sm">✓</span>
                </div>
                <p className="text-sm text-[#f0f0f8] leading-relaxed font-medium">
                  {item.solution}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
