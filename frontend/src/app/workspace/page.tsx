"use client";
import Link from "next/link";
import { useRef, useState, useEffect } from "react";
import ThreeViewport from "@/components/workspace/ThreeViewport";
import Terminal from "@/components/workspace/Terminal";

const API = "http://localhost:8000/v1";
const DEMO_TOKEN = "demo"; 

interface Joint { name: string; type: string; lower: number; upper: number; }
interface Model {
  model_id: string; name: string; format: string; file_size_mb: number;
  robot_type: string; dof: number; joints: Joint[]; links: { name: string }[];
  detection_message: string;
}

interface Message {
  role: "system" | "user";
  content: string;
  isTrainingSteps?: boolean;
}

function SideIcon({ active, label, children }: { active?: boolean; label: string; children: React.ReactNode }) {
  return (
    <button title={label} className={`w-10 h-10 rounded-[6px] flex items-center justify-center transition-all ${active ? "bg-[#d5ff5f] text-[#060608]" : "text-[#6b6b7e] hover:bg-[#1e1e28] hover:text-[#f0f0f8]"}`}>
      {children}
    </button>
  );
}

export default function WorkspacePage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [model, setModel] = useState<Model | null>(null);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [selectedComp, setSelectedComp] = useState<{name: string, type: string} | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  
  // Training demo state
  const [isTraining, setIsTraining] = useState(false);
  const [trainingStep, setTrainingStep] = useState(0);
  const [messages, setMessages] = useState<Message[]>([
    { role: "system", content: "Upload a robot model (URDF, STEP, STL) to get started. I'll help you describe the task and generate a training script." }
  ]);

  const TRAINING_STEPS = [
    "Starting docker container...",
    "Headless Isaac Sim starting...",
    "Initializing the script...",
    "Writing RL policies...",
    "Started the instances (16x RTX 4090)..."
  ];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, trainingStep]);

  async function uploadFile(file: File) {
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    const ALLOWED = ["urdf", "step", "stp", "stl", "robot"];
    if (!ALLOWED.includes(ext || "")) { setError(`Unsupported format. Supported: ${ALLOWED.join(", ")}`); return; }
    if (file.size > 200 * 1024 * 1024) { setError("File must be under 200MB."); return; }
    setError(""); setUploading(true); setProgress(0); setModel(null); setSelectedComp(null);
    setIsTraining(false);

    // Register/Login demo user
    let token = DEMO_TOKEN;
    try {
      const r = await fetch(`${API}/auth/register`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "workspace@z4lab.demo", password: "demo1234", name: "Demo User" }) });
      const d = await r.json(); token = d.token || DEMO_TOKEN;
    } catch { /* exists */ }
    try {
      const lr = await fetch(`${API}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "workspace@z4lab.demo", password: "demo1234" }) });
      const ld = await lr.json(); if (ld.token) { token = ld.token; setAuthToken(ld.token); }
    } catch { /* ok */ }

    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API}/models/upload`);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) setProgress(Math.round(e.loaded / e.total * 90)); };
    xhr.onload = () => {
      setProgress(100);
      if (xhr.status === 200) { 
        try { 
          const data = JSON.parse(xhr.responseText);
          setModel(data); 
          setMessages([
            { role: "system", content: `✓ ${data.name} loaded. ${data.detection_message}` },
            { role: "system", content: "Great! I'm ready to train this model. Describe what you want the robot to do, or hit the Play button to start the default locomotion training." }
          ]);
        } catch { setError("Bad response."); } 
      }
      else { try { setError(JSON.parse(xhr.responseText)?.detail?.error || "Upload failed."); } catch { setError("Upload failed."); } }
      setUploading(false);
    };
    xhr.onerror = () => { setError("Network error."); setUploading(false); };
    const form = new FormData(); form.append("file", file);
    xhr.send(form);
  }

  const handleStartTraining = () => {
    if (!model || isTraining) return;
    
    setIsTraining(true);
    setTrainingStep(0);
    setMessages(prev => [
      ...prev,
      { role: "user", content: "Start training for locomotion on staircases." },
      { role: "system", content: "Initializing high-fidelity training sequence...", isTrainingSteps: true }
    ]);

    // Animate steps
    let currentStep = 0;
    const interval = setInterval(() => {
      currentStep++;
      if (currentStep <= TRAINING_STEPS.length) {
        setTrainingStep(currentStep);
      } else {
        clearInterval(interval);
      }
    }, 1500);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[#060608] overflow-hidden">
      {/* Topbar */}
      <div className="h-11 border-b border-[#2a2a38] flex items-center px-4 gap-4 flex-shrink-0">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-[4px] bg-[#d5ff5f] flex items-center justify-center"><span className="font-mono font-black text-[#060608] text-[10px]">Z4</span></div>
          <span className="font-mono font-bold text-[#f0f0f8] text-xs">Z4-LAB</span>
        </Link>
        <div className="w-px h-4 bg-[#2a2a38]" />
        <span className="text-xs text-[#6b6b7e] font-mono">Workspace · Demo Mode</span>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs font-mono text-[#d5ff5f] bg-[#d5ff5f]/10 px-2 py-1 rounded-[4px]">50 credits</span>
          <div className="w-7 h-7 rounded-full bg-[#1e1e28] border border-[#2a2a38] flex items-center justify-center text-xs text-[#6b6b7e]">U</div>
        </div>
      </div>

      <div className="flex-1 flex gap-1 p-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-[52px] flex-shrink-0 flex flex-col items-center py-3 gap-2 bg-[#111114] border border-[#2a2a38]" style={{ borderRadius: 6 }}>
          <SideIcon label="Upload" active={!isTraining}>
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>
          </SideIcon>
          <SideIcon label="Training" active={isTraining}>
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15.59 14.37a6 6 0 0 1-5.84 7.38v-4.8m5.84-2.58a14.98 14.98 0 0 0 6.16-12.12A14.98 14.98 0 0 0 9.631 8.41m5.96 5.96a14.926 14.926 0 0 1-5.841 2.58m-.119-8.54a6 6 0 0 0-7.381 5.84h4.8m2.581-5.84a14.927 14.927 0 0 0-2.58 5.84m2.699 2.7c-.103.021-.207.041-.311.06a15.09 15.09 0 0 1-2.448-2.448 14.9 14.9 0 0 1 .06-.312m-2.24 2.39a4.493 4.493 0 0 0-1.757 4.306 4.493 4.493 0 0 0 4.306-1.758M16.5 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z" /></svg>
          </SideIcon>
          <div className="flex-1" />
        </aside>

        {/* Chat Panel */}
        <div className="w-[280px] flex-shrink-0 flex flex-col bg-[#18181c] border border-[#2a2a38] overflow-hidden" style={{ borderRadius: 12 }}>
          <div className="px-4 py-3 border-b border-[#2a2a38] flex items-center justify-between flex-shrink-0">
            <span className="text-xs font-mono font-semibold text-[#f0f0f8]">AI Chat</span>
            <div className="flex items-center gap-2">
               {isTraining && <div className="w-1.5 h-1.5 rounded-full bg-[#d5ff5f] animate-pulse" />}
               <span className="text-[10px] font-mono text-[#d5ff5f] bg-[#d5ff5f]/10 px-2 py-0.5 rounded-full">{isTraining ? "Training" : "Demo"}</span>
            </div>
          </div>
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 z4-scroll">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : ''}`}>
                <span className="text-[10px] font-mono text-[#42424f]">{msg.role === 'system' ? 'Z4-LAB' : 'You'}</span>
                <div className={`rounded-[8px] px-3 py-2.5 border ${msg.role === 'user' ? 'bg-[#d5ff5f]/10 border-[#d5ff5f]/20 max-w-[220px]' : 'bg-[#1e1e28] border-[#2a2a38]'}`}>
                  <p className="text-xs text-[#f0f0f8] leading-relaxed">{msg.content}</p>
                  {msg.isTrainingSteps && (
                    <div className="mt-3 flex flex-col gap-2">
                      {TRAINING_STEPS.map((step, sIdx) => (
                        <div key={sIdx} className="flex items-center gap-2">
                          {trainingStep > sIdx ? (
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#d5ff5f" strokeWidth="4">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          ) : trainingStep === sIdx ? (
                            <div className="w-2 h-2 rounded-full bg-[#d5ff5f] animate-pulse" />
                          ) : (
                            <div className="w-2 h-2 rounded-full bg-[#2a2a38]" />
                          )}
                          <span className={`text-[9px] font-mono ${trainingStep >= sIdx ? 'text-[#f0f0f8]' : 'text-[#42424f]'}`}>{step}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          {/* Chat Input */}
          <div className="px-3 py-3 border-t border-[#2a2a38] flex-shrink-0">
            <div className="flex gap-2 items-center">
              <input 
                placeholder="Describe the task..." 
                className="flex-1 text-xs bg-[#111114] border border-[#2a2a38] rounded-[6px] px-3 py-2 text-[#f0f0f8] placeholder:text-[#42424f] focus:outline-none focus:border-[#d5ff5f]/50 font-mono" 
                readOnly={!model || isTraining} 
              />
              {model && !isTraining && (
                <button 
                  onClick={handleStartTraining}
                  className="w-8 h-8 rounded-[6px] bg-[#d5ff5f] flex items-center justify-center flex-shrink-0 hover:bg-[#b8e040] transition-colors shadow-[0_0_15px_rgba(213,255,95,0.3)]"
                  title="Start Training"
                >
                  <svg width="14" height="14" fill="#060608" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                </button>
              )}
              <button className="w-8 h-8 rounded-[6px] bg-[#1e1e28] border border-[#2a2a38] flex items-center justify-center flex-shrink-0">
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="#6b6b7e" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>
              </button>
            </div>
          </div>
        </div>

        {/* Viewport */}
        <div className="flex-1 flex flex-col bg-[#1e1e28] border border-[#2a2a38] overflow-hidden relative" style={{ borderRadius: 12 }}>
          <div className="px-4 py-3 border-b border-[#2a2a38] flex items-center justify-between flex-shrink-0 bg-[#111114]">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-semibold text-[#f0f0f8]">3D Viewport</span>
              {model && <span className="text-[10px] font-mono text-[#d5ff5f] bg-[#d5ff5f]/10 px-2 py-0.5 rounded-[4px] border border-[#d5ff5f]/20">{model.name}</span>}
            </div>
            <div className="flex items-center gap-2">
               {isTraining && (
                 <div className="flex items-center gap-2 px-2 py-1 rounded-[4px] bg-[#d5ff5f]/5 border border-[#d5ff5f]/20 mr-2">
                    <span className="text-[9px] font-mono text-[#d5ff5f]">ACTIVE INSTANCES: 16</span>
                 </div>
               )}
              <button onClick={() => fileRef.current?.click()} className="text-[10px] font-mono text-[#d5ff5f] hover:text-[#f0f0f8] transition-colors px-2 py-1 rounded-[4px] bg-[#d5ff5f]/10 border border-[#d5ff5f]/30">
                {model ? "Change model" : "Upload model"}
              </button>
            </div>
          </div>

          <input ref={fileRef} type="file" accept=".urdf,.step,.stp,.stl,.robot" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) uploadFile(f); e.target.value = ""; }} />

          <div className="flex-1 relative overflow-hidden" onDragOver={e => { e.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)} onDrop={e => { e.preventDefault(); setDragOver(false); const f = e.dataTransfer.files[0]; if (f) uploadFile(f); }}>
            <ThreeViewport 
              model={model} 
              selectedName={selectedComp?.name}
              authToken={authToken}
              trainingMode={isTraining && trainingStep === TRAINING_STEPS.length}
              onSelectComponent={(name, type) => setSelectedComp(name ? {name, type} : null)} 
            />

            {!model && !uploading && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="flex flex-col items-center gap-4 text-center p-8 bg-[#060608]/40 backdrop-blur-md rounded-[20px] border border-[#2a2a38] pointer-events-auto shadow-2xl">
                   <div className={`w-16 h-16 rounded-[12px] bg-[#111114] border-2 border-dashed flex items-center justify-center transition-colors ${dragOver ? "border-[#d5ff5f] bg-[#d5ff5f]/5" : "border-[#2a2a38]"}`}>
                    <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke={dragOver ? "#d5ff5f" : "#6b6b7e"} strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" /></svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#f0f0f8] mb-1">Drop robot model here</p>
                    <p className="text-[10px] text-[#6b6b7e] font-mono uppercase">URDF · STEP · STL · .ROBOT</p>
                  </div>
                  <button onClick={() => fileRef.current?.click()} className="btn-lime px-5 py-2.5 rounded-[8px] text-xs font-bold">Choose File</button>
                </div>
              </div>
            )}

            {uploading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#060608]/60 backdrop-blur-md z-10">
                <div className="w-64 bg-[#111114] rounded-full h-1.5 border border-[#2a2a38] overflow-hidden">
                  <div className="bg-[#d5ff5f] h-full transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>
                <span className="text-[10px] font-mono text-[#f0f0f8] font-bold">PARSING MODEL DATA ... {progress}%</span>
              </div>
            )}
            
            {/* Terminal Overlay */}
            <Terminal isActive={isTraining && trainingStep > 0} />
          </div>

          <div className="px-4 py-2 border-t border-[#2a2a38] flex items-center gap-4 flex-shrink-0 bg-[#111114]">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-[#d5ff5f]" />
              <span className="text-[10px] font-mono text-[#42424f]">Three.js Engine</span>
            </div>
            {model && <span className="text-[10px] font-mono text-[#d5ff5f]">✓ {model.dof} DOF detected</span>}
            {isTraining && <span className="text-[10px] font-mono text-[#d5ff5f] animate-pulse">● LIVE TRAINING</span>}
            <div className="ml-auto text-[10px] font-mono text-[#42424f]">Grid: 0.5m · Axis: XYZ</div>
          </div>
        </div>

        {/* Joint Tree Panel */}
        {model && (
          <div className="w-[200px] flex-shrink-0 flex flex-col bg-[#111114] border border-[#2a2a38]" style={{ borderRadius: 12 }}>
            <div className="px-3 py-2 border-b border-[#2a2a38]">
              <span className="text-[10px] font-mono text-[#6b6b7e] uppercase tracking-wider">Joint Tree</span>
            </div>
            <div className="flex-1 overflow-y-auto px-2 py-2 flex flex-col gap-1 z4-scroll">
              {model.joints.map((j, i) => (
                <div 
                  key={i} 
                  onClick={() => !isTraining && setSelectedComp({name: j.name, type: "joint"})}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-[5px] transition-colors ${selectedComp?.name === j.name ? "bg-[#d5ff5f]/10 border border-[#d5ff5f]/20" : "hover:bg-[#1e1e28] border border-transparent"} ${isTraining ? 'cursor-default opacity-50' : 'cursor-pointer'}`}
                >
                  <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${selectedComp?.name === j.name ? "bg-[#d5ff5f]" : "bg-[#42424f]"}`} />
                  <div className="flex-1 min-w-0">
                    <p className={`text-[10px] font-mono truncate ${selectedComp?.name === j.name ? "text-[#d5ff5f]" : "text-[#f0f0f8]"}`}>{j.name}</p>
                    <p className="text-[9px] font-mono text-[#42424f]">{j.type}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
