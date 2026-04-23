import { useState, useRef, useEffect } from "react";
import { Send, AlertTriangle, ArrowLeft, Bot, User, Loader2 } from "lucide-react";
import { useNavigate } from "react-router";
import { sendChat, getState as fetchState } from "../api";
import { useApp } from "../AppContext";
import type { StepInfo } from "../AppContext";

function formatExperimentName(name: string): string {
  return name
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

interface ChatMessage {
  role: "ai" | "user";
  content: string;
}

export function Chat() {
  const navigate = useNavigate();
  const { experiment, step, setSession } = useApp();

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loadingState, setLoadingState] = useState(true);
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  // Step info from backend
  const [stepInfo, setStepInfo] = useState<StepInfo | null>(null);
  const [totalSteps, setTotalSteps] = useState(1);
  const [currentStep, setCurrentStep] = useState(step);
  const [currentExperiment, setCurrentExperiment] = useState(experiment);

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Load current state on mount
  useEffect(() => {
    loadState();
  }, []);

  async function loadState() {
    setLoadingState(true);
    const res = await fetchState();
    if (res.success && res.data) {
      const s = res.data.state;
      const si = res.data.step_info;
      setCurrentStep(s.step);
      setCurrentExperiment(s.experiment);
      setStepInfo(si);
      setSession({
        experiment: s.experiment,
        step: s.step,
        progress: s.progress,
        status: s.status,
        stepInfo: si,
      });

      // Add initial AI greeting if no messages yet
      if (messages.length === 0 && si?.title) {
        setMessages([
          {
            role: "ai",
            content: `Welcome! You're on Step ${s.step}: "${si.title}". ${si.details ? si.details : ""} Ask me anything about this step.`,
          },
        ]);
      }
    }
    setLoadingState(false);
  }

  const handleSend = async () => {
    if (!input.trim() || sending) return;

    const userMessage = input.trim();
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setInput("");
    setSending(true);

    const res = await sendChat(userMessage);

    if (res.success && res.data) {
      setMessages((prev) => [...prev, { role: "ai", content: res.data!.reply }]);

      // Update state from response
      const s = res.data.state;
      if (s) {
        setCurrentStep(s.step);
        setSession({
          step: s.step,
          progress: s.progress,
          status: s.status,
        });
      }
    } else {
      setMessages((prev) => [
        ...prev,
        { role: "ai", content: `⚠ Error: ${res.message || "Failed to get response. Please try again."}` },
      ]);
    }

    setSending(false);
  };

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  return (
    <div className="flex flex-col h-full relative z-0 text-[#0F172A]">
      
      {/* Top Header */}
      <div className="flex items-center gap-4 px-4 py-4 border-b border-[#E2E8F0] bg-white/90 backdrop-blur-xl z-20 shadow-sm">
        <button 
          onClick={() => navigate(-1)} 
          className="p-2 rounded-xl bg-white border border-[#E2E8F0] text-[#64748B] active:scale-[0.98] transition-all hover:bg-[#F8FAFC]"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex flex-col">
          <h1 className="text-sm font-semibold text-[#0F172A]">
            {currentExperiment ? formatExperimentName(currentExperiment) : "Lab Chat"}
          </h1>
          <span className="text-xs text-[#38BDF8] font-medium tracking-wide">
            Step {currentStep}
          </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col p-4 gap-6 hide-scrollbar relative">
        
        {/* Loading state */}
        {loadingState && (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 text-[#38BDF8] animate-spin" />
          </div>
        )}

        {/* Step Info Card */}
        {!loadingState && stepInfo?.title && (
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-sm mb-2 shrink-0">
            <h2 className="text-xl font-bold text-[#0F172A] mb-4 leading-tight">{stepInfo.title}</h2>
            
            {stepInfo.details && (
              <ul className="flex flex-col gap-2 mb-5">
                {stepInfo.details.split(". ").filter(Boolean).map((line, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#475569] leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8] mt-1.5 shrink-0" />
                    {line.endsWith(".") ? line : `${line}.`}
                  </li>
                ))}
              </ul>
            )}

            {stepInfo.warning && (
              <div className="bg-[#FEF3C7] border border-[#FDE68A] rounded-xl p-3.5 flex gap-3 text-[#92400E]">
                <AlertTriangle className="w-5 h-5 shrink-0" strokeWidth={2.5} />
                <p className="text-xs leading-relaxed font-medium">
                  {stepInfo.warning}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Chat Messages */}
        <div className="flex flex-col gap-4">
          {messages.map((msg, idx) => (
            <div 
              key={idx} 
              className={`flex w-full ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className="flex items-end gap-2 max-w-[85%]">
                
                {msg.role === "ai" && (
                  <div className="w-8 h-8 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center shrink-0 mb-1">
                    <Bot className="w-4 h-4 text-[#64748B]" />
                  </div>
                )}
                
                <div 
                  className={`px-4 py-3 rounded-2xl text-[14px] leading-relaxed shadow-sm ${
                    msg.role === "user" 
                      ? "bg-[#38BDF8] text-white rounded-br-sm border border-[#0EA5E9]" 
                      : "bg-[#F1F5F9] text-[#0F172A] rounded-bl-sm border border-[#E2E8F0]"
                  }`}
                >
                  {msg.content}
                </div>

                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center shrink-0 mb-1 shadow-sm">
                    <User className="w-4 h-4 text-[#64748B]" />
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {sending && (
            <div className="flex w-full justify-start">
              <div className="flex items-end gap-2">
                <div className="w-8 h-8 rounded-full bg-[#F1F5F9] border border-[#E2E8F0] flex items-center justify-center shrink-0 mb-1">
                  <Bot className="w-4 h-4 text-[#64748B]" />
                </div>
                <div className="px-5 py-4 rounded-2xl rounded-bl-sm bg-[#F1F5F9] border border-[#E2E8F0] shadow-sm flex gap-1.5 items-center">
                  <span className="w-2 h-2 rounded-full bg-[#94A3B8] animate-bounce [animation-delay:0ms]" />
                  <span className="w-2 h-2 rounded-full bg-[#94A3B8] animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 rounded-full bg-[#94A3B8] animate-bounce [animation-delay:300ms]" />
                </div>
              </div>
            </div>
          )}

          <div ref={endOfMessagesRef} className="h-4" />
        </div>
      </div>

      {/* Bottom Input Area */}
      <div className="px-4 py-3 border-t border-[#E2E8F0] bg-white/90 backdrop-blur-xl shrink-0 shadow-sm">
        <div className="flex gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={sending ? "Waiting for response…" : "Type your message..."}
            disabled={sending}
            className="flex-1 bg-[#F1F5F9] border border-[#CBD5F5] rounded-2xl px-5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/20 focus:border-[#38BDF8] disabled:opacity-60"
          />
          <button 
            onClick={handleSend}
            disabled={sending || !input.trim()}
            className="w-12 h-12 shrink-0 rounded-2xl bg-[#38BDF8] hover:bg-[#0EA5E9] disabled:opacity-50 text-white flex items-center justify-center transition-colors shadow-sm active:scale-[0.98]"
          >
            {sending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5 ml-1" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
