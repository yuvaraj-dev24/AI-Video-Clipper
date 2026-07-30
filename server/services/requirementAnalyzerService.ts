import { GoogleGenAI, Type } from '@google/genai';
import { IRequirementRepository, RequirementSpecEntity, RequirementSpecOutput, AmbiguityFlag } from '../repositories/interfaces';
import { logger } from '../logger';
import { NotFoundError, ValidationError } from '../errors';

export interface AnalyzeRequirementsDTO {
  userId: string;
  title?: string;
  manualNotes?: string;
  googleDocUrl?: string;
  googleDocText?: string;
  pdfText?: string;
  screenshotBase64s?: Array<{ data: string; mimeType: string }>;
  attachedFileNames?: string[];
}

export class RequirementAnalyzerService {
  private ai: GoogleGenAI | null = null;

  constructor(private requirementRepository: IRequirementRepository) {
    if (process.env.GEMINI_API_KEY) {
      this.ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });
    }
  }

  public async analyzeRequirements(dto: AnalyzeRequirementsDTO): Promise<RequirementSpecEntity> {
    const hasManualNotes = Boolean(dto.manualNotes && dto.manualNotes.trim().length > 0);
    const hasGoogleDocs = Boolean(dto.googleDocUrl || dto.googleDocText);
    const hasPdf = Boolean(dto.pdfText && dto.pdfText.trim().length > 0);
    const hasScreenshots = Boolean(dto.screenshotBase64s && dto.screenshotBase64s.length > 0);

    if (!hasManualNotes && !hasGoogleDocs && !hasPdf && !hasScreenshots) {
      throw new ValidationError('Please provide at least one input (Manual Notes, Google Doc, PDF, or Screenshot).');
    }

    const title = dto.title?.trim() || `Requirement Spec ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

    let extractedSpec: RequirementSpecOutput;
    let ambiguityFlags: AmbiguityFlag[] = [];
    let validationScore = 85;

    if (this.ai && process.env.GEMINI_API_KEY) {
      try {
        const aiResult = await this.callGeminiAnalyzer(dto);
        extractedSpec = aiResult.spec;
        ambiguityFlags = aiResult.ambiguityFlags;
        validationScore = aiResult.validationScore;
      } catch (err: any) {
        logger.error('Gemini AI Analysis failed, falling back to rule-based engine', err, 'RequirementAnalyzerService');
        const fallback = this.generateFallbackSpec(dto);
        extractedSpec = fallback.spec;
        ambiguityFlags = fallback.ambiguityFlags;
        validationScore = fallback.validationScore;
      }
    } else {
      logger.info('GEMINI_API_KEY not configured, using deterministic requirement analysis engine', 'RequirementAnalyzerService');
      const fallback = this.generateFallbackSpec(dto);
      extractedSpec = fallback.spec;
      ambiguityFlags = fallback.ambiguityFlags;
      validationScore = fallback.validationScore;
    }

    const newEntity = await this.requirementRepository.create({
      userId: dto.userId,
      title,
      inputsSummary: {
        hasScreenshots,
        hasGoogleDocs,
        hasPdf,
        hasManualNotes,
        manualNotesText: dto.manualNotes,
        googleDocUrl: dto.googleDocUrl,
        attachedFileNames: dto.attachedFileNames || []
      },
      outputSpec: extractedSpec,
      ambiguityFlags,
      validationScore
    });

    return newEntity;
  }

  private async callGeminiAnalyzer(dto: AnalyzeRequirementsDTO): Promise<{
    spec: RequirementSpecOutput;
    ambiguityFlags: AmbiguityFlag[];
    validationScore: number;
  }> {
    if (!this.ai) throw new Error('AI client not initialized');

    const contentsParts: any[] = [];

    let promptText = `You are an expert AI Video Requirement Analyzer & Short-Form Video Producer.
Your job is to analyze video editing requirements provided across multiple sources (Manual Notes, Google Docs, PDF guidelines, and Screenshot images) and generate a standardized, highly detailed JSON specification for downstream video clip rendering.

Inputs provided:
- Manual Notes: ${dto.manualNotes || 'None'}
- Google Doc URL/Content: ${dto.googleDocUrl || dto.googleDocText || 'None'}
- PDF Guidelines Text: ${dto.pdfText || 'None'}
- Attached Screenshot Files: ${dto.attachedFileNames?.join(', ') || 'None'}

Please analyze all inputs thoroughly and extract the exact parameters.
Also validate the information for ambiguities, missing details, or conflicting instructions, and list them in 'ambiguityFlags' with suggested resolutions.

Respond with a JSON matching this exact structure:
{
  "spec": {
    "requiredClipLength": {
      "minSeconds": 30,
      "maxSeconds": 60,
      "recommendedSeconds": 45,
      "formatted": "30-60s"
    },
    "captionStyle": {
      "preset": "Bold Alex Hormozi",
      "position": "bottom",
      "font": "Inter Black",
      "primaryColorHex": "#FFFFFF",
      "highlightColorHex": "#FACC15",
      "animation": "Word-by-Word Scale In"
    },
    "editingStyle": {
      "pacingType": "fast",
      "bRollUsage": "High frequency relevant context overlays every 3-5 seconds",
      "zoomEffects": true,
      "soundEffects": true,
      "description": "Dynamic short-form reel editing with fast jump cuts and sound effects on emphasis words"
    },
    "forbiddenEdits": [
      "No cheesy background music",
      "Do not cut speakers mid-sentence",
      "No offensive or unverified claims"
    ],
    "targetAudience": {
      "demographic": "SaaS Founders, Engineers & Content Creators 22-45",
      "platformFocus": ["TikTok", "YouTube Shorts", "Instagram Reels"],
      "keyInterests": ["AI Automation", "Productivity", "Scaling Startups"]
    },
    "requiredEmotions": ["Curiosity", "Authority", "Urgency"],
    "requiredPacing": {
      "wordsPerMinuteTarget": 165,
      "hookStyle": "Pattern-interrupt question in first 1.5 seconds",
      "description": "Upbeat high-energy delivery keeping retention above 70%"
    },
    "requiredTransitions": ["Fast Whip Pan", "Subtle Glitch", "Zoom Blur"],
    "requiredBranding": {
      "brandName": "AI Studio",
      "primaryColorHex": "#6366F1",
      "secondaryColorHex": "#EC4899",
      "fontFamily": "Inter",
      "watermarkPosition": "top-right",
      "logoUrl": ""
    },
    "ctaRequirements": {
      "type": "comment",
      "text": "Comment 'SCALE' below for free template",
      "visualCallout": "Animated bottom banner during last 3 seconds"
    }
  },
  "ambiguityFlags": [
    {
      "id": "flag_1",
      "field": "requiredClipLength",
      "severity": "medium",
      "issue": "Clip length range was specified vaguely as 'short'.",
      "suggestion": "Set default range to 30-60 seconds for optimal TikTok & Shorts algorithm retention.",
      "status": "flagged"
    }
  ],
  "validationScore": 88
}`;

    contentsParts.push({ text: promptText });

    if (dto.screenshotBase64s && dto.screenshotBase64s.length > 0) {
      for (const img of dto.screenshotBase64s) {
        contentsParts.push({
          inlineData: {
            mimeType: img.mimeType || 'image/png',
            data: img.data
          }
        });
      }
    }

    const response = await this.ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: { parts: contentsParts },
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text || '';
    const parsed = JSON.parse(text);

    return {
      spec: parsed.spec,
      ambiguityFlags: (parsed.ambiguityFlags || []).map((f: any, idx: number) => ({
        id: f.id || `flag_${idx + 1}`,
        field: f.field || 'general',
        severity: f.severity || 'medium',
        issue: f.issue || 'Unspecified instruction detail',
        suggestion: f.suggestion || 'Review default setting',
        status: 'flagged'
      })),
      validationScore: parsed.validationScore || 85
    };
  }

  private generateFallbackSpec(dto: AnalyzeRequirementsDTO): {
    spec: RequirementSpecOutput;
    ambiguityFlags: AmbiguityFlag[];
    validationScore: number;
  } {
    const text = `${dto.manualNotes || ''} ${dto.googleDocText || ''} ${dto.pdfText || ''}`.toLowerCase();

    // Deterministic parsing rules
    let minSec = 30;
    let maxSec = 60;
    if (text.includes('15') || text.includes('short')) { minSec = 15; maxSec = 30; }
    if (text.includes('90') || text.includes('long')) { minSec = 60; maxSec = 90; }

    const isHormozi = text.includes('hormozi') || text.includes('bold') || text.includes('highlight');
    const isFastPaced = text.includes('fast') || text.includes('high energy') || text.includes('viral');

    const flags: AmbiguityFlag[] = [];

    if (!text.includes('cta') && !text.includes('comment') && !text.includes('subscribe')) {
      flags.push({
        id: 'flag_cta',
        field: 'ctaRequirements',
        severity: 'high',
        issue: 'No explicit Call to Action (CTA) was provided in the instructions.',
        suggestion: 'Add a high-converting CTA like "Comment \'SCALE\' for free guide" to drive engagement.',
        status: 'flagged'
      });
    }

    if (!text.includes('#') && !text.includes('color')) {
      flags.push({
        id: 'flag_branding',
        field: 'requiredBranding',
        severity: 'low',
        issue: 'No brand color hex code was specified in documents or notes.',
        suggestion: 'Defaulted primary brand color to Indigo (#6366F1). Update hex if custom brand palette is required.',
        status: 'flagged'
      });
    }

    if (!text.includes('forbidden') && !text.includes('don\'t') && !text.includes('no ')) {
      flags.push({
        id: 'flag_forbidden',
        field: 'forbiddenEdits',
        severity: 'medium',
        issue: 'No explicit forbidden edit rules declared.',
        suggestion: 'Added standard viral video safeguards: No copyright music, no cutting mid-sentence.',
        status: 'flagged'
      });
    }

    return {
      spec: {
        requiredClipLength: {
          minSeconds: minSec,
          maxSeconds: maxSec,
          recommendedSeconds: Math.round((minSec + maxSec) / 2),
          formatted: `${minSec}-${maxSec}s`
        },
        captionStyle: {
          preset: isHormozi ? 'Alex Hormozi Word-by-Word' : 'Subtitles with Yellow Highlight',
          position: 'bottom',
          font: 'Inter Bold',
          primaryColorHex: '#FFFFFF',
          highlightColorHex: '#FACC15',
          animation: 'Word-by-Word Pop'
        },
        editingStyle: {
          pacingType: isFastPaced ? 'fast' : 'medium',
          bRollUsage: 'Contextual overlays every 3-4 seconds matching key noun mentions',
          zoomEffects: true,
          soundEffects: true,
          description: isFastPaced 
            ? 'High-retention viral reel style with jump cuts and sound FX on emphasis keywords'
            : 'Informative clean editing with smooth transitions and subtle background music'
        },
        forbiddenEdits: [
          'No copyright music or jarring sound spikes',
          'Do not cut speakers mid-word or mid-sentence',
          'Avoid low-resolution or stretched aspect ratio assets'
        ],
        targetAudience: {
          demographic: 'Founders, Creators & Tech Enthusiasts (Ages 18-40)',
          platformFocus: ['TikTok', 'YouTube Shorts', 'Instagram Reels'],
          keyInterests: ['Productivity', 'Tech Trends', 'Business Scaling']
        },
        requiredEmotions: ['Curiosity', 'Authority', 'Urgency'],
        requiredPacing: {
          wordsPerMinuteTarget: isFastPaced ? 170 : 145,
          hookStyle: 'Hook question or bold declaration in the first 2 seconds',
          description: 'Sustained pacing designed to keep viewer watch time above 70%'
        },
        requiredTransitions: ['Whip Pan', 'Glitch Cut', 'Fast Zoom In'],
        requiredBranding: {
          brandName: 'AI Studio',
          primaryColorHex: '#6366F1',
          secondaryColorHex: '#EC4899',
          fontFamily: 'Inter',
          watermarkPosition: 'top-right'
        },
        ctaRequirements: {
          type: 'comment',
          text: 'Comment "SCALE" below for free access',
          visualCallout: 'Animated bottom pop-up banner during the final 3 seconds'
        }
      },
      ambiguityFlags: flags,
      validationScore: Math.max(65, 100 - flags.length * 12)
    };
  }

  public async getSpecById(id: string): Promise<RequirementSpecEntity> {
    const spec = await this.requirementRepository.findById(id);
    if (!spec) throw new NotFoundError(`Requirement Specification ${id}`);
    return spec;
  }

  public async getUserSpecs(userId: string): Promise<RequirementSpecEntity[]> {
    return this.requirementRepository.findByUserId(userId);
  }

  public async updateAmbiguityFlag(
    specId: string, 
    flagId: string, 
    status: 'resolved' | 'dismissed', 
    resolvedValue?: string
  ): Promise<RequirementSpecEntity> {
    const spec = await this.requirementRepository.findById(specId);
    if (!spec) throw new NotFoundError(`Requirement Specification ${specId}`);

    const updatedFlags = spec.ambiguityFlags.map(f => {
      if (f.id === flagId) {
        return { ...f, status, resolvedValue };
      }
      return f;
    });

    const unresolvedCount = updatedFlags.filter(f => f.status === 'flagged').length;
    const newValidationScore = Math.min(100, Math.max(60, 100 - unresolvedCount * 10));

    const updated = await this.requirementRepository.update(specId, {
      ambiguityFlags: updatedFlags,
      validationScore: newValidationScore
    });

    return updated!;
  }

  public async updateSpecOutput(specId: string, outputSpec: RequirementSpecOutput): Promise<RequirementSpecEntity> {
    const spec = await this.requirementRepository.findById(specId);
    if (!spec) throw new NotFoundError(`Requirement Specification ${specId}`);

    const updated = await this.requirementRepository.update(specId, { outputSpec });
    return updated!;
  }
}
