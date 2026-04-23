import { useState, useEffect } from "react";
import { Save, BookOpen, Clock, FileText, Loader2, AlertCircle } from "lucide-react";
import { getNotes, saveNote } from "../api";

export function Notebook() {
  const [currentNote, setCurrentNote] = useState("");
  const [notes, setNotes] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Load notes on mount
  useEffect(() => {
    loadNotes();
  }, []);

  async function loadNotes() {
    setLoading(true);
    setError("");
    const res = await getNotes();
    if (res.success && res.data) {
      setNotes(res.data.notes);
    } else {
      setError(res.message || "Failed to load notes");
    }
    setLoading(false);
  }

  async function handleSave() {
    if (!currentNote.trim() || saving) return;
    setSaving(true);
    setError("");

    const res = await saveNote(currentNote.trim());
    if (res.success && res.data) {
      setNotes(res.data.notes);
      setCurrentNote("");
    } else {
      setError(res.message || "Failed to save note");
    }
    setSaving(false);
  }

  return (
    <div className="flex flex-col gap-6 p-6 min-h-full pb-28">
      
      {/* Header */}
      <header className="flex items-center gap-3 mt-6">
        <div className="w-10 h-10 bg-indigo-50 rounded-full border border-indigo-100 flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-indigo-500" strokeWidth={2} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-[#0F172A]">Lab Notebook</h1>
          <p className="text-xs text-[#64748B]">Record your observations</p>
        </div>
      </header>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 flex gap-3 text-red-700 animate-in fade-in duration-200">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      )}

      {/* Input Area */}
      <div className="flex flex-col gap-4">
        <div className="relative">
          <textarea
            value={currentNote}
            onChange={(e) => setCurrentNote(e.target.value)}
            placeholder="Write your observation here..."
            disabled={saving}
            className="w-full h-40 bg-[#F1F5F9] border border-[#CBD5F5] rounded-2xl p-4 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#38BDF8]/20 focus:border-[#38BDF8] resize-none transition-all shadow-sm disabled:opacity-60"
          />
        </div>
        
        <button 
          onClick={handleSave}
          disabled={!currentNote.trim() || saving}
          className="w-full bg-[#38BDF8] hover:bg-[#0EA5E9] disabled:opacity-50 disabled:hover:bg-[#38BDF8] text-white font-bold py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-sm shadow-[#38BDF8]/25"
        >
          {saving ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Saving…
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              Save Entry
            </>
          )}
        </button>
      </div>

      {/* Saved Notes List */}
      <div className="flex flex-col gap-4 mt-4">
        <h2 className="text-xs font-semibold text-[#64748B] uppercase tracking-widest pl-1 flex items-center gap-2">
          <FileText className="w-3.5 h-3.5" />
          Saved Entries ({notes.length})
        </h2>
        
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 text-[#38BDF8] animate-spin" />
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {[...notes].reverse().map((note, idx) => (
              <div 
                key={idx} 
                className="bg-white border border-[#E2E8F0] rounded-2xl p-4 flex flex-col gap-2 transition-all hover:bg-slate-50 shadow-sm"
              >
                <p className="text-sm text-[#0F172A] leading-relaxed">
                  {note}
                </p>
                <div className="flex items-center gap-1.5 mt-1">
                  <Clock className="w-3 h-3 text-[#94A3B8]" />
                  <span className="text-xs text-[#64748B] font-medium">Entry #{notes.length - idx}</span>
                </div>
              </div>
            ))}
            {notes.length === 0 && (
              <div className="text-center py-8">
                <p className="text-sm text-[#64748B]">No notes saved yet. Start recording your observations!</p>
              </div>
            )}
          </div>
        )}
      </div>

    </div>
  );
}
