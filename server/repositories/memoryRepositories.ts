import { 
  IUserRepository, 
  IProjectRepository, 
  IClipRepository, 
  IFileUploadRepository,
  IRequirementRepository,
  IClipPlannerRepository,
  IPipelineRepository,
  UserEntity, 
  ProjectEntity, 
  ClipEntity,
  FileUploadEntity,
  RequirementSpecEntity,
  ClipPlanAnalysisEntity,
  PipelineJobEntity
} from './interfaces';

export class MemoryUserRepository implements IUserRepository {
  private users: Map<string, UserEntity> = new Map();

  constructor() {
    // Seed default admin and editor users
    const seedAdmin: UserEntity = {
      id: 'usr_admin_001',
      uid: 'admin_uid_001',
      email: 'admin@aiclipper.io',
      displayName: 'System Admin',
      role: 'admin',
      emailVerified: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const seedEditor: UserEntity = {
      id: 'usr_editor_002',
      uid: 'editor_uid_002',
      email: 'editor@aiclipper.io',
      displayName: 'Lead Video Editor',
      role: 'editor',
      emailVerified: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.users.set(seedAdmin.id, seedAdmin);
    this.users.set(seedEditor.id, seedEditor);
  }

  async findById(id: string): Promise<UserEntity | null> {
    return this.users.get(id) || null;
  }

  async findAll(): Promise<UserEntity[]> {
    return Array.from(this.users.values());
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === email.toLowerCase()) return user;
    }
    return null;
  }

  async findByUid(uid: string): Promise<UserEntity | null> {
    for (const user of this.users.values()) {
      if (user.uid === uid) return user;
    }
    return null;
  }

  async create(entity: Omit<UserEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserEntity> {
    const id = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const newUser: UserEntity = { ...entity, id, createdAt: now, updatedAt: now };
    this.users.set(id, newUser);
    return newUser;
  }

  async update(id: string, entity: Partial<UserEntity>): Promise<UserEntity | null> {
    const existing = this.users.get(id);
    if (!existing) return null;

    const updated: UserEntity = {
      ...existing,
      ...entity,
      updatedAt: new Date().toISOString()
    };
    this.users.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.users.delete(id);
  }
}

export class MemoryProjectRepository implements IProjectRepository {
  private projects: Map<string, ProjectEntity> = new Map();

  async findById(id: string): Promise<ProjectEntity | null> {
    return this.projects.get(id) || null;
  }

  async findAll(): Promise<ProjectEntity[]> {
    return Array.from(this.projects.values());
  }

  async findByUserId(userId: string): Promise<ProjectEntity[]> {
    return Array.from(this.projects.values()).filter(p => p.userId === userId);
  }

  async create(entity: Omit<ProjectEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<ProjectEntity> {
    const id = `prj_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const newProject: ProjectEntity = { ...entity, id, createdAt: now, updatedAt: now };
    this.projects.set(id, newProject);
    return newProject;
  }

  async update(id: string, entity: Partial<ProjectEntity>): Promise<ProjectEntity | null> {
    const existing = this.projects.get(id);
    if (!existing) return null;

    const updated: ProjectEntity = {
      ...existing,
      ...entity,
      updatedAt: new Date().toISOString()
    };
    this.projects.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.projects.delete(id);
  }
}

export class MemoryClipRepository implements IClipRepository {
  private clips: Map<string, ClipEntity> = new Map();

  async findById(id: string): Promise<ClipEntity | null> {
    return this.clips.get(id) || null;
  }

  async findAll(): Promise<ClipEntity[]> {
    return Array.from(this.clips.values());
  }

  async findByProjectId(projectId: string): Promise<ClipEntity[]> {
    return Array.from(this.clips.values()).filter(c => c.projectId === projectId);
  }

  async create(entity: Omit<ClipEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<ClipEntity> {
    const id = `clip_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const newClip: ClipEntity = { ...entity, id, createdAt: now, updatedAt: now };
    this.clips.set(id, newClip);
    return newClip;
  }

  async update(id: string, entity: Partial<ClipEntity>): Promise<ClipEntity | null> {
    const existing = this.clips.get(id);
    if (!existing) return null;

    const updated: ClipEntity = {
      ...existing,
      ...entity,
      updatedAt: new Date().toISOString()
    };
    this.clips.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.clips.delete(id);
  }
}

export class MemoryFileUploadRepository implements IFileUploadRepository {
  private uploads: Map<string, FileUploadEntity> = new Map();

  async findById(id: string): Promise<FileUploadEntity | null> {
    return this.uploads.get(id) || null;
  }

  async findAll(): Promise<FileUploadEntity[]> {
    return Array.from(this.uploads.values());
  }

