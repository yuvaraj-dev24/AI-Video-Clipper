import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  FileText, 
  Image as ImageIcon, 
  FileCode, 
  Link as LinkIcon, 
  AlertTriangle, 
  CheckCircle2, 
  Copy, 
  Download, 
  Check, 
  RefreshCw, 
  Clock, 
  Type, 
  Video, 
  Slash, 
  Users, 
  Heart, 
  Zap, 
  Layers, 
  Palette, 
  Megaphone, 
  Sliders, 
  Edit3, 
  Save, 
  ChevronRight, 
  HelpCircle,
  XCircle,
  FileCheck2,
  ListOrdered,
  ArrowRight,
  ShieldAlert,
  Send
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export interface RequirementSpecOutput {
  requiredClipLength: {
    minSeconds: number;
    maxSeconds: number;
    recommendedSeconds: number;
    formatted: string;
  };
  captionStyle: {
    preset: string;
    position: 'top' | 'center' | 'bottom';
    font: string;
    primaryColorHex: string;
    highlightColorHex: string;
    animation: string;
  };
  editingStyle: {
    pacingType: 'fast' | 'medium' | 'slow';
    bRollUsage: string;
    zoomEffects: boolean;
    soundEffects: boolean;
    description: string;
  };
  forbiddenEdits: string[];
  targetAudience: {
    demographic: string;
    platformFocus: string[];
    keyInterests: string[];
  };
  requiredEmotions: string[];
  requiredPacing: {
    wordsPerMinuteTarget: number;
    hookStyle: string;
    description: string;
  };
  requiredTransitions: string[];
  requiredBranding: {
    brandName?: string;
    primaryColorHex: string;
    secondaryColorHex?: string;
    fontFamily: string;
    watermarkPosition?: string;
    logoUrl?: string;
  };
  ctaRequirements: {
    type: 'comment' | 'link' | 'subscribe' | 'custom';
    text: string;
    visualCallout: string;
  };
}

export interface AmbiguityFlag {
  id: string;
  field: string;
  severity: 'high' | 'medium' | 'low';
  issue: string;
  suggestion: string;
  status: 'flagged' | 'resolved' | 'dismissed';
  resolvedValue?: string;
}

export interface RequirementSpecEntity {
  id: string;
  userId: string;
  title: string;
  inputsSummary: {
    hasScreenshots: boolean;
    hasGoogleDocs: boolean;
    hasPdf: boolean;
    hasManualNotes: boolean;
    manualNotesText?: string;
    googleDocUrl?: string;
    attachedFileNames?: string[];
  };
  outputSpec: RequirementSpecOutput;
  ambiguityFlags: AmbiguityFlag[];
  validationScore: number;
  createdAt: string;
  updatedAt: string;
}

interface AIRequirementAnalyzerProps {
  onApplySpecToWorkspace?: (spec: RequirementSpecOutput) => void;
}

