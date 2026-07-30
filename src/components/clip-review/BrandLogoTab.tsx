import React from 'react';
import { BrandOverlay } from '../../types/clipReview';
import { 
  ImageIcon, 
  Upload, 
  Sliders, 
  Eye, 
  CheckCircle2, 
  Sparkles,
  Grid
} from 'lucide-react';

interface BrandLogoTabProps {
  brandOverlay: BrandOverlay;
  onUpdateBrand: (newOverlay: Partial<BrandOverlay>) => void;
}

const DEFAULT_BRAND_LOGOS = [
  { name: 'Acme Studio Logo', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=150' },
  { name: 'TechBytes Watermark', url: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=150' },
  { name: 'AI Clip Badge', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=150' },
];

export const BrandLogoTab: React.FC<BrandLogoTabProps> = ({
  brandOverlay,
  onUpdateBrand,
}) => {
  return (
    <div className="flex flex-col h-full bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 space-y-5 shadow-xl">
      
      {/* Header with Enable Switch */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-purple-950 text-purple-400">
              <ImageIcon className="w-4 h-4" />
            </span>
            Brand Logo & Watermark Overlay
          </h2>
          <p className="text-[11px] text-slate-400">
            Overlay custom brand logos onto clip frames with precise scaling and alignment
          </p>
        </div>

        <button
          onClick={() => onUpdateBrand({ enabled: !brandOverlay.enabled })}
          className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 border ${
            brandOverlay.enabled
              ? 'bg-purple-950 text-purple-300 border-purple-700 shadow-md'
              : 'bg-slate-950 text-slate-500 border-slate-800'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{brandOverlay.enabled ? 'Overlay Active' : 'Overlay Disabled'}</span>
        </button>
      </div>

      {/* Preset Logo Picker */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-300 block">Select Logo Preset</label>
        <div className="grid grid-cols-3 gap-2">
          {DEFAULT_BRAND_LOGOS.map((logo) => (
            <button
              key={logo.name}
              onClick={() => onUpdateBrand({ logoUrl: logo.url, presetName: logo.name, enabled: true })}
              className={`p-2.5 rounded-2xl border text-left transition-all flex flex-col items-center justify-center gap-1.5 ${
                brandOverlay.logoUrl === logo.url
                  ? 'bg-purple-950 border-purple-500 text-white shadow-md'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
              }`}
            >
              <img src={logo.url} alt={logo.name} className="w-8 h-8 rounded-lg object-cover" />
              <span className="text-[10px] font-bold text-center line-clamp-1">{logo.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Logo Image URL Input */}
      <div>
        <label className="block text-xs font-semibold text-slate-300 mb-1">Custom Image URL</label>
        <input
          type="text"
          value={brandOverlay.logoUrl}
          onChange={(e) => onUpdateBrand({ logoUrl: e.target.value, presetName: 'Custom Upload', enabled: true })}
          placeholder="https://example.com/brand-logo.png"
          className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-purple-500"
        />
      </div>

      {/* Alignment Grid Position Selector */}
      <div className="space-y-2 pt-2 border-t border-slate-800">
        <label className="text-xs font-bold text-slate-300 block">Position Alignment</label>
        
        <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto bg-slate-950 p-2 rounded-2xl border border-slate-800">
          <button
            onClick={() => onUpdateBrand({ position: 'top-left' })}
            className={`p-2.5 rounded-xl font-bold text-[10px] transition-all ${
              brandOverlay.position === 'top-left' ? 'bg-purple-600 text-white' : 'text-slate-500 hover:text-white'
            }`}
          >
            Top Left
          </button>
          <div />
          <button
            onClick={() => onUpdateBrand({ position: 'top-right' })}
            className={`p-2.5 rounded-xl font-bold text-[10px] transition-all ${
              brandOverlay.position === 'top-right' ? 'bg-purple-600 text-white' : 'text-slate-500 hover:text-white'
            }`}
          >
            Top Right
          </button>

          <div />
          <button
            onClick={() => onUpdateBrand({ position: 'center' })}
            className={`p-2 rounded-xl font-bold text-[10px] transition-all ${
              brandOverlay.position === 'center' ? 'bg-purple-600 text-white' : 'text-slate-500 hover:text-white'
            }`}
          >
            Center
          </button>
          <div />

          <button
            onClick={() => onUpdateBrand({ position: 'bottom-left' })}
            className={`p-2.5 rounded-xl font-bold text-[10px] transition-all ${
              brandOverlay.position === 'bottom-left' ? 'bg-purple-600 text-white' : 'text-slate-500 hover:text-white'
            }`}
          >
            Bot Left
          </button>
          <div />
          <button
            onClick={() => onUpdateBrand({ position: 'bottom-right' })}
            className={`p-2.5 rounded-xl font-bold text-[10px] transition-all ${
              brandOverlay.position === 'bottom-right' ? 'bg-purple-600 text-white' : 'text-slate-500 hover:text-white'
            }`}
          >
            Bot Right
          </button>
        </div>
      </div>

      {/* Sliders for Scale & Opacity */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <div>
          <label className="block text-[11px] font-semibold text-slate-300 mb-1">
            Logo Scale ({brandOverlay.scale}%)
          </label>
          <input
            type="range"
            min="10"
            max="60"
            value={brandOverlay.scale}
            onChange={(e) => onUpdateBrand({ scale: Number(e.target.value) })}
            className="w-full accent-purple-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-slate-300 mb-1">
            Opacity ({Math.round(brandOverlay.opacity * 100)}%)
          </label>
          <input
            type="range"
            min="0.1"
            max="1.0"
            step="0.05"
            value={brandOverlay.opacity}
            onChange={(e) => onUpdateBrand({ opacity: Number(e.target.value) })}
            className="w-full accent-purple-500"
          />
        </div>
      </div>

    </div>
  );
};
