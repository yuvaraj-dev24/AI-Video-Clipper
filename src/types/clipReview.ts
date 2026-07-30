export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface SubtitleItem {
  id: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  text: string;
}

export interface CaptionStyle {
  preset: 'tiktok' | 'minimal' | 'cinematic' | 'neon' | 'karaoke';
  fontFamily: string;
  fontSize: number; // in px
  textColor: string;
  highlightColor: string;
  backgroundColor: string;
  backgroundOpacity: number; // 0 to 1
  strokeColor: string;
  strokeWidth: number;
  textShadow: boolean;
  position: 'bottom' | 'center' | 'top';
  verticalOffset: number; // %
}

export interface BrandOverlay {
  enabled: boolean;
  logoUrl: string;
  presetName: string;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'center';
  offsetX: number;
  offsetY: number;
  scale: number; // 10 to 60 %
  opacity: number; // 0.1 to 1.0
}

export interface VersionSnapshot {
  versionId: string;
  versionName: string;
  timestamp: string;
  author: string;
  status: ReviewStatus;
  subtitles: SubtitleItem[];
  captionStyle: CaptionStyle;
  brandOverlay: BrandOverlay;
  changeNotes: string;
}

export interface ReviewAuditLog {
  id: string;
  timestamp: string;
  reviewerName: string;
  action: 'APPROVED' | 'REJECTED' | 'EDITED' | 'SNAPSHOT_CREATED' | 'REGENERATED';
  notes: string;
  rejectionReason?: string;
}

export interface ClipMetadata {
  id: string;
  title: string;
  duration: number; // seconds
  fps: number; // e.g. 30
  videoUrl: string;
  aspectRatio: '9:16' | '16:9' | '1:1';
}

export type SocialPlatform = 'tiktok' | 'reels' | 'shorts' | 'facebook' | 'custom';
export type ResolutionPreset = '4K' | '1080p' | '720p' | 'custom';
export type AspectOrientation = 'vertical' | 'landscape' | 'square';

export interface ValidationIssue {
  type: 'error' | 'warning' | 'info';
  message: string;
  field: string;
}

export interface ExportHistoryItem {
  id: string;
  timestamp: string;
  clipTitle: string;
  platform: SocialPlatform;
  platformName: string;
  resolutionPreset: ResolutionPreset;
  orientation: AspectOrientation;
  dimensions: {
    width: number;
    height: number;
  };
  fileSizeMb: number;
  status: 'completed' | 'rendering' | 'failed';
  videoUrl: string;
  hasSubtitles: boolean;
  hasBrandOverlay: boolean;
}