  async findByFileHash(fileHash: string): Promise<FileUploadEntity | null> {
    for (const file of this.uploads.values()) {
      if (file.fileHash === fileHash && file.status === 'completed') {
        return file;
      }
    }
    return null;
  }

  async findByUserId(userId: string): Promise<FileUploadEntity[]> {
    return Array.from(this.uploads.values()).filter(f => f.userId === userId);
  }

  async create(entity: Omit<FileUploadEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<FileUploadEntity> {
    const id = `file_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const newUpload: FileUploadEntity = { ...entity, id, createdAt: now, updatedAt: now };
    this.uploads.set(id, newUpload);
    return newUpload;
  }

  async update(id: string, entity: Partial<FileUploadEntity>): Promise<FileUploadEntity | null> {
    const existing = this.uploads.get(id);
    if (!existing) return null;

    const updated: FileUploadEntity = {
      ...existing,
      ...entity,
      updatedAt: new Date().toISOString()
    };
    this.uploads.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.uploads.delete(id);
  }
}

export class MemoryRequirementRepository implements IRequirementRepository {
  private specs: Map<string, RequirementSpecEntity> = new Map();

  async findById(id: string): Promise<RequirementSpecEntity | null> {
    return this.specs.get(id) || null;
  }

  async findAll(): Promise<RequirementSpecEntity[]> {
    return Array.from(this.specs.values());
  }

  async findByUserId(userId: string): Promise<RequirementSpecEntity[]> {
    return Array.from(this.specs.values()).filter(s => s.userId === userId);
  }

  async create(entity: Omit<RequirementSpecEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<RequirementSpecEntity> {
    const id = `spec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const newSpec: RequirementSpecEntity = { ...entity, id, createdAt: now, updatedAt: now };
    this.specs.set(id, newSpec);
    return newSpec;
  }

  async update(id: string, entity: Partial<RequirementSpecEntity>): Promise<RequirementSpecEntity | null> {
    const existing = this.specs.get(id);
    if (!existing) return null;

    const updated: RequirementSpecEntity = {
      ...existing,
      ...entity,
      updatedAt: new Date().toISOString()
    };
    this.specs.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.specs.delete(id);
  }
}

export class MemoryClipPlannerRepository implements IClipPlannerRepository {
  private plans: Map<string, ClipPlanAnalysisEntity> = new Map();

  async findById(id: string): Promise<ClipPlanAnalysisEntity | null> {
    return this.plans.get(id) || null;
  }

  async findAll(): Promise<ClipPlanAnalysisEntity[]> {
    return Array.from(this.plans.values());
  }

  async findByUserId(userId: string): Promise<ClipPlanAnalysisEntity[]> {
    return Array.from(this.plans.values()).filter(p => p.userId === userId);
  }

  async create(entity: Omit<ClipPlanAnalysisEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<ClipPlanAnalysisEntity> {
    const id = `plan_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const newPlan: ClipPlanAnalysisEntity = { ...entity, id, createdAt: now, updatedAt: now };
    this.plans.set(id, newPlan);
    return newPlan;
  }

  async update(id: string, entity: Partial<ClipPlanAnalysisEntity>): Promise<ClipPlanAnalysisEntity | null> {
    const existing = this.plans.get(id);
    if (!existing) return null;

    const updated: ClipPlanAnalysisEntity = {
      ...existing,
      ...entity,
      updatedAt: new Date().toISOString()
    };
    this.plans.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.plans.delete(id);
  }
}

export class MemoryPipelineRepository implements IPipelineRepository {
  private jobs: Map<string, PipelineJobEntity> = new Map();

  async findById(id: string): Promise<PipelineJobEntity | null> {
    return this.jobs.get(id) || null;
  }

  async findAll(): Promise<PipelineJobEntity[]> {
    return Array.from(this.jobs.values());
  }

  async findByUserId(userId: string): Promise<PipelineJobEntity[]> {
    return Array.from(this.jobs.values()).filter(j => j.userId === userId);
  }

  async create(entity: Omit<PipelineJobEntity, 'id' | 'createdAt' | 'updatedAt'>): Promise<PipelineJobEntity> {
    const id = `job_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date().toISOString();
    const newJob: PipelineJobEntity = { ...entity, id, createdAt: now, updatedAt: now };
    this.jobs.set(id, newJob);
    return newJob;
  }

  async update(id: string, entity: Partial<PipelineJobEntity>): Promise<PipelineJobEntity | null> {
    const existing = this.jobs.get(id);
    if (!existing) return null;

    const updated: PipelineJobEntity = {
      ...existing,
      ...entity,
      updatedAt: new Date().toISOString()
    };
    this.jobs.set(id, updated);
    return updated;
  }

  async delete(id: string): Promise<boolean> {
    return this.jobs.delete(id);
  }
}


