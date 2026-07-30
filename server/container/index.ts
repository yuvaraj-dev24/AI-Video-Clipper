import { 
  MemoryUserRepository, 
  MemoryProjectRepository, 
  MemoryClipRepository,
  MemoryFileUploadRepository,
  MemoryRequirementRepository,
  MemoryClipPlannerRepository,
  MemoryPipelineRepository
} from '../repositories/memoryRepositories';

import { UserService } from '../services/userService';
import { ProjectService } from '../services/projectService';
import { ClipService } from '../services/clipService';
import { UploadService } from '../services/uploadService';
import { RequirementAnalyzerService } from '../services/requirementAnalyzerService';
import { ClipPlannerService } from '../services/clipPlannerService';
import { PipelineEngineService } from '../services/pipelineEngineService';

class Container {
  // Repositories
  public readonly userRepository = new MemoryUserRepository();
  public readonly projectRepository = new MemoryProjectRepository();
  public readonly clipRepository = new MemoryClipRepository();
  public readonly fileUploadRepository = new MemoryFileUploadRepository();
  public readonly requirementRepository = new MemoryRequirementRepository();
  public readonly clipPlannerRepository = new MemoryClipPlannerRepository();
  public readonly pipelineRepository = new MemoryPipelineRepository();

  // Services
  public readonly userService = new UserService(this.userRepository);
  public readonly projectService = new ProjectService(this.projectRepository);
  public readonly clipService = new ClipService(this.clipRepository, this.projectRepository);
  public readonly uploadService = new UploadService(this.fileUploadRepository);
  public readonly requirementAnalyzerService = new RequirementAnalyzerService(this.requirementRepository);
  public readonly clipPlannerService = new ClipPlannerService(this.clipPlannerRepository);
  public readonly pipelineEngineService = new PipelineEngineService(this.pipelineRepository);
}



export const container = new Container();
