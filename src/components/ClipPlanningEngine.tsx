import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Cpu, 
  Sliders, 
  Clock, 
  Flame, 
  Smile, 
  HelpCircle, 
  TrendingUp, 
  Video, 
  User, 
  Mic, 
  Zap, 
  Award, 
  ArrowRight, 
  BarChart2, 
  ChevronDown, 
  ChevronUp, 
  Play, 
  RefreshCw, 
  Send, 
  CheckCircle2, 
  Layers, 
  Scissors, 
  Eye, 
  Film,
  Sparkle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export interface AudioTranscriptSegment {
  id: string;
  start: number;
  end: number;
  speakerId: string;
  text: string;
  confidence: number;
}

export interface DetectedScene {
  id: string;
  start: number;
  end: number;
  thumbnailTimestamp: number;
  description: string;
  visualType: 'talking-head' | 'b-roll' | 'screen-share' | 'graphic' | 'action';
}

export interface DetectedSpeaker {
  id: string;
  label: string;
  talkTimeSeconds: number;
  percentageOfTotal: number;
}

export interface EmotionalPeak {
  id: string;
  timestamp: number;
  emotion: string;
  intensity: number;
  description: string;
}

export interface HumorMoment {
  id: string;
  start: number;
  end: number;
  punchline: string;
  humorScore: number;
}

export interface SuspenseMoment {
  id: string;
  start: number;
  end: number;
  buildUpText: string;
  cliffhangerScore: number;
}

export interface HighRetentionMoment {
  id: string;
  start: number;
  end: number;
  topic: string;
  retentionScore: number;
  reason: string;
}

export interface VisualChange {
  id: string;
  timestamp: number;
  changeType: 'cut' | 'zoom' | 'graphic_overlay' | 'angle_change' | 'lighting_shift';
  description: string;
}

export interface ClipPlannerDetections {
  transcripts: AudioTranscriptSegment[];
  scenes: DetectedScene[];
  speakers: DetectedSpeaker[];
  emotionalPeaks: EmotionalPeak[];
  humorMoments: HumorMoment[];
  suspenseMoments: SuspenseMoment[];
  highRetentionMoments: HighRetentionMoment[];
  visualChanges: VisualChange[];
}

export interface MetricWeights {
  hookWeight: number;
  retentionWeight: number;
  emotionalWeight: number;
  humorWeight: number;
  visualDynamicsWeight: number;
}

export interface CandidateClipPlan {
  rank: number;
  candidateId: string;
  title: string;
  hookLine: string;
  startSeconds: number;
  endSeconds: number;
  durationSeconds: number;
  overallScore: number;
  breakdownScores: {
    hookStrength: number;
    retentionRate: number;
    emotionalIntensity: number;
    humorSuspense: number;
    visualDynamics: number;
  };
  explanation: string;
  keyStrengths: string[];
  suggestedCaptionPreset: string;
}

export interface ClipPlanAnalysisEntity {
  id: string;
  userId: string;
  videoTitle: string;
  videoDurationSeconds: number;
  detections: ClipPlannerDetections;
  metricWeights: MetricWeights;
  topClipPlans: CandidateClipPlan[];
  createdAt: string;
  updatedAt: string;
}

interface ClipPlanningEngineProps {
  onSendClipToClipper?: (plan: CandidateClipPlan) => void;
}

