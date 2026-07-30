import React, { useState } from 'react';
import { SubtitleItem } from '../../types/clipReview';
import { 
  Plus, 
  Trash2, 
  Sparkles, 
  Search, 
  Play, 
  Scissors, 
  Merge, 
  Clock, 
  Wand2, 
  Languages, 
  Check, 
  AlertCircle,
  RefreshCw
} from 'lucide-react';

interface SubtitleEditorTabProps {
  subtitles: SubtitleItem[];
  currentTime: number;
  selectedSubtitleId: string | null;
  onUpdateSubtitle: (id: string, newText: string, newStart?: number, newEnd?: number) => void;
  onAddSubtitle: () => void;
  onDeleteSubtitle: (id: string) => void;
  onSelectSubtitle: (id: string) => void;
  onSeekToSubtitle: (time: number) => void;
  onSplitSubtitle: (id: string, splitTime: number) => void;
  onMergeSubtitles: (id1: string, id2: string) => void;
  onAIRegenerate: (mode: 'fix_grammar' | 'format_tiktok' | 'translate' | 'enhance_tone', targetLang?: string) => void;
  isAIRegenerating: boolean;
}

export const SubtitleEditorTab: React.FC<SubtitleEditorTabProps> = ({
  subtitles,
  currentTime,
  selectedSubtitleId,
  onUpdateSubtitle,
  onAddSubtitle,
  onDeleteSubtitle,
  onSelectSubtitle,
  onSeekToSubtitle,
  onSplitSubtitle,
  onMergeSubtitles,
  onAIRegenerate,
  isAIRegenerating,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAIRegenerateModal, setShowAIRegenerateModal] = useState(false);
  const [targetLang, setTargetLang] = useState('Spanish');
  const [selectedRegenerateMode, setSelectedRegenerateMode] = useState<
    'fix_grammar' | 'format_tiktok' | 'translate' | 'enhance_tone'
  >('fix_grammar');

  const filteredSubtitles = subtitles.filter(s =>
    s.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleRunAIRegenerate = () => {
    onAIRegenerate(selectedRegenerateMode, targetLang);
    setShowAIRegenerateModal(false);
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 space-y-4 shadow-xl">
      
      {/* Tab Header & Action Tools */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-indigo-950 text-indigo-400">
              <Sparkles className="w-4 h-4" />
            </span>
            Subtitle & Caption Editor
          </h2>
          <p className="text-[11px] text-slate-400">
            Edit text, adjust exact timing, split lines, or regenerate with Gemini AI
          </p>
        </div>

        <button
          onClick={() => setShowAIRegenerateModal(true)}
          className="px-3 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-indigo-600/20 flex items-center gap-1.5 shrink-0"
        >
          <Wand2 className="w-3.5 h-3.5 text-purple-200" />
          <span>AI Regenerate</span>
        </button>
      </div>

      {/* Search & Add Bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search subtitles..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <button
          onClick={onAddSubtitle}
          className="px-3 py-1.5 bg-slate-950 border border-slate-800 hover:border-indigo-500 text-slate-300 hover:text-white font-semibold text-xs rounded-xl transition-all flex items-center gap-1 shrink-0"
        >
          <Plus className="w-3.5 h-3.5 text-indigo-400" />
          Add Line
        </button>
      </div>

      {/* List of Subtitles */}
      <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[380px] pr-1 custom-scrollbar">
        {filteredSubtitles.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-xs">
            No subtitles match your search query.
          </div>
        ) : (
          filteredSubtitles.map((sub, index) => {
            const isActive = currentTime >= sub.startTime && currentTime <= sub.endTime;
            const isSelected = sub.id === selectedSubtitleId;
            const nextSub = filteredSubtitles[index + 1];

            return (
              <div
                key={sub.id}
                onClick={() => onSelectSubtitle(sub.id)}
                className={`p-3 rounded-2xl border transition-all space-y-2 ${
                  isActive
                    ? 'bg-indigo-950/70 border-indigo-500/80 shadow-md ring-1 ring-indigo-500/40'
                    : isSelected
                    ? 'bg-slate-950 border-indigo-500/60'
                    : 'bg-slate-950/80 border-slate-800/80 hover:border-slate-700'
                }`}
              >
                {/* Header row with timecode inputs and jump button */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onSeekToSubtitle(sub.startTime)}
                      className="p-1 rounded-lg bg-slate-900 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-900/50"
                      title="Jump playhead to start time"
                    >
                      <Play className="w-3 h-3 fill-current" />
                    </button>

                    <span className="text-[10px] font-mono font-bold text-slate-400">
                      #{index + 1}
                    </span>

                    {/* Start Time Input */}
                    <input
                      type="number"
                      step="0.1"
                      value={sub.startTime}
                      onChange={(e) => onUpdateSubtitle(sub.id, sub.text, Number(e.target.value), sub.endTime)}
                      className="w-16 px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded-md font-mono text-[11px] text-indigo-300 text-center focus:outline-none focus:border-indigo-500"
                    />
                    <span className="text-[10px] text-slate-600">→</span>
                    {/* End Time Input */}
                    <input
                      type="number"
                      step="0.1"
                      value={sub.endTime}
                      onChange={(e) => onUpdateSubtitle(sub.id, sub.text, sub.startTime, Number(e.target.value))}
                      className="w-16 px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded-md font-mono text-[11px] text-indigo-300 text-center focus:outline-none focus:border-indigo-500"
                    />
                    <span className="text-[10px] font-mono text-slate-500">
                      ({(sub.endTime - sub.startTime).toFixed(1)}s)
                    </span>
                  </div>

                  {/* Actions: Merge next & Delete */}
                  <div className="flex items-center gap-1">
                    {nextSub && (
                      <button
                        onClick={() => onMergeSubtitles(sub.id, nextSub.id)}
                        className="p-1 rounded-lg text-slate-500 hover:text-amber-400 hover:bg-slate-900"
                        title="Merge with next subtitle line"
                      >
                        <Merge className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => onDeleteSubtitle(sub.id)}
                      className="p-1 rounded-lg text-slate-500 hover:text-red-400 hover:bg-slate-900"
                      title="Delete Subtitle Line"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Subtitle Text Editable Field */}
                <textarea
                  value={sub.text}
                  onChange={(e) => onUpdateSubtitle(sub.id, e.target.value, sub.startTime, sub.endTime)}
                  rows={2}
                  className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-sans resize-none"
                />
              </div>
            );
          })
        )}
      </div>

      {/* AI Regenerate Modal */}
      {showAIRegenerateModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-purple-400" />
                Gemini AI Subtitle Regeneration
              </h3>
              <button
                onClick={() => setShowAIRegenerateModal(false)}
                className="text-slate-500 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Use Gemini 3.6 Flash to automatically polish, reformat for TikTok, or translate your subtitles in real-time.
            </p>

            {/* Mode selection radio options */}
            <div className="space-y-2">
              <label
                onClick={() => setSelectedRegenerateMode('fix_grammar')}
                className={`p-3 rounded-2xl border cursor-pointer flex items-start gap-3 transition-all ${
                  selectedRegenerateMode === 'fix_grammar'
                    ? 'bg-indigo-950/80 border-indigo-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="mt-0.5 p-1 rounded-lg bg-indigo-900 text-indigo-300">
                  <Check className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Fix Grammar & Capitalization</p>
                  <p className="text-[11px] text-slate-400">Correct spelling, punctuation, and casing errors across all lines.</p>
                </div>
              </label>

              <label
                onClick={() => setSelectedRegenerateMode('format_tiktok')}
                className={`p-3 rounded-2xl border cursor-pointer flex items-start gap-3 transition-all ${
                  selectedRegenerateMode === 'format_tiktok'
                    ? 'bg-indigo-950/80 border-indigo-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="mt-0.5 p-1 rounded-lg bg-purple-900 text-purple-300">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Format for TikTok / Shorts (1–3 Words/Line)</p>
                  <p className="text-[11px] text-slate-400">Split long phrases into punchy fast-paced captions with calculated timing.</p>
                </div>
              </label>

              <label
                onClick={() => setSelectedRegenerateMode('translate')}
                className={`p-3 rounded-2xl border cursor-pointer flex items-start gap-3 transition-all ${
                  selectedRegenerateMode === 'translate'
                    ? 'bg-indigo-950/80 border-indigo-500 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="mt-0.5 p-1 rounded-lg bg-emerald-900 text-emerald-300">
                  <Languages className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-white">Translate Subtitles</p>
                  <p className="text-[11px] text-slate-400 mb-2">Translate entire transcript preserving timing and cadence.</p>

                  {selectedRegenerateMode === 'translate' && (
                    <select
                      value={targetLang}
                      onChange={(e) => setTargetLang(e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                    >
                      <option value="Spanish">Spanish (Español)</option>
                      <option value="French">French (Français)</option>
                      <option value="German">German (Deutsch)</option>
                      <option value="Japanese">Japanese (日本語)</option>
                      <option value="Chinese">Chinese (Mandarin)</option>
                      <option value="Portuguese">Portuguese (Brasil)</option>
                    </select>
                  )}
                </div>
              </label>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-800">
              <button
                onClick={() => setShowAIRegenerateModal(false)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleRunAIRegenerate}
                disabled={isAIRegenerating}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2"
              >
                {isAIRegenerating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Regenerating with Gemini...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-3.5 h-3.5" />
                    Apply Gemini AI Transformation
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
