import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  ReviewStatus, 
  SubtitleItem, 
  CaptionStyle, 
  BrandOverlay, 
  VersionSnapshot, 
  ReviewAuditLog 
} from '../types/clipReview';

import { VideoPreviewCanvas } from './clip-review/VideoPreviewCanvas';
import { TimelineScrubber } from './clip-review/TimelineScrubber';
import { SubtitleEditorTab } from './clip-review/SubtitleEditorTab';
import { CaptionStyleTab } from './clip-review/CaptionStyleTab';
import { BrandLogoTab } from './clip-review/BrandLogoTab';
import { ReviewWorkflowModal } from './clip-review/ReviewWorkflowModal';
import { VersionHistoryModal } from './clip-review/VersionHistoryModal';
import { ExportModal } from './clip-review/ExportModal';

import { 
  Undo, 
  Redo, 
  History, 
  CheckCircle2, 
  XCircle, 
  Download, 
  Save, 
  Sparkles, 
  Layers, 
  Palette, 
  ImageIcon, 
  Type, 
  MessageSquare,
  Clock,
  Video,
  ShieldCheck,
  ChevronDown,
  RefreshCw,
  Wand2
} from 'lucide-react';

// Sample Default Subtitles for initial clip draft
const INITIAL_SUBTITLES: SubtitleItem[] = [
  { id: 'sub_1', startTime: 0.0, endTime: 3.2, text: 'Unlocking core productivity hack for software engineers' },
  { id: 'sub_2', startTime: 3.5, endTime: 7.1, text: 'Most founders get this completely backwards when building SaaS' },
  { id: 'sub_3', startTime: 7.5, endTime: 11.4, text: 'Here is the exact framework we use to scale without burnout' },
  { id: 'sub_4', startTime: 12.0, endTime: 15.8, text: 'Stop wasting hours on low leverage repetitive tasks' },
  { id: 'sub_5', startTime: 16.2, endTime: 20.0, text: 'Focus on automated workflows and intelligent AI pipelines first' },
  { id: 'sub_6', startTime: 20.5, endTime: 24.8, text: 'The results will speak for themselves within 30 days!' }
];

const INITIAL_CAPTION_STYLE: CaptionStyle = {
  preset: 'tiktok',
  fontFamily: 'Inter',
  fontSize: 28,
  textColor: '#FFFFFF',
  highlightColor: '#FACC15',
  backgroundColor: '#000000',
  backgroundOpacity: 0.75,
  strokeColor: '#000000',
  strokeWidth: 3,
  textShadow: true,
  position: 'bottom',
  verticalOffset: 8
};

const INITIAL_BRAND_OVERLAY: BrandOverlay = {
  enabled: true,
  logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=150',
  presetName: 'Acme Studio Logo',
  position: 'top-right',
  offsetX: 0,
  offsetY: 0,
  scale: 25,
  opacity: 0.9
};

const SAMPLE_CLIPS = [
  {
    id: 'clip_01',
    title: 'Clip #01: Unlocking Core Productivity Hack',
    duration: 25,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    aspectRatio: '9:16' as const
  },
  {
    id: 'clip_02',
    title: 'Clip #02: The AI Revolution Nobody Talked About',
    duration: 32,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    aspectRatio: '9:16' as const
  },
  {
    id: 'clip_03',
    title: 'Clip #03: Relational vs NoSQL Architecture',
    duration: 28,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    aspectRatio: '16:9' as const
  }
];

