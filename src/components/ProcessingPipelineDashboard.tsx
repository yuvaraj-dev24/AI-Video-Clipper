import React, { useState, useEffect } from 'react';
import { 
  Workflow, 
  Play, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  RotateCcw, 
  Terminal, 
  Server, 
  Cpu, 
  Database, 
  FileCheck, 
  Mic, 
  Film, 
  Sliders, 
  Award, 
  Type, 
  Scissors, 
  ShieldCheck, 
  Download, 
  ChevronRight, 
  Layers, 
  Activity,
  Zap,
  Info
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export type PipelineStageType = 
  | 'upload'
  | 'speech_to_text'
  | 'scene_detection'
  | 'requirement_matching'
  | 'clip_planning'
  | 'caption_generation'
  | 'rendering'
  | 'quality_validation'
  | 'export';

export type StageStatus = 'pending' | 'running' | 'retrying' | 'completed' | 'failed' | 'skipped';

export interface PipelineStageLog {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  stage: PipelineStageType;
  message: string;
  workerId: string;
  metadata?: Record<string, any>;
}

export interface DistributedWorkerTaskMessage {
  taskMessageId: string;
  jobId: string;
  stage: PipelineStageType;
  workerType: string;
  workerId: string;
  idempotencyKey: string;
  maxRetries: number;
  attemptNumber: number;
  payload: Record<string, any>;
  dispatchedAt: string;
  acknowledgedAt?: string;
  completedAt?: string;
}

export interface PipelineStageProgress {
  stage: PipelineStageType;
  name: string;
  status: StageStatus;
  progressPercent: number;
  attemptsTaken: number;
  maxRetries: number;
  assignedWorkerId: string;
  startedAt?: string;
  completedAt?: string;
  errorMessage?: string;
  outputArtifacts?: Record<string, any>;
}

export interface PipelineJobEntity {
  id: string;
  userId: string;
  title: string;
  sourceVideoUrl?: string;
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'paused';
  overallProgressPercent: number;
  currentStage: PipelineStageType;
  stages: Record<PipelineStageType, PipelineStageProgress>;
  logs: PipelineStageLog[];
  distributedTasks: DistributedWorkerTaskMessage[];
  finalExportUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export const STAGE_ICONS: Record<PipelineStageType, React.ReactNode> = {
  upload: <Database className="w-4 h-4" />,
  speech_to_text: <Mic className="w-4 h-4" />,
  scene_detection: <Film className="w-4 h-4" />,
  requirement_matching: <FileCheck className="w-4 h-4" />,
  clip_planning: <Award className="w-4 h-4" />,
  caption_generation: <Type className="w-4 h-4" />,
  rendering: <Scissors className="w-4 h-4" />,
  quality_validation: <ShieldCheck className="w-4 h-4" />,
  export: <Download className="w-4 h-4" />
};

export const STAGE_LABEL_SHORT: Record<PipelineStageType, string> = {
  upload: 'Upload',
  speech_to_text: 'Speech-to-Text',
  scene_detection: 'Scene Detect',
  requirement_matching: 'Requirements',
  clip_planning: 'Clip Planner',
  caption_generation: 'Captions',
  rendering: 'Rendering',
  quality_validation: 'Quality Gate',
  export: 'Export'
};

export const ProcessingPipelineDashboard: React.FC = () => {
  const { token } = useAuth();

  // State
  const [jobs, setJobs] = useState<PipelineJobEntity[]>([]);
  const [selectedJob, setSelectedJob] = useState<PipelineJobEntity | null>(null);
  const [selectedStage, setSelectedStage] = useState<PipelineStageType>('upload');
  const [isCreatingJob, setIsCreatingJob] = useState(false);
  const [isRunningPipeline, setIsRunningPipeline] = useState(false);
  const [isRetryingStage, setIsRetryingStage] = useState(false);
  const [simulateFailStage, setSimulateFailStage] = useState<PipelineStageType | 'none'>('none');
  const [logFilterLevel, setLogFilterLevel] = useState<'all' | 'info' | 'warn' | 'error'>('all');
  const [activeViewTab, setActiveViewTab] = useState<'graph' | 'logs' | 'workers' | 'artifacts'>('graph');

  useEffect(() => {
    fetchUserJobs();
  }, []);

  const fetchUserJobs = async () => {
    try {
      const res = await fetch('/api/pipeline/jobs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.data) {
        setJobs(data.data);
        if (!selectedJob && data.data.length > 0) {
          setSelectedJob(data.data[0]);
        }
      }
    } catch (e) {
      console.error('Failed to fetch pipeline jobs', e);
    }
  };

  const handleCreateJob = async () => {
    setIsCreatingJob(true);
    try {
      const res = await fetch('/api/pipeline/jobs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: `Video Pipeline Job #${Math.floor(Math.random() * 9000) + 1000}`
        })
      });

      const data = await res.json();
      if (res.ok && data.data) {
        const newJob: PipelineJobEntity = data.data;
        setSelectedJob(newJob);
        fetchUserJobs();
      }
    } catch (e) {
      console.error('Error creating pipeline job', e);
    } finally {
      setIsCreatingJob(false);
    }
  };

  const handleRunPipeline = async () => {
    if (!selectedJob) return;
    setIsRunningPipeline(true);
    try {
      const res = await fetch(`/api/pipeline/jobs/${selectedJob.id}/run`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          simulateFailStage: simulateFailStage !== 'none' ? simulateFailStage : undefined
        })
      });

      const data = await res.json();
      if (res.ok && data.data) {
        setSelectedJob(data.data);
        fetchUserJobs();
      }
    } catch (e) {
      console.error('Error running pipeline', e);
    } finally {
      setIsRunningPipeline(false);
    }
  };

  const handleRetryStage = async (stage: PipelineStageType) => {
    if (!selectedJob) return;
    setIsRetryingStage(true);
    try {
      const res = await fetch(`/api/pipeline/jobs/${selectedJob.id}/retry`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ stage })
      });

      const data = await res.json();
      if (res.ok && data.data) {
        setSelectedJob(data.data);
        fetchUserJobs();
      }
    } catch (e) {
      console.error('Error retrying stage', e);
    } finally {
      setIsRetryingStage(false);
    }
  };

  const stageKeys: PipelineStageType[] = [
    'upload',
    'speech_to_text',
    'scene_detection',
    'requirement_matching',
    'clip_planning',
    'caption_generation',
    'rendering',
    'quality_validation',
    'export'
  ];

  const currentStageInfo = selectedJob ? selectedJob.stages[selectedStage] : null;

  const filteredLogs = selectedJob?.logs.filter(l => {
    if (logFilterLevel !== 'all' && l.level !== logFilterLevel) return false;
    return true;
  }) || [];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-indigo-900 to-cyan-900 border border-cyan-700/60 rounded-2xl text-cyan-400 shadow-inner">
            <Workflow className="w-6 h-6 text-cyan-300 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-white tracking-tight">
                Complete 9-Stage Video Processing Pipeline
              </h2>
              <span className="px-2 py-0.5 bg-cyan-950 border border-cyan-800 rounded-full text-[10px] font-bold text-cyan-300 uppercase">
                Distributed Workers Architecture
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Independent stage execution, retry policy on failure, structured log stream, job progress updates, and distributed task message contract.
            </p>
          </div>
        </div>

        {/* Pipeline Control Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {jobs.length > 0 && (
            <select
              value={selectedJob?.id || ''}
              onChange={(e) => {
                const found = jobs.find(j => j.id === e.target.value);
                if (found) setSelectedJob(found);
              }}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-indigo-500"
            >
              {jobs.map(j => (
                <option key={j.id} value={j.id}>
                  {j.title} ({j.status.toUpperCase()} - {j.overallProgressPercent}%)
                </option>
              ))}
            </select>
          )}

          <button
            onClick={handleCreateJob}
            disabled={isCreatingJob}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all"
          >
            {isCreatingJob ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Layers className="w-3.5 h-3.5 text-indigo-400" />}
            + New Pipeline Job
          </button>

          {/* Simulate Failure Dropdown for Testing Retries */}
          <select
            value={simulateFailStage}
            onChange={(e) => setSimulateFailStage(e.target.value as any)}
            className="bg-slate-950 border border-amber-900/60 rounded-xl px-2.5 py-2 text-xs font-bold text-amber-300 focus:outline-none"
            title="Simulate worker retry failure on a specific stage"
          >
            <option value="none">No Forced Failure (Normal Run)</option>
            <option value="speech_to_text">Fail Stage #2: Speech-to-Text</option>
            <option value="requirement_matching">Fail Stage #4: Requirements</option>
            <option value="rendering">Fail Stage #7: Rendering</option>
            <option value="quality_validation">Fail Stage #8: Quality Gate</option>
          </select>

          <button
            onClick={handleRunPipeline}
            disabled={isRunningPipeline || !selectedJob}
            className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/30 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            {isRunningPipeline ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Executing Pipeline...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                Trigger Pipeline Execution
              </>
            )}
          </button>
        </div>
      </div>

      {/* Selected Job Overview Banner */}
      {selectedJob && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                  selectedJob.status === 'completed' ? 'bg-emerald-950 border-emerald-800 text-emerald-300' :
                  selectedJob.status === 'processing' ? 'bg-indigo-950 border-indigo-800 text-indigo-300 animate-pulse' :
                  selectedJob.status === 'failed' ? 'bg-red-950 border-red-800 text-red-300' :
                  'bg-slate-900 border-slate-700 text-slate-400'
                }`}>
                  Job Status: {selectedJob.status}
                </span>

                <span className="text-xs font-mono text-slate-400">ID: {selectedJob.id}</span>
              </div>
              <h3 className="text-base font-black text-white mt-1">{selectedJob.title}</h3>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Overall Pipeline Progress</span>
                <span className="text-xl font-black text-cyan-400 font-mono">{selectedJob.overallProgressPercent}%</span>
              </div>

              {selectedJob.finalExportUrl && (
                <a
                  href={selectedJob.finalExportUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md"
                >
                  <Download className="w-3.5 h-3.5" /> Download Export Artifact
                </a>
              )}
            </div>
          </div>

          {/* Job Progress Bar */}
          <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800">
            <div 
              className="bg-gradient-to-r from-indigo-500 via-cyan-500 to-emerald-400 h-full transition-all duration-500"
              style={{ width: `${selectedJob.overallProgressPercent}%` }}
            />
          </div>
        </div>
      )}

      {/* 9-Stage Visual Pipeline Diagram */}
      {selectedJob && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300 uppercase tracking-wider">
            <span className="flex items-center gap-1.5"><Activity className="w-4 h-4 text-cyan-400" /> Pipeline Stage Sequence Graph</span>
            <span className="text-[11px] text-slate-500 font-normal">Click any stage node to inspect independent state</span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2">
            {stageKeys.map((stKey, index) => {
              const stProgress = selectedJob.stages[stKey];
              const isSelected = selectedStage === stKey;
              const isCurrent = selectedJob.currentStage === stKey && selectedJob.status === 'processing';

              return (
                <button
                  key={stKey}
                  onClick={() => setSelectedStage(stKey)}
                  className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between space-y-2 relative ${
                    isSelected ? 'ring-2 ring-indigo-500 shadow-xl' : ''
                  } ${
                    stProgress.status === 'completed' ? 'bg-emerald-950/40 border-emerald-800/80 text-emerald-300' :
                    stProgress.status === 'running' ? 'bg-indigo-950/60 border-indigo-600 text-indigo-300 animate-pulse' :
                    stProgress.status === 'retrying' ? 'bg-amber-950/60 border-amber-600 text-amber-300' :
                    stProgress.status === 'failed' ? 'bg-red-950/60 border-red-700 text-red-300' :
                    'bg-slate-950 border-slate-800/80 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-[10px] font-mono text-slate-500">#{index + 1}</span>
                    <span className="p-1 rounded-lg bg-slate-900 border border-slate-800">
                      {STAGE_ICONS[stKey]}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-[11px] font-bold truncate leading-tight">{STAGE_LABEL_SHORT[stKey]}</h4>
                    <span className="text-[9px] font-mono capitalize block text-slate-400 mt-0.5">
                      {stProgress.status} ({stProgress.progressPercent}%)
                    </span>
                  </div>

                  {/* Stage Progress Pill */}
                  <div className="w-full bg-slate-900 h-1 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all ${
                        stProgress.status === 'completed' ? 'bg-emerald-400' :
                        stProgress.status === 'failed' ? 'bg-red-500' :
                        stProgress.status === 'retrying' ? 'bg-amber-400' :
                        'bg-indigo-500'
                      }`}
                      style={{ width: `${stProgress.progressPercent}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Tabbed Inspector View */}
      {selectedJob && currentStageInfo && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
          
          {/* Sub Tab Navigation */}
          <div className="flex border-b border-slate-800 pb-3 justify-between items-center flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveViewTab('graph')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  activeViewTab === 'graph' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Stage Inspector: {currentStageInfo.name}
              </button>

              <button
                onClick={() => setActiveViewTab('logs')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeViewTab === 'logs' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" /> Stage Logs ({selectedJob.logs.length})
              </button>

              <button
                onClick={() => setActiveViewTab('workers')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeViewTab === 'workers' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Server className="w-3.5 h-3.5" /> Distributed Worker Messages ({selectedJob.distributedTasks.length})
              </button>
            </div>

            <button
              onClick={() => handleRetryStage(selectedStage)}
              disabled={isRetryingStage}
              className="px-3 py-1.5 bg-amber-950 hover:bg-amber-900 border border-amber-800 text-amber-300 rounded-xl text-xs font-bold flex items-center gap-1 transition-all"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Retry Stage #{selectedStage}
            </button>
          </div>

          {/* Inspector View 1: Stage Inspector */}
          {activeViewTab === 'graph' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              
              <div className="md:col-span-6 space-y-3">
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Info className="w-4 h-4" /> Stage Status & Worker Metadata
                  </h4>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Assigned Worker ID:</span>
                      <span className="font-mono text-cyan-300 font-bold">{currentStageInfo.assignedWorkerId}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Attempts Taken:</span>
                      <span className="font-mono text-amber-300 font-bold">{currentStageInfo.attemptsTaken} / {currentStageInfo.maxRetries}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Started At:</span>
                      <span className="font-mono text-slate-300">{currentStageInfo.startedAt ? new Date(currentStageInfo.startedAt).toLocaleTimeString() : 'N/A'}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Completed At:</span>
                      <span className="font-mono text-slate-300">{currentStageInfo.completedAt ? new Date(currentStageInfo.completedAt).toLocaleTimeString() : 'N/A'}</span>
                    </div>
                  </div>

                  {currentStageInfo.errorMessage && (
                    <div className="bg-red-950/80 border border-red-800 text-red-300 p-2.5 rounded-lg text-xs font-mono mt-2">
                      <AlertCircle className="w-3.5 h-3.5 inline-block mr-1 text-red-400" />
                      {currentStageInfo.errorMessage}
                    </div>
                  )}
                </div>
              </div>

              {/* Stage Output Artifacts */}
              <div className="md:col-span-6 space-y-3">
                <div className="bg-slate-900 p-4 rounded-xl border border-slate-800 space-y-2">
                  <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" /> Isolated Output Artifacts Data
                  </h4>
                  {currentStageInfo.outputArtifacts ? (
                    <pre className="bg-slate-950 p-3 rounded-lg text-xs font-mono text-emerald-300 overflow-x-auto max-h-48 border border-slate-800">
                      {JSON.stringify(currentStageInfo.outputArtifacts, null, 2)}
                    </pre>
                  ) : (
                    <p className="text-xs text-slate-500 italic p-3">Stage execution pending or in progress. Output artifacts will be generated upon completion.</p>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* Inspector View 2: Live Stage Logs Stream */}
          {activeViewTab === 'logs' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Execution Log Stream</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">Filter Level:</span>
                  <select
                    value={logFilterLevel}
                    onChange={(e) => setLogFilterLevel(e.target.value as any)}
                    className="bg-slate-900 border border-slate-800 text-xs text-white rounded px-2 py-1"
                  >
                    <option value="all">All Levels</option>
                    <option value="info">INFO</option>
                    <option value="warn">WARN</option>
                    <option value="error">ERROR</option>
                  </select>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 font-mono text-xs max-h-64 overflow-y-auto space-y-1">
                {filteredLogs.map(l => (
                  <div key={l.id} className="flex items-start gap-2 py-0.5 border-b border-slate-800/40">
                    <span className="text-slate-500 text-[10px]">{new Date(l.timestamp).toLocaleTimeString()}</span>
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase ${
                      l.level === 'error' ? 'bg-red-950 text-red-300' :
                      l.level === 'warn' ? 'bg-amber-950 text-amber-300' :
                      'bg-indigo-950 text-indigo-300'
                    }`}>
                      {l.level}
                    </span>
                    <span className="text-cyan-400 text-[10px]">[{l.stage}]</span>
                    <span className="text-slate-300 flex-1">{l.message}</span>
                    <span className="text-slate-600 text-[10px]">{l.workerId}</span>
                  </div>
                ))}
                {filteredLogs.length === 0 && (
                  <p className="text-slate-500 italic text-center py-4">No log entries matching criteria.</p>
                )}
              </div>
            </div>
          )}

          {/* Inspector View 3: Distributed Worker Message Contract */}
          {activeViewTab === 'workers' && (
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Distributed Worker Task Dispatches (Future Queue Contract)
              </span>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 font-mono text-xs max-h-64 overflow-y-auto space-y-2">
                {selectedJob.distributedTasks.map(msg => (
                  <div key={msg.taskMessageId} className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[11px] space-y-1">
                    <div className="flex items-center justify-between text-indigo-400">
                      <span className="font-bold">Task Message ID: {msg.taskMessageId}</span>
                      <span className="text-slate-500 text-[10px]">{new Date(msg.dispatchedAt).toLocaleTimeString()}</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-300 text-[10px]">
                      <div>Worker Type: <span className="text-cyan-300">{msg.workerType}</span></div>
                      <div>Assigned Worker: <span className="text-cyan-300">{msg.workerId}</span></div>
                      <div>Attempt: <span className="text-amber-300">{msg.attemptNumber}/{msg.maxRetries}</span></div>
                      <div>Idempotency Key: <span className="text-slate-400 truncate">{msg.idempotencyKey}</span></div>
                    </div>
                  </div>
                ))}
                {selectedJob.distributedTasks.length === 0 && (
                  <p className="text-slate-500 italic text-center py-4">No worker task dispatches recorded yet.</p>
                )}
              </div>
            </div>
          )}

        </div>
      )}

      {!selectedJob && (
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 space-y-3">
          <Workflow className="w-10 h-10 text-cyan-500 mx-auto opacity-50" />
          <p className="text-xs font-bold text-slate-400">No Pipeline Job Active</p>
          <p className="text-[11px] max-w-sm mx-auto">
            Click "+ New Pipeline Job" above to instantiate a new 9-stage video processing job and trigger automated execution.
          </p>
        </div>
      )}

    </div>
  );
};
