import { IProjectRepository, ProjectEntity } from '../repositories/interfaces';
import { NotFoundError } from '../errors';

export class ProjectService {
  constructor(private projectRepository: IProjectRepository) {}

  async createProject(data: {
    userId: string;
    title: string;
    sourceVideoUrl: string;
    googleDocsUrl?: string;
    aspectRatio?: '9:16' | '16:9' | '1:1';
  }): Promise<ProjectEntity> {
    return this.projectRepository.create({
      userId: data.userId,
      title: data.title || 'Untitled Video Project',
      sourceVideoUrl: data.sourceVideoUrl,
      googleDocsUrl: data.googleDocsUrl,
      aspectRatio: data.aspectRatio || '9:16',
      status: 'draft'
    });
  }

  async getProjectById(id: string): Promise<ProjectEntity> {
    const project = await this.projectRepository.findById(id);
    if (!project) {
      throw new NotFoundError(`Project ${id}`);
    }
    return project;
  }

  async getUserProjects(userId: string): Promise<ProjectEntity[]> {
    return this.projectRepository.findByUserId(userId);
  }

  async updateProjectStatus(id: string, status: 'draft' | 'processing' | 'completed' | 'failed'): Promise<ProjectEntity> {
    const updated = await this.projectRepository.update(id, { status });
    if (!updated) {
      throw new NotFoundError(`Project ${id}`);
    }
    return updated;
  }
}
