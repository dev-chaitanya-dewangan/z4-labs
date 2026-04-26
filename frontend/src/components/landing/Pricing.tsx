"use client";

const TIERS = [
  {
    name: "Explorer",
    price: "Free",
    priceNote: "forever",
    credits: "50 credits on signup",
    description: "Get started, no card needed. ~50 minutes of training time.",
    features: [
      "URDF + STEP upload",
      "AI script generation",
      "Approval gate",
      "RTX 3080 GPU",
      "1 concurrent job",
      "60 min max per job",
      "Policy export (.onnx)",
      "Community Discord",
    ],
    cta: "Start Free",
    ctaHref: "#waitlist",
    highlighted: false,
    badge: null,
  },
  {
    name: "Builder",
    price: "₹999",
    priceNote: "/month",
    credits: "500 credits/month",
    description: "The serious learner training 5–10 policies a month.",
    features: [
      "Everything in Explorer",
      "RTX 3080 + RTX 4090",
      "2 concurrent jobs",
      "4 hours max per job",
      "Policy export (.onnx + .pt)",
      "Priority job queue",
      "Credit dashboard",
      "Email support (48h)",
    ],
    cta: "Get Builder",
    ctaHref: "#waitlist",
    highlighted: true,
    badge: "Most Popular",
  },
  {
    name: "Engineer",
    price: "₹3,499",
    priceNote: "/month",
    credits: "2,000 credits/month",
    description: "Startup teams and researchers with weekly training needs.",
    features: [
      "Everything in Builder",
      "RTX 4090 + A6000",
      "5 concurrent jobs",
      "8 hours max per job",
      "Full policy + training logs",
      "Highest priority queue",
      "API access",
      "Chat support (24h)",
    ],
    cta: "Get Engineer",
    ctaHref: "#waitlist",
    highlighted: false,
    badge: null,
  },
];

const FAQ = [
  {
    q: "Do I need to know programming?",
    a: "No. You describe what you want in plain English. AI writes the training code. You review it, approve it, and it runs. The only thing you need is curiosity.",
  },
  {
    q: "What robot formats are supported?",
    a: "URDF (from ROS, manufacturer repos, Fusion 360 exporter) and STEP files. If your robot has a URDF, Z4-LAB can train it.",
  },
  {
    q: "What is a credit?",
    a: "One credit = one minute of RTX 3080 training time. RTX 4090 uses 2 credits per minute. Your balance is shown in real time.",
  },
  {
    q: "Will I be charged if training fails?",
    a: "No. Credits are only deducted after a job reaches the 'done' state. If a job errors or you cancel it, you keep your credits.",
  },
  {
    q: "What is the approval gate?",
    a: "Before any GPU runs, you see the AI-generated training code. You click Approve to proceed, or Reject to edit your task description. Nothing runs without your sign-off.",
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-24 px-6 border-t border-[#2a2a38]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs font-mono text-[#6b6b7e] uppercase tracking-widest block mb-3">
            Pricing
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#f0f0f8] mb-4">
            Pay only for GPU time you use
          </h2>
          <p className="text-[#6b6b7e] max-w-xl mx-auto text-sm">
            Simulation preview is always free. Credits consumed only after your
            approval. First 50 minutes are on us.
          </p>
        </div>

        {/* Tier cards */}
        <div className="grid md:grid-cols-3 gap-4 mb-12">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`relative rounded-[12px] p-6 flex flex-col gap-6 border transition-all ${
                tier.highlighted
                  ? "bg-[#d5ff5f]/5 border-[#d5ff5f]/40 shadow-[0_0_40px_rgba(213,255,95,0.08)]"
                  : "bg-[#111114] border-[#2a2a38] hover:border-[#3a3a4f]"
              }`}
            >
              {tier.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="px-3 py-1 rounded-full bg-[#d5ff5f] text-[#060608] text-xs font-mono font-black">
                    {tier.badge}
                  </span>
                </div>
              )}

              <div>
                <p className="text-xs font-mono text-[#6b6b7e] uppercase tracking-widest mb-1">
                  {tier.name}
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-[#f0f0f8]">{tier.price}</span>
                  <span className="text-sm text-[#6b6b7e]">{tier.priceNote}</span>
                </div>
                <p className="text-xs font-mono text-[#d5ff5f] mt-1">{tier.credits}</p>
                <p className="text-sm text-[#6b6b7e] mt-2">{tier.description}</p>
              </div>

              <div className="h-px bg-[#2a2a38]" />

              <ul className="flex flex-col gap-2.5 flex-1">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-[#f0f0f8]">
                    <span className="text-[#d5ff5f] flex-shrink-0 mt-0.5">✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              <a
                href={tier.ctaHref}
                className={`w-full py-3 rounded-[8px] text-sm font-bold text-center transition-all ${
                  tier.highlighted
                    ? "btn-lime"
                    : "btn-ghost"
                }`}
              >
                {tier.cta}
              </a>
            </div>
          ))}
        </div>

        {/* FAQ */}
        <div className="max-w-2xl mx-auto">
          <h3 className="text-lg font-bold text-[#f0f0f8] mb-6 text-center">
            Frequently asked
          </h3>
          <div className="flex flex-col gap-3">
            {FAQ.map((item, i) => (
              <details
                key={i}
                className="group rounded-[10px] bg-[#111114] border border-[#2a2a38] overflow-hidden"
              >
                <summary className="flex items-center justify-between px-5 py-4 cursor-pointer list-none select-none text-sm font-medium text-[#f0f0f8] hover:text-[#d5ff5f] transition-colors">
                  {item.q}
                  <svg
                    className="w-4 h-4 flex-shrink-0 text-[#6b6b7e] transition-transform group-open:rotate-45"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                </summary>
                <div className="px-5 pb-4 text-sm text-[#6b6b7e] leading-relaxed border-t border-[#2a2a38] pt-4">
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
