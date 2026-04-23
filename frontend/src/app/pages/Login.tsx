import { useState } from "react";
import { useNavigate } from "react-router";
import { Beaker, ChevronRight, Loader2 } from "lucide-react";
import { apiLogin } from "../api";
import { useApp } from "../AppContext";

export function Login() {
  const navigate = useNavigate();
  const { setUser, isLoggedIn } = useApp();

  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // If already logged in, redirect
  if (isLoggedIn) {
    navigate("/app", { replace: true });
    return null;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await apiLogin(studentId.trim(), password);

    if (res.success && res.data) {
      setUser(res.data.student_id, res.data.name, res.data.token);
      navigate("/app");
    } else {
      setError(res.message || "Login failed. Please check your credentials.");
    }

    setLoading(false);
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-[#F8FAFC] text-[#0F172A] overflow-hidden relative min-h-screen">
      
      {/* Background Decor */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#38BDF8]/10 rounded-full blur-[80px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-[80px] pointer-events-none" />

      {/* Main Content */}
      <div className="w-full max-w-sm z-10 flex flex-col gap-10">
        
        {/* Header */}
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 bg-white border border-[#E2E8F0] rounded-2xl flex items-center justify-center shadow-sm">
            <Beaker className="w-8 h-8 text-[#38BDF8]" strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] mb-2">LabCast AI</h1>
            <p className="text-sm text-[#64748B]">Your intelligent lab assistant</p>
          </div>
        </div>

        {/* Form Card */}
        <form onSubmit={handleLogin} className="flex flex-col gap-5 bg-white border border-[#E2E8F0] p-6 rounded-[24px] shadow-sm">
          
          {/* Error Banner */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl animate-in fade-in slide-in-from-top-1 duration-200">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#475569] uppercase tracking-wider ml-1">Student ID</label>
            <input 
              type="text" 
              placeholder="e.g. 1RV21EC001" 
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="bg-[#F1F5F9] border border-[#CBD5E1] rounded-xl px-4 py-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/20 focus:border-[#38BDF8] transition-all"
              required
              disabled={loading}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-[#475569] uppercase tracking-wider ml-1">Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-[#F1F5F9] border border-[#CBD5E1] rounded-xl px-4 py-3.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/20 focus:border-[#38BDF8] transition-all"
              required
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="mt-2 bg-[#38BDF8] hover:bg-[#0EA5E9] disabled:opacity-60 text-white font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-sm shadow-[#38BDF8]/25"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in…</span>
              </>
            ) : (
              <>
                <span>Login</span>
                <ChevronRight className="w-4 h-4" />
              </>
            )}
          </button>

          {/* Hint for testing */}
          <p className="text-[11px] text-[#94A3B8] text-center mt-1">
            Demo: 1RV21EC001 / pass123
          </p>
        </form>

      </div>
    </div>
  );
}
