import React from 'react';
import { CaptionStyle } from '../../types/clipReview';
import { 
  Palette, 
  Type, 
  Sparkles, 
  Sliders, 
  Eye, 
  AlignJustify, 
  SunMedium,
  Layers
} from 'lucide-react';

interface CaptionStyleTabProps {
  captionStyle: CaptionStyle;
  onUpdateStyle: (newStyle: Partial<CaptionStyle>) => void;
  onApplyPreset: (presetName: 'tiktok' | 'minimal' | 'cinematic' | 'neon' | 'karaoke') => void;
}

export const CaptionStyleTab: React.FC<CaptionStyleTabProps> = ({
  captionStyle,
  onUpdateStyle,
  onApplyPreset,
}) => {
  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 space-y-5 shadow-xl">
      
      {/* Tab Header */}
      <div className="border-b border-slate-800 pb-3">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <span className="p-1.5 rounded-xl bg-purple-950 text-purple-400">
            <Palette className="w-4 h-4" />
          </span>
          Caption Typography & Visual Styling
        </h2>
        <p className="text-[11px] text-slate-400">
          Customize font, background pills, stroke, shadows, and screen position
        </p>
      </div>

      {/* Preset Style Cards */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-300 block">Style Presets</label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          
          <button
            onClick={() => onApplyPreset('tiktok')}
            className={`p-2.5 rounded-2xl border text-left transition-all ${
              captionStyle.preset === 'tiktok'
                ? 'bg-indigo-950 border-indigo-500 text-white shadow-md'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <span className="text-[10px] font-bold text-indigo-400 block mb-0.5">TikTok / Reels</span>
            <span className="text-xs font-extrabold text-yellow-300 bg-black/80 px-1.5 py-0.5 rounded">
              BOLD WORD
            </span>
          </button>

          <button
            onClick={() => onApplyPreset('minimal')}
            className={`p-2.5 rounded-2xl border text-left transition-all ${
              captionStyle.preset === 'minimal'
                ? 'bg-indigo-950 border-indigo-500 text-white shadow-md'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <span className="text-[10px] font-bold text-slate-300 block mb-0.5">Minimalist Clean</span>
            <span className="text-xs font-medium text-white drop-shadow">
              Clean Sans
            </span>
          </button>

          <button
            onClick={() => onApplyPreset('cinematic')}
            className={`p-2.5 rounded-2xl border text-left transition-all ${
              captionStyle.preset === 'cinematic'
                ? 'bg-indigo-950 border-indigo-500 text-white shadow-md'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <span className="text-[10px] font-bold text-amber-400 block mb-0.5">Cinematic Subtitle</span>
            <span className="text-xs font-serif font-bold text-amber-200">
              Classic Cinema
            </span>
          </button>

          <button
            onClick={() => onApplyPreset('neon')}
            className={`p-2.5 rounded-2xl border text-left transition-all ${
              captionStyle.preset === 'neon'
                ? 'bg-indigo-950 border-indigo-500 text-white shadow-md'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <span className="text-[10px] font-bold text-cyan-400 block mb-0.5">Cyber Neon</span>
            <span className="text-xs font-black text-cyan-300 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]">
              NEON GLOW
            </span>
          </button>

          <button
            onClick={() => onApplyPreset('karaoke')}
            className={`p-2.5 rounded-2xl border text-left transition-all col-span-2 sm:col-span-1 ${
              captionStyle.preset === 'karaoke'
                ? 'bg-indigo-950 border-indigo-500 text-white shadow-md'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <span className="text-[10px] font-bold text-pink-400 block mb-0.5">Karaoke Highlight</span>
            <span className="text-xs font-bold text-pink-300 bg-pink-950/80 px-1.5 py-0.5 rounded border border-pink-700">
              WORD HIGHLIGHT
            </span>
          </button>

        </div>
      </div>

      {/* Fine-Tuning Parameters */}
      <div className="space-y-4 overflow-y-auto pr-1 max-h-[360px] custom-scrollbar">
        
        {/* Font Family & Size */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Font Family</label>
            <select
              value={captionStyle.fontFamily}
              onChange={(e) => onUpdateStyle({ fontFamily: e.target.value })}
              className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="Inter">Inter (Clean Modern)</option>
              <option value="Montserrat">Montserrat (Bold & Modern)</option>
              <option value="Impact">Impact (Viral Meme)</option>
              <option value="Playfair Display">Playfair (Cinematic Serif)</option>
              <option value="Bungee">Bungee (Punchy Display)</option>
              <option value="Roboto">Roboto (Classic Standard)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Font Size ({captionStyle.fontSize}px)
            </label>
            <input
              type="range"
              min="14"
              max="48"
              value={captionStyle.fontSize}
              onChange={(e) => onUpdateStyle({ fontSize: Number(e.target.value) })}
              className="w-full accent-indigo-500 mt-2"
            />
          </div>
        </div>

        {/* Color Palette Controls */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Text Color</label>
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 p-1.5 rounded-xl">
              <input
                type="color"
                value={captionStyle.textColor}
                onChange={(e) => onUpdateStyle({ textColor: e.target.value })}
                className="w-6 h-6 rounded-md bg-transparent cursor-pointer border-0"
              />
              <span className="font-mono text-xs text-white">{captionStyle.textColor}</span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Highlight Color</label>
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 p-1.5 rounded-xl">
              <input
                type="color"
                value={captionStyle.highlightColor}
                onChange={(e) => onUpdateStyle({ highlightColor: e.target.value })}
                className="w-6 h-6 rounded-md bg-transparent cursor-pointer border-0"
              />
              <span className="font-mono text-xs text-white">{captionStyle.highlightColor}</span>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">Background Pill</label>
            <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 p-1.5 rounded-xl">
              <input
                type="color"
                value={captionStyle.backgroundColor}
                onChange={(e) => onUpdateStyle({ backgroundColor: e.target.value })}
                className="w-6 h-6 rounded-md bg-transparent cursor-pointer border-0"
              />
              <span className="font-mono text-xs text-white">{captionStyle.backgroundColor}</span>
            </div>
          </div>
        </div>

        {/* Background Opacity & Stroke Width */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
              Background Opacity ({Math.round(captionStyle.backgroundOpacity * 100)}%)
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={captionStyle.backgroundOpacity}
              onChange={(e) => onUpdateStyle({ backgroundOpacity: Number(e.target.value) })}
              className="w-full accent-indigo-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
              Outline Stroke ({captionStyle.strokeWidth}px)
            </label>
            <input
              type="range"
              min="0"
              max="8"
              value={captionStyle.strokeWidth}
              onChange={(e) => onUpdateStyle({ strokeWidth: Number(e.target.value) })}
              className="w-full accent-indigo-500"
            />
          </div>
        </div>

        {/* Position & Vertical Offset */}
        <div className="pt-2 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">Screen Position</span>
            <div className="flex gap-1">
              {(['top', 'center', 'bottom'] as const).map((pos) => (
                <button
                  key={pos}
                  onClick={() => onUpdateStyle({ position: pos })}
                  className={`px-3 py-1 rounded-xl text-xs font-bold capitalize transition-all ${
                    captionStyle.position === pos
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {pos}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-300 mb-1">
              Vertical Fine-Tune Offset ({captionStyle.verticalOffset}%)
            </label>
            <input
              type="range"
              min="0"
              max="30"
              value={captionStyle.verticalOffset}
              onChange={(e) => onUpdateStyle({ verticalOffset: Number(e.target.value) })}
              className="w-full accent-indigo-500"
            />
          </div>
        </div>

      </div>
    </div>
  );
};
