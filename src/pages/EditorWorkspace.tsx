import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { EnterpriseUploader } from '../components/EnterpriseUploader';
import { AIRequirementAnalyzer, RequirementSpecOutput } from '../components/AIRequirementAnalyzer';
import { ClipPlanningEngine, CandidateClipPlan } from '../components/ClipPlanningEngine';
import { ProcessingPipelineDashboard } from '../components/ProcessingPipelineDashboard';
import { 
  Video, 
  UploadCloud, 
  FileText, 
  Sparkles, 
  Scissors, 
  Play, 
  Download, 
  CheckCircle2, 
  Clock, 
  Layers,
  ArrowRight,
  ArrowLeft,
  Check,
  Zap,
  Sliders,
  ShieldCheck,
  Eye,
  RefreshCw,
  Info
} from 'lucide-react';

export const EditorWorkspace: React.FC = () => {
  const { user } = useAuth();

  // Workflow Step State (1: Upload, 2: Analyze, 3: Review, 4: Generate, 5: Preview, 6: Download)
  const [currentStep, setCurrentStep] = useState<number>(1);

  // User Selections State
  const [videoUrl, setVideoUrl] = useState('');
  const [googleDocsUrl, setGoogleDocsUrl] = useState('');
  const [selectedAspect, setSelectedAspect] = useState<'9:16' | '16:9' | '1:1'>('9:16');
  const [isProcessing, setIsProcessing] = useState(false);
  const [clipResults, setClipResults] = useState<any[] | null>(null);
  const [appliedSpec, setAppliedSpec] = useState<RequirementSpecOutput | null>(null);
  const [selectedClipForPreview, setSelectedClipForPreview] = useState<any | null>(null);
  const [showAdminPipeline, setShowAdminPipeline] = useState(false);

  const handleSelectFileFromUploader = (fileUrl: string, category: 'video' | 'image' | 'document') => {
    if (category === 'video') {
      setVideoUrl(fileUrl);
    } else if (category === 'document' || fileUrl.includes('docs.google.com')) {
      setGoogleDocsUrl(fileUrl);
    }
  };

  const handleApplySpecToWorkspace = (spec: RequirementSpecOutput) => {
    setAppliedSpec(spec);
    setCurrentStep(3); // Advance to Review Detected Instructions
  };

  const handleSendPlanToClipper = (plan: CandidateClipPlan) => {
    // Fast path to generate clips
    setCurrentStep(4);
  };

  const handleGenerateClips = () => {
    setIsProcessing(true);
    setCurrentStep(4);
    setTimeout(() => {
      const mockClips = [
        {
          id: 'clip_01',
          title: 'Unlocking Core Productivity Hack',
          duration: '0:42',
          score: 98,
          hook: 'Most founders get this completely backwards...',
          status: 'ready',
          aspectRatio: selectedAspect,
          thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=600'
        },
        {
          id: 'clip_02',
          title: 'The AI Revolution Nobody Talked About',
          duration: '0:58',
          score: 95,
          hook: 'If you are building SaaS in 2026, stop right now...',
          status: 'ready',
          aspectRatio: selectedAspect,
          thumbnail: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=600'
        },
        {
          id: 'clip_03',
          title: 'Database Architecture Breakdown',
          duration: '0:35',
          score: 91,
          hook: 'Why relational databases still beat NoSQL for payments...',
          status: 'ready',
          aspectRatio: selectedAspect,
          thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=600'
        },
        {
          id: 'clip_04',
          title: 'Key Industry Takeaways & Advice',
          duration: '0:49',
          score: 89,
          hook: 'Here are 3 rules I follow before launching any project...',
          status: 'ready',
          aspectRatio: selectedAspect,
          thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=600'
        }
      ];
      setClipResults(mockClips);
      setSelectedClipForPreview(mockClips[0]);
      setIsProcessing(false);
      setCurrentStep(5); // Move to Preview Clips
    }, 2500);
  };

  const steps = [
    { num: 1, name: 'Upload Files', desc: 'Video, Doc, or Link' },
    { num: 2, name: 'Analyze Requirements', desc: 'AI Guideline Parser' },
    { num: 3, name: 'Review Instructions', desc: 'Confirm AI Rules' },
    { num: 4, name: 'Generate Clips', desc: 'AI Clip Creation' },
    { num: 5, name: 'Preview Clips', desc: 'Watch & Review' },
    { num: 6, name: 'Download', desc: 'Export HD Video' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Intuitive Workflow Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold text-indigo-400 uppercase tracking-wider bg-indigo-950/80 border border-indigo-800/80 px-3 py-1 rounded-full inline-flex items-center gap-1.5 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Simple 6-Step AI Clipper
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Create Viral Clips in Seconds
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Upload your video and requirements. AI will automatically find, extract, and style your top clips.
            </p>
          </div>

          {user?.role === 'admin' && (
            <button
              onClick={() => setShowAdminPipeline(!showAdminPipeline)}
              className="px-3.5 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-bold text-slate-300 flex items-center gap-2 self-start md:self-center transition-all"
            >
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              {showAdminPipeline ? 'Hide Admin Technical Pipeline' : 'Show Admin Technical Pipeline'}
            </button>
          )}
        </div>

        {/* 6-Step Visual Progress Stepper */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-2 border-t border-slate-800/80">
          {steps.map((s) => {
            const isCompleted = currentStep > s.num;
            const isActive = currentStep === s.num;

            return (
              <button
                key={s.num}
                onClick={() => {
                  if (s.num <= currentStep || (s.num === 5 && clipResults) || (s.num === 6 && clipResults)) {
                    setCurrentStep(s.num);
                  }
                }}
                className={`p-3 rounded-2xl text-left border transition-all ${
                  isActive 
                    ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/30' 
                    : isCompleted
                    ? 'bg-slate-950 border-emerald-800/60 text-emerald-400 hover:bg-slate-900'
                    : 'bg-slate-950/60 border-slate-800/80 text-slate-500 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                    isActive ? 'bg-white text-indigo-600' :
                    isCompleted ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                    'bg-slate-900 text-slate-500'
                  }`}>
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.num}
                  </span>
                  {isActive && <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />}
                </div>
                <p className="text-xs font-bold truncate">{s.name}</p>
                <p className={`text-[10px] truncate ${isActive ? 'text-indigo-200' : 'text-slate-500'}`}>{s.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Admin-Only Technical Pipeline Diagnostics (Hidden from regular users) */}
      {user?.role === 'admin' && showAdminPipeline && (
        <div className="space-y-4">
          <div className="p-3 bg-purple-950/40 border border-purple-800/60 rounded-2xl flex items-center justify-between text-xs text-purple-300">
            <span className="font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-purple-400" /> Admin Restricted Technical Processing Pipeline
            </span>
            <span className="text-[10px] uppercase font-mono">Development & Audit Diagnostics Mode</span>
          </div>
          <ProcessingPipelineDashboard />
        </div>
      )}

      {/* STEP 1: Upload Files */}
      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <UploadCloud className="w-5 h-5 text-indigo-400" />
                  Step 1: Upload Video & Requirement Files
                </h2>
                <p className="text-xs text-slate-400">Drag & drop your source video file, or paste a link/document.</p>
              </div>
              <span className="text-xs font-bold text-indigo-400 bg-indigo-950 px-3 py-1 rounded-full border border-indigo-800">
                Primary Action
              </span>
            </div>

            <EnterpriseUploader onSelectFileForEditor={handleSelectFileFromUploader} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Source Video URL (YouTube or Direct Link)</label>
                <input
                  type="text"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">Google Docs Instructions Link (Optional)</label>
                <input
                  type="text"
                  value={googleDocsUrl}
                  onChange={(e) => setGoogleDocsUrl(e.target.value)}
                  placeholder="https://docs.google.com/document/d/..."
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-medium"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setCurrentStep(2)}
                className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all text-sm"
              >
                Continue to Step 2: Analyze Requirements
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2: Analyze Requirements */}
      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  Step 2: AI Requirement Analysis
                </h2>
                <p className="text-xs text-slate-400">Extracts editing guidelines, target clip duration, and caption styles automatically.</p>
              </div>

              <button
                onClick={() => setCurrentStep(1)}
                className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Uploads
              </button>
            </div>

            <AIRequirementAnalyzer onApplySpecToWorkspace={handleApplySpecToWorkspace} />

            <div className="pt-2 flex justify-between items-center border-t border-slate-800">
              <span className="text-xs text-slate-400">Or use recommended default settings to skip analysis:</span>
              <button
                onClick={() => setCurrentStep(3)}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl text-xs flex items-center gap-2"
              >
                Use Standard Defaults & Proceed
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Review Detected Instructions */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  Step 3: Review Detected Editing Instructions
                </h2>
                <p className="text-xs text-slate-400">Confirm or adjust the parameters AI will use to generate your clips.</p>
              </div>

              <button
                onClick={() => setCurrentStep(2)}
                className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Analysis
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-2">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider block">Target Clip Length</span>
                <p className="text-xl font-extrabold text-white">
                  {appliedSpec?.requiredClipLength.formatted || '30 - 60 Seconds'}
                </p>
                <p className="text-[11px] text-slate-400">Optimized for maximum social media retention.</p>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-2">
                <span className="text-xs font-bold text-purple-400 uppercase tracking-wider block">Caption Style</span>
                <p className="text-xl font-extrabold text-white">
                  {appliedSpec?.captionStyle.preset || 'Bold Hormozi Yellow Highlight'}
                </p>
                <p className="text-[11px] text-slate-400">High-contrast animated subtitle overlay.</p>
              </div>

              <div className="bg-slate-950 border border-slate-800 p-5 rounded-2xl space-y-2">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">Aspect Ratio</span>
                <div className="flex gap-2 mt-1">
                  {(['9:16', '16:9', '1:1'] as const).map(ratio => (
                    <button
                      key={ratio}
                      onClick={() => setSelectedAspect(ratio)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        selectedAspect === ratio 
                          ? 'bg-indigo-600 text-white shadow' 
                          : 'bg-slate-900 border border-slate-800 text-slate-400'
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400">Target canvas framing.</p>
              </div>
            </div>

            <ClipPlanningEngine onSendClipToClipper={handleSendPlanToClipper} />

            <div className="pt-4 flex justify-end">
              <button
                onClick={handleGenerateClips}
                className="px-10 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold rounded-2xl text-sm shadow-xl shadow-indigo-600/30 flex items-center gap-3 transition-all"
              >
                <Scissors className="w-5 h-5 text-amber-300" />
                Proceed to Step 4: Generate AI Clips
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: Generate Clips (Loading / Processing View) */}
      {currentStep === 4 && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 text-center space-y-6 shadow-2xl max-w-2xl mx-auto">
          <div className="w-20 h-20 rounded-3xl bg-indigo-950 border border-indigo-800 flex items-center justify-center text-indigo-400 mx-auto shadow-2xl">
            <RefreshCw className="w-10 h-10 animate-spin text-indigo-400" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-white">Generating AI Clips...</h2>
            <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed">
              Gemini AI is scanning your video for high-hook moments, applying smart 9:16 face tracking, and styling animated subtitles.
            </p>
          </div>

          <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
            <div className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 animate-pulse w-3/4" />
          </div>

          <p className="text-[11px] text-slate-500 font-mono">Processing: Extracting 4 Viral Clip Variations...</p>
        </div>
      )}

      {/* STEP 5: Preview Clips */}
      {currentStep === 5 && clipResults && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Play className="w-5 h-5 text-indigo-400 fill-current" />
                  Step 5: Preview Generated Clips ({clipResults.length})
                </h2>
                <p className="text-xs text-slate-400">Click any clip card to watch and inspect hooks and captions before downloading.</p>
              </div>

              <button
                onClick={() => setCurrentStep(6)}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-md"
              >
                Proceed to Download <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Video Player Preview Container */}
            {selectedClipForPreview && (
              <div className="bg-slate-950 border border-slate-800 rounded-3xl p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5 aspect-[9/16] bg-slate-900 rounded-2xl overflow-hidden relative border border-slate-800 shadow-2xl max-h-[420px] mx-auto">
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
                      Hook Score: {selectedClipForPreview.score}/100
                    </span>
                    <span className="px-3 py-1 bg-slate-900 border border-slate-800 text-slate-300 text-xs font-bold rounded-full">
                      Framing: {selectedClipForPreview.aspectRatio}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold text-white">{selectedClipForPreview.title}</h3>
                  
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Detected Hook Line:</span>
                    <p className="text-xs text-slate-200 italic">"{selectedClipForPreview.hook}"</p>
                  </div>

                  <div className="pt-2 flex items-center gap-3">
                    <button
                      onClick={() => setCurrentStep(6)}
                      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-indigo-600/30"
                    >
                      <Download className="w-4 h-4" /> Download This Clip (MP4)
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Clip Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {clipResults.map((clip) => (
                <div 
                  key={clip.id} 
                  onClick={() => setSelectedClipForPreview(clip)}
                  className={`bg-slate-950 border rounded-2xl overflow-hidden cursor-pointer transition-all ${
                    selectedClipForPreview?.id === clip.id ? 'border-indigo-500 ring-2 ring-indigo-500/30 scale-[1.02]' : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="relative aspect-video bg-slate-900">
                    <img src={clip.thumbnail} alt={clip.title} className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                      Score: {clip.score}
                    </span>
                    <span className="absolute bottom-2 right-2 bg-slate-950/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                      {clip.duration}
                    </span>
                  </div>

                  <div className="p-3 space-y-1">
                    <h4 className="text-xs font-bold text-white line-clamp-1">{clip.title}</h4>
                    <p className="text-[10px] text-slate-400 italic line-clamp-1">"{clip.hook}"</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STEP 6: Download Clips */}
      {currentStep === 6 && clipResults && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-lg font-black text-white flex items-center gap-2">
                  <Download className="w-5 h-5 text-emerald-400" />
                  Step 6: Download Ready-to-Post Clips
                </h2>
                <p className="text-xs text-slate-400">Download high-definition MP4 clips optimized for TikTok, Instagram Reels, and YouTube Shorts.</p>
              </div>

              <button
                onClick={() => setCurrentStep(1)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center gap-2"
              >
                Start New Video
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {clipResults.map((clip) => (
                <div key={clip.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-md">
                  <div className="relative aspect-video bg-slate-900 rounded-xl overflow-hidden">
                    <img src={clip.thumbnail} alt={clip.title} className="w-full h-full object-cover" />
                    <span className="absolute bottom-2 right-2 bg-slate-950/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                      {clip.duration}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-white line-clamp-1">{clip.title}</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Vertical 9:16 • 1080p 60fps</p>
                  </div>

                  <button
                    onClick={() => alert(`Downloading "${clip.title}" (MP4)...`)}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20"
                  >
                    <Download className="w-3.5 h-3.5" /> Download MP4
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