export const ClipPlanningEngine: React.FC<ClipPlanningEngineProps> = ({ onSendClipToClipper }) => {
  const { token } = useAuth();

  // Inputs State
  const [videoTitle, setVideoTitle] = useState('Podcast Session: Scaling AI Startups in 2026');
  const [rawTranscript, setRawTranscript] = useState(`If you are still building landing pages manually in 2026, you are losing 90% of your conversion leads.
Let me show you how top founders automate their entire content engine in under 3 minutes.
First, most people make the mistake of spending hours editing video clips manually.
My designer almost threw a chair at me when I showed him AI Studio generating 10 viral clips automatically!
Here is the exact framework we used to scale from 0 to 100,000 monthly active users...
Stop overthinking your hooks. Start with a pattern interrupt in the first 1.5 seconds.`);

  // Metric Weights State
  const [weights, setWeights] = useState<MetricWeights>({
    hookWeight: 9,
    retentionWeight: 9,
    emotionalWeight: 7,
    humorWeight: 6,
    visualDynamicsWeight: 8
  });

  // Data & Execution State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isRescoring, setIsRescoring] = useState(false);
  const [currentPlanEntity, setCurrentPlanEntity] = useState<ClipPlanAnalysisEntity | null>(null);
  const [savedPlans, setSavedPlans] = useState<ClipPlanAnalysisEntity[]>([]);
  const [activeTab, setActiveTab] = useState<'plans' | 'detections' | 'weights'>('plans');
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(null);

  useEffect(() => {
    fetchSavedPlans();
  }, []);

  const fetchSavedPlans = async () => {
    try {
      const res = await fetch('/api/clip-planner/plans', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.data) {
        setSavedPlans(data.data);
        if (!currentPlanEntity && data.data.length > 0) {
          setCurrentPlanEntity(data.data[0]);
          setWeights(data.data[0].metricWeights);
        }
      }
    } catch (e) {
      console.error('Failed to fetch saved clip plans', e);
    }
  };

  const handleRunClipPlanner = async () => {
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/clip-planner/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          videoTitle: videoTitle.trim() || undefined,
          rawTranscriptText: rawTranscript.trim() || undefined,
          metricWeights: weights
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.message || 'Clip planning failed');
      }

      const entity: ClipPlanAnalysisEntity = data.data;
      setCurrentPlanEntity(entity);
      fetchSavedPlans();
      setActiveTab('plans');
      if (entity.topClipPlans.length > 0) {
        setExpandedPlanId(entity.topClipPlans[0].candidateId);
      }
    } catch (err: any) {
      alert(`Error planning clips: ${err.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleRescoreCandidatePlans = async () => {
    if (!currentPlanEntity) return;
    setIsRescoring(true);
    try {
      const res = await fetch(`/api/clip-planner/plans/${currentPlanEntity.id}/rescore`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ metricWeights: weights })
      });

      const data = await res.json();
      if (res.ok && data.data) {
        setCurrentPlanEntity(data.data);
      }
    } catch (e) {
      console.error('Failed to rescore candidate plans', e);
    } finally {
      setIsRescoring(false);
    }
  };

  const formatSeconds = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
      
      {/* Header Banner */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-indigo-900 to-purple-900 border border-indigo-700/60 rounded-2xl text-indigo-400 shadow-inner">
            <Cpu className="w-6 h-6 text-indigo-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-white tracking-tight">
                AI Clip Planning & Candidate Scoring Engine
              </h2>
              <span className="px-2 py-0.5 bg-indigo-950 border border-indigo-800 rounded-full text-[10px] font-bold text-indigo-300 uppercase">
                Pre-Editing AI
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Analyzes transcripts, scenes, speaker diarization, emotional peaks, humor, suspense, and retention hotspots to generate & score top 5 candidate clip timelines.
            </p>
          </div>
        </div>

        {/* Saved Plans Selector */}
        <div className="flex items-center gap-2">
          {savedPlans.length > 0 && (
            <select
              value={currentPlanEntity?.id || ''}
              onChange={(e) => {
                const found = savedPlans.find(p => p.id === e.target.value);
                if (found) {
                  setCurrentPlanEntity(found);
                  setWeights(found.metricWeights);
                }
              }}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
            >
              {savedPlans.map(p => (
                <option key={p.id} value={p.id}>
                  {p.videoTitle} ({p.topClipPlans.length} Candidate Plans)
                </option>
              ))}
            </select>
          )}

          <button
            onClick={handleRunClipPlanner}
            disabled={isAnalyzing}
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Analyzing Multimodal Signals...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                Run Pre-Edit Analysis
              </>
            )}
          </button>
        </div>
      </div>

      {/* Primary Configuration & Input Drawer */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-4 space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Video Session Title</label>
            <input
              type="text"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
              className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-medium"
            />
          </div>

          <div className="md:col-span-8 space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Source Audio / Video Transcript Input</label>
            <input
              type="text"
              value={rawTranscript}
              onChange={(e) => setRawTranscript(e.target.value)}
              placeholder="Paste raw audio transcript or key dialogue moments..."
              className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-mono truncate"
            />
          </div>
        </div>

        {/* Configurable Quality Metric Weight Sliders */}
        <div className="border-t border-slate-900 pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5 text-indigo-400" /> Configurable Quality Metric Weights
            </span>
            {currentPlanEntity && (
              <button
                onClick={handleRescoreCandidatePlans}
                disabled={isRescoring}
                className="px-3 py-1 bg-indigo-950 hover:bg-indigo-900 border border-indigo-800 text-indigo-300 rounded-lg text-xs font-bold flex items-center gap-1 transition-all"
              >
                {isRescoring ? <RefreshCw className="w-3 h-3 animate-spin" /> : <BarChart2 className="w-3 h-3" />}
                Recalculate & Rescore Candidates
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {/* Hook Strength Weight */}
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span className="flex items-center gap-1 text-amber-400"><Zap className="w-3 h-3" /> Hook</span>
                <span className="text-amber-400 font-mono">{weights.hookWeight}/10</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={weights.hookWeight}
                onChange={(e) => setWeights(w => ({ ...w, hookWeight: parseInt(e.target.value) }))}
                className="w-full accent-amber-400 h-1 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            {/* Retention Rate Weight */}
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span className="flex items-center gap-1 text-emerald-400"><TrendingUp className="w-3 h-3" /> Retention</span>
                <span className="text-emerald-400 font-mono">{weights.retentionWeight}/10</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={weights.retentionWeight}
                onChange={(e) => setWeights(w => ({ ...w, retentionWeight: parseInt(e.target.value) }))}
                className="w-full accent-emerald-400 h-1 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            {/* Emotional Intensity Weight */}
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span className="flex items-center gap-1 text-pink-400"><Flame className="w-3 h-3" /> Emotion</span>
                <span className="text-pink-400 font-mono">{weights.emotionalWeight}/10</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={weights.emotionalWeight}
                onChange={(e) => setWeights(w => ({ ...w, emotionalWeight: parseInt(e.target.value) }))}
                className="w-full accent-pink-400 h-1 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            {/* Humor & Suspense Weight */}
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span className="flex items-center gap-1 text-purple-400"><Smile className="w-3 h-3" /> Humor/Suspense</span>
                <span className="text-purple-400 font-mono">{weights.humorWeight}/10</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={weights.humorWeight}
                onChange={(e) => setWeights(w => ({ ...w, humorWeight: parseInt(e.target.value) }))}
                className="w-full accent-purple-400 h-1 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            {/* Visual Dynamics Weight */}
            <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span className="flex items-center gap-1 text-cyan-400"><Eye className="w-3 h-3" /> Visual Dynamics</span>
                <span className="text-cyan-400 font-mono">{weights.visualDynamicsWeight}/10</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={weights.visualDynamicsWeight}
                onChange={(e) => setWeights(w => ({ ...w, visualDynamicsWeight: parseInt(e.target.value) }))}
                className="w-full accent-cyan-400 h-1 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main View Tabs */}
      <div className="flex border border-slate-800 bg-slate-950 p-1 rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab('plans')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'plans' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Award className="w-4 h-4 text-amber-300" />
          Top 5 Clip Plans ({currentPlanEntity?.topClipPlans.length || 0})
        </button>

        <button
          onClick={() => setActiveTab('detections')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'detections' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Film className="w-4 h-4 text-cyan-300" />
          Pre-Editing Detection Matrix (8 Signals)
        </button>
      </div>

      {/* Tab 1: Top 5 Clip Plans Output */}
      {activeTab === 'plans' && currentPlanEntity && (
        <div className="space-y-4">
          {currentPlanEntity.topClipPlans.map((plan) => {
            const isExpanded = expandedPlanId === plan.candidateId;
            return (
              <div 
                key={plan.candidateId} 
                className={`bg-slate-950 border rounded-2xl p-5 transition-all space-y-4 ${
                  plan.rank === 1 ? 'border-amber-500/60 shadow-lg shadow-amber-500/10' :
                  plan.rank === 2 ? 'border-indigo-500/50' : 'border-slate-800'
                }`}
              >
                {/* Plan Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm border ${
                      plan.rank === 1 ? 'bg-amber-950 border-amber-500 text-amber-300' :
                      plan.rank === 2 ? 'bg-indigo-950 border-indigo-500 text-indigo-300' :
                      'bg-slate-900 border-slate-700 text-slate-300'
                    }`}>
                      #{plan.rank}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-black text-white">{plan.title}</h3>
                        <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-900 border border-slate-800 rounded text-slate-400">
                          {formatSeconds(plan.startSeconds)} - {formatSeconds(plan.endSeconds)} ({plan.durationSeconds}s)
                        </span>
                      </div>
                      <p className="text-xs text-indigo-300/90 font-medium italic mt-0.5">
                        "{plan.hookLine}"
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-lg font-black text-emerald-400 font-mono">
                        {plan.overallScore}<span className="text-xs text-slate-500">/100</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">Candidate Score</span>
                    </div>

                    {onSendClipToClipper && (
                      <button
                        onClick={() => onSendClipToClipper(plan)}
                        className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1.5 transition-all"
                      >
                        <Scissors className="w-3.5 h-3.5" /> Render Clip
                      </button>
                    )}

                    <button
                      onClick={() => setExpandedPlanId(isExpanded ? null : plan.candidateId)}
                      className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-slate-400"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Score Breakdown Radar Bars */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-900">
                  <div className="bg-slate-900/60 p-2 rounded-xl text-center">
                    <span className="text-[10px] text-amber-400 font-bold block">Hook</span>
                    <span className="text-xs font-black text-white font-mono">{plan.breakdownScores.hookStrength}</span>
                  </div>
                  <div className="bg-slate-900/60 p-2 rounded-xl text-center">
                    <span className="text-[10px] text-emerald-400 font-bold block">Retention</span>
                    <span className="text-xs font-black text-white font-mono">{plan.breakdownScores.retentionRate}</span>
                  </div>
                  <div className="bg-slate-900/60 p-2 rounded-xl text-center">
                    <span className="text-[10px] text-pink-400 font-bold block">Emotion</span>
                    <span className="text-xs font-black text-white font-mono">{plan.breakdownScores.emotionalIntensity}</span>
                  </div>
                  <div className="bg-slate-900/60 p-2 rounded-xl text-center">
                    <span className="text-[10px] text-purple-400 font-bold block">Humor/Suspense</span>
                    <span className="text-xs font-black text-white font-mono">{plan.breakdownScores.humorSuspense}</span>
                  </div>
                  <div className="bg-slate-900/60 p-2 rounded-xl text-center">
                    <span className="text-[10px] text-cyan-400 font-bold block">Visual</span>
                    <span className="text-xs font-black text-white font-mono">{plan.breakdownScores.visualDynamics}</span>
                  </div>
                </div>

                {/* Expanded Details Rationale & Strengths */}
                {isExpanded && (
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                    <div>
                      <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" /> AI Explanation & Strategic Rationale
                      </h4>
                      <p className="text-xs text-slate-300 leading-relaxed mt-1">
                        {plan.explanation}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {plan.keyStrengths.map((st, idx) => (
                        <span key={idx} className="px-2.5 py-1 bg-emerald-950/80 border border-emerald-800 rounded-lg text-[11px] text-emerald-300 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" /> {st}
                        </span>
                      ))}
                    </div>

                    <div className="text-[11px] text-slate-400 pt-1">
                      Recommended Caption Preset: <span className="font-bold text-white bg-slate-950 px-2 py-0.5 rounded border border-slate-800">{plan.suggestedCaptionPreset}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Pre-Editing Detection Matrix (8 Signals) */}
      {activeTab === 'detections' && currentPlanEntity && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* 1. Transcribe Audio */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
              <Mic className="w-4 h-4" /> 1. Transcribed Audio Segments ({currentPlanEntity.detections.transcripts.length})
            </h3>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {currentPlanEntity.detections.transcripts.map(t => (
                <div key={t.id} className="bg-slate-900 p-2 rounded-lg text-[11px] text-slate-300 flex items-start justify-between gap-2">
                  <span className="font-mono text-slate-500">{formatSeconds(t.start)}-{formatSeconds(t.end)}:</span>
                  <span className="flex-1 font-sans">{t.text}</span>
                  <span className="text-[10px] text-indigo-400 font-mono">{t.speakerId}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Detect Scenes */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
              <Film className="w-4 h-4" /> 2. Detected Scenes ({currentPlanEntity.detections.scenes.length})
            </h3>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {currentPlanEntity.detections.scenes.map(sc => (
                <div key={sc.id} className="bg-slate-900 p-2 rounded-lg text-[11px] text-slate-300 flex items-center justify-between">
                  <span className="font-mono text-slate-500">{formatSeconds(sc.start)}-{formatSeconds(sc.end)}</span>
                  <span className="text-slate-200">{sc.description}</span>
                  <span className="px-2 py-0.5 bg-purple-950 border border-purple-800 text-purple-300 font-bold rounded text-[10px]">
                    {sc.visualType}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Detect Speakers */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-4 h-4" /> 3. Speaker Diarization ({currentPlanEntity.detections.speakers.length})
            </h3>
            <div className="space-y-1.5">
              {currentPlanEntity.detections.speakers.map(sp => (
                <div key={sp.id} className="bg-slate-900 p-2.5 rounded-lg text-[11px] text-slate-300 flex items-center justify-between">
                  <span className="font-bold text-white">{sp.label}</span>
                  <span className="font-mono text-slate-400">{sp.talkTimeSeconds}s talk time</span>
                  <span className="px-2 py-0.5 bg-blue-950 border border-blue-800 text-blue-300 font-bold rounded text-[10px]">
                    {sp.percentageOfTotal}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 4. Emotional Peaks */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-pink-400 uppercase tracking-wider flex items-center gap-1.5">
              <Flame className="w-4 h-4" /> 4. Emotional Peaks ({currentPlanEntity.detections.emotionalPeaks.length})
            </h3>
            <div className="space-y-1.5">
              {currentPlanEntity.detections.emotionalPeaks.map(ep => (
                <div key={ep.id} className="bg-slate-900 p-2.5 rounded-lg text-[11px] text-slate-300 flex items-center justify-between">
                  <span className="font-mono text-slate-500">@{formatSeconds(ep.timestamp)}</span>
                  <span className="font-bold text-pink-300">{ep.emotion}</span>
                  <span className="px-2 py-0.5 bg-pink-950 border border-pink-800 text-pink-300 font-black rounded text-[10px]">
                    {ep.intensity}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Humor & Punchlines */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <Smile className="w-4 h-4" /> 5. Humor Moments ({currentPlanEntity.detections.humorMoments.length})
            </h3>
            <div className="space-y-1.5">
              {currentPlanEntity.detections.humorMoments.map(hm => (
                <div key={hm.id} className="bg-slate-900 p-2.5 rounded-lg text-[11px] text-slate-300 flex items-center justify-between">
                  <span className="italic">"{hm.punchline}"</span>
                  <span className="px-2 py-0.5 bg-amber-950 border border-amber-800 text-amber-300 font-bold rounded text-[10px]">
                    Humor: {hm.humorScore}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 6. Suspense & Cliffhangers */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4" /> 6. Suspense Moments ({currentPlanEntity.detections.suspenseMoments.length})
            </h3>
            <div className="space-y-1.5">
              {currentPlanEntity.detections.suspenseMoments.map(sm => (
                <div key={sm.id} className="bg-slate-900 p-2.5 rounded-lg text-[11px] text-slate-300 flex items-center justify-between">
                  <span className="font-medium text-slate-200">{sm.buildUpText}</span>
                  <span className="px-2 py-0.5 bg-purple-950 border border-purple-800 text-purple-300 font-bold rounded text-[10px]">
                    Cliffhanger: {sm.cliffhangerScore}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 7. High-Retention Hotspots */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" /> 7. High Retention Hotspots ({currentPlanEntity.detections.highRetentionMoments.length})
            </h3>
            <div className="space-y-1.5">
              {currentPlanEntity.detections.highRetentionMoments.map(hr => (
                <div key={hr.id} className="bg-slate-900 p-2.5 rounded-lg text-[11px] text-slate-300 flex items-center justify-between">
                  <span className="font-bold text-white">{hr.topic}</span>
                  <span className="px-2 py-0.5 bg-emerald-950 border border-emerald-800 text-emerald-300 font-bold rounded text-[10px]">
                    Retention: {hr.retentionScore}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 8. Visual Changes */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
              <Eye className="w-4 h-4" /> 8. Visual Changes ({currentPlanEntity.detections.visualChanges.length})
            </h3>
            <div className="space-y-1.5">
              {currentPlanEntity.detections.visualChanges.map(vc => (
                <div key={vc.id} className="bg-slate-900 p-2.5 rounded-lg text-[11px] text-slate-300 flex items-center justify-between">
                  <span className="font-mono text-slate-500">@{formatSeconds(vc.timestamp)}</span>
                  <span>{vc.description}</span>
                  <span className="px-2 py-0.5 bg-cyan-950 border border-cyan-800 text-cyan-300 font-bold rounded text-[10px]">
                    {vc.changeType}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {!currentPlanEntity && !isAnalyzing && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 space-y-3">
          <Cpu className="w-10 h-10 text-indigo-500 mx-auto opacity-50" />
          <p className="text-xs font-bold text-slate-400">No Clip Planning Analysis Generated Yet</p>
          <p className="text-[11px] max-w-sm mx-auto">
            Click "Run Pre-Edit Analysis" above to perform 8-signal pre-editing detection and generate scored Top 5 candidate clip plans.
          </p>
        </div>
      )}

    </div>
  );
};
