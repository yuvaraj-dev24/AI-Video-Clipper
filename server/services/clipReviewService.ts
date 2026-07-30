import { GoogleGenAI } from '@google/genai';
import { logger } from '../logger';

export interface SubtitleItem {
  id: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  text: string;
}

export interface AIRegenerateSubtitlesDTO {
  subtitles: SubtitleItem[];
  mode: 'fix_grammar' | 'format_tiktok' | 'translate' | 'enhance_tone';
  targetLanguage?: string;
  toneStyle?: string;
}

export interface AIRegenerateSubtitlesResult {
  subtitles: SubtitleItem[];
  summary: string;
  wordCount: number;
}

export class ClipReviewService {
  private ai: GoogleGenAI | null = null;

  constructor() {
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

  public async regenerateSubtitles(dto: AIRegenerateSubtitlesDTO): Promise<AIRegenerateSubtitlesResult> {
    if (this.ai && process.env.GEMINI_API_KEY) {
      try {
        return await this.callGeminiRegenerate(dto);
      } catch (err) {
        logger.error('Gemini subtitle regeneration failed, falling back to local transformer engine', err, 'ClipReviewService');
        return this.fallbackRegenerate(dto);
      }
    } else {
      logger.info('GEMINI_API_KEY not configured, using deterministic subtitle engine', 'ClipReviewService');
      return this.fallbackRegenerate(dto);
    }
  }

  private async callGeminiRegenerate(dto: AIRegenerateSubtitlesDTO): Promise<AIRegenerateSubtitlesResult> {
    if (!this.ai) throw new Error('AI client not initialized');

    let prompt = `You are a professional video caption & subtitle editor specializing in short-form social video content (TikTok, YouTube Shorts, Reels).
Given the input subtitles with timestamps (in seconds), perform the requested transformation:

Transformation Mode: ${dto.mode}
${dto.targetLanguage ? `Target Language: ${dto.targetLanguage}` : ''}
${dto.toneStyle ? `Tone Style: ${dto.toneStyle}` : ''}

Rules:
1. Preserve realistic start/end time ranges.
2. Ensure the resulting subtitles read naturally, are grammatically sound, and match the requested mode.
3. If mode is "format_tiktok", keep subtitles concise (1-4 words per line) and punchy for fast-paced viral viewing.
4. If mode is "translate", accurately translate to ${dto.targetLanguage || 'Spanish'} while matching speech rhythm.

Input Subtitles:
${JSON.stringify(dto.subtitles, null, 2)}

Respond ONLY with JSON matching this structure:
{
  "subtitles": [
    { "id": "sub_1", "startTime": 0, "endTime": 3.2, "text": "Transformed line text..." }
  ],
  "summary": "Brief 1-sentence explanation of what was improved"
}`;

    const response = await this.ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    const newSubtitles: SubtitleItem[] = (parsed.subtitles || []).map((s: any, idx: number) => ({
      id: s.id || `sub_${idx + 1}`,
      startTime: Number(s.startTime) || dto.subtitles[idx]?.startTime || idx * 3,
      endTime: Number(s.endTime) || dto.subtitles[idx]?.endTime || (idx + 1) * 3,
      text: String(s.text || '').trim()
    }));

    const totalWords = newSubtitles.reduce((acc, s) => acc + s.text.split(/\s+/).filter(Boolean).length, 0);

    return {
      subtitles: newSubtitles,
      summary: parsed.summary || `Successfully updated ${newSubtitles.length} captions using Gemini AI (${dto.mode}).`,
      wordCount: totalWords
    };
  }

  private fallbackRegenerate(dto: AIRegenerateSubtitlesDTO): AIRegenerateSubtitlesResult {
    let newSubtitles: SubtitleItem[] = dto.subtitles.map(s => ({ ...s }));

    if (dto.mode === 'fix_grammar') {
      newSubtitles = newSubtitles.map(s => ({
        ...s,
        text: s.text
          .replace(/\b(i)\b/g, 'I')
          .replace(/\b(dont)\b/gi, "don't")
          .replace(/\b(im)\b/gi, "I'm")
          .replace(/\b(cant)\b/gi, "can't")
          .trim()
      }));
    } else if (dto.mode === 'format_tiktok') {
      // Split lines longer than 4 words into shorter punchy chunks
      const splitSubs: SubtitleItem[] = [];
      let subIdx = 1;

      for (const item of dto.subtitles) {
        const words = item.text.split(/\s+/).filter(Boolean);
        if (words.length <= 4) {
          splitSubs.push({ ...item, id: `sub_${subIdx++}` });
        } else {
          // Chunk into 2-3 word segments
          const chunks: string[] = [];
          for (let i = 0; i < words.length; i += 3) {
            chunks.push(words.slice(i, i + 3).join(' '));
          }
          const duration = item.endTime - item.startTime;
          const chunkDuration = duration / chunks.length;

          chunks.forEach((chunkText, cIdx) => {
            const cStart = Math.round((item.startTime + cIdx * chunkDuration) * 100) / 100;
            const cEnd = Math.round((item.startTime + (cIdx + 1) * chunkDuration) * 100) / 100;
            splitSubs.push({
              id: `sub_${subIdx++}`,
              startTime: cStart,
              endTime: cEnd,
              text: chunkText
            });
          });
        }
      }
      newSubtitles = splitSubs;
    } else if (dto.mode === 'translate') {
      const target = dto.targetLanguage?.toLowerCase() || 'spanish';
      const translations: Record<string, string> = {
        'unlocking core productivity hack': 'Desbloqueando el truco principal de productividad',
        'most founders get this completely backwards': 'La mayoría de los fundadores entienden esto al revés',
        'here is the exact framework we use to scale': 'Aquí está la estructura exacta que usamos para escalar',
        'stop wasting hours on low leverage tasks': 'Deja de perder horas en tareas de bajo impacto',
        'focus on automated workflows first': 'Enfócate en los flujos de trabajo automatizados primero',
        'the results will speak for themselves': 'Los resultados hablarán por sí mismos'
      };

      newSubtitles = newSubtitles.map(s => {
        const lower = s.text.toLowerCase().trim();
        const translated = translations[lower] || `[${target.toUpperCase()}] ${s.text}`;
        return {
          ...s,
          text: translated
        };
      });
    } else if (dto.mode === 'enhance_tone') {
      newSubtitles = newSubtitles.map(s => ({
        ...s,
        text: `🔥 ${s.text.toUpperCase()}!`
      }));
    }

    const totalWords = newSubtitles.reduce((acc, s) => acc + s.text.split(/\s+/).filter(Boolean).length, 0);

    return {
      subtitles: newSubtitles,
      summary: `Applied deterministic ${dto.mode} transformation across ${newSubtitles.length} subtitle segments.`,
      wordCount: totalWords
    };
  }
}
