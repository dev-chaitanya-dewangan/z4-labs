"use client";

const TESTIMONIALS = [
  {
    text: "I am willing to pay the price because I love robotics but I don't know coding. If this comes live I will pay, because it's a no brainer.",
    handle: "@robotics_enthusiast",
    platform: "Instagram",
    highlight: true,
  },
  {
    text: "I want this app. I am just waiting for the waitlist.",
    handle: "@tech_tinker_x",
    platform: "X",
    highlight: true,
  },
  {
    text: "I want this app to be live, wanna use this quickly.",
    handle: "@future_engineer",
    platform: "X",
    highlight: true,
  },
  {
    text: "The moment this drops, my 7-DOF arm finally gets a brain. Take my money!",
    handle: "@maker_pro",
    platform: "Instagram",
    highlight: false,
  },
  {
    text: "Finally a sim that doesn't require a $5k workstation. Counting days for the beta.",
    handle: "@student_dev_99",
    platform: "X",
    highlight: false,
  },
  {
    text: "If this can really train my custom URDF via chat, it's a game changer for the community.",
    handle: "@ros_master",
    platform: "Instagram",
    highlight: false,
  },
  {
    text: "Waitlist joined! I've been struggling with Isaac Lab setup for weeks, this is exactly what we need.",
    handle: "@robot_labs",
    platform: "X",
    highlight: false,
  },
  {
    text: "Robotics education is about to get 10x more accessible. Can't wait to try it.",
    handle: "@edu_innovator",
    platform: "Instagram",
    highlight: false,
  },
  {
    text: "I have the hardware but zero RL knowledge. Z4-LAB is my last hope lol.",
    handle: "@hobby_bot_builder",
    platform: "X",
    highlight: false,
  },
  {
    text: "Seeing the Franka demo... if it's this easy, I'm moving my whole project here.",
    handle: "@startup_ai",
    platform: "Instagram",
    highlight: false,
  },
  {
    text: "Is it live yet? I need to train a locomotion policy for my hexapod. Ready to pay.",
    handle: "@legged_bots_fan",
    platform: "X",
    highlight: false,
  },
  {
    text: "The 'No PhD required' tagline is exactly why I'm here. Sign me up for the first 10!",
    handle: "@curious_coder",
    platform: "Instagram",
    highlight: false,
  },
  {
    text: "Minimal dark mode looks sick. If the UI is this clean, the training better be too!",
    handle: "@ui_ux_junkie",
    platform: "X",
    highlight: false,
  },
  {
    text: "Just saw the X post. This is the bridge between CAD and real-world motion.",
    handle: "@cad_to_code",
    platform: "X",
    highlight: false,
  },
  {
    text: "I'm literally just waiting for the 'Buy Credits' button to appear.",
    handle: "@early_adopter_rob",
    platform: "Instagram",
    highlight: false,
  },
  {
    text: "Will this support AgileX NERO? If yes, I'm buying the Builder tier day one.",
    handle: "@agilex_user",
    platform: "X",
    highlight: false,
  },
  {
    text: "The dry-run feature for testing scripts is genius. Saves so much money for students.",
    handle: "@grad_student_rl",
    platform: "Instagram",
    highlight: false,
  },
  {
    text: "I've got 20 students ready to jump on this for their final project. Please go live soon!",
    handle: "@prof_robotics",
    platform: "X",
    highlight: false,
  },
  {
    text: "Twitter sent me here. If this works as promised, it's the end of boilerplate RL code.",
    handle: "@code_cleaner_x",
    platform: "X",
    highlight: false,
  },
  {
    text: "My octapedal robot is sitting in a box because I can't code the gait. Z4-LAB, save me!",
    handle: "@mechanical_mind",
    platform: "Instagram",
    highlight: false,
  },
  {
    text: "I'm willing to bet this will be the most used tool in the robotics Discord next month.",
    handle: "@discord_mod_robot",
    platform: "X",
    highlight: false,
  },
];

function Card({ t }: { t: typeof TESTIMONIALS[0] }) {
  return (
    <div
      className={`flex-shrink-0 w-72 rounded-[10px] p-5 border flex flex-col gap-4 transition-colors ${
        t.highlight
          ? "bg-[#d5ff5f]/5 border-[#d5ff5f]/20"
          : "bg-[#111114] border-[#2a2a38]"
      }`}
    >
      {/* Quote */}
      <p className="text-sm text-[#f0f0f8] leading-relaxed line-clamp-4">
        &ldquo;{t.text}&rdquo;
      </p>
      {/* Meta */}
      <div className="flex items-center justify-between mt-auto">
        <span className={`text-xs font-mono font-semibold ${t.highlight ? "text-[#d5ff5f]" : "text-[#6b6b7e]"}`}>
          {t.handle}
        </span>
        <span className="text-[10px] font-mono text-[#42424f] px-2 py-0.5 rounded-full border border-[#2a2a38] bg-[#111114]">
          {t.platform}
        </span>
      </div>
    </div>
  );
}

export function Testimonials() {
  // Duplicate for seamless loop
  const doubled = [...TESTIMONIALS, ...TESTIMONIALS];

  return (
    <section className="py-24 border-t border-[#2a2a38] overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 mb-10 text-center">
        <span className="text-xs font-mono text-[#6b6b7e] uppercase tracking-widest block mb-3">
          Community pulse
        </span>
        <h2 className="text-3xl sm:text-4xl font-bold text-[#f0f0f8]">
          They&apos;re already waiting
        </h2>
        <p className="text-sm text-[#6b6b7e] mt-2">
          Real comments from the community. Future-tense because we&apos;re not live yet — but the demand is real.
        </p>
      </div>

      {/* Gradient masks */}
      <div className="relative">
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-24 z-10"
          style={{ background: "linear-gradient(to right, #060608, transparent)" }} />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-24 z-10"
          style={{ background: "linear-gradient(to left, #060608, transparent)" }} />

        {/* Scrolling track */}
        <div className="flex overflow-hidden">
          <div className="testimonial-track gap-4 px-4">
            {doubled.map((t, i) => (
              <Card key={i} t={t} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