export const ClipReviewWorkspace: React.FC = () => {
  const { user } = useAuth();

  // Active clip selection
  const [selectedClipIndex, setSelectedClipIndex] = useState(0);
  const activeClip = SAMPLE_CLIPS[selectedClipIndex];

  // Primary Workspace State
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(activeClip.duration);
  const [fps, setFps] = useState(30);
  const [isPlaying, setIsPlaying] = useState(false);
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9' | '1:1'>(activeClip.aspectRatio);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1.0);

  // Subtitles & Styling & Logo
  const [subtitles, setSubtitles] = useState<SubtitleItem[]>(INITIAL_SUBTITLES);
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>(INITIAL_CAPTION_STYLE);
  const [brandOverlay, setBrandOverlay] = useState<BrandOverlay>(INITIAL_BRAND_OVERLAY);
  const [selectedSubtitleId, setSelectedSubtitleId] = useState<string | null>('sub_1');

  // Review Workflow Status & Audit Logs
  const [status, setStatus] = useState<ReviewStatus>('PENDING');
  const [auditLogs, setAuditLogs] = useState<ReviewAuditLog[]>([
    {
      id: 'log_1',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      reviewerName: 'Gemini AI Assistant',
      action: 'SNAPSHOT_CREATED',
      notes: 'Initial clip draft created automatically from long-form video.'
    }
  ]);

  // Undo / Redo History Stack
  interface WorkspaceSnapshot {
    subtitles: SubtitleItem[];
    captionStyle: CaptionStyle;
    brandOverlay: BrandOverlay;
  }
  const [history, setHistory] = useState<WorkspaceSnapshot[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Version Snapshots
  const [versions, setVersions] = useState<VersionSnapshot[]>([
    {
      versionId: 'v1.0',
      versionName: 'v1.0 - AI Initial Draft',
      timestamp: 'Today at 09:15 AM',
      author: 'Gemini AI Pipeline',
      status: 'PENDING',
      subtitles: INITIAL_SUBTITLES,
      captionStyle: INITIAL_CAPTION_STYLE,
      brandOverlay: INITIAL_BRAND_OVERLAY,
      changeNotes: 'Initial raw subtitle transcript and style'
    }
  ]);
  const [currentVersionId, setCurrentVersionId] = useState('v1.0');

  // Autosave status indicator
  const [autosaveStatus, setAutosaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [lastSavedTime, setLastSavedTime] = useState<string>('Just now');

  // Modal states
  const [workflowModalMode, setWorkflowModalMode] = useState<'approve' | 'reject' | 'history' | null>(null);
  const [showVersionHistoryModal, setShowVersionHistoryModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  // Active Tab on Right Inspector Panel
  const [activeTab, setActiveTab] = useState<'subtitles' | 'style' | 'logo' | 'review'>('subtitles');

  // AI Regenerating loading state
  const [isAIRegenerating, setIsAIRegenerating] = useState(false);

  // Push state to Undo history stack
  const pushHistoryState = useCallback((newSubs: SubtitleItem[], newStyle: CaptionStyle, newBrand: BrandOverlay) => {
    const newSnapshot: WorkspaceSnapshot = {
      subtitles: JSON.parse(JSON.stringify(newSubs)),
      captionStyle: { ...newStyle },
      brandOverlay: { ...newBrand }
    };

    setHistory(prev => {
      const sliced = prev.slice(0, historyIndex + 1);
      return [...sliced, newSnapshot];
    });
    setHistoryIndex(prev => prev + 1);
    setAutosaveStatus('unsaved');
  }, [historyIndex]);

  // Initialize history on mount
  useEffect(() => {
    if (history.length === 0) {
      pushHistoryState(INITIAL_SUBTITLES, INITIAL_CAPTION_STYLE, INITIAL_BRAND_OVERLAY);
    }
  }, []);

  // Autosave mechanism to localStorage
  useEffect(() => {
    if (autosaveStatus === 'unsaved') {
      setAutosaveStatus('saving');
      const timer = setTimeout(() => {
        const payload = {
          subtitles,
          captionStyle,
          brandOverlay,
          status,
          updatedAt: new Date().toISOString()
        };
        localStorage.setItem(`clip_review_${activeClip.id}`, JSON.stringify(payload));
        setAutosaveStatus('saved');
        setLastSavedTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [subtitles, captionStyle, brandOverlay, status, autosaveStatus, activeClip.id]);

  // Keyboard shortcuts (Ctrl+Z for Undo, Ctrl+Y or Cmd+Shift+Z for Redo)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [historyIndex, history]);

  // Undo Handler
  const handleUndo = () => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setSubtitles(JSON.parse(JSON.stringify(prev.subtitles)));
      setCaptionStyle({ ...prev.captionStyle });
      setBrandOverlay({ ...prev.brandOverlay });
      setHistoryIndex(historyIndex - 1);
      setAutosaveStatus('unsaved');
    }
  };

  // Redo Handler
  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setSubtitles(JSON.parse(JSON.stringify(next.subtitles)));
      setCaptionStyle({ ...next.captionStyle });
      setBrandOverlay({ ...next.brandOverlay });
      setHistoryIndex(historyIndex + 1);
      setAutosaveStatus('unsaved');
    }
  };

  // Frame Stepper (-10, -1, +1, +10)
  const handleStepFrames = (deltaFrames: number) => {
    const frameDuration = 1 / fps;
    const newTime = Math.max(0, Math.min(duration, currentTime + deltaFrames * frameDuration));
    setCurrentTime(newTime);
    setIsPlaying(false);
  };

  // Update Subtitle line
  const handleUpdateSubtitle = (id: string, text: string, start?: number, end?: number) => {
    const updated = subtitles.map(s => {
      if (s.id === id) {
        return {
          ...s,
          text,
          startTime: start !== undefined ? start : s.startTime,
          endTime: end !== undefined ? end : s.endTime
        };
      }
      return s;
    });
    setSubtitles(updated);
    pushHistoryState(updated, captionStyle, brandOverlay);
  };

  // Add Subtitle Line
  const handleAddSubtitle = () => {
    const lastSub = subtitles[subtitles.length - 1];
    const newStart = lastSub ? lastSub.endTime + 0.5 : 0;
    const newSub: SubtitleItem = {
      id: `sub_${Date.now()}`,
      startTime: newStart,
      endTime: newStart + 3.0,
      text: 'New subtitle caption line...'
    };
    const updated = [...subtitles, newSub];
    setSubtitles(updated);
    setSelectedSubtitleId(newSub.id);
    pushHistoryState(updated, captionStyle, brandOverlay);
  };

  // Delete Subtitle Line
  const handleDeleteSubtitle = (id: string) => {
    const updated = subtitles.filter(s => s.id !== id);
    setSubtitles(updated);
    pushHistoryState(updated, captionStyle, brandOverlay);
  };

  // Split Subtitle Line at Playhead
  const handleSplitSubtitleAtPlayhead = () => {
    const target = subtitles.find(s => currentTime >= s.startTime && currentTime <= s.endTime);
    if (!target) {
      alert('Playhead is not currently over a subtitle block to split.');
      return;
    }

    const words = target.text.split(/\s+/);
    if (words.length < 2) {
      alert('Subtitle text is too short to split into two lines.');
      return;
    }

    const midIdx = Math.floor(words.length / 2);
    const text1 = words.slice(0, midIdx).join(' ');
    const text2 = words.slice(midIdx).join(' ');

    const sub1: SubtitleItem = {
      ...target,
      endTime: currentTime,
      text: text1
    };

    const sub2: SubtitleItem = {
      id: `sub_${Date.now()}`,
      startTime: currentTime,
      endTime: target.endTime,
      text: text2
    };

    const updated = subtitles.flatMap(s => (s.id === target.id ? [sub1, sub2] : [s]));
    setSubtitles(updated);
    pushHistoryState(updated, captionStyle, brandOverlay);
  };

  // Merge Two Subtitle Lines
  const handleMergeSubtitles = (id1: string, id2: string) => {
    const sub1 = subtitles.find(s => s.id === id1);
    const sub2 = subtitles.find(s => s.id === id2);
    if (!sub1 || !sub2) return;

    const merged: SubtitleItem = {
      id: sub1.id,
      startTime: sub1.startTime,
      endTime: sub2.endTime,
      text: `${sub1.text} ${sub2.text}`
    };

    const updated = subtitles.filter(s => s.id !== id2).map(s => (s.id === id1 ? merged : s));
    setSubtitles(updated);
    pushHistoryState(updated, captionStyle, brandOverlay);
  };

  // Update Caption Style
  const handleUpdateStyle = (newStyle: Partial<CaptionStyle>) => {
    const updated = { ...captionStyle, ...newStyle };
    setCaptionStyle(updated);
    pushHistoryState(subtitles, updated, brandOverlay);
  };

  // Apply Caption Style Preset
  const handleApplyPreset = (presetName: 'tiktok' | 'minimal' | 'cinematic' | 'neon' | 'karaoke') => {
    let presetConfig: Partial<CaptionStyle> = { preset: presetName };

    switch (presetName) {
      case 'tiktok':
        presetConfig = {
          preset: 'tiktok',
          fontFamily: 'Inter',
          fontSize: 32,
          textColor: '#FFFFFF',
          highlightColor: '#FACC15',
          backgroundColor: '#000000',
          backgroundOpacity: 0.8,
          strokeColor: '#000000',
          strokeWidth: 4,
          textShadow: true,
          position: 'bottom',
          verticalOffset: 10
        };
        break;
      case 'minimal':
        presetConfig = {
          preset: 'minimal',
          fontFamily: 'Inter',
          fontSize: 24,
          textColor: '#FFFFFF',
          highlightColor: '#FFFFFF',
          backgroundColor: '#000000',
          backgroundOpacity: 0.0,
          strokeColor: '#000000',
          strokeWidth: 0,
          textShadow: true,
          position: 'bottom',
          verticalOffset: 12
        };
        break;
      case 'cinematic':
        presetConfig = {
          preset: 'cinematic',
          fontFamily: 'Playfair Display',
          fontSize: 26,
          textColor: '#FEF08A',
          highlightColor: '#EAB308',
          backgroundColor: '#000000',
          backgroundOpacity: 0.9,
          strokeColor: '#000000',
          strokeWidth: 2,
          textShadow: true,
          position: 'bottom',
          verticalOffset: 5
        };
        break;
      case 'neon':
        presetConfig = {
          preset: 'neon',
          fontFamily: 'Montserrat',
          fontSize: 30,
          textColor: '#67E8F9',
          highlightColor: '#EC4899',
          backgroundColor: '#0F172A',
          backgroundOpacity: 0.85,
          strokeColor: '#06B6D4',
          strokeWidth: 3,
          textShadow: true,
          position: 'bottom',
          verticalOffset: 10
        };
        break;
      case 'karaoke':
        presetConfig = {
          preset: 'karaoke',
          fontFamily: 'Impact',
          fontSize: 34,
          textColor: '#FFFFFF',
          highlightColor: '#F43F5E',
          backgroundColor: '#000000',
          backgroundOpacity: 0.85,
          strokeColor: '#000000',
          strokeWidth: 5,
          textShadow: true,
          position: 'bottom',
          verticalOffset: 10
        };
        break;
    }

    const updated = { ...captionStyle, ...presetConfig };
    setCaptionStyle(updated);
    pushHistoryState(subtitles, updated, brandOverlay);
  };

  // Update Brand Logo Overlay
  const handleUpdateBrand = (newOverlay: Partial<BrandOverlay>) => {
    const updated = { ...brandOverlay, ...newOverlay };
    setBrandOverlay(updated);
    pushHistoryState(subtitles, captionStyle, updated);
  };

  // AI Subtitle Regeneration API Call
  const handleAIRegenerateSubtitles = async (
    mode: 'fix_grammar' | 'format_tiktok' | 'translate' | 'enhance_tone',
    targetLang?: string
  ) => {
    setIsAIRegenerating(true);
    try {
      const response = await fetch('/api/clip-review/ai-regenerate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          subtitles,
          mode,
          targetLanguage: targetLang
        })
      });

      const json = await response.json();
      if (json.success && json.data) {
        setSubtitles(json.data.subtitles);
        pushHistoryState(json.data.subtitles, captionStyle, brandOverlay);

        const newLog: ReviewAuditLog = {
          id: `log_${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          reviewerName: user?.displayName || 'Editor',
          action: 'REGENERATED',
          notes: json.data.summary
        };
        setAuditLogs(prev => [newLog, ...prev]);
      } else {
        alert(`AI Regeneration: ${json.error || 'Failed to transform subtitles.'}`);
      }
    } catch (err) {
      console.error('AI Subtitle Regeneration error:', err);
    } finally {
      setIsAIRegenerating(false);
    }
  };

  // Approve Workflow
  const handleApproveClip = (notes: string) => {
    setStatus('APPROVED');
    const newLog: ReviewAuditLog = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      reviewerName: user?.displayName || 'Lead Reviewer',
      action: 'APPROVED',
      notes
    };
    setAuditLogs(prev => [newLog, ...prev]);

    // Create a version snapshot on approval
    const newVer: VersionSnapshot = {
      versionId: `v${(versions.length + 1).toFixed(1)}`,
      versionName: `v${(versions.length + 1).toFixed(1)} - Client Approved`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      author: user?.displayName || 'Reviewer',
      status: 'APPROVED',
      subtitles: JSON.parse(JSON.stringify(subtitles)),
      captionStyle: { ...captionStyle },
      brandOverlay: { ...brandOverlay },
      changeNotes: notes
    };
    setVersions(prev => [newVer, ...prev]);
    setCurrentVersionId(newVer.versionId);
  };

  // Reject Workflow
  const handleRejectClip = (reason: string, notes: string) => {
    setStatus('REJECTED');
    const newLog: ReviewAuditLog = {
      id: `log_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      reviewerName: user?.displayName || 'Lead Reviewer',
      action: 'REJECTED',
      rejectionReason: reason,
      notes
    };
    setAuditLogs(prev => [newLog, ...prev]);
  };

  // Restore Version Snapshot
  const handleRestoreVersion = (snapshot: VersionSnapshot) => {
    setSubtitles(JSON.parse(JSON.stringify(snapshot.subtitles)));
    setCaptionStyle({ ...snapshot.captionStyle });
    setBrandOverlay({ ...snapshot.brandOverlay });
    setStatus(snapshot.status);
    setCurrentVersionId(snapshot.versionId);
    pushHistoryState(snapshot.subtitles, snapshot.captionStyle, snapshot.brandOverlay);
  };

  // Create Version Snapshot
  const handleCreateSnapshot = (versionName: string, changeNotes: string) => {
    const newVer: VersionSnapshot = {
      versionId: `v${(versions.length + 1).toFixed(1)}`,
      versionName,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      author: user?.displayName || 'Editor',
      status,
      subtitles: JSON.parse(JSON.stringify(subtitles)),
      captionStyle: { ...captionStyle },
      brandOverlay: { ...brandOverlay },
      changeNotes
    };
    setVersions(prev => [newVer, ...prev]);
    setCurrentVersionId(newVer.versionId);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Top Professional Header Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl space-y-4">
        
        {/* Title, Clip Selector & Autosave Status */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              {/* Review Status Badge */}
              <span className={`text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 border ${
                status === 'APPROVED' ? 'bg-emerald-950 text-emerald-300 border-emerald-800' :
                status === 'REJECTED' ? 'bg-red-950 text-red-300 border-red-800' :
                'bg-amber-950 text-amber-300 border-amber-800'
              }`}>
                {status === 'APPROVED' && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                {status === 'REJECTED' && <XCircle className="w-3 h-3 text-red-400" />}
                {status === 'PENDING' && <Clock className="w-3 h-3 text-amber-400 animate-spin" />}
                {status === 'PENDING' ? 'Pending Client Review' : status === 'APPROVED' ? 'Approved & Ready' : 'Changes Requested'}
              </span>

              {/* Autosave Status Indicator */}
              <span className="text-[11px] text-slate-400 bg-slate-950 border border-slate-800 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 font-mono">
                {autosaveStatus === 'saving' ? (
                  <>
                    <RefreshCw className="w-3 h-3 text-indigo-400 animate-spin" />
                    Autosaving changes...
                  </>
                ) : (
                  <>
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    All changes saved ({lastSavedTime})
                  </>
                )}
              </span>
            </div>

            {/* Clip Selector Dropdown */}
            <div className="flex items-center gap-2">
              <select
                value={selectedClipIndex}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  setSelectedClipIndex(idx);
                  setCurrentTime(0);
                  setDuration(SAMPLE_CLIPS[idx].duration);
                  setAspectRatio(SAMPLE_CLIPS[idx].aspectRatio);
                }}
                className="bg-transparent text-lg sm:text-xl font-extrabold text-white tracking-tight focus:outline-none cursor-pointer"
              >
                {SAMPLE_CLIPS.map((clip, i) => (
                  <option key={clip.id} value={i} className="bg-slate-900 text-white text-sm">
                    {clip.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Top Control Action Bar: Undo, Redo, Version History, Approve, Reject, Export */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Undo Button */}
            <button
              onClick={handleUndo}
              disabled={historyIndex <= 0}
              className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white disabled:opacity-30 disabled:hover:border-slate-800 transition-all flex items-center gap-1.5 text-xs font-bold"
              title="Undo Last Action (Ctrl+Z)"
            >
              <Undo className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">Undo</span>
            </button>

            {/* Redo Button */}
            <button
              onClick={handleRedo}
              disabled={historyIndex >= history.length - 1}
              className="p-2.5 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white disabled:opacity-30 disabled:hover:border-slate-800 transition-all flex items-center gap-1.5 text-xs font-bold"
              title="Redo Action (Ctrl+Y)"
            >
              <Redo className="w-4 h-4 text-indigo-400" />
              <span className="hidden sm:inline">Redo</span>
            </button>

            {/* Version History Button */}
            <button
              onClick={() => setShowVersionHistoryModal(true)}
              className="px-3 py-2 rounded-2xl bg-slate-950 border border-slate-800 hover:border-indigo-500 text-slate-200 hover:text-white transition-all text-xs font-bold flex items-center gap-1.5"
            >
              <History className="w-4 h-4 text-indigo-400" />
              <span>{currentVersionId}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
            </button>

            {/* Reject Button */}
            <button
              onClick={() => setWorkflowModalMode('reject')}
              className="px-3.5 py-2 rounded-2xl bg-red-950/80 border border-red-800 hover:bg-red-900 text-red-300 font-bold text-xs transition-all flex items-center gap-1.5"
            >
              <XCircle className="w-4 h-4" />
              <span>Reject</span>
            </button>

            {/* Approve Button */}
            <button
              onClick={() => setWorkflowModalMode('approve')}
              className="px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-lg shadow-emerald-600/30 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Approve Clip</span>
            </button>

            {/* Export Package Button */}
            <button
              onClick={() => setShowExportModal(true)}
              className="px-4 py-2 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Export Package</span>
            </button>

          </div>

        </div>
      </div>

      {/* Main Grid Work Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: Video Preview & Canvas Overlay (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col items-center space-y-4">
          <VideoPreviewCanvas
            videoUrl={activeClip.videoUrl}
            currentTime={currentTime}
            duration={duration}
            fps={fps}
            isPlaying={isPlaying}
            aspectRatio={aspectRatio}
            subtitles={subtitles}
            captionStyle={captionStyle}
            brandOverlay={brandOverlay}
            playbackRate={playbackRate}
            isMuted={isMuted}
            volume={volume}
            onTimeUpdate={setCurrentTime}
            onDurationChange={setDuration}
            onTogglePlay={() => setIsPlaying(!isPlaying)}
            onStepFrames={handleStepFrames}
            onPlaybackRateChange={setPlaybackRate}
            onToggleMute={() => setIsMuted(!isMuted)}
            onVolumeChange={setVolume}
            onAspectRatioChange={setAspectRatio}
          />
        </div>

        {/* RIGHT COLUMN: Inspector Drawer Tabs (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Inspector Tab Selector Header */}
          <div className="bg-slate-900 border border-slate-800 p-1.5 rounded-2xl flex items-center justify-between gap-1 shadow-lg">
            
            <button
              onClick={() => setActiveTab('subtitles')}
              className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'subtitles'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              <span>Subtitles</span>
            </button>

            <button
              onClick={() => setActiveTab('style')}
              className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'style'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Palette className="w-3.5 h-3.5" />
              <span>Styles</span>
            </button>

            <button
              onClick={() => setActiveTab('logo')}
              className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'logo'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Brand</span>
            </button>

            <button
              onClick={() => setActiveTab('review')}
              className={`flex-1 py-2 px-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'review'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Audit Log</span>
            </button>

          </div>

          {/* Active Tab Panel Content */}
          <div className="min-h-[460px]">
            {activeTab === 'subtitles' && (
              <SubtitleEditorTab
                subtitles={subtitles}
                currentTime={currentTime}
                selectedSubtitleId={selectedSubtitleId}
                onUpdateSubtitle={handleUpdateSubtitle}
                onAddSubtitle={handleAddSubtitle}
                onDeleteSubtitle={handleDeleteSubtitle}
                onSelectSubtitle={setSelectedSubtitleId}
                onSeekToSubtitle={(time) => {
                  setCurrentTime(time);
                  setIsPlaying(false);
                }}
                onSplitSubtitle={handleSplitSubtitleAtPlayhead}
                onMergeSubtitles={handleMergeSubtitles}
                onAIRegenerate={handleAIRegenerateSubtitles}
                isAIRegenerating={isAIRegenerating}
              />
            )}

            {activeTab === 'style' && (
              <CaptionStyleTab
                captionStyle={captionStyle}
                onUpdateStyle={handleUpdateStyle}
                onApplyPreset={handleApplyPreset}
              />
            )}

            {activeTab === 'logo' && (
              <BrandLogoTab
                brandOverlay={brandOverlay}
                onUpdateBrand={handleUpdateBrand}
              />
            )}

            {activeTab === 'review' && (
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    Review Status & Audit Timeline
                  </h3>
                  <button
                    onClick={() => setWorkflowModalMode('history')}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-bold"
                  >
                    View Full Modal Log
                  </button>
                </div>

                <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between">
                  <div>
                    <p className="text-[11px] text-slate-400 font-medium">Current Status</p>
                    <p className="text-xs font-bold text-white uppercase tracking-wider">{status}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setWorkflowModalMode('reject')}
                      className="px-3 py-1.5 bg-red-950/80 border border-red-800 text-red-300 font-bold text-xs rounded-xl"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => setWorkflowModalMode('approve')}
                      className="px-3 py-1.5 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md"
                    >
                      Approve
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1 custom-scrollbar">
                  <span className="text-xs font-bold text-slate-300 block">Recent Review Events</span>
                  {auditLogs.map((log) => (
                    <div key={log.id} className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-indigo-400">{log.action}</span>
                        <span className="text-[10px] font-mono text-slate-500">{log.timestamp}</span>
                      </div>
                      <p className="text-slate-300 text-[11px]">{log.notes}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* BOTTOM FULL-WIDTH TIMELINE SECTION */}
      <TimelineScrubber
        currentTime={currentTime}
        duration={duration}
        fps={fps}
        subtitles={subtitles}
        brandOverlay={brandOverlay}
        selectedSubtitleId={selectedSubtitleId}
        onSeek={setCurrentTime}
        onSelectSubtitle={setSelectedSubtitleId}
        onSplitSubtitleAtPlayhead={handleSplitSubtitleAtPlayhead}
      />

      {/* Review Workflow Approve/Reject Modal */}
      <ReviewWorkflowModal
        status={status}
        auditLogs={auditLogs}
        onApprove={handleApproveClip}
        onReject={handleRejectClip}
        isOpen={workflowModalMode !== null}
        onClose={() => setWorkflowModalMode(null)}
        mode={workflowModalMode || 'approve'}
      />

      {/* Version History Modal */}
      <VersionHistoryModal
        versions={versions}
        currentVersionId={currentVersionId}
        isOpen={showVersionHistoryModal}
        onClose={() => setShowVersionHistoryModal(false)}
        onRestoreVersion={handleRestoreVersion}
        onCreateSnapshot={handleCreateSnapshot}
      />

      {/* Export Package Modal */}
      <ExportModal
        clipTitle={activeClip.title}
        subtitles={subtitles}
        captionStyle={captionStyle}
        brandOverlay={brandOverlay}
        videoUrl={activeClip.videoUrl}
        clipDuration={activeClip.duration}
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
      />

    </div>
  );
};
