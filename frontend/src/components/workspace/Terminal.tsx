"use client";

import React, { useEffect, useRef, useState } from "react";

interface TerminalProps {
  isActive: boolean;
  onClose?: () => void;
}

const MOCK_LOGS = [
  "Connecting to RunPod API...",
  "Requesting GPU instance (RTX 4090 x8)...",
  "Provisioning pod 'z4-lab-train-7f2a'...",
  "Starting Docker container (z4lab/isaac-sim:latest)...",
  "Mounting model data: /data/models/franka_panda.urdf",
  "Headless Isaac Sim starting (v2023.1.1)...",
  "Vulkan device 0: NVIDIA GeForce RTX 4090",
  "Initializing simulation script: train_ppo.py",
  "Loading RL policies: OmniIsaacGymEnvs",
  "Started 16 simulation instances...",
  "Learning rate: 0.0003 | Batch size: 4096",
  "Episode 0: Mean reward: -1.2 | Step count: 128",
  "Episode 10: Mean reward: -0.8 | Step count: 256",
  "Episode 50: Mean reward: 2.5 | Step count: 1024",
  "Episode 100: Mean reward: 12.4 | Step count: 4096",
  "Episode 250: Mean reward: 45.2 | Step count: 16384",
  "Checkpoint saved: /output/policy_latest.pt",
  "Converging on walk policy... (98.2% confidence)"
];

export default function Terminal({ isActive, onClose }: TerminalProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const [isMinimized, setIsMinimized] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isActive) {
      setLogs([]);
      return;
    }

    let i = 0;
    const interval = setInterval(() => {
      if (i < MOCK_LOGS.length) {
        setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${MOCK_LOGS[i]}`]);
        i++;
      } else {
        // Continuous random activity logs
        setLogs(prev => [...prev.slice(-50), `[${new Date().toLocaleTimeString()}] Running iteration ${Math.floor(Math.random() * 1000)} | Reward: ${(Math.random() * 100).toFixed(2)}`]);
      }
    }, 800);

    return () => clearInterval(interval);
  }, [isActive]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  if (!isActive) return null;

  return (
    <div 
      className={`absolute bottom-4 right-4 bg-[#060608]/90 border border-[#2a2a38] rounded-[8px] overflow-hidden transition-all duration-300 z-50 flex flex-col ${isMinimized ? 'h-8 w-48' : 'h-64 w-[400px]'}`}
      style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.5)" }}
    >
      {/* Header */}
      <div className="bg-[#111114] px-3 py-1.5 flex items-center justify-between border-b border-[#2a2a38] cursor-pointer" onClick={() => setIsMinimized(!isMinimized)}>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#d5ff5f] animate-pulse" />
          <span className="text-[10px] font-mono font-bold text-[#f0f0f8]">RUNPOD_HEADLESS_TERMINAL</span>
        </div>
        <div className="flex gap-1.5">
          <button className="w-2.5 h-2.5 rounded-full bg-[#2a2a38] hover:bg-[#3a3a4f]" />
          <button className="w-2.5 h-2.5 rounded-full bg-[#d5ff5f]" />
        </div>
      </div>

      {/* Logs Area */}
      {!isMinimized && (
        <div 
          ref={scrollRef}
          className="flex-1 p-3 overflow-y-auto z4-scroll font-mono text-[10px] leading-relaxed"
        >
          {logs.map((log, i) => (
            <div key={i} className={log.includes("reward") ? "text-[#d5ff5f]" : "text-[#6b6b7e]"}>
              <span className="opacity-50 mr-2">{">"}</span>
              {log}
            </div>
          ))}
          <div className="w-2 h-4 bg-[#d5ff5f] inline-block animate-pulse ml-1" />
        </div>
      )}
    </div>
  );
}
