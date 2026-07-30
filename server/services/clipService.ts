import { IClipRepository, IProjectRepository, ClipEntity } from '../repositories/interfaces';
import { NotFoundError } from '../errors';
import { logger } from '../logger';

export class ClipService {
  constructor(
    private clipRepository: IClipRepository,
    private projectRepository: IProjectRepository
  ) {}

  async generateClipsForProject(projectId: string): Promise<ClipEntity[]> {
    const project = await this.projectRepository.findById(projectId);
    if (!project) {
      throw new NotFoundError(`Project ${projectId}`);
    }

    await this.projectRepository.update(projectId, { status: 'processing' });

    logger.info(`Extracting AI clips for project ${projectId}`, 'ClipService');

    const generatedTemplates = [
      {
        title: 'Unlocking Core Productivity Hack',
        duration: '0:42',
        score: 98,
        hook: 'Most founders get this completely backwards...',
        thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=400'
      },
      {
        title: 'The AI Revolution Nobody Talked About',
        duration: '0:58',
        score: 95,
        hook: 'If you are building SaaS in 2026, stop right now...',
        thumbnail: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=400'
      },
      {
        title: 'Database Architecture Breakdown',
        duration: '0:35',
        score: 91,
        hook: 'Why relational databases still beat NoSQL for payments...',
        thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=400'
      },
      {
        title: 'Key Industry Takeaways & Advice',
        duration: '0:49',
        score: 89,
        hook: 'Here are 3 rules I follow before launching any project...',
        thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=400'
      }
    ];

    const clips: ClipEntity[] = [];

    for (const item of generatedTemplates) {
      const created = await this.clipRepository.create({
        projectId,
        title: item.title,
        duration: item.duration,
        score: item.score,
        hook: item.hook,
        thumbnail: item.thumbnail,
        status: 'ready'
      });
      clips.push(created);
    }

    await this.projectRepository.update(projectId, { status: 'completed' });

    return clips;
  }

  async getClipsByProject(projectId: string): Promise<ClipEntity[]> {
    return this.clipRepository.findByProjectId(projectId);
  }
}
