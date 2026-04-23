import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import {
  User,
  Activity,
  CheckCircle,
  Clock,
  ChevronRight,
  Beaker,
  Loader2,
  ChevronDown,
} from "lucide-react";
import { getDashboard, getExperiments, selectExperiment, getState } from "../api";
import { useApp } from "../AppContext";

function formatExperimentName(name: string): string {
  return name
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function Dashboard() {
  const navigate = useNavigate();
  const { name, setSession } = useApp();

  // Dashboard data
  const [totalExperiments, setTotalExperiments] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [remainingCount, setRemainingCount] = useState(0);

  // Current experiment
  const [currentExperiment, setCurrentExperiment] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [totalSteps, setTotalSteps] = useState(1);
  const [stepTitle, setStepTitle] = useState("");
  const [stepDetails, setStepDetails] = useState("");

  // Experiment selection
  const [experimentList, setExperimentList] = useState<string[]>([]);
  const [showSelector, setShowSelector] = useState(false);
  const [selecting, setSelecting] = useState(false);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);

    // Fetch dashboard
    const dashRes = await getDashboard();
    if (dashRes.success && dashRes.data) {
      const d = dashRes.data;
      setTotalExperiments(d.total_experiments);
      setCompletedCount(d.completed_experiments);
      setRemainingCount(d.total_experiments - d.completed_experiments);
      if (d.current_experiment) {
        setCurrentExperiment(d.current_experiment);
      }
    }

    // Fetch experiments list
    const expRes = await getExperiments();
    if (expRes.success && expRes.data) {
      setExperimentList(expRes.data.experiments);
    }

    // Fetch current state + step info
    const stateRes = await getState();
    if (stateRes.success && stateRes.data) {
      const s = stateRes.data.state;
      const si = stateRes.data.step_info;
      if (s.experiment) {
        setCurrentExperiment(s.experiment);
        setCurrentStep(s.step);
        setSession({
          experiment: s.experiment,
          step: s.step,
          progress: s.progress,
          status: s.status,
          stepInfo: si,
        });
      }
      if (si?.title) {
        setStepTitle(si.title);
        setStepDetails(si.details);
      }
    }

    setLoading(false);
  }

  async function handleSelectExperiment(exp: string) {
    setSelecting(true);
    const res = await selectExperiment(name, exp);
    if (res.success && res.data) {
      const s = res.data.state;
      const si = res.data.step_info;
      setCurrentExperiment(s.experiment);
      setCurrentStep(s.step);
      setTotalSteps(Object.keys(s).length); // rough, will be refined
      setSession({
        experiment: s.experiment,
        step: s.step,
        progress: s.progress,
        status: s.status,
        stepInfo: si,
      });
      if (si?.title) {
        setStepTitle(si.title);
        setStepDetails(si.details);
      }
    }
    setShowSelector(false);
    setSelecting(false);
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#38BDF8] animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-6 min-h-full pb-28">
      
      {/* Header */}
      <header className="flex justify-between items-center mt-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white rounded-full border border-[#E2E8F0] flex items-center justify-center shadow-sm">
            <User className="w-6 h-6 text-[#64748B]" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-sm font-medium text-[#64748B]">Welcome back,</p>
            <h1 className="text-xl font-bold text-[#0F172A]">{name || "Student"}</h1>
          </div>
        </div>
      </header>

      {/* Stats Section */}
      <div className="grid grid-cols-3 gap-3 my-2">
        {/* Total */}
        <div className="bg-white border border-[#E2E8F0] rounded-[20px] p-4 flex flex-col gap-1.5 shadow-sm">
          <Activity className="w-5 h-5 text-indigo-500 mb-1" strokeWidth={2} />
          <span className="text-[10px] uppercase tracking-wider font-semibold text-[#64748B]">Total</span>
          <span className="text-2xl font-bold text-[#0F172A]">{totalExperiments}</span>
        </div>

        {/* Completed */}
        <div className="bg-white border border-[#E2E8F0] rounded-[20px] p-4 flex flex-col gap-1.5 shadow-sm">
          <CheckCircle className="w-5 h-5 text-emerald-500 mb-1" strokeWidth={2} />
          <span className="text-[10px] uppercase tracking-wider font-semibold text-[#64748B]">Done</span>
          <span className="text-2xl font-bold text-[#0F172A]">{completedCount}</span>
        </div>

        {/* Remaining */}
        <div className="bg-white border border-[#E2E8F0] rounded-[20px] p-4 flex flex-col gap-1.5 shadow-sm">
          <Clock className="w-5 h-5 text-amber-500 mb-1" strokeWidth={2} />
          <span className="text-[10px] uppercase tracking-wider font-semibold text-[#64748B]">Left</span>
          <span className="text-2xl font-bold text-[#0F172A]">{remainingCount}</span>
        </div>
      </div>

      {/* Experiment Selector */}
      {!currentExperiment && (
        <div className="mt-2 flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-[#64748B] uppercase tracking-widest pl-1">Select an Experiment</h2>
          <div className="flex flex-col gap-2">
            {experimentList.map((exp) => (
              <button
                key={exp}
                onClick={() => handleSelectExperiment(exp)}
                disabled={selecting}
                className="bg-white border border-[#E2E8F0] rounded-2xl p-4 flex items-center justify-between shadow-sm hover:bg-[#F0F9FF] hover:border-[#BAE6FD] transition-all active:scale-[0.99] disabled:opacity-50"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#F0F9FF] rounded-[12px] border border-[#BAE6FD] flex items-center justify-center">
                    <Beaker className="w-5 h-5 text-[#0284C7]" />
                  </div>
                  <span className="text-sm font-semibold text-[#0F172A]">
                    {formatExperimentName(exp)}
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#94A3B8]" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Current Experiment Card */}
      {currentExperiment && (
        <div className="mt-4 flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-[#64748B] uppercase tracking-widest pl-1">Current Assignment</h2>
          
          <div className="bg-white border border-[#E2E8F0] rounded-[28px] p-6 shadow-sm relative overflow-hidden">
            {/* Subtle bg glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#38BDF8]/5 rounded-full blur-[50px] pointer-events-none" />

            <div className="relative z-10 flex flex-col gap-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F0F9FF] border border-[#BAE6FD] text-[#0284C7] text-xs font-semibold w-max">
                    <Activity className="w-3.5 h-3.5" />
                    Step {currentStep}
                  </span>
                  <h3 className="text-2xl font-bold text-[#0F172A] mt-2 leading-tight">
                    {formatExperimentName(currentExperiment)}
                  </h3>
                  {stepTitle && (
                    <p className="text-sm text-[#475569] mt-1 line-clamp-2">
                      {stepTitle}{stepDetails ? ` — ${stepDetails}` : ""}
                    </p>
                  )}
                </div>
                <div className="w-12 h-12 shrink-0 bg-[#F0F9FF] rounded-[16px] border border-[#BAE6FD] flex items-center justify-center">
                  <Beaker className="w-6 h-6 text-[#0284C7]" />
                </div>
              </div>

              <button 
                onClick={() => navigate("/app/chat")}
                className="w-full bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-[0.98] shadow-sm shadow-[#0F172A]/10"
              >
                Start Experiment
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Change experiment */}
              <button
                onClick={() => setShowSelector(!showSelector)}
                className="text-xs text-[#64748B] hover:text-[#0284C7] flex items-center gap-1 mx-auto transition-colors"
              >
                Change Experiment
                <ChevronDown className={`w-3 h-3 transition-transform ${showSelector ? "rotate-180" : ""}`} />
              </button>
            </div>
          </div>

          {/* Dropdown experiment selector */}
          {showSelector && (
            <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
              {experimentList.map((exp) => (
                <button
                  key={exp}
                  onClick={() => handleSelectExperiment(exp)}
                  disabled={selecting}
                  className={`text-left text-sm px-4 py-3 rounded-xl border transition-all ${
                    exp === currentExperiment
                      ? "bg-[#F0F9FF] border-[#BAE6FD] text-[#0284C7] font-semibold"
                      : "bg-white border-[#E2E8F0] text-[#0F172A] hover:bg-[#F8FAFC]"
                  } disabled:opacity-50`}
                >
                  {formatExperimentName(exp)}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
}
