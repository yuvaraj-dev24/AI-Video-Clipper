import React, { useState, useEffect } from 'react';
import { 
  SubtitleItem, 
  CaptionStyle, 
  BrandOverlay, 
  SocialPlatform, 
  ResolutionPreset, 
  AspectOrientation,
  ValidationIssue,
  ExportHistoryItem 
} from '../../types/clipReview';
import { 
  Download, 
  FileText, 
  Video, 
  Check, 
  Sparkles, 
  Copy, 
  Code2,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  History,
  Trash2,
  Music,
  Image as ImageIcon,
  Smartphone,
  Monitor,
  Square as SquareIcon,
  Info,
  Sliders,
  Play,
  Share2
} from 'lucide-react';

interface ExportModalProps {
  clipTitle: string;
  subtitles: SubtitleItem[];
  captionStyle: CaptionStyle;
  brandOverlay: BrandOverlay;
  videoUrl: string;
  clipDuration?: number;
  isOpen: boolean;
  onClose: () => void;
}

// Platform Specifications & Recommendations
const PLATFORM_SPECS: Record<SocialPlatform, {
  name: string;
  recommendedOrientation: AspectOrientation;
  recommendedResolution: string;
  maxDurationSec: number;
  maxFileSizeMb: number;
  accentColor: string;
  iconBg: string;
  description: string;
}> = {
  tiktok: {
    name: 'TikTok',
    recommendedOrientation: 'vertical',
    recommendedResolution: '1080p',
    maxDurationSec: 180,
    maxFileSizeMb: 287,
    accentColor: 'text-cyan-400 border-cyan-500/30 bg-cyan-950/40',
    iconBg: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
    description: '1080x1920 (9:16) vertical MP4 with high-contrast centered captions'
  },
  reels: {
    name: 'Instagram Reels',
    recommendedOrientation: 'vertical',
    recommendedResolution: '1080p',
    maxDurationSec: 90,
    maxFileSizeMb: 100,
    accentColor: 'text-pink-400 border-pink-500/30 bg-pink-950/40',
    iconBg: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
    description: '1080x1920 (9:16) vertical MP4, optimal for grid & Explore feed'
  },
  shorts: {
    name: 'YouTube Shorts',
    recommendedOrientation: 'vertical',
    recommendedResolution: '1080p',
    maxDurationSec: 60,
    maxFileSizeMb: 500,
    accentColor: 'text-red-400 border-red-500/30 bg-red-950/40',
    iconBg: 'bg-red-500/10 text-red-400 border-red-500/20',
    description: '1080x1920 (9:16) or 1080x1080 (1:1) vertical video up to 60s'
  },
  facebook: {
    name: 'Facebook Reels',
    recommendedOrientation: 'vertical',
    recommendedResolution: '1080p',
    maxDurationSec: 60,
    maxFileSizeMb: 200,
    accentColor: 'text-blue-400 border-blue-500/30 bg-blue-950/40',
    iconBg: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    description: '1080x1920 (9:16) high bitrate video for mobile Facebook app'
  },
  custom: {
    name: 'Custom Target',
    recommendedOrientation: 'landscape',
    recommendedResolution: '1080p',
    maxDurationSec: 3600,
    maxFileSizeMb: 2000,
    accentColor: 'text-purple-400 border-purple-500/30 bg-purple-950/40',
    iconBg: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    description: 'Fully customizable resolution, orientation & frame dimensions'
  }
};

const INITIAL_EXPORT_HISTORY: ExportHistoryItem[] = [
  {
    id: 'exp-101',
    timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
    clipTitle: 'AI Podcast Highlights #4',
    platform: 'tiktok',
    platformName: 'TikTok',
    resolutionPreset: '1080p',
    orientation: 'vertical',
    dimensions: { width: 1080, height: 1920 },
    fileSizeMb: 18.4,
    status: 'completed',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    hasSubtitles: true,
    hasBrandOverlay: true
  },
  {
    id: 'exp-102',
    timestamp: new Date(Date.now() - 3600000 * 24).toISOString(),
    clipTitle: 'Product Demo Teaser',
    platform: 'reels',
    platformName: 'Instagram Reels',
    resolutionPreset: '4K',
    orientation: 'vertical',
    dimensions: { width: 2160, height: 3840 },
    fileSizeMb: 42.1,
    status: 'completed',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    hasSubtitles: true,
    hasBrandOverlay: false
  }
];

