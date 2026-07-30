export interface IBaseRepository<T, ID = string> {
  findById(id: ID): Promise<T | null>;
  findAll(): Promise<T[]>;
  create(entity: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T>;
  update(id: ID, entity: Partial<T>): Promise<T | null>;
  delete(id: ID): Promise<boolean>;
}

export interface UserEntity {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: 'admin' | 'editor' | 'user';
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectEntity {
  id: string;
  userId: string;
  title: string;
  sourceVideoUrl: string;
  googleDocsUrl?: string;
  aspectRatio: '9:16' | '16:9' | '1:1';
  status: 'draft' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  updatedAt: string;
}

export interface ClipEntity {
  id: string;
  projectId: string;
  title: string;
  duration: string;
  score: number;
  hook: string;
  thumbnail: string;
  videoUrl?: string;
  status: 'ready' | 'rendering';
  createdAt: string;
  updatedAt: string;
}

export interface FileUploadEntity {
  id: string;
  userId: string;
  filename: string;
  originalName: string;
  mimeType: string;
  category: 'video' | 'image' | 'document' | 'other';
  sizeBytes: number;
  fileHash: string;
  storagePath: string;
  status: 'uploading' | 'scanning' | 'completed' | 'failed';
  virusScanPassed: boolean;
  isDuplicate: boolean;
  chunksReceived: number;
  totalChunks: number;
  googleDocUrl?: string;
  createdAt: string;
  updatedAt: string;
}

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

export interface IUserRepository extends IBaseRepository<UserEntity> {
  findByEmail(email: string): Promise<UserEntity | null>;
  findByUid(uid: string): Promise<UserEntity | null>;
}

export interface IProjectRepository extends IBaseRepository<ProjectEntity> {
  findByUserId(userId: string): Promise<ProjectEntity[]>;
}

export interface IClipRepository extends IBaseRepository<ClipEntity> {
  findByProjectId(projectId: string): Promise<ClipEntity[]>;
}

export interface IFileUploadRepository extends IBaseRepository<FileUploadEntity> {
  findByFileHash(fileHash: string): Promise<FileUploadEntity | null>;
  findByUserId(userId: string): Promise<FileUploadEntity[]>;
}

export interface IRequirementRepository extends IBaseRepository<RequirementSpecEntity> {
  findByUserId(userId: string): Promise<RequirementSpecEntity[]>;
}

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

export interface IClipPlannerRepository extends IBaseRepository<ClipPlanAnalysisEntity> {
  findByUserId(userId: string): Promise<ClipPlanAnalysisEntity[]>;
}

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

export interface IPipelineRepository extends IBaseRepository<PipelineJobEntity> {
  findByUserId(userId: string): Promise<PipelineJobEntity[]>;
}


