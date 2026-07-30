import React from 'react';
import { 
  Scissors, 
  Sparkles, 
  ArrowRight, 
  Video, 
  Play, 
  Download, 
  TrendingUp, 
  Clock, 
  Layers,
  Plus,
  CheckCircle2
} from 'lucide-react';

interface DashboardPageProps {
  setActiveTab: (tab: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ setActiveTab }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* High-Impact Modern Hero Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/90 to-purple-950/80 border border-slate-800 rounded-3xl p-8 sm:p-12 relative overflow-hidden shadow-2xl">
        <div className="max-w-2xl relative z-10 space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-indigo-900/80 border border-indigo-700/80 text-indigo-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            AI Short-Form Video Generator
          </span>

          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Turn Long Videos into <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">Viral Short Clips</span>
          </h1>

          <p className="text-slate-300 text-xs sm:text-base leading-relaxed">
            Upload your podcast, webinar, or YouTube video. Our AI automatically extracts top hook moments, formats vertical 9:16 video, and adds styled subtitles in seconds.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              onClick={() => setActiveTab('generate')}
              className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold rounded-2xl text-sm transition-all shadow-xl shadow-indigo-600/30 flex items-center gap-3"
            >
              <Scissors className="w-5 h-5 text-amber-300" />
              <span>Generate Clips Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => setActiveTab('projects')}
              className="px-6 py-4 bg-slate-950/80 hover:bg-slate-900 border border-slate-800 text-slate-300 font-bold rounded-2xl text-xs transition-all flex items-center gap-2"
            >
              <Video className="w-4 h-4 text-indigo-400" />
              <span>View Saved Projects</span>
            </button>
          </div>
        </div>
      </div>

      {/* Platform Ready Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400 shrink-0">
            <Video className="w-6 h-6" />
          </div>
          <div>
            <p className="text-base font-bold text-white flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              Engine Online
            </p>
            <p className="text-xs text-slate-400 font-medium">Ready for new video uploads</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-950 border border-purple-800 flex items-center justify-center text-purple-400 shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-base font-bold text-white">9:16 Vertical</p>
            <p className="text-xs text-slate-400 font-medium">TikTok, Reels & Shorts preset</p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-950 border border-emerald-800 flex items-center justify-center text-emerald-400 shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-base font-bold text-white">Rule Compliance</p>
            <p className="text-xs text-slate-400 font-medium">Auto-validation active</p>
          </div>
        </div>
      </div>

      {/* 3-Step Guided Workflow Highlights */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-lg font-black text-white">Simple 3-Step Creation Workflow</h2>
            <p className="text-xs text-slate-400">How to create viral short clips in under 2 minutes.</p>
          </div>

          <button
            onClick={() => setActiveTab('generate')}
            className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
          >
            Start Now <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
            <span className="w-8 h-8 rounded-xl bg-indigo-950 border border-indigo-800 text-indigo-400 font-black text-xs flex items-center justify-center">
              01
            </span>
            <h3 className="text-sm font-bold text-white">Upload Media or Link</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Drop your source video or paste YouTube and Google Doc instruction links.
            </p>
          </div>

          <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
            <span className="w-8 h-8 rounded-xl bg-purple-950 border border-purple-800 text-purple-400 font-black text-xs flex items-center justify-center">
              02
            </span>
            <h3 className="text-sm font-bold text-white">AI Requirement Analysis</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              AI parses guideline documents and selects highest-retention hook moments.
            </p>
          </div>

          <div className="p-5 bg-slate-950 border border-slate-800 rounded-2xl space-y-3">
            <span className="w-8 h-8 rounded-xl bg-emerald-950 border border-emerald-800 text-emerald-400 font-black text-xs flex items-center justify-center">
              03
            </span>
            <h3 className="text-sm font-bold text-white">Preview & Instant Export</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Review styled 9:16 vertical clips with animated subtitles and download in 1080p MP4.
            </p>
          </div>
        </div>
      </div>

      {/* Quick Launch Call to Action Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-lg font-extrabold text-white">Ready to extract your next clip?</h3>
          <p className="text-xs text-slate-400">Start the 5-step guided creation experience now.</p>
        </div>

        <button
          onClick={() => setActiveTab('generate')}
          className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all shrink-0"
        >
          <Scissors className="w-4 h-4 text-amber-300" /> Launch AI Clipper
        </button>
      </div>

    </div>
  );
};
