import React, { useState, useEffect } from 'react';
import { 
  UploadCloud, 
  Sparkles, 
  Scissors, 
  Play, 
  Download, 
  CheckCircle2, 
  ArrowRight,
  ArrowLeft,
  Check,
  RefreshCw,
  FileText,
  ImageIcon,
  Video as VideoIcon,
  X,
  Share2,
  Sliders,
  RotateCcw,
  Plus,
  HelpCircle,
  ShieldCheck,
  AlignLeft,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Trash2,
  Edit3,
  Copy,
  Info,
  Layers
} from 'lucide-react';

interface UploadedFileItem {
  id: string;
  name: string;
  size: string;
  type: 'video' | 'image' | 'document';
  progress: number;
}

interface InstructionItem {
  id: string;
  category: string;
  title: string;
  value: string;
  source: 'Manual Input' | 'Document / Google Doc' | 'AI Detection';
  enabled: boolean;
}

interface ConflictItem {
  id: string;
  field: string;
  optionA: { source: string; value: string };
  optionB: { source: string; value: string };
  resolvedValue?: string;
}

export const GeneratePage: React.FC = () => {
  // Active Step: 1 = Upload & Requirements, 2 = Analyze, 3 = Review, 4 = Generate, 5 = Preview & Download
  const [step, setStep] = useState<number>(1);

  // STEP 1 STATE: File Uploads & Manual Clip Requirements
  const [videoUrl, setVideoUrl] = useState('');
  const [googleDocsUrl, setGoogleDocsUrl] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileItem[]>([]);
  const [manualRequirements, setManualRequirements] = useState('');
  const [isRequirementsExpanded, setIsRequirementsExpanded] = useState(true);
  const [autoSaveStatus, setAutoSaveStatus] = useState<string>('Saved');
  const [dragActive, setDragActive] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Modal Dialogs
  const [showResetModal, setShowResetModal] = useState<string | null>(null); // 'analysis' | 'requirements' | 'project'

  // STEP 2 STATE: Unified Analysis & Conflicts
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisSummary, setAnalysisSummary] = useState<{
    totalSources: number;
    clipLength: string;
    captionStyle: string;
    platform: string;
    pacing: string;
    targetAudience: string;
  } | null>(null);

  const [detectedConflicts, setDetectedConflicts] = useState<ConflictItem[]>([]);

  // STEP 3 STATE: Review Instructions
  const [instructions, setInstructions] = useState<InstructionItem[]>([
    { id: 'i1', category: 'Duration', title: 'Target Clip Duration', value: '30 – 60 Seconds', source: 'Manual Input', enabled: true },
    { id: 'i2', category: 'Captions', title: 'Subtitle Style', value: 'Bold Yellow Word Highlight (TikTok Style)', source: 'Document / Google Doc', enabled: true },
    { id: 'i3', category: 'Platform', title: 'Aspect Ratio', value: '9:16 Vertical (TikTok, Reels, Shorts)', source: 'AI Detection', enabled: true },
    { id: 'i4', category: 'Pacing', title: 'Editing Rhythm', value: 'Fast-paced with silences auto-trimmed', source: 'Manual Input', enabled: true },
    { id: 'i5', category: 'Hook', title: 'Opening Priority', value: 'Prioritize strong hook in first 3 seconds', source: 'AI Detection', enabled: true }
  ]);

  const [customInstructionTitle, setCustomInstructionTitle] = useState('');
  const [customInstructionVal, setCustomInstructionVal] = useState('');
  const [editingInstructionId, setEditingInstructionId] = useState<string | null>(null);

  // STEP 4 & 5 STATE: Generated Clips
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [generatedClips, setGeneratedClips] = useState<any[] | null>(null);
  const [selectedClipForPreview, setSelectedClipForPreview] = useState<any | null>(null);
  const [copiedShareId, setCopiedShareId] = useState<string | null>(null);

  // Auto-save typing feedback for manual requirements
  useEffect(() => {
    if (!manualRequirements) return;
    setAutoSaveStatus('Saving...');
    const timer = setTimeout(() => {
      setAutoSaveStatus('All changes saved locally');
    }, 800);
    return () => clearTimeout(timer);
  }, [manualRequirements]);

  // Drag & Drop Handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      
      if (droppedFile.size > 500 * 1024 * 1024) {
        setValidationError('File size exceeds the 500MB maximum limit.');
        return;
      }
      setValidationError(null);

      const ext = droppedFile.name.split('.').pop()?.toLowerCase();
      let type: 'video' | 'image' | 'document' = 'document';
      if (['mp4', 'mov', 'webm', 'avi'].includes(ext || '')) type = 'video';
      else if (['png', 'jpg', 'jpeg', 'webp'].includes(ext || '')) type = 'image';

      const newFile: UploadedFileItem = {
        id: `f_${Date.now()}`,
        name: droppedFile.name,
        size: `${(droppedFile.size / (1024 * 1024)).toFixed(1)} MB`,
        type,
        progress: 100
      };

      setUploadedFiles(prev => [...prev, newFile]);
    }
  };

  const handleRemoveFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleAppendPresetPrompt = (preset: string) => {
    setManualRequirements(prev => prev ? `${prev}\n• ${preset}` : `• ${preset}`);
  };

  // STEP 2: Execute Unified Analysis
  const handleRunAnalysis = () => {
    if (uploadedFiles.length === 0 && !videoUrl && !googleDocsUrl && !manualRequirements.trim()) {
      setValidationError('Please upload a video file, enter a video link, or type manual clip requirements.');
      return;
    }
    setValidationError(null);
    setIsAnalyzing(true);

    setTimeout(() => {
      let sourceCount = 0;
      if (uploadedFiles.length > 0) sourceCount += uploadedFiles.length;
      if (videoUrl) sourceCount += 1;
      if (googleDocsUrl) sourceCount += 1;
      if (manualRequirements.trim()) sourceCount += 1;

      setAnalysisSummary({
        totalSources: sourceCount || 1,
        clipLength: '30 - 60 seconds',
        captionStyle: 'Bold Yellow Word Highlight',
        platform: 'TikTok, Instagram Reels & YouTube Shorts (9:16)',
        pacing: 'Dynamic high-engagement retention edits',
        targetAudience: 'Founders, Creators & Social Media Viewers'
      });

      // Simulate a conflict detection if both Google Docs and Manual text are supplied
      if (googleDocsUrl && manualRequirements.toLowerCase().includes('15')) {
        setDetectedConflicts([
          {
            id: 'conf_1',
            field: 'Target Clip Length',
            optionA: { source: 'Manual Text Input', value: '15 Seconds' },
            optionB: { source: 'Google Docs Document', value: '30 - 60 Seconds' }
          }
        ]);
      } else {
        setDetectedConflicts([]);
      }

      setIsAnalyzing(false);
    }, 2000);
  };

  const handleResolveConflict = (conflictId: string, winningVal: string) => {
    setDetectedConflicts(prev => prev.filter(c => c.id !== conflictId));
    setInstructions(prev => prev.map(inst => inst.category === 'Duration' ? { ...inst, value: winningVal } : inst));
  };

  // RESET ACTIONS
  const handleConfirmReset = () => {
    if (showResetModal === 'requirements') {
      setManualRequirements('');
      setAutoSaveStatus('Cleared');
    } else if (showResetModal === 'analysis') {
      setAnalysisSummary(null);
      setIsAnalyzing(false);
      setDetectedConflicts([]);
      setStep(2);
    } else if (showResetModal === 'project') {
      setStep(1);
      setUploadedFiles([]);
      setVideoUrl('');
      setGoogleDocsUrl('');
      setManualRequirements('');
      setAnalysisSummary(null);
      setGeneratedClips(null);
      setSelectedClipForPreview(null);
    }
    setShowResetModal(null);
  };

  // STEP 3: Instruction Operations
  const handleToggleInstruction = (id: string) => {
    setInstructions(prev => prev.map(item => item.id === id ? { ...item, enabled: !item.enabled } : item));
  };

  const handleDeleteInstruction = (id: string) => {
    setInstructions(prev => prev.filter(item => item.id !== id));
  };

  const handleAddCustomInstruction = () => {
    if (!customInstructionVal.trim()) return;
    const newInst: InstructionItem = {
      id: `i_${Date.now()}`,
      category: customInstructionTitle.trim() || 'Custom Note',
      title: customInstructionTitle.trim() || 'Custom Note',
      value: customInstructionVal.trim(),
      source: 'Manual Input',
      enabled: true
    };
    setInstructions(prev => [...prev, newInst]);
    setCustomInstructionTitle('');
    setCustomInstructionVal('');
  };

  // STEP 4: Generate Clips Execution
  const handleGenerateClips = () => {
    setStep(4);
    setIsGenerating(true);
    setGenerationProgress(15);

    const interval = setInterval(() => {
      setGenerationProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 25;
      });
    }, 600);

    setTimeout(() => {
      clearInterval(interval);
      setGenerationProgress(100);

      const mockClips = [
        {
          id: 'clip_1',
          title: 'How Founders Scale Fast Without Burnout',
          duration: '0:38',
          summary: 'High-energy opening hook explaining core productivity levers.',
          thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600',
          platform: 'TikTok & Reels'
        },
        {
          id: 'clip_2',
          title: 'The #1 Mistake in Modern SaaS Architecture',
          duration: '0:45',
          summary: 'Engaging technical debate with clear takeaway message.',
          thumbnail: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=600',
          platform: 'YouTube Shorts'
        },
        {
          id: 'clip_3',
          title: 'Why Relational Databases Still Win',
          duration: '0:32',
          summary: 'Quick concise explanation on backend storage decisions.',
          thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=600',
          platform: 'TikTok'
        },
        {
          id: 'clip_4',
          title: '3 Golden Rules Before Launching Any Product',
          duration: '0:50',
          summary: 'Step-by-step checklist ideal for viral engagement.',
          thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=600',
          platform: 'Instagram Reels'
        }
      ];

      setGeneratedClips(mockClips);
      setSelectedClipForPreview(mockClips[0]);
      setIsGenerating(false);
      setStep(5);
    }, 3000);
  };

  const handleCopyShareLink = (clipId: string) => {
    setCopiedShareId(clipId);
    setTimeout(() => setCopiedShareId(null), 2000);
  };

  const stepsList = [
    { num: 1, label: 'Upload & Instructions' },
    { num: 2, label: 'Analyze Requirements' },
    { num: 3, label: 'Review Checklist' },
    { num: 4, label: 'Generate Clips' },
    { num: 5, label: 'Preview & Download' }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Sleek, Modern Step Indicator Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl">
        <div className="flex items-center justify-between overflow-x-auto pb-2 sm:pb-0 gap-2 custom-scrollbar">
          {stepsList.map((s, idx) => {
            const isCurrent = step === s.num;
            const isDone = step > s.num;

            return (
              <React.Fragment key={s.num}>
                <button
                  onClick={() => {
                    if (s.num <= step || (s.num === 5 && generatedClips)) {
                      setStep(s.num);
                    }
                  }}
                  className={`flex items-center gap-2.5 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all shrink-0 ${
                    isCurrent
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                      : isDone
                      ? 'bg-slate-950 border border-emerald-800/80 text-emerald-400 hover:bg-slate-900'
                      : 'bg-slate-950/60 text-slate-500 cursor-not-allowed border border-slate-800/60'
                  }`}
                >
                  <span className={`w-6 h-6 rounded-xl flex items-center justify-center text-[11px] font-black ${
                    isCurrent ? 'bg-white text-indigo-600' :
                    isDone ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                    'bg-slate-900 text-slate-500'
                  }`}>
                    {isDone ? <Check className="w-3.5 h-3.5" /> : s.num}
                  </span>
                  <span>{s.label}</span>
                </button>

                {idx < stepsList.length - 1 && (
                  <div className={`h-0.5 w-6 sm:w-10 shrink-0 ${step > s.num ? 'bg-emerald-800' : 'bg-slate-800'}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* STEP 1: Upload Files & Clip Requirements */}
      {step === 1 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 space-y-8 shadow-2xl animate-in fade-in duration-200">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 bg-indigo-950 border border-indigo-800 px-3 py-1 rounded-full">
              Step 1 of 5
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-3 tracking-tight">
              Upload Media & Clip Requirements
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Provide your source video alongside custom clipping guidelines, Google Docs, or PDF attachments.
            </p>
          </div>

          {validationError && (
            <div className="p-4 bg-red-950/80 border border-red-800 rounded-2xl text-xs text-red-300 flex items-center justify-between">
              <span>{validationError}</span>
              <button onClick={() => setValidationError(null)} className="text-red-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* MAIN PROMINENT CLIP REQUIREMENTS TEXT AREA */}
          <div className="bg-slate-950 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <AlignLeft className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-extrabold text-white">Clip Requirements & Guidelines</h3>
                <span className="text-[10px] font-mono bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full text-slate-400">
                  {autoSaveStatus}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {manualRequirements && (
                  <button
                    onClick={() => setShowResetModal('requirements')}
                    className="text-xs font-bold text-slate-400 hover:text-red-400 transition-colors flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear Text
                  </button>
                )}

                <button
                  onClick={() => setIsRequirementsExpanded(!isRequirementsExpanded)}
                  className="p-1 text-slate-400 hover:text-white transition-colors"
                  title={isRequirementsExpanded ? "Collapse Textarea" : "Expand Textarea"}
                >
                  {isRequirementsExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {isRequirementsExpanded && (
              <div className="space-y-3">
                <div className="relative">
                  <textarea
                    value={manualRequirements}
                    onChange={(e) => setManualRequirements(e.target.value)}
                    rows={6}
                    placeholder="Paste or type your clipping requirements here. You can include clip length, editing style, captions, timestamps, platform requirements, branding instructions, forbidden topics, or any additional notes..."
                    className="w-full px-4 py-3 bg-slate-900 border border-slate-800 rounded-2xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-medium leading-relaxed resize-y min-h-[140px]"
                  />
                  <div className="absolute bottom-3 right-3 text-[10px] font-mono text-slate-500 bg-slate-950/80 px-2 py-0.5 rounded-md">
                    {manualRequirements.length} chars
                  </div>
                </div>

                {/* Quick Preset Prompt Chips */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] text-slate-500 font-bold mr-1">Quick Add:</span>
                  {[
                    'TikTok 30s-60s',
                    'Bold Hormozi Subtitles',
                    'Fast-Paced Retention Edits',
                    'Forbidden Topics: Politics/Nudity',
                    'Add CTA Button at End'
                  ].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => handleAppendPresetPrompt(preset)}
                      className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-[11px] font-medium text-slate-300 transition-all flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3 text-indigo-400" /> {preset}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Drag & Drop Zone */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-3xl p-8 sm:p-10 text-center transition-all ${
              dragActive 
                ? 'border-indigo-500 bg-indigo-950/30 scale-[0.99]' 
                : 'border-slate-800 hover:border-slate-700 bg-slate-950/60'
            }`}
          >
            <div className="w-14 h-14 rounded-2xl bg-indigo-950 border border-indigo-800/80 flex items-center justify-center text-indigo-400 mx-auto mb-3 shadow-xl">
              <UploadCloud className="w-7 h-7" />
            </div>

            <h3 className="text-sm font-bold text-white mb-1">
              Drag & drop source video or attachment files
            </h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
              Supports MP4, MOV, Screenshots (PNG/JPG), PDF, and TXT files.
            </p>

            <label className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs cursor-pointer shadow-lg shadow-indigo-600/30 transition-all">
              <UploadCloud className="w-4 h-4" />
              <span>Browse Files from Computer</span>
              <input
                type="file"
                multiple
                accept="video/*,image/*,.pdf,.doc,.docx,.txt"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    const f = e.target.files[0];
                    setUploadedFiles(prev => [
                      ...prev,
                      {
                        id: `f_${Date.now()}`,
                        name: f.name,
                        size: `${(f.size / (1024 * 1024)).toFixed(1)} MB`,
                        type: f.type.includes('video') ? 'video' : f.type.includes('image') ? 'image' : 'document',
                        progress: 100
                      }
                    ]);
                  }
                }}
              />
            </label>
          </div>

          {/* Video & Doc URL Inputs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <VideoIcon className="w-3.5 h-3.5 text-indigo-400" />
                Source Video Link (YouTube or Direct MP4)
              </label>
              <input
                type="text"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-purple-400" />
                Google Docs Instructions Link (Optional)
              </label>
              <input
                type="text"
                value={googleDocsUrl}
                onChange={(e) => setGoogleDocsUrl(e.target.value)}
                placeholder="https://docs.google.com/document/d/..."
                className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-medium"
              />
            </div>
          </div>

          {/* Uploaded File List */}
          {uploadedFiles.length > 0 && (
            <div className="space-y-3 pt-2">
              <span className="text-xs font-bold text-slate-300 block">Attached Files ({uploadedFiles.length})</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {uploadedFiles.map((file) => (
                  <div key={file.id} className="p-3 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-indigo-400 shrink-0">
                        {file.type === 'video' ? <VideoIcon className="w-4 h-4" /> :
                         file.type === 'image' ? <ImageIcon className="w-4 h-4" /> :
                         <FileText className="w-4 h-4" />}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-bold text-white truncate">{file.name}</p>
                        <p className="text-[10px] text-slate-500">{file.size} • Ready</p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemoveFile(file.id)}
                      className="p-1.5 text-slate-500 hover:text-red-400 transition-colors"
                      title="Remove file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Button */}
          <div className="pt-4 flex justify-end">
            <button
              onClick={() => {
                if (uploadedFiles.length === 0 && !videoUrl && !googleDocsUrl && !manualRequirements.trim()) {
                  setValidationError('Please upload at least one file, enter a video URL, or type manual requirements.');
                  return;
                }
                setValidationError(null);
                setStep(2);
              }}
              className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-2xl text-xs shadow-xl shadow-indigo-600/30 flex items-center gap-3 transition-all"
            >
              <span>Continue to Step 2: Analyze Requirements</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: Analyze Requirements */}
      {step === 2 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 space-y-8 shadow-2xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 bg-indigo-950 border border-indigo-800 px-3 py-1 rounded-full">
                Step 2 of 5
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-3 tracking-tight">
                Analyze Requirements
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                AI combines text inputs, document guidelines, and video files into a unified specification.
              </p>
            </div>

            <button
              onClick={() => setStep(1)}
              className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Uploads
            </button>
          </div>

          {!analysisSummary && !isAnalyzing && (
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-8 sm:p-12 text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-indigo-950 border border-indigo-800/80 flex items-center justify-center text-indigo-400 mx-auto shadow-xl">
                <Sparkles className="w-8 h-8 text-amber-300" />
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-lg font-bold text-white">Ready to extract video guidelines</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Click the button below to execute unified AI requirement analysis across all your provided files and text notes.
                </p>
              </div>

              <button
                onClick={handleRunAnalysis}
                className="px-10 py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-white font-extrabold rounded-2xl text-sm shadow-xl shadow-indigo-600/30 flex items-center gap-3 mx-auto transition-all"
              >
                <Sparkles className="w-5 h-5 text-amber-300" />
                <span>Execute Unified Analysis</span>
              </button>
            </div>
          )}

          {/* Friendly Analyzing Loading State */}
          {isAnalyzing && (
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-12 text-center space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400 mx-auto">
                <RefreshCw className="w-8 h-8 animate-spin text-indigo-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Analyzing Uploaded Video & Instructions...</h3>
                <p className="text-xs text-slate-400 mt-1">Combining text notes, document rules, and detecting high-engagement hooks.</p>
              </div>
            </div>
          )}

          {/* Concise Analysis Summary State */}
          {analysisSummary && !isAnalyzing && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="p-4 bg-emerald-950/80 border border-emerald-800/80 rounded-2xl flex items-center justify-between text-xs text-emerald-300">
                <span className="font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Unified Analysis Complete ({analysisSummary.totalSources} Input Sources Merged)
                </span>
                <span className="text-[11px]">5 Specification Guidelines Extracted</span>
              </div>

              {/* CONFLICT DETECTION WARNING BANNER IF ANY */}
              {detectedConflicts.length > 0 && (
                <div className="p-5 bg-amber-950/80 border border-amber-800 rounded-3xl space-y-4">
                  <div className="flex items-center gap-2 text-amber-300">
                    <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                    <h4 className="text-xs font-bold uppercase tracking-wider">Instruction Conflict Detected</h4>
                  </div>
                  <p className="text-xs text-amber-200/90 leading-relaxed">
                    We found conflicting instructions across your sources. Please select which priority should take effect before proceeding:
                  </p>

                  {detectedConflicts.map((c) => (
                    <div key={c.id} className="p-4 bg-slate-950 border border-amber-900/60 rounded-2xl space-y-3">
                      <p className="text-xs font-bold text-white">Conflict Field: {c.field}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          onClick={() => handleResolveConflict(c.id, c.optionA.value)}
                          className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-left transition-all"
                        >
                          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">{c.optionA.source}</span>
                          <span className="text-xs font-extrabold text-white mt-1 block">{c.optionA.value}</span>
                        </button>

                        <button
                          onClick={() => handleResolveConflict(c.id, c.optionB.value)}
                          className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-left transition-all"
                        >
                          <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">{c.optionB.source}</span>
                          <span className="text-xs font-extrabold text-white mt-1 block">{c.optionB.value}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">Target Duration</span>
                  <p className="text-base font-extrabold text-white">{analysisSummary.clipLength}</p>
                </div>

                <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">Caption Style</span>
                  <p className="text-base font-extrabold text-white">{analysisSummary.captionStyle}</p>
                </div>

                <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">Target Platforms</span>
                  <p className="text-base font-extrabold text-white">{analysisSummary.platform}</p>
                </div>

                <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Editing Style</span>
                  <p className="text-base font-extrabold text-white">{analysisSummary.pacing}</p>
                </div>
              </div>

              {/* TWO BUTTONS: Reset Analysis & Continue to Review */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-800">
                <button
                  onClick={() => setShowResetModal('analysis')}
                  className="px-6 py-3 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold rounded-2xl text-xs flex items-center gap-2 transition-all w-full sm:w-auto justify-center"
                >
                  <RotateCcw className="w-4 h-4 text-amber-400" />
                  <span>Reset Analysis</span>
                </button>

                <button
                  onClick={() => setStep(3)}
                  disabled={detectedConflicts.length > 0}
                  className={`px-8 py-3.5 font-extrabold rounded-2xl text-xs shadow-xl flex items-center gap-3 transition-all w-full sm:w-auto justify-center ${
                    detectedConflicts.length > 0 
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
                  }`}
                >
                  <span>Review Checklist</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 3: Review Checklist & Confirmation */}
      {step === 3 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 space-y-8 shadow-2xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 bg-indigo-950 border border-indigo-800 px-3 py-1 rounded-full">
                Step 3 of 5
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-3 tracking-tight">
                Editable Requirement Checklist
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Edit, add, re-order or remove guidelines before confirming clip generation.
              </p>
            </div>

            <button
              onClick={() => setStep(2)}
              className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Analysis
            </button>
          </div>

          {/* Editable Checklist */}
          <div className="space-y-3">
            {instructions.map((item) => (
              <div
                key={item.id}
                className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                  item.enabled
                    ? 'bg-slate-950 border-indigo-500/60 shadow-lg shadow-indigo-500/10'
                    : 'bg-slate-950/40 border-slate-800/60 opacity-60'
                }`}
              >
                <div 
                  onClick={() => handleToggleInstruction(item.id)}
                  className="flex items-start gap-3 flex-1 cursor-pointer"
                >
                  <div className={`w-5 h-5 rounded-lg border mt-0.5 flex items-center justify-center transition-colors shrink-0 ${
                    item.enabled ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-700 bg-slate-900'
                  }`}>
                    {item.enabled && <Check className="w-3.5 h-3.5" />}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-bold text-white">{item.title}</h4>
                      <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded-full border border-slate-800">
                        Source: {item.source}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-0.5">{item.value}</p>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteInstruction(item.id)}
                  className="p-1.5 text-slate-500 hover:text-red-400 transition-colors shrink-0"
                  title="Delete instruction"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Add Custom Note Input */}
          <div className="pt-2 bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
            <span className="text-xs font-bold text-slate-300 block">Add Custom Requirement Rule</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={customInstructionTitle}
                onChange={(e) => setCustomInstructionTitle(e.target.value)}
                placeholder="Category (e.g. Logo Overlay)"
                className="px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
              />
              <input
                type="text"
                value={customInstructionVal}
                onChange={(e) => setCustomInstructionVal(e.target.value)}
                placeholder="Details (e.g. Include logo on top right corner)"
                className="px-3.5 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 sm:col-span-2"
              />
            </div>
            <div className="flex justify-end">
              <button
                onClick={handleAddCustomInstruction}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Rule
              </button>
            </div>
          </div>

          {/* Action Button */}
          <div className="pt-4 flex justify-end">
            <button
              onClick={handleGenerateClips}
              className="px-10 py-4 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-white font-extrabold rounded-2xl text-sm shadow-xl shadow-indigo-600/30 flex items-center gap-3 transition-all"
            >
              <Scissors className="w-5 h-5 text-amber-300" />
              <span>Confirm & Generate Clips</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Generate Clips Loading View */}
      {step === 4 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-10 sm:p-16 text-center space-y-8 shadow-2xl max-w-xl mx-auto animate-in fade-in duration-200">
          <div className="w-20 h-20 rounded-3xl bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400 mx-auto shadow-2xl">
            <Scissors className="w-10 h-10 text-amber-300 animate-pulse" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-white tracking-tight">Generating Your AI Clips</h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-sm mx-auto leading-relaxed">
              AI is extracting high-retention moments, auto-cropping 9:16 vertical video, and applying animated subtitles.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
              <div 
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-300"
                style={{ width: `${generationProgress}%` }}
              />
            </div>
            <p className="text-xs text-slate-400 font-medium">{generationProgress}% Completed</p>
          </div>
        </div>
      )}

      {/* STEP 5: Preview & Download */}
      {step === 5 && generatedClips && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-10 space-y-8 shadow-2xl animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950 border border-emerald-800 px-3 py-1 rounded-full">
                Step 5 of 5 Complete
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-3 tracking-tight">
                Preview & Download Your Clips
              </h1>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Your vertical clips are ready to share across TikTok, Reels, and Shorts.
              </p>
            </div>

            <button
              onClick={() => setShowResetModal('project')}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all"
            >
              <Plus className="w-4 h-4" /> Start New Project
            </button>
          </div>

          {/* Active Selected Clip Preview Player */}
          {selectedClipForPreview && (
            <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 aspect-[9/16] bg-slate-900 rounded-2xl overflow-hidden relative border border-slate-800 shadow-2xl max-h-[400px] mx-auto">
                <img src={selectedClipForPreview.thumbnail} alt={selectedClipForPreview.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-slate-950/30 flex items-center justify-center">
                  <button className="w-14 h-14 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-2xl hover:scale-105 transition-transform">
                    <Play className="w-7 h-7 fill-current ml-1" />
                  </button>
                </div>
                <span className="absolute bottom-3 right-3 bg-slate-950/90 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                  {selectedClipForPreview.duration}
                </span>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-emerald-950 border border-emerald-800 text-emerald-400 text-xs font-bold rounded-full">
                    {selectedClipForPreview.platform}
                  </span>
                  <span className="px-3 py-1 bg-slate-900 border border-slate-800 text-slate-300 text-xs font-bold rounded-full">
                    HD 1080p
                  </span>
                </div>

                <h3 className="text-xl font-extrabold text-white">{selectedClipForPreview.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{selectedClipForPreview.summary}</p>

                {/* Requirement Compliance Summary */}
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      Requirement Compliance Validation
                    </span>
                    <span className="px-2.5 py-0.5 bg-emerald-950 border border-emerald-800 text-emerald-400 text-[11px] font-bold rounded-full">
                      98% Compliant
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    <div className="flex items-center gap-2 text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Duration: {selectedClipForPreview.duration} (Matches 30-60s)</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Aspect Ratio: 9:16 Vertical</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Captions: Bold Yellow Highlight</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Forbidden Topics: None Detected</span>
                    </div>
                  </div>

                  <div className="p-2.5 bg-amber-950/40 border border-amber-800/50 rounded-xl text-[11px] text-amber-300/90 flex items-start gap-2">
                    <HelpCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>
                      <strong>Notice:</strong> Custom logo overlay was requested in text rules, but no image was attached. Clip generated cleanly without logo overlay.
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    onClick={() => alert(`Downloading ${selectedClipForPreview.title} (MP4)...`)}
                    className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition-all"
                  >
                    <Download className="w-4 h-4" /> Download MP4
                  </button>

                  <button
                    onClick={() => handleCopyShareLink(selectedClipForPreview.id)}
                    className="px-5 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold rounded-2xl text-xs flex items-center gap-2 transition-all"
                  >
                    <Share2 className="w-4 h-4 text-indigo-400" />
                    {copiedShareId === selectedClipForPreview.id ? 'Link Copied!' : 'Share Clip'}
                  </button>

                  <button
                    onClick={handleGenerateClips}
                    className="px-5 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 font-bold rounded-2xl text-xs flex items-center gap-2 transition-all"
                  >
                    <RotateCcw className="w-4 h-4 text-amber-400" /> Regenerate
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* All Generated Clip Cards */}
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-300 block">All Generated Variations ({generatedClips.length})</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {generatedClips.map((clip) => (
                <div
                  key={clip.id}
                  onClick={() => setSelectedClipForPreview(clip)}
                  className={`bg-slate-950 border rounded-2xl overflow-hidden cursor-pointer transition-all ${
                    selectedClipForPreview?.id === clip.id 
                      ? 'border-indigo-500 ring-2 ring-indigo-500/30 scale-[1.02]' 
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="relative aspect-video bg-slate-900">
                    <img src={clip.thumbnail} alt={clip.title} className="w-full h-full object-cover" />
                    <span className="absolute bottom-2 right-2 bg-slate-950/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                      {clip.duration}
                    </span>
                  </div>

                  <div className="p-3 space-y-2">
                    <h4 className="text-xs font-bold text-white line-clamp-1">{clip.title}</h4>
                    <p className="text-[11px] text-slate-400 line-clamp-1">{clip.summary}</p>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        alert(`Downloading ${clip.title}...`);
                      }}
                      className="w-full py-2 bg-emerald-600/90 hover:bg-emerald-500 text-white font-bold rounded-xl text-[11px] flex items-center justify-center gap-1.5 transition-all mt-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* RESET CONFIRMATION MODAL */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-amber-400">
              <div className="p-2.5 rounded-2xl bg-amber-950 border border-amber-800">
                <RotateCcw className="w-6 h-6" />
              </div>
              <h3 className="text-base font-extrabold text-white">
                {showResetModal === 'requirements' ? 'Clear Manual Requirements?' :
                 showResetModal === 'analysis' ? 'Reset Analysis Results?' :
                 'Start New Project?'}
              </h3>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {showResetModal === 'requirements' 
                ? 'This will erase your typed manual clip instructions. This action cannot be undone.' 
                : showResetModal === 'analysis'
                ? 'This will clear the current requirement analysis summary and return you to step 1.'
                : 'This will reset all uploaded files, typed rules, and generated clip results to start a completely fresh project.'}
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setShowResetModal(null)}
                className="px-4 py-2.5 bg-slate-950 hover:bg-slate-800 text-slate-300 font-bold rounded-xl text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReset}
                className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl text-xs shadow-md"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