export const AIRequirementAnalyzer: React.FC<AIRequirementAnalyzerProps> = ({ onApplySpecToWorkspace }) => {
  const { token } = useAuth();

  // Inputs State
  const [manualNotes, setManualNotes] = useState('');
  const [googleDocUrl, setGoogleDocUrl] = useState('');
  const [googleDocText, setGoogleDocText] = useState('');
  const [pdfText, setPdfText] = useState('');
  const [specTitle, setSpecTitle] = useState('');
  const [screenshots, setScreenshots] = useState<Array<{ name: string; base64: string; mimeType: string }>>([]);

  // UI state
  const [activeInputTab, setActiveInputTab] = useState<'notes' | 'gdoc' | 'pdf' | 'screenshots'>('notes');
  const [viewMode, setViewMode] = useState<'cards' | 'json' | 'ambiguities'>('cards');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentSpec, setCurrentSpec] = useState<RequirementSpecEntity | null>(null);
  const [savedSpecs, setSavedSpecs] = useState<RequirementSpecEntity[]>([]);
  const [copiedJson, setCopiedJson] = useState(false);
  const [customResolutionText, setCustomResolutionText] = useState<{ [flagId: string]: string }>({});
  const [editingField, setEditingField] = useState<string | null>(null);
  const [jsonStringEdit, setJsonStringEdit] = useState('');
  const [isJsonValid, setIsJsonValid] = useState(true);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch past specs on mount
  useEffect(() => {
    fetchSavedSpecs();
  }, []);

  const fetchSavedSpecs = async () => {
    try {
      const res = await fetch('/api/requirements/specs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.data) {
        setSavedSpecs(data.data);
        if (!currentSpec && data.data.length > 0) {
          setCurrentSpec(data.data[0]);
          setJsonStringEdit(JSON.stringify(data.data[0].outputSpec, null, 2));
        }
      }
    } catch (e) {
      console.error('Failed to fetch specs', e);
    }
  };

  const handleScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files: File[] = Array.from(e.target.files);

    files.forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1] || '';
        setScreenshots(prev => [
          ...prev,
          { name: file.name, base64, mimeType: file.type || 'image/png' }
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/requirements/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: specTitle.trim() || undefined,
          manualNotes: manualNotes.trim() || undefined,
          googleDocUrl: googleDocUrl.trim() || undefined,
          googleDocText: googleDocText.trim() || undefined,
          pdfText: pdfText.trim() || undefined,
          attachedFileNames: screenshots.map(s => s.name),
          screenshotBase64s: screenshots.map(s => ({ data: s.base64, mimeType: s.mimeType }))
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error?.message || data.message || 'Analysis failed');
      }

      const entity: RequirementSpecEntity = data.data;
      setCurrentSpec(entity);
      setJsonStringEdit(JSON.stringify(entity.outputSpec, null, 2));
      fetchSavedSpecs();

      if (entity.ambiguityFlags.some(f => f.status === 'flagged')) {
        setViewMode('ambiguities');
      } else {
        setViewMode('cards');
      }
    } catch (err: any) {
      alert(`Error analyzing requirements: ${err.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleResolveFlag = async (flag: AmbiguityFlag, resolutionType: 'accept' | 'custom' | 'dismiss') => {
    if (!currentSpec) return;

    let status: 'resolved' | 'dismissed' = resolutionType === 'dismiss' ? 'dismissed' : 'resolved';
    let resolvedValue = resolutionType === 'accept' ? flag.suggestion : customResolutionText[flag.id];

    try {
      const res = await fetch(`/api/requirements/specs/${currentSpec.id}/flags/${flag.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status,
          resolvedValue
        })
      });

      const data = await res.json();
      if (res.ok && data.data) {
        setCurrentSpec(data.data);
        setJsonStringEdit(JSON.stringify(data.data.outputSpec, null, 2));
      }
    } catch (e) {
      console.error('Failed to resolve flag', e);
    }
  };

  const handleCopyJson = () => {
    if (!currentSpec) return;
    navigator.clipboard.writeText(JSON.stringify(currentSpec.outputSpec, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  const handleDownloadJson = () => {
    if (!currentSpec) return;
    const blob = new Blob([JSON.stringify(currentSpec.outputSpec, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clip_requirement_spec_${currentSpec.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveEditedJson = async () => {
    if (!currentSpec) return;
    try {
      const parsed = JSON.parse(jsonStringEdit);
      setIsJsonValid(true);

      const res = await fetch(`/api/requirements/specs/${currentSpec.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ outputSpec: parsed })
      });

      const data = await res.json();
      if (res.ok && data.data) {
        setCurrentSpec(data.data);
        alert('Specification JSON updated successfully!');
      }
    } catch {
      setIsJsonValid(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
      
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-950 border border-indigo-800 rounded-xl text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                AI Requirement Analyzer & Spec Generator
              </h2>
              <p className="text-xs text-slate-400">
                Extracts, validates, and formats multi-source editing instructions (Screenshots, Docs, PDFs, Notes) into downstream JSON specs.
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {savedSpecs.length > 0 && (
            <select
              value={currentSpec?.id || ''}
              onChange={(e) => {
                const spec = savedSpecs.find(s => s.id === e.target.value);
                if (spec) {
                  setCurrentSpec(spec);
                  setJsonStringEdit(JSON.stringify(spec.outputSpec, null, 2));
                }
              }}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
            >
              {savedSpecs.map(s => (
                <option key={s.id} value={s.id}>
                  {s.title} ({s.validationScore}% Valid)
                </option>
              ))}
            </select>
          )}

          {currentSpec && onApplySpecToWorkspace && (
            <button
              onClick={() => onApplySpecToWorkspace(currentSpec.outputSpec)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-indigo-600/30 flex items-center gap-1.5 transition-all"
            >
              <Send className="w-3.5 h-3.5" />
              Apply to Clipper
            </button>
          )}
        </div>
      </div>

      {/* Input Sources Tabs & Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Input Form */}
        <div className="lg:col-span-5 bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Edit3 className="w-3.5 h-3.5 text-indigo-400" />
              1. Input Instructions & Rules
            </h3>
            <span className="text-[10px] text-slate-500 font-mono">Multi-Source Engine</span>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-400">Spec Title / Campaign Label</label>
            <input
              type="text"
              value={specTitle}
              onChange={(e) => setSpecTitle(e.target.value)}
              placeholder="e.g. Q3 Viral SaaS Reel Campaign Guidelines"
              className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Input Source Selector Tabs */}
          <div className="flex border border-slate-800 rounded-xl bg-slate-900 p-1">
            <button
              onClick={() => setActiveInputTab('notes')}
              className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                activeInputTab === 'notes' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-3 h-3" /> Notes
            </button>
            <button
              onClick={() => setActiveInputTab('gdoc')}
              className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                activeInputTab === 'gdoc' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <LinkIcon className="w-3 h-3" /> Google Doc
            </button>
            <button
              onClick={() => setActiveInputTab('pdf')}
              className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                activeInputTab === 'pdf' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileCheck2 className="w-3 h-3" /> PDF Text
            </button>
            <button
              onClick={() => setActiveInputTab('screenshots')}
              className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                activeInputTab === 'screenshots' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3 h-3" /> Screenshots ({screenshots.length})
            </button>
          </div>

          {/* Active Input Tab Content */}
          {activeInputTab === 'notes' && (
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-400">Manual Guidelines & Client Notes</label>
              <textarea
                rows={6}
                value={manualNotes}
                onChange={(e) => setManualNotes(e.target.value)}
                placeholder="Paste client brief or editing instructions here... e.g. Keep clips between 30-60s. Use Hormozi bold subtitles with yellow highlights. No cheesy music. Call to action: Comment 'SCALE' for free template."
                className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 resize-none font-sans"
              />
            </div>
          )}

          {activeInputTab === 'gdoc' && (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-400">Google Doc URL</label>
                <input
                  type="text"
                  value={googleDocUrl}
                  onChange={(e) => setGoogleDocUrl(e.target.value)}
                  placeholder="https://docs.google.com/document/d/..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-slate-400">Pasted Doc Text Content (Optional)</label>
                <textarea
                  rows={4}
                  value={googleDocText}
                  onChange={(e) => setGoogleDocText(e.target.value)}
                  placeholder="Paste text from Google Doc if not publicly accessible..."
                  className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>
            </div>
          )}

          {activeInputTab === 'pdf' && (
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-slate-400">PDF Requirements Text Content</label>
              <textarea
                rows={6}
                value={pdfText}
                onChange={(e) => setPdfText(e.target.value)}
                placeholder="Paste PDF text guidelines, brand stylebooks, or editing rules..."
                className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
          )}

          {activeInputTab === 'screenshots' && (
            <div className="space-y-3">
              <input
                type="file"
                ref={fileInputRef}
                multiple
                accept="image/*"
                className="hidden"
                onChange={handleScreenshotUpload}
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-800 hover:border-indigo-500/50 bg-slate-900 rounded-xl p-6 text-center cursor-pointer transition-colors"
              >
                <ImageIcon className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
                <p className="text-xs font-bold text-white">Upload Screenshot Guidelines or Style Mockups</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Supports PNG, JPG, WEBP (Gemini Vision OCR analysis)</p>
              </div>

              {screenshots.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Attached Visual Mockups:</span>
                  <div className="grid grid-cols-2 gap-2">
                    {screenshots.map((s, idx) => (
                      <div key={idx} className="bg-slate-900 border border-slate-800 p-2 rounded-lg flex items-center justify-between text-xs text-slate-300">
                        <span className="truncate max-w-[100px] text-[11px]">{s.name}</span>
                        <button
                          onClick={() => setScreenshots(prev => prev.filter((_, i) => i !== idx))}
                          className="text-rose-400 hover:text-rose-300"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Trigger Button */}
          <button
            onClick={handleRunAnalysis}
            disabled={isAnalyzing}
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                Analyzing Multi-Source Requirements with Gemini AI...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                Analyze Requirements & Generate Downstream JSON Spec
              </>
            )}
          </button>
        </div>

        {/* Right Column: Extracted Spec & Ambiguity Validation View */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Output Mode Switcher & Status Card */}
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm border ${
                (currentSpec?.validationScore || 0) >= 80 ? 'bg-emerald-950 border-emerald-800 text-emerald-400' :
                (currentSpec?.validationScore || 0) >= 60 ? 'bg-amber-950 border-amber-800 text-amber-400' :
                'bg-rose-950 border-rose-800 text-rose-400'
              }`}>
                {currentSpec?.validationScore || 0}%
              </div>
              <div>
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  Specification Validation Score
                </p>
                <p className="text-[10px] text-slate-400">
                  {currentSpec?.ambiguityFlags.filter(f => f.status === 'flagged').length || 0} unresolved ambiguity flag(s) needing user review
                </p>
              </div>
            </div>

            <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setViewMode('cards')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  viewMode === 'cards' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" /> Visual Spec
              </button>

              <button
                onClick={() => setViewMode('ambiguities')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 relative ${
                  viewMode === 'ambiguities' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Ambiguities
                {(currentSpec?.ambiguityFlags.filter(f => f.status === 'flagged').length || 0) > 0 && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping absolute -top-0.5 -right-0.5" />
                )}
              </button>

              <button
                onClick={() => setViewMode('json')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
                  viewMode === 'json' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileCode className="w-3.5 h-3.5" /> JSON Spec
              </button>
            </div>
          </div>

          {/* Mode 1: Visual Spec Card Grid */}
          {viewMode === 'cards' && currentSpec && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              
              {/* 1. Required Clip Length */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-indigo-400">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Clock className="w-4 h-4" /> Required Clip Length
                  </span>
                  <span className="text-xs font-black bg-indigo-950 border border-indigo-800 px-2 py-0.5 rounded-lg">
                    {currentSpec.outputSpec.requiredClipLength.formatted}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300 space-y-1 pt-1">
                  <p>• Min: <span className="font-semibold text-white">{currentSpec.outputSpec.requiredClipLength.minSeconds}s</span></p>
                  <p>• Max: <span className="font-semibold text-white">{currentSpec.outputSpec.requiredClipLength.maxSeconds}s</span></p>
                  <p>• Recommended Target: <span className="font-semibold text-emerald-400">{currentSpec.outputSpec.requiredClipLength.recommendedSeconds}s</span></p>
                </div>
              </div>

              {/* 2. Caption Style */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-purple-400">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Type className="w-4 h-4" /> Caption Style
                  </span>
                  <span className="text-[10px] font-semibold bg-purple-950 border border-purple-800 px-2 py-0.5 rounded-lg">
                    {currentSpec.outputSpec.captionStyle.preset}
                  </span>
                </div>
                <div className="text-[11px] text-slate-300 space-y-1 pt-1">
                  <p>• Font: <span className="font-semibold text-white">{currentSpec.outputSpec.captionStyle.font}</span></p>
                  <p>• Position: <span className="font-semibold text-white uppercase">{currentSpec.outputSpec.captionStyle.position}</span></p>
                  <p className="flex items-center gap-1.5">
                    • Colors: 
                    <span className="w-3 h-3 rounded-full border border-slate-700 inline-block" style={{ backgroundColor: currentSpec.outputSpec.captionStyle.primaryColorHex }} />
                    <span className="w-3 h-3 rounded-full border border-slate-700 inline-block" style={{ backgroundColor: currentSpec.outputSpec.captionStyle.highlightColorHex }} />
                  </p>
                </div>
              </div>

              {/* 3. Editing Style */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-blue-400">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Video className="w-4 h-4" /> Editing Style
                  </span>
                  <span className="text-[10px] font-semibold bg-blue-950 border border-blue-800 px-2 py-0.5 rounded-lg uppercase">
                    {currentSpec.outputSpec.editingStyle.pacingType} Pacing
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  {currentSpec.outputSpec.editingStyle.description}
                </p>
              </div>

              {/* 4. Forbidden Edits */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-rose-400">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Slash className="w-4 h-4" /> Forbidden Edits
                  </span>
                  <span className="text-[10px] font-semibold bg-rose-950 border border-rose-800 px-2 py-0.5 rounded-lg">
                    {currentSpec.outputSpec.forbiddenEdits.length} Rules
                  </span>
                </div>
                <ul className="text-[11px] text-rose-300/80 space-y-1 pt-1 list-disc list-inside">
                  {currentSpec.outputSpec.forbiddenEdits.map((item, i) => (
                    <li key={i} className="truncate">{item}</li>
                  ))}
                </ul>
              </div>

              {/* 5. Target Audience */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-amber-400">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Users className="w-4 h-4" /> Target Audience
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">
                  {currentSpec.outputSpec.targetAudience.demographic}
                </p>
                <div className="flex flex-wrap gap-1 mt-1">
                  {currentSpec.outputSpec.targetAudience.platformFocus.map((p, idx) => (
                    <span key={idx} className="px-2 py-0.5 bg-slate-900 border border-slate-800 rounded text-[10px] text-amber-300 font-semibold">
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              {/* 6. Required Emotions */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-pink-400">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Heart className="w-4 h-4" /> Required Emotions
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {currentSpec.outputSpec.requiredEmotions.map((emo, idx) => (
                    <span key={idx} className="px-2.5 py-1 bg-pink-950/80 border border-pink-800 rounded-lg text-xs text-pink-300 font-bold">
                      🔥 {emo}
                    </span>
                  ))}
                </div>
              </div>

              {/* 7. Required Pacing */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-emerald-400">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Zap className="w-4 h-4" /> Required Pacing
                  </span>
                  <span className="text-xs font-bold bg-emerald-950 border border-emerald-800 px-2 py-0.5 rounded-lg">
                    {currentSpec.outputSpec.requiredPacing.wordsPerMinuteTarget} WPM
                  </span>
                </div>
                <p className="text-[11px] text-slate-300">
                  {currentSpec.outputSpec.requiredPacing.hookStyle}
                </p>
              </div>

              {/* 8. Required Transitions */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-cyan-400">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Sliders className="w-4 h-4" /> Required Transitions
                  </span>
                </div>
                <div className="flex flex-wrap gap-1 pt-1">
                  {currentSpec.outputSpec.requiredTransitions.map((tr, idx) => (
                    <span key={idx} className="px-2 py-1 bg-slate-900 border border-slate-800 rounded-md text-[10px] text-cyan-300 font-mono">
                      ⚡ {tr}
                    </span>
                  ))}
                </div>
              </div>

              {/* 9. Required Branding */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-indigo-400">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Palette className="w-4 h-4" /> Required Branding
                  </span>
                  <span className="text-[10px] font-bold text-slate-400">
                    {currentSpec.outputSpec.requiredBranding.brandName || 'Brand Palette'}
                  </span>
                </div>
                <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-300">
                  <span>Accent:</span>
                  <span className="w-4 h-4 rounded-full border border-slate-700" style={{ backgroundColor: currentSpec.outputSpec.requiredBranding.primaryColorHex }} />
                  <span className="font-mono text-[10px]">{currentSpec.outputSpec.requiredBranding.primaryColorHex}</span>
                </div>
              </div>

              {/* 10. CTA Requirements */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between text-orange-400">
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Megaphone className="w-4 h-4" /> CTA Requirements
                  </span>
                  <span className="text-[10px] font-bold uppercase bg-orange-950 border border-orange-800 px-2 py-0.5 rounded-lg">
                    {currentSpec.outputSpec.ctaRequirements.type}
                  </span>
                </div>
                <p className="text-[11px] font-bold text-white">
                  "{currentSpec.outputSpec.ctaRequirements.text}"
                </p>
              </div>

            </div>
          )}

          {/* Mode 2: Ambiguity & Conflict Resolver Panel */}
          {viewMode === 'ambiguities' && currentSpec && (
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  Ambiguity & Instruction Conflict Resolver ({currentSpec.ambiguityFlags.length})
                </h3>
                <span className="text-[10px] text-slate-400">
                  Resolve flags to maximize downstream generator accuracy
                </span>
              </div>

              {currentSpec.ambiguityFlags.length === 0 ? (
                <div className="text-center py-8 text-emerald-400 text-xs font-bold flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-5 h-5" /> All requirements fully validated with 100% confidence!
                </div>
              ) : (
                <div className="space-y-3">
                  {currentSpec.ambiguityFlags.map((flag) => (
                    <div 
                      key={flag.id} 
                      className={`border rounded-2xl p-4 space-y-3 transition-all ${
                        flag.status === 'resolved' ? 'bg-slate-900/50 border-emerald-900/60 opacity-75' :
                        flag.status === 'dismissed' ? 'bg-slate-900/30 border-slate-800 opacity-50' :
                        flag.severity === 'high' ? 'bg-rose-950/20 border-rose-800/80' :
                        flag.severity === 'medium' ? 'bg-amber-950/20 border-amber-800/80' :
                        'bg-slate-900 border-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md border ${
                            flag.severity === 'high' ? 'bg-rose-950 border-rose-800 text-rose-400' :
                            flag.severity === 'medium' ? 'bg-amber-950 border-amber-800 text-amber-400' :
                            'bg-blue-950 border-blue-800 text-blue-400'
                          }`}>
                            {flag.severity} Priority
                          </span>
                          <span className="text-xs font-bold text-white font-mono">[{flag.field}]</span>
                        </div>

                        <span className={`text-[11px] font-bold flex items-center gap-1 ${
                          flag.status === 'resolved' ? 'text-emerald-400' :
                          flag.status === 'dismissed' ? 'text-slate-500' : 'text-amber-400'
                        }`}>
                          {flag.status === 'resolved' && <CheckCircle2 className="w-3.5 h-3.5" />}
                          {flag.status}
                        </span>
                      </div>

                      <p className="text-xs text-slate-300">
                        <span className="font-bold text-white">Issue Detected:</span> {flag.issue}
                      </p>

                      <div className="bg-slate-950/80 border border-slate-800/80 p-3 rounded-xl space-y-1">
                        <p className="text-[11px] font-bold text-indigo-400 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> AI Recommended Fix:
                        </p>
                        <p className="text-xs text-slate-300">{flag.suggestion}</p>
                      </div>

                      {flag.status === 'flagged' && (
                        <div className="space-y-2 pt-1 border-t border-slate-900">
                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              onClick={() => handleResolveFlag(flag, 'accept')}
                              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-sm"
                            >
                              <Check className="w-3.5 h-3.5" /> Accept AI Suggestion
                            </button>

                            <button
                              onClick={() => handleResolveFlag(flag, 'dismiss')}
                              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 text-xs font-semibold rounded-xl"
                            >
                              Dismiss Warning
                            </button>
                          </div>

                          <div className="flex items-center gap-2 pt-1">
                            <input
                              type="text"
                              placeholder="Or type custom resolution..."
                              value={customResolutionText[flag.id] || ''}
                              onChange={(e) => setCustomResolutionText(prev => ({ ...prev, [flag.id]: e.target.value }))}
                              className="flex-1 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                            />
                            <button
                              onClick={() => handleResolveFlag(flag, 'custom')}
                              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl"
                            >
                              Save Resolution
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Mode 3: JSON Spec Viewer & Downstream Export */}
          {viewMode === 'json' && currentSpec && (
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                <span className="text-xs font-mono text-slate-400 flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-indigo-400" />
                  downstream_spec.json
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyJson}
                    className="px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold rounded-lg text-xs flex items-center gap-1"
                  >
                    {copiedJson ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedJson ? 'Copied' : 'Copy'}
                  </button>

                  <button
                    onClick={handleDownloadJson}
                    className="px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold rounded-lg text-xs flex items-center gap-1"
                  >
                    <Download className="w-3 h-3" /> Download
                  </button>

                  <button
                    onClick={handleSaveEditedJson}
                    className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs flex items-center gap-1"
                  >
                    <Save className="w-3 h-3" /> Save Edits
                  </button>
                </div>
              </div>

              {!isJsonValid && (
                <p className="text-xs text-rose-400 bg-rose-950/80 p-2 rounded-lg border border-rose-900">
                  ⚠️ Invalid JSON format. Please correct syntax before saving.
                </p>
              )}

              <textarea
                rows={16}
                value={jsonStringEdit}
                onChange={(e) => {
                  setJsonStringEdit(e.target.value);
                  try {
                    JSON.parse(e.target.value);
                    setIsJsonValid(true);
                  } catch {
                    setIsJsonValid(false);
                  }
                }}
                className="w-full p-4 bg-slate-900 border border-slate-800 rounded-xl font-mono text-xs text-indigo-300 focus:outline-none focus:border-indigo-500 resize-none leading-relaxed"
              />
            </div>
          )}

          {!currentSpec && !isAnalyzing && (
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 space-y-3">
              <Sparkles className="w-10 h-10 text-indigo-500 mx-auto opacity-50" />
              <p className="text-xs font-bold text-slate-400">No Requirement Spec Generated Yet</p>
              <p className="text-[11px] max-w-sm mx-auto">
                Fill in manual notes, attach Google Docs or PDF text, or upload visual screenshots on the left to extract structured editing specs.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
