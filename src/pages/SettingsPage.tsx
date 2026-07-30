import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  User, 
  Settings, 
  KeyRound, 
  Sliders, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Bell, 
  Globe,
  Save,
  Check
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const [defaultAspect, setDefaultAspect] = useState<'9:16' | '16:9' | '1:1'>('9:16');
  const [captionPreset, setCaptionPreset] = useState('tiktok');
  const [autoSilenceRemoval, setAutoSilenceRemoval] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveSettings = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
        <span className="text-[11px] font-bold text-indigo-400 bg-indigo-950 border border-indigo-800 px-3 py-1 rounded-full uppercase tracking-wider inline-block mb-2">
          Platform Configuration
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Account & Video Settings</h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">Manage your account preferences, default video styling, and export defaults.</p>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-950/80 border border-emerald-800/80 rounded-2xl flex items-center gap-2 text-xs text-emerald-300 font-bold animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          Settings saved successfully!
        </div>
      )}

      {/* Account Profile Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
        <h2 className="text-base font-extrabold text-white flex items-center gap-2">
          <User className="w-5 h-5 text-indigo-400" />
          Profile Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Full Name</label>
            <input
              type="text"
              defaultValue={user?.displayName || 'Creator Name'}
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Email Address</label>
            <input
              type="email"
              disabled
              value={user?.email || 'user@example.com'}
              className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800/60 rounded-2xl text-xs text-slate-400 font-medium cursor-not-allowed"
            />
          </div>
        </div>
      </div>

      {/* Video Generation Defaults Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
        <h2 className="text-base font-extrabold text-white flex items-center gap-2">
          <Sliders className="w-5 h-5 text-purple-400" />
          Video Output Defaults
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Default Canvas Aspect Ratio</label>
            <div className="flex gap-3">
              {(['9:16', '16:9', '1:1'] as const).map((ratio) => (
                <button
                  key={ratio}
                  onClick={() => setDefaultAspect(ratio)}
                  className={`px-4 py-2.5 rounded-2xl text-xs font-bold border transition-all ${
                    defaultAspect === ratio
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {ratio} {ratio === '9:16' ? '(Vertical TikTok/Reels)' : ratio === '16:9' ? '(Horizontal YouTube)' : '(Square)'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 mb-1.5">Default Caption Subtitle Style</label>
            <select
              value={captionPreset}
              onChange={(e) => setCaptionPreset(e.target.value)}
              className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white focus:outline-none focus:border-indigo-500 font-medium cursor-pointer"
            >
              <option value="tiktok">Bold Hormozi Yellow Word Highlight</option>
              <option value="minimal">Clean Minimalist White Subtitles</option>
              <option value="neon">Cyber Neon Cyan & Pink Overlay</option>
              <option value="cinematic">Cinematic Classic Serif Font</option>
            </select>
          </div>

          <div className="pt-2 flex items-center justify-between border-t border-slate-800">
            <div>
              <p className="text-xs font-bold text-white">Automatic Silence Removal</p>
              <p className="text-[11px] text-slate-400">Trim dead pauses between sentences for maximum retention pacing.</p>
            </div>
            <button
              onClick={() => setAutoSilenceRemoval(!autoSilenceRemoval)}
              className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${autoSilenceRemoval ? 'bg-indigo-600' : 'bg-slate-800'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white transition-transform ${autoSilenceRemoval ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSaveSettings}
          className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
        >
          <Save className="w-4 h-4" /> Save Preferences
        </button>
      </div>

    </div>
  );
};
