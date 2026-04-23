import { Outlet, NavLink, useLocation, Navigate } from "react-router";
import { Home, MessageSquare, BookText } from "lucide-react";
import { useApp } from "../AppContext";

export function Layout() {
  const location = useLocation();
  const isChat = location.pathname.includes("/app/chat");
  const { isLoggedIn } = useApp();

  // Route protection — redirect to login if not authenticated
  if (!isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex-1 flex flex-col h-screen max-h-screen overflow-hidden relative">
      <main className={`flex-1 overflow-y-auto w-full flex flex-col hide-scrollbar bg-[#F8FAFC] text-[#0F172A] ${isChat ? '' : 'pb-20'}`}>
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      {!isChat && (
        <nav className="absolute bottom-0 w-full bg-white/90 backdrop-blur-xl border-t border-[#E2E8F0] px-6 py-4 flex justify-between items-center z-50 rounded-t-3xl shadow-[0_-4px_20px_-15px_rgba(0,0,0,0.1)]">
          <NavLink
            to="/app"
            end
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 transition-colors ${
                isActive ? "text-[#38BDF8]" : "text-[#94A3B8] hover:text-[#64748B]"
              }`
            }
          >
            <Home className="w-6 h-6" strokeWidth={2.5} />
            <span className="text-[10px] font-semibold">Home</span>
          </NavLink>
          
          <NavLink
            to="/app/chat"
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 transition-colors ${
                isActive ? "text-[#38BDF8]" : "text-[#94A3B8] hover:text-[#64748B]"
              }`
            }
          >
            <MessageSquare className="w-6 h-6" strokeWidth={2.5} />
            <span className="text-[10px] font-semibold">Experiment</span>
          </NavLink>

          <NavLink
            to="/app/notebook"
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 transition-colors ${
                isActive ? "text-[#38BDF8]" : "text-[#94A3B8] hover:text-[#64748B]"
              }`
            }
          >
            <BookText className="w-6 h-6" strokeWidth={2.5} />
            <span className="text-[10px] font-semibold">Notebook</span>
          </NavLink>
        </nav>
      )}

      {/* Global styles for hide scrollbar */}
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
