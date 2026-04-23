import { RouterProvider } from "react-router";
import { router } from "./routes";
import { AppProvider } from "./AppContext";

export default function App() {
  return (
    <AppProvider>
      <div className="font-['Inter',sans-serif] min-h-screen bg-[#F8FAFC] text-[#0F172A] selection:bg-[#38BDF8]/30 w-full overflow-hidden">
        <div className="max-w-md mx-auto min-h-screen h-screen relative bg-[#F8FAFC] shadow-2xl flex flex-col">
          <RouterProvider router={router} />
        </div>
      </div>
    </AppProvider>
  );
}