export const ExportModal: React.FC<ExportModalProps> = ({
  clipTitle,
  subtitles,
  captionStyle,
  brandOverlay,
  videoUrl,
  clipDuration = 45,
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'history'>('export');
  
  // Export Settings State
  const [selectedPlatform, setSelectedPlatform] = useState<SocialPlatform>('tiktok');
  const [resolutionPreset, setResolutionPreset] = useState<ResolutionPreset>('1080p');
  const [orientation, setOrientation] = useState<AspectOrientation>('vertical');
  
  // Custom Dimension Overrides
  const [customWidth, setCustomWidth] = useState<number>(1080);
  const [customHeight, setCustomHeight] = useState<number>(1920);

  // Render Pipeline state
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [renderProgress, setRenderProgress] = useState<number>(0);
  const [renderStepText, setRenderStepText] = useState<string>('Initializing engine...');
  const [lastRenderedItem, setLastRenderedItem] = useState<ExportHistoryItem | null>(null);

  // Share & Copy feedback
  const [copiedLink, setCopiedLink] = useState(false);

  // Export History state
  const [exportHistory, setExportHistory] = useState<ExportHistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('clip_review_export_history');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_EXPORT_HISTORY;
  });

  // Save history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('clip_review_export_history', JSON.stringify(exportHistory));
    } catch (e) {
      console.error('Failed to save export history to localStorage', e);
    }
  }, [exportHistory]);

  if (!isOpen) return null;

  // Calculate actual dimensions based on presets or custom input
  const getCalculatedDimensions = (): { width: number; height: number } => {
    if (resolutionPreset === 'custom') {
      return { width: customWidth, height: customHeight };
    }

    if (resolutionPreset === '4K') {
      if (orientation === 'vertical') return { width: 2160, height: 3840 };
      if (orientation === 'landscape') return { width: 3840, height: 2160 };
      return { width: 2160, height: 2160 };
    }

    if (resolutionPreset === '1080p') {
      if (orientation === 'vertical') return { width: 1080, height: 1920 };
      if (orientation === 'landscape') return { width: 1920, height: 1080 };
      return { width: 1080, height: 1080 };
    }

    // 720p
    if (orientation === 'vertical') return { width: 720, height: 1280 };
    if (orientation === 'landscape') return { width: 1280, height: 720 };
    return { width: 720, height: 720 };
  };

  const dimensions = getCalculatedDimensions();

  // Validate Dimensions & Settings
  const validateExportSettings = (): ValidationIssue[] => {
    const issues: ValidationIssue[] = [];
    const spec = PLATFORM_SPECS[selectedPlatform];

    // 1. Check Orientation Match for platform
    if (selectedPlatform !== 'custom') {
      if (spec.recommendedOrientation === 'vertical' && orientation !== 'vertical') {
        issues.push({
          type: 'warning',
          field: 'orientation',
          message: `${spec.name} strongly favors Vertical (9:16) format. Current format is ${orientation}.`
        });
      }
    }

    // 2. Check Dimension bounds & even number check for H.264 codecs
    if (dimensions.width % 2 !== 0 || dimensions.height % 2 !== 0) {
      issues.push({
        type: 'error',
        field: 'dimensions',
        message: 'Video width and height must be even numbers for standard H.264/MP4 encoding.'
      });
    }

    if (dimensions.width < 320 || dimensions.height < 320) {
      issues.push({
        type: 'error',
        field: 'dimensions',
        message: 'Resolution is too low (minimum supported dimension is 320px).'
      });
    }

    if (dimensions.width > 4096 || dimensions.height > 4096) {
      issues.push({
        type: 'warning',
        field: 'dimensions',
        message: 'Dimensions exceed standard 4K bounds (4096px). Render may take significantly longer.'
      });
    }

    // 3. Check Duration Limits
    if (clipDuration > spec.maxDurationSec) {
      issues.push({
        type: 'error',
        field: 'duration',
        message: `Clip length (${clipDuration}s) exceeds ${spec.name}'s maximum limit of ${spec.maxDurationSec}s.`
      });
    }

    // 4. Low Resolution recommendation
    if (resolutionPreset === '720p' && selectedPlatform !== 'custom') {
      issues.push({
        type: 'info',
        field: 'resolution',
        message: '720p renders quickly, but 1080p is recommended for optimal modern mobile display sharpness.'
      });
    }

    return issues;
  };

  const validationIssues = validateExportSettings();
  const hasError = validationIssues.some(i => i.type === 'error');

  // Subtitle Generators
  const generateSRT = () => {
    return subtitles.map((sub, idx) => {
      const formatSrtTime = (sec: number) => {
        const hrs = Math.floor(sec / 3600).toString().padStart(2, '0');
        const mins = Math.floor((sec % 3600) / 60).toString().padStart(2, '0');
        const secs = Math.floor(sec % 60).toString().padStart(2, '0');
        const millis = Math.floor((sec % 1) * 1000).toString().padStart(3, '0');
        return `${hrs}:${mins}:${secs},${millis}`;
      };
      return `${idx + 1}\n${formatSrtTime(sub.startTime)} --> ${formatSrtTime(sub.endTime)}\n${sub.text}\n`;
    }).join('\n');
  };

  const generateVTT = () => {
    const srt = generateSRT().replace(/,/g, '.');
    return `WEBVTT\n\n${srt}`;
  };

  // Helper download trigger
  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Simulated Poster Image Download
  const handleDownloadPoster = () => {
    const canvas = document.createElement('canvas');
    canvas.width = dimensions.width;
    canvas.height = dimensions.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      // Draw background dark canvas
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw gradient overlay
      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, '#1e1b4b');
      grad.addColorStop(1, '#0284c7');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Title Text
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.round(canvas.width * 0.05)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(clipTitle, canvas.width / 2, canvas.height / 2 - 40);

      // Subtitle preview
      if (subtitles.length > 0) {
        ctx.fillStyle = '#fde047';
        ctx.font = `bold ${Math.round(canvas.width * 0.04)}px sans-serif`;
        ctx.fillText(`"${subtitles[0].text}"`, canvas.width / 2, canvas.height / 2 + 40);
      }

      // Download PNG
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${clipTitle.replace(/\s+/g, '_')}_poster.png`;
          a.click();
          URL.revokeObjectURL(url);
        }
      });
    }
  };

  // Audio Track Export Simulation
  const handleDownloadAudio = () => {
    const audioData = `# Dummy MP3 Audio Payload for ${clipTitle}\nDuration: ${clipDuration}s\nSampleRate: 44100Hz`;
    downloadFile(audioData, `${clipTitle.replace(/\s+/g, '_')}_audio.mp3`, 'audio/mp3');
  };

  // Render Video Engine Simulation
  const handleStartRender = () => {
    if (hasError) return;

    setIsRendering(true);
    setRenderProgress(0);
    setRenderStepText('Preparing video buffer & fonts...');

    const steps = [
      { progress: 15, text: 'Decoding source video frames...' },
      { progress: 35, text: 'Baking captions with custom stroke & glow...' },
      { progress: 60, text: 'Applying brand watermark overlay & positioning...' },
      { progress: 85, text: 'Encoding H.264 stream for ' + PLATFORM_SPECS[selectedPlatform].name + '...' },
      { progress: 100, text: 'Finalizing MP4 video package...' }
    ];

    let currentStepIndex = 0;
    const interval = setInterval(() => {
      if (currentStepIndex < steps.length) {
        const step = steps[currentStepIndex];
        setRenderProgress(step.progress);
        setRenderStepText(step.text);
        currentStepIndex++;
      } else {
        clearInterval(interval);
        setIsRendering(false);

        // Add to Export History
        const newItem: ExportHistoryItem = {
          id: `exp-${Date.now().toString().slice(-4)}`,
          timestamp: new Date().toISOString(),
          clipTitle,
          platform: selectedPlatform,
          platformName: PLATFORM_SPECS[selectedPlatform].name,
          resolutionPreset,
          orientation,
          dimensions,
          fileSizeMb: Number((12 + Math.random() * 20).toFixed(1)),
          status: 'completed',
          videoUrl,
          hasSubtitles: subtitles.length > 0,
          hasBrandOverlay: brandOverlay.enabled
        };

        setLastRenderedItem(newItem);
        setExportHistory(prev => [newItem, ...prev]);
      }
    }, 400);
  };

  const handleCopyShareLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const clearHistory = () => {
    if (confirm('Are you sure you want to clear your export history?')) {
      setExportHistory([]);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-3 md:p-6 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 max-w-3xl w-full my-auto space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header with Navigation Tabs */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-600/20 rounded-xl text-indigo-400 border border-indigo-500/30">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  Multi-Platform Export Studio
                </h3>
                <p className="text-xs text-slate-400 font-medium">
                  {clipTitle} &bull; {clipDuration}s duration
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex bg-slate-950 p-1 rounded-2xl border border-slate-800">
              <button
                onClick={() => setActiveTab('export')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'export' 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Download className="w-3.5 h-3.5" />
                Configure & Export
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'history' 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                History ({exportHistory.length})
              </button>
            </div>

            <button 
              onClick={onClose} 
              className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
            >
              ✕
            </button>
          </div>
        </div>

        {/* TAB 1: EXPORT CONFIGURATION STUDIO */}
        {activeTab === 'export' && (
          <div className="space-y-6">
            
            {/* 1. Target Social Platform Preset Picker */}
            <div className="space-y-2.5">
              <label className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                <span>1. Target Social Platform</span>
                <span className="text-[11px] text-slate-400 font-normal">Applies platform optimal specs</span>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {(['tiktok', 'reels', 'shorts', 'facebook', 'custom'] as SocialPlatform[]).map(plat => {
                  const spec = PLATFORM_SPECS[plat];
                  const isSelected = selectedPlatform === plat;
                  return (
                    <button
                      key={plat}
                      onClick={() => {
                        setSelectedPlatform(plat);
                        if (plat !== 'custom') {
                          setOrientation(spec.recommendedOrientation);
                        }
                      }}
                      className={`p-3 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                        isSelected 
                          ? 'bg-slate-800/90 border-indigo-500 shadow-lg shadow-indigo-500/10 ring-1 ring-indigo-500' 
                          : 'bg-slate-950/60 border-slate-800/80 hover:bg-slate-800/50 hover:border-slate-700'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute top-2 right-2 p-0.5 bg-indigo-500 text-white rounded-full">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                      <div className={`p-2 rounded-xl w-fit mb-2 border ${spec.iconBg}`}>
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">{spec.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {spec.recommendedOrientation}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Platform Info Banner */}
              <div className="p-3 bg-slate-950/80 border border-slate-800/90 rounded-2xl flex items-center gap-3 text-xs text-slate-300">
                <Info className="w-4 h-4 text-indigo-400 shrink-0" />
                <span>{PLATFORM_SPECS[selectedPlatform].description}</span>
              </div>
            </div>

            {/* 2. Orientation & Resolution Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Aspect Ratio / Orientation */}
              <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-3">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Orientation & Aspect Ratio
                </label>
                
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'vertical', label: 'Vertical', aspect: '9:16', icon: Smartphone },
                    { id: 'landscape', label: 'Landscape', aspect: '16:9', icon: Monitor },
                    { id: 'square', label: 'Square', aspect: '1:1', icon: SquareIcon }
                  ].map(item => {
                    const Icon = item.icon;
                    const isSelected = orientation === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setOrientation(item.id as AspectOrientation)}
                        className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                          isSelected
                            ? 'bg-indigo-950/80 border-indigo-500 text-indigo-300 font-bold'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-xs">{item.label}</span>
                        <span className="text-[10px] opacity-75 font-mono">({item.aspect})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Resolution Tier Selector */}
              <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-3">
                <label className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
                  Resolution Preset
                </label>

                <div className="grid grid-cols-4 gap-1.5">
                  {(['4K', '1080p', '720p', 'custom'] as ResolutionPreset[]).map(res => {
                    const isSelected = resolutionPreset === res;
                    return (
                      <button
                        key={res}
                        onClick={() => setResolutionPreset(res)}
                        className={`py-2 px-2 rounded-xl text-xs font-bold transition-all border text-center ${
                          isSelected
                            ? 'bg-indigo-600 border-indigo-500 text-white shadow-md shadow-indigo-600/30'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        {res}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Resolution Inputs */}
                {resolutionPreset === 'custom' ? (
                  <div className="flex items-center gap-2 pt-1">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Width (px)</span>
                      <input
                        type="number"
                        value={customWidth}
                        onChange={(e) => setCustomWidth(Math.max(100, Number(e.target.value)))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white font-mono focus:border-indigo-500 outline-none"
                      />
                    </div>
                    <span className="text-slate-500 font-bold mt-4">×</span>
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Height (px)</span>
                      <input
                        type="number"
                        value={customHeight}
                        onChange={(e) => setCustomHeight(Math.max(100, Number(e.target.value)))}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white font-mono focus:border-indigo-500 outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs pt-1 px-1">
                    <span className="text-slate-400">Target Canvas:</span>
                    <span className="font-mono font-bold text-amber-300">
                      {dimensions.width} × {dimensions.height} px
                    </span>
                  </div>
                )}
              </div>

            </div>

            {/* 3. Dimension & Output Validation Engine Results */}
            <div className="p-4 bg-slate-950 border border-slate-800/90 rounded-2xl space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                  Dimension & Format Pre-Flight Validation
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                  hasError 
                    ? 'bg-red-950 text-red-400 border-red-800' 
                    : validationIssues.some(i => i.type === 'warning')
                    ? 'bg-amber-950 text-amber-300 border-amber-800'
                    : 'bg-emerald-950 text-emerald-300 border-emerald-800'
                }`}>
                  {hasError ? 'Validation Failed' : validationIssues.length > 0 ? 'Passed with Warnings' : 'Passed All Checks'}
                </span>
              </div>

              {validationIssues.length === 0 ? (
                <div className="p-3 bg-emerald-950/30 border border-emerald-900/50 rounded-xl flex items-center gap-2.5 text-xs text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Output dimensions ({dimensions.width}×{dimensions.height}) and format strictly align with {PLATFORM_SPECS[selectedPlatform].name} best practices.</span>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {validationIssues.map((issue, idx) => (
                    <div 
                      key={idx}
                      className={`p-2.5 rounded-xl border flex items-start gap-2 text-xs ${
                        issue.type === 'error'
                          ? 'bg-red-950/40 border-red-900/60 text-red-300'
                          : issue.type === 'warning'
                          ? 'bg-amber-950/40 border-amber-900/60 text-amber-300'
                          : 'bg-indigo-950/40 border-indigo-900/60 text-indigo-300'
                      }`}
                    >
                      {issue.type === 'error' ? (
                        <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <span>{issue.message}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 4. Action Section: Start Render vs Instant Package Downloads */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              
              {/* Burned-In Video Render Box (Primary Action) */}
              <div className="md:col-span-2 p-4 bg-gradient-to-br from-indigo-950/50 via-slate-900 to-slate-950 border border-indigo-500/30 rounded-2xl space-y-3 shadow-xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-bold text-white">Burned-In Video Export (MP4)</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">H.264 &bull; AAC Audio</span>
                </div>

                {isRendering ? (
                  <div className="space-y-2 py-2">
                    <div className="flex justify-between text-xs font-bold text-indigo-300">
                      <span>{renderStepText}</span>
                      <span>{renderProgress}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-indigo-900">
                      <div 
                        className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-full transition-all duration-300"
                        style={{ width: `${renderProgress}%` }}
                      />
                    </div>
                  </div>
                ) : lastRenderedItem ? (
                  <div className="p-3 bg-emerald-950/80 border border-emerald-800 rounded-xl flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-emerald-300 flex items-center gap-1">
                        <Check className="w-4 h-4" /> Render Complete!
                      </p>
                      <p className="text-[11px] text-slate-300">Ready for upload to {PLATFORM_SPECS[selectedPlatform].name}</p>
                    </div>
                    <a
                      href={lastRenderedItem.videoUrl}
                      download={`${clipTitle.replace(/\s+/g, '_')}_${selectedPlatform}.mp4`}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-1.5 transition-all shrink-0"
                    >
                      <Download className="w-4 h-4" /> Download MP4
                    </a>
                  </div>
                ) : (
                  <button
                    onClick={handleStartRender}
                    disabled={hasError}
                    className={`w-full py-3 px-4 font-bold text-xs rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 ${
                      hasError
                        ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30 active:scale-[0.99]'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    <span>Render & Export for {PLATFORM_SPECS[selectedPlatform].name} ({dimensions.width}×{dimensions.height})</span>
                  </button>
                )}
              </div>

              {/* Instant Asset Package Downloads */}
              <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl space-y-2 flex flex-col justify-between">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block mb-1">
                  Asset Deliverables
                </span>

                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    onClick={() => downloadFile(generateSRT(), `${clipTitle.replace(/\s+/g, '_')}.srt`, 'text/plain')}
                    className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-indigo-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <FileText className="w-3.5 h-3.5" /> .SRT
                  </button>

                  <button
                    onClick={() => downloadFile(generateVTT(), `${clipTitle.replace(/\s+/g, '_')}.vtt`, 'text/plain')}
                    className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-purple-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Code2 className="w-3.5 h-3.5" /> .VTT
                  </button>

                  <button
                    onClick={handleDownloadAudio}
                    className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Music className="w-3.5 h-3.5" /> .MP3
                  </button>

                  <button
                    onClick={handleDownloadPoster}
                    className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-amber-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <ImageIcon className="w-3.5 h-3.5" /> Poster
                  </button>
                </div>

                <button
                  onClick={() => downloadFile(
                    JSON.stringify({ 
                      clipTitle, 
                      subtitles, 
                      captionStyle, 
                      brandOverlay, 
                      platform: selectedPlatform,
                      resolutionPreset,
                      orientation,
                      dimensions 
                    }, null, 2),
                    `${clipTitle.replace(/\s+/g, '_')}_spec.json`,
                    'application/json'
                  )}
                  className="w-full mt-2 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-emerald-400 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all"
                >
                  <Sparkles className="w-3 h-3" /> Export Full JSON Spec
                </button>
              </div>

            </div>

          </div>
        )}

        {/* TAB 2: EXPORT HISTORY */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-white">Past Export Artifacts</h4>
                <p className="text-xs text-slate-400">Maintains complete log of rendered clips and platform packages</p>
              </div>

              {exportHistory.length > 0 && (
                <button
                  onClick={clearHistory}
                  className="px-3 py-1.5 bg-red-950/40 hover:bg-red-900/60 border border-red-800/50 text-red-300 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear History
                </button>
              )}
            </div>

            {exportHistory.length === 0 ? (
              <div className="p-8 text-center bg-slate-950 border border-slate-800 rounded-2xl space-y-2">
                <History className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs font-bold text-slate-300">No Export History Yet</p>
                <p className="text-[11px] text-slate-500">Render a video or export subtitles to record artifacts here.</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {exportHistory.map((item) => {
                  const platSpec = PLATFORM_SPECS[item.platform] || PLATFORM_SPECS.custom;
                  return (
                    <div 
                      key={item.id}
                      className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-slate-700 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`p-2.5 rounded-xl border ${platSpec.iconBg}`}>
                          <Video className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white">{item.clipTitle}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-indigo-300">
                              {item.platformName}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2">
                            <span>{new Date(item.timestamp).toLocaleString()}</span>
                            <span>&bull;</span>
                            <span className="font-mono text-amber-300">{item.dimensions.width}x{item.dimensions.height} ({item.orientation})</span>
                            <span>&bull;</span>
                            <span>{item.fileSizeMb} MB</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        <a
                          href={item.videoUrl}
                          download={`${item.clipTitle.replace(/\s+/g, '_')}.mp4`}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1 transition-all"
                        >
                          <Download className="w-3.5 h-3.5" /> Re-download
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="pt-3 flex items-center justify-between border-t border-slate-800">
          <button
            onClick={handleCopyShareLink}
            className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1.5"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copiedLink ? 'Review Link Copied!' : 'Copy Shareable Link'}</span>
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-950 border border-slate-800 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition-all"
          >
            Close Studio
          </button>
        </div>

      </div>
    </div>
  );
};
