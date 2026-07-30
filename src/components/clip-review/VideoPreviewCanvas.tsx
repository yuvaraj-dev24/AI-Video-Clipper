import React, { useRef, useEffect, useState } from 'react';
import { SubtitleItem, CaptionStyle, BrandOverlay } from '../../types/clipReview';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Sliders, 
  Eye, 
  Sparkles,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface VideoPreviewCanvasProps {
  videoUrl: string;
  currentTime: number;
  duration: number;
  fps: number;
  isPlaying: boolean;
  aspectRatio: '9:16' | '16:9' | '1:1';
  subtitles: SubtitleItem[];
  captionStyle: CaptionStyle;
  brandOverlay: BrandOverlay;
  playbackRate: number;
  isMuted: boolean;
  volume: number;
  onTimeUpdate: (time: number) => void;
  onDurationChange: (dur: number) => void;
  onTogglePlay: () => void;
  onStepFrames: (deltaFrames: number) => void;
  onPlaybackRateChange: (rate: number) => void;
  onToggleMute: () => void;
  onVolumeChange: (vol: number) => void;
  onAspectRatioChange: (ratio: '9:16' | '16:9' | '1:1') => void;
}

export const formatTimecode = (seconds: number, fps: number = 30): string => {
  if (isNaN(seconds) || seconds < 0) seconds = 0;
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const frames = Math.floor((seconds % 1) * fps);

  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}:${pad(frames)}`;
};

export const VideoPreviewCanvas: React.FC<VideoPreviewCanvasProps> = ({
  videoUrl,
  currentTime,
  duration,
  fps,
  isPlaying,
  aspectRatio,
  subtitles,
  captionStyle,
  brandOverlay,
  playbackRate,
  isMuted,
  volume,
  onTimeUpdate,
  onDurationChange,
  onTogglePlay,
  onStepFrames,
  onPlaybackRateChange,
  onToggleMute,
  onVolumeChange,
  onAspectRatioChange,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [showOverlayToggle, setShowOverlayToggle] = useState(true);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);

  // Synchronize HTML5 video with state
  useEffect(() => {
    if (!videoRef.current) return;
    if (Math.abs(videoRef.current.currentTime - currentTime) > 0.08) {
      videoRef.current.currentTime = currentTime;
    }
  }, [currentTime]);

  useEffect(() => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.play().catch(() => {});
    } else {
      videoRef.current.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    if (!videoRef.current) return;
    videoRef.current.muted = isMuted;
    videoRef.current.volume = volume;
  }, [isMuted, volume]);

  // Active Subtitle Line for current time
  const activeSubtitle = subtitles.find(
    s => currentTime >= s.startTime && currentTime <= s.endTime
  );

  // Render Overlay (Captions + Brand Logo) on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    if (!showOverlayToggle) return;

    // 1. Draw Subtitles if active line exists
    if (activeSubtitle && activeSubtitle.text) {
      ctx.save();
      const text = activeSubtitle.text;

      // Font size scales with canvas width
      const baseFontSize = (captionStyle.fontSize / 360) * width;
      ctx.font = `bold ${baseFontSize}px ${captionStyle.fontFamily || 'sans-serif'}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const metrics = ctx.measureText(text);
      const textWidth = metrics.width;
      const textHeight = baseFontSize * 1.2;

      // Position Y calculation
      let posY = height * 0.82;
      if (captionStyle.position === 'top') {
        posY = height * 0.15 + (captionStyle.verticalOffset / 100) * height;
      } else if (captionStyle.position === 'center') {
        posY = height * 0.5 + (captionStyle.verticalOffset / 100) * height;
      } else {
        posY = height * 0.85 - (captionStyle.verticalOffset / 100) * height;
      }

      // Draw Background Pill
      if (captionStyle.backgroundOpacity > 0) {
        ctx.fillStyle = captionStyle.backgroundColor || '#000000';
        ctx.globalAlpha = captionStyle.backgroundOpacity;
        const paddingX = baseFontSize * 0.5;
        const paddingY = baseFontSize * 0.3;
        const pillWidth = textWidth + paddingX * 2;
        const pillHeight = textHeight + paddingY;
        const rx = 8;
        const x = width / 2 - pillWidth / 2;
        const y = posY - pillHeight / 2;

        ctx.beginPath();
        ctx.roundRect(x, y, pillWidth, pillHeight, rx);
        ctx.fill();
        ctx.globalAlpha = 1.0;
      }

      // Drop shadow
      if (captionStyle.textShadow) {
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
      }

      // Stroke / Outline
      if (captionStyle.strokeWidth > 0) {
        ctx.strokeStyle = captionStyle.strokeColor || '#000000';
        ctx.lineWidth = (captionStyle.strokeWidth / 360) * width;
        ctx.strokeText(text, width / 2, posY);
      }

      // Text Fill
      if (captionStyle.preset === 'karaoke') {
        // Karaoke gradient highlight simulation
        const grad = ctx.createLinearGradient(
          width / 2 - textWidth / 2,
          0,
          width / 2 + textWidth / 2,
          0
        );
        grad.addColorStop(0, captionStyle.highlightColor || '#FACC15');
        grad.addColorStop(0.6, captionStyle.highlightColor || '#FACC15');
        grad.addColorStop(1, captionStyle.textColor || '#FFFFFF');
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = captionStyle.textColor || '#FFFFFF';
      }

      ctx.fillText(text, width / 2, posY);
      ctx.restore();
    }

    // 2. Draw Brand Logo Overlay if enabled
    if (brandOverlay.enabled && brandOverlay.logoUrl) {
      ctx.save();
      ctx.globalAlpha = brandOverlay.opacity;

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = brandOverlay.logoUrl;

      // Draw logo when loaded or cached
      const drawLogo = () => {
        const logoScale = (brandOverlay.scale / 100) * (width * 0.25);
        const aspect = img.height > 0 ? img.width / img.height : 1;
        const logoW = logoScale;
        const logoH = logoScale / aspect;

        let lx = width * 0.05 + (brandOverlay.offsetX / 100) * width;
        let ly = height * 0.05 + (brandOverlay.offsetY / 100) * height;

        if (brandOverlay.position === 'top-right') {
          lx = width - logoW - width * 0.05 + (brandOverlay.offsetX / 100) * width;
          ly = height * 0.05 + (brandOverlay.offsetY / 100) * height;
        } else if (brandOverlay.position === 'bottom-left') {
          lx = width * 0.05 + (brandOverlay.offsetX / 100) * width;
          ly = height - logoH - height * 0.05 + (brandOverlay.offsetY / 100) * height;
        } else if (brandOverlay.position === 'bottom-right') {
          lx = width - logoW - width * 0.05 + (brandOverlay.offsetX / 100) * width;
          ly = height - logoH - height * 0.05 + (brandOverlay.offsetY / 100) * height;
        } else if (brandOverlay.position === 'center') {
          lx = width / 2 - logoW / 2 + (brandOverlay.offsetX / 100) * width;
          ly = height / 2 - logoH / 2 + (brandOverlay.offsetY / 100) * height;
        }

        ctx.drawImage(img, lx, ly, logoW, logoH);
        ctx.restore();
      };

      if (img.complete) {
        drawLogo();
      } else {
        img.onload = drawLogo;
      }
    }
  }, [
    activeSubtitle,
    captionStyle,
    brandOverlay,
    showOverlayToggle,
    currentTime,
    aspectRatio
  ]);

  const handleFullscreen = () => {
    if (containerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        containerRef.current.requestFullscreen();
      }
    }
  };

  const getAspectContainerStyle = () => {
    switch (aspectRatio) {
      case '9:16':
        return 'max-w-[340px] aspect-[9/16]';
      case '1:1':
        return 'max-w-[480px] aspect-square';
      default:
        return 'w-full aspect-video';
    }
  };

  return (
    <div className="flex flex-col items-center w-full bg-slate-950 p-3 sm:p-5 rounded-3xl border border-slate-800/80 shadow-2xl">
      
      {/* Top Header Controls: Aspect Ratio + Overlay Toggle + Frame Count */}
      <div className="w-full flex items-center justify-between gap-2 mb-3 px-2">
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-800 p-1 rounded-xl">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2">Aspect:</span>
          {(['9:16', '16:9', '1:1'] as const).map(ratio => (
            <button
              key={ratio}
              onClick={() => onAspectRatioChange(ratio)}
              className={`px-2.5 py-1 text-[11px] font-bold rounded-lg transition-all ${
                aspectRatio === ratio
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {ratio}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowOverlayToggle(!showOverlayToggle)}
            className={`px-2.5 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border ${
              showOverlayToggle
                ? 'bg-indigo-950/80 text-indigo-300 border-indigo-700/80'
                : 'bg-slate-900 text-slate-400 border-slate-800'
            }`}
            title="Toggle Captions & Brand Logo Canvas Overlay"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Overlay</span>
          </button>
        </div>
      </div>

      {/* Main Video Screen Container with Canvas Overlay */}
      <div 
        ref={containerRef}
        className={`relative bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex items-center justify-center transition-all ${getAspectContainerStyle()}`}
      >
        {/* HTML5 Video Source */}
        <video
          ref={videoRef}
          src={videoUrl}
          onTimeUpdate={(e) => onTimeUpdate(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => onDurationChange(e.currentTarget.duration)}
          onEnded={() => onTimeUpdate(duration)}
          playsInline
          className="w-full h-full object-cover"
        />

        {/* Real-time Subtitles & Brand Overlay Canvas */}
        <canvas
          ref={canvasRef}
          width={720}
          height={aspectRatio === '9:16' ? 1280 : aspectRatio === '1:1' ? 720 : 405}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Pause/Play Watermark Click Zone */}
        <div 
          onClick={onTogglePlay}
          className="absolute inset-0 cursor-pointer flex items-center justify-center bg-slate-950/20 opacity-0 hover:opacity-100 transition-opacity group"
        >
          <div className="w-14 h-14 rounded-full bg-indigo-600/90 text-white flex items-center justify-center shadow-2xl transform group-hover:scale-110 transition-transform">
            {isPlaying ? <Pause className="w-7 h-7 fill-current" /> : <Play className="w-7 h-7 fill-current ml-1" />}
          </div>
        </div>

        {/* Timecode Badge on Screen */}
        <div className="absolute top-3 left-3 bg-slate-950/90 backdrop-blur-md border border-slate-800 text-white font-mono text-xs font-bold px-3 py-1 rounded-xl shadow-lg flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
          {formatTimecode(currentTime, fps)}
        </div>
      </div>

      {/* Frame Scrubbing & Playback Control Dock */}
      <div className="w-full mt-4 bg-slate-900/90 border border-slate-800/80 rounded-2xl p-3 space-y-3">
        
        {/* Primary Playback Bar */}
        <div className="flex items-center justify-between gap-3">
          
          {/* Precise Frame Steppers & Play/Pause */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => onStepFrames(-10)}
              className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 text-[10px] font-mono font-bold flex items-center gap-0.5"
              title="Step -10 Frames (-330ms)"
            >
              <ChevronLeft className="w-3.5 h-3.5 -mr-1" />
              -10f
            </button>

            <button
              onClick={() => onStepFrames(-1)}
              className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 text-[10px] font-mono font-bold flex items-center gap-0.5"
              title="Step -1 Frame (-33ms)"
            >
              <SkipBack className="w-3.5 h-3.5" />
              -1f
            </button>

            <button
              onClick={onTogglePlay}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-md shadow-indigo-600/30 flex items-center gap-1.5"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              onClick={() => onStepFrames(1)}
              className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 text-[10px] font-mono font-bold flex items-center gap-0.5"
              title="Step +1 Frame (+33ms)"
            >
              <SkipForward className="w-3.5 h-3.5" />
              +1f
            </button>

            <button
              onClick={() => onStepFrames(10)}
              className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 text-[10px] font-mono font-bold flex items-center gap-0.5"
              title="Step +10 Frames (+330ms)"
            >
              +10f
              <ChevronRight className="w-3.5 h-3.5 -ml-1" />
            </button>
          </div>

          {/* Time & Frame Counter readout */}
          <div className="text-right hidden sm:block">
            <span className="font-mono text-xs font-bold text-indigo-400">
              {formatTimecode(currentTime, fps)}
            </span>
            <span className="text-[10px] text-slate-500 block">
              / {formatTimecode(duration, fps)} ({Math.floor(currentTime * fps)}f)
            </span>
          </div>

          {/* Audio, Speed & Fullscreen Controls */}
          <div className="flex items-center gap-2">
            
            {/* Speed selector menu */}
            <div className="relative">
              <button
                onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300 hover:text-white"
              >
                {playbackRate}x
              </button>

              {showSpeedMenu && (
                <div className="absolute right-0 bottom-full mb-2 w-24 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl p-1 z-30">
                  {[0.5, 0.75, 1.0, 1.25, 1.5, 2.0].map(rate => (
                    <button
                      key={rate}
                      onClick={() => {
                        onPlaybackRateChange(rate);
                        setShowSpeedMenu(false);
                      }}
                      className={`w-full text-left px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                        playbackRate === rate ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Mute / Volume button */}
            <button
              onClick={onToggleMute}
              className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
            >
              {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Fullscreen button */}
            <button
              onClick={handleFullscreen}
              className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
              title="Fullscreen Mode"
            >
              <Maximize className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
