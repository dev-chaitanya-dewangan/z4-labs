"use client";

const STEPS = [
  {
    num: "01",
    title: "Upload your robot",
    desc: "Drag in a URDF or STEP file. We parse the joint structure in your browser — your files never leave your machine until training.",
    icon: (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
      </svg>
    ),
  },
  {
    num: "02",
    title: "Describe the task",
    desc: "Type what you want your robot to do. Plain English. \"Pick up the block.\" \"Walk forward without falling.\" That's it.",
    icon: (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
      </svg>
    ),
  },
  {
    num: "03",
    title: "Review the AI plan",
    desc: "AI generates the training code. You read it before anything runs. You're always in control — no surprise GPU charges.",
    icon: (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
      </svg>
    ),
  },
  {
    num: "04",
    title: "Watch it train, download result",
    desc: "Real GPU training runs in the cloud. Progress updates in real time. Download your trained policy when done.",
    icon: (
      <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
      </svg>
    ),
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-6 border-t border-[#2a2a38]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs font-mono text-[#6b6b7e] uppercase tracking-widest block mb-3">
            The process
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#f0f0f8]">
            Four steps from model to trained robot
          </h2>
        </div>

        {/* Desktop: horizontal flow */}
        <div className="hidden md:grid md:grid-cols-4 gap-4 relative">
          {/* Connector line */}
          <div className="absolute top-8 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-transparent via-[#2a2a38] to-transparent pointer-events-none" />

          {STEPS.map((step, i) => (
            <div key={step.num} className="relative flex flex-col items-center text-center gap-5">
              {/* Step icon bubble */}
              <div className="relative z-10 w-16 h-16 rounded-[12px] bg-[#111114] border border-[#2a2a38] flex items-center justify-center text-[#d5ff5f] group-hover:border-[#d5ff5f]/50 transition-colors">
                {step.icon}
                {/* Step number */}
                <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#d5ff5f] text-[#060608] text-[10px] font-mono font-black flex items-center justify-center">
                  {i + 1}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-[#f0f0f8] text-base mb-2">{step.title}</h3>
                <p className="text-sm text-[#6b6b7e] leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Mobile: vertical */}
        <div className="md:hidden flex flex-col gap-6">
          {STEPS.map((step, i) => (
            <div key={step.num} className="flex gap-4 items-start">
              <div className="relative flex-shrink-0 w-12 h-12 rounded-[10px] bg-[#111114] border border-[#2a2a38] flex items-center justify-center text-[#d5ff5f]">
                {step.icon}
                <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#d5ff5f] text-[#060608] text-[10px] font-mono font-black flex items-center justify-center">
                  {i + 1}
                </span>
              </div>
              <div>
                <h3 className="font-bold text-[#f0f0f8] text-base mb-1">{step.title}</h3>
                <p className="text-sm text-[#6b6b7e] leading-relaxed">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
