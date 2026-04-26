"use client";

import { useState } from "react";
import { joinWaitlist } from "@/lib/api";

type State = "idle" | "loading" | "success" | "error";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");
  const [position, setPosition] = useState<number | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setState("loading");
    try {
      const res = await joinWaitlist({ email, name: name || undefined });
      setMessage(res.message);
      setPosition(res.position);
      setState("success");
    } catch (err: unknown) {
      const apiErr = err as { error?: string };
      setMessage(apiErr?.error || "Something went wrong. Please try again.");
      setState("error");
    }
  }

  return (
    <section id="waitlist" className="py-24 px-6 border-t border-[#2a2a38]">
      <div className="max-w-xl mx-auto text-center">
        <span className="text-xs font-mono text-[#6b6b7e] uppercase tracking-widest block mb-3">
          Get early access
        </span>
        <h2 className="text-3xl sm:text-4xl font-bold text-[#f0f0f8] mb-4">
          Start with 50 free minutes
        </h2>
        <p className="text-[#6b6b7e] mb-10 text-sm">
          No credit card required. Join the waitlist and be first to know when
          Z4-LAB goes live.
        </p>

        {state === "success" ? (
          <div className="rounded-[12px] bg-[#d5ff5f]/5 border border-[#d5ff5f]/30 p-8 flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#d5ff5f]/10 border border-[#d5ff5f]/30 flex items-center justify-center">
              <span className="text-[#d5ff5f] text-xl">✓</span>
            </div>
            <p className="text-[#f0f0f8] font-semibold">{message}</p>
            {position && (
              <p className="text-xs font-mono text-[#6b6b7e]">
                You&apos;re #{position} on the list.
              </p>
            )}
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3"
            noValidate
          >
            <input
              id="waitlist-name"
              type="text"
              placeholder="Your name (optional)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-[8px] bg-[#111114] border border-[#2a2a38] text-[#f0f0f8] text-sm placeholder:text-[#42424f] focus:outline-none focus:border-[#d5ff5f]/50 transition-colors font-mono"
            />
            <input
              id="waitlist-email"
              type="email"
              required
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-[8px] bg-[#111114] border border-[#2a2a38] text-[#f0f0f8] text-sm placeholder:text-[#42424f] focus:outline-none focus:border-[#d5ff5f]/50 transition-colors font-mono"
            />
            {state === "error" && (
              <p className="text-xs text-red-400 font-mono text-left">{message}</p>
            )}
            <button
              id="waitlist-submit"
              type="submit"
              disabled={state === "loading" || !email}
              className="btn-lime w-full py-3.5 rounded-[8px] text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {state === "loading" ? "Joining..." : "Create Free Account →"}
            </button>
            <p className="text-xs text-[#42424f] font-mono">
              No spam. No credit card. Unsubscribe anytime.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
