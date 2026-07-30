import React, { useRef, useState } from 'react';
import { SubtitleItem, BrandOverlay } from '../../types/clipReview';
import { formatTimecode } from './VideoPreviewCanvas';
import { 
  ZoomIn, 
  ZoomOut, 
  Layers, 
  Type, 
  ImageIcon, 
  Play, 
  Pause, 
  Scissors,
  Clock,
  Sparkles
} from 'lucide-react';

interface TimelineScrubberProps {
  currentTime: number;
  duration: number;
  fps: number;
  subtitles: SubtitleItem[];
  brandOverlay: BrandOverlay;
  selectedSubtitleId: string | null;
  onSeek: (time: number) => void;
  onSelectSubtitle: (id: string) => void;
  onSplitSubtitleAtPlayhead: () => void;
}

export const TimelineScrubber: React.FC<TimelineScrubberProps> = ({
  currentTime,
  duration,
  fps,
  subtitles,
  brandOverlay,
  selectedSubtitleId,
  onSeek,
  onSelectSubtitle,
  onSplitSubtitleAtPlayhead,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1); // 1x to 4x zoom
  const [isDragging, setIsDragging] = useState(false);

  const safeDuration = duration > 0 ? duration : 60;

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percent = Math.max(0, Math.min(1, clickX / rect.width));
    onSeek(percent * safeDuration);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percent = Math.max(0, Math.min(1, clickX / rect.width));
    onSeek(percent * safeDuration);
  };

  // Time ruler tick markers generator
  const renderTicks = () => {
    const totalSeconds = Math.ceil(safeDuration);
    const step = zoomLevel > 2 ? 1 : zoomLevel > 1 ? 2 : 5;
    const ticks = [];

    for (let sec = 0; sec <= totalSeconds; sec += step) {
      const leftPct = (sec / safeDuration) * 100;
      ticks.push(
        <div 
          key={sec} 
          className="absolute top-0 bottom-0 flex flex-col justify-between pointer-events-none"
          style={{ left: `${leftPct}%` }}
        >
          <div className="h-2 w-px bg-slate-700" />
          <span className="text-[9px] font-mono text-slate-500 transform -translate-x-1/2">
            {sec}s
          </span>
        </div>
      );
    }
    return ticks;
  };

  const playheadPercent = (currentTime / safeDuration) * 100;

  return (
    <div className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-4 space-y-3 shadow-xl">
      
      {/* Timeline Bar Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-900 pb-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-950 text-indigo-400">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-2">
              Multi-Track Clip Timeline
              <span className="text-[10px] font-normal text-slate-400 font-mono">
                ({subtitles.length} Subtitle Blocks)
              </span>
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Split at playhead quick action */}
          <button
            onClick={onSplitSubtitleAtPlayhead}
            className="px-2.5 py-1 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-bold text-amber-300 hover:text-amber-200 flex items-center gap-1 transition-all"
            title="Split active subtitle block at playhead position"
          >
            <Scissors className="w-3 h-3" />
            Split at Playhead
          </button>

          {/* Zoom controls */}
          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1">
            <button
              onClick={() => setZoomLevel(Math.max(1, zoomLevel - 0.5))}
              className="p-1 text-slate-400 hover:text-white rounded-md"
              title="Zoom Out Timeline"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono font-bold text-slate-300 px-1">
              {zoomLevel}x
            </span>
            <button
              onClick={() => setZoomLevel(Math.min(4, zoomLevel + 0.5))}
              className="p-1 text-slate-400 hover:text-white rounded-md"
              title="Zoom In Timeline"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Outer Scrollable Container for Zoom */}
      <div className="overflow-x-auto custom-scrollbar pt-1 pb-2">
        <div 
          style={{ width: `${100 * zoomLevel}%` }} 
          className="relative select-none min-w-full space-y-2"
        >
          {/* Ruler Bar */}
          <div 
            ref={trackRef}
            onClick={handleTimelineClick}
            onMouseDown={() => setIsDragging(true)}
            onMouseUp={() => setIsDragging(false)}
            onMouseLeave={() => setIsDragging(false)}
            onMouseMove={handleMouseMove}
            className="h-6 w-full bg-slate-900 rounded-xl border border-slate-800 relative cursor-pointer overflow-hidden"
          >
            {renderTicks()}
          </div>

          {/* Audio Waveform Track Simulation */}
          <div className="h-8 w-full bg-slate-900/60 rounded-xl border border-slate-800/80 relative overflow-hidden flex items-center px-1">
            <span className="absolute left-2 text-[9px] font-bold text-slate-500 uppercase tracking-wider z-10">
              Audio Waveform
            </span>
            <div className="w-full h-full flex items-center justify-between opacity-30 gap-0.5">
              {Array.from({ length: 80 }).map((_, i) => {
                const heightPct = Math.sin(i * 0.4) * 35 + 45;
                return (
                  <div 
                    key={i} 
                    className="flex-1 bg-indigo-400 rounded-full"
                    style={{ height: `${heightPct}%` }}
                  />
                );
              })}
            </div>
          </div>

          {/* Subtitles Track */}
          <div className="relative h-10 w-full bg-slate-900/80 rounded-xl border border-slate-800 p-1 flex items-center">
            <span className="absolute left-2 text-[9px] font-bold text-indigo-400 uppercase tracking-wider z-10 flex items-center gap-1 pointer-events-none">
              <Type className="w-2.5 h-2.5" />
              Subtitles
            </span>

            <div className="relative w-full h-full">
              {subtitles.map((sub) => {
                const startPct = (sub.startTime / safeDuration) * 100;
                const endPct = (sub.endTime / safeDuration) * 100;
                const widthPct = Math.max(0.8, endPct - startPct);
                const isSelected = sub.id === selectedSubtitleId;
                const isActive = currentTime >= sub.startTime && currentTime <= sub.endTime;

                return (
                  <div
                    key={sub.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSubtitle(sub.id);
                      onSeek(sub.startTime);
                    }}
                    style={{ left: `${startPct}%`, width: `${widthPct}%` }}
                    className={`absolute top-0 bottom-0 rounded-lg px-2 text-[10px] font-medium flex items-center truncate cursor-pointer transition-all border ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-white shadow-md z-20 font-bold ring-2 ring-indigo-400'
                        : isActive
                        ? 'bg-indigo-900/90 text-indigo-200 border-indigo-500 z-10 font-bold'
                        : 'bg-slate-800/90 text-slate-300 border-slate-700 hover:border-indigo-400'
                    }`}
                    title={`"${sub.text}" (${sub.startTime.toFixed(2)}s - ${sub.endTime.toFixed(2)}s)`}
                  >
                    <span className="truncate">{sub.text}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Brand Overlay Track (if active) */}
          {brandOverlay.enabled && (
            <div className="relative h-7 w-full bg-slate-900/60 rounded-xl border border-slate-800/80 p-1 flex items-center">
              <span className="absolute left-2 text-[9px] font-bold text-purple-400 uppercase tracking-wider z-10 flex items-center gap-1 pointer-events-none">
                <ImageIcon className="w-2.5 h-2.5" />
                Logo Overlay
              </span>
              <div className="w-full h-full bg-purple-950/60 border border-purple-800/60 rounded-lg px-2 flex items-center text-[10px] text-purple-300 font-semibold pl-24">
                {brandOverlay.presetName || 'Brand Watermark'} ({brandOverlay.position})
              </div>
            </div>
          )}

          {/* Red Interactive Playhead Needle */}
          <div
            style={{ left: `${playheadPercent}%` }}
            className="absolute top-0 bottom-0 w-0.5 bg-red-500 z-30 pointer-events-none transition-all duration-75 shadow-[0_0_10px_rgba(239,68,68,0.8)]"
          >
            <div className="w-3 h-3 bg-red-500 rounded-full border-2 border-white -ml-[5px] -mt-1 shadow-md" />
          </div>

        </div>
      </div>
    </div>
  );
};
