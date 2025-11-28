

import { useState } from "react";
import LogViewerPage from "./pages/LogViewerPage";
import JointViewerPage from "./pages/JointViewerPage";

export default function App() {
  const [page, setPage] = useState("joint");

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden">
      <div className="flex gap-2 p-3 border-b border-slate-800 bg-slate-900">
        <TabButton
          active={page === "joint"}
          onClick={() => setPage("joint")}
        >
          🦾 Joint Viewer
        </TabButton>

        <TabButton
          active={page === "log"}
          onClick={() => setPage("log")}
        >
          📜 Log Viewer
        </TabButton>
      </div>
      <main className="flex-1 flex justify-center overflow-hidden p-6">
        {page == 'log' ? <div className="w-full max-w-6xl flex flex-col flex-1 overflow-hidden">
          <LogViewerPage />
        </div> : <JointViewerPage />}

      </main>
    </div>
  );
}


function TabButton({ children, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`
        px-4 py-2 rounded-xl text-sm font-semibold
        transition-all duration-200 cursor-pointer
        border border-slate-800
        ${active
          ? "bg-cyan-500 text-black shadow-md"
          : "bg-slate-800 hover:bg-slate-700 text-slate-300"
        }
      `}
    >
      {children}
    </button>
  );
}
