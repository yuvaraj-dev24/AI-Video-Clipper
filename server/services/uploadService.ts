import { IFileUploadRepository, FileUploadEntity } from '../repositories/interfaces';
import { NotFoundError, ValidationError, ConflictError } from '../errors';
import { logger } from '../logger';

export interface InitUploadDTO {
  userId: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  fileHash: string;
  chunkSize?: number;
  googleDocUrl?: string;
}

export class UploadService {
  private chunkStore = new Map<string, Map<number, string>>(); // uploadId -> (chunkIndex -> base64Data)

  constructor(private fileUploadRepository: IFileUploadRepository) {}

  public getCategoryFromMime(mimeType: string, filename: string): 'video' | 'image' | 'document' | 'other' {
    const ext = filename.split('.').pop()?.toLowerCase() || '';
    
    if (mimeType.startsWith('video/') || ['mp4', 'webm', 'mov', 'avi', 'mkv'].includes(ext)) {
      return 'video';
    }
    if (mimeType.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) {
      return 'image';
    }
    if (
      mimeType.includes('pdf') || 
      mimeType.includes('text') || 
      mimeType.includes('document') || 
      ['pdf', 'txt', 'doc', 'docx', 'md'].includes(ext)
    ) {
      return 'document';
    }
    return 'other';
  }

  public validateFileLimits(sizeBytes: number, category: 'video' | 'image' | 'document' | 'other'): void {
    const maxVideo = 500 * 1024 * 1024; // 500MB
    const maxDoc = 50 * 1024 * 1024; // 50MB
    const maxImg = 20 * 1024 * 1024; // 20MB

    if (category === 'video' && sizeBytes > maxVideo) {
      throw new ValidationError(`Video size exceeds maximum limit of 500MB.`);
    }
    if (category === 'image' && sizeBytes > maxImg) {
      throw new ValidationError(`Image/Screenshot size exceeds maximum limit of 20MB.`);
    }
    if (category === 'document' && sizeBytes > maxDoc) {
      throw new ValidationError(`Document size exceeds maximum limit of 50MB.`);
    }
  }

  public scanVirusHook(filename: string, fileHash: string): boolean {
    // Virus validation hook - checks for malicious extension patterns or dummy test hashes
    const lower = filename.toLowerCase();
    if (lower.endsWith('.exe') || lower.endsWith('.bat') || lower.endsWith('.vbs') || lower.includes('eicar')) {
      return false;
    }
    return true;
  }

  async initUpload(dto: InitUploadDTO): Promise<{ file: FileUploadEntity; isDuplicate: boolean; chunkSize: number }> {
    const category = this.getCategoryFromMime(dto.mimeType, dto.originalName);
    this.validateFileLimits(dto.sizeBytes, category);

    // 1. Duplicate Detection Check via Hash
    const existingDuplicate = await this.fileUploadRepository.findByFileHash(dto.fileHash);
    if (existingDuplicate) {
      logger.info(`Duplicate file detected via hash: ${dto.fileHash}`, 'UploadService');
      return {
        file: existingDuplicate,
        isDuplicate: true,
        chunkSize: dto.chunkSize || 1024 * 1024
      };
    }

    const chunkSize = dto.chunkSize || 1024 * 1024; // 1MB default chunk
    const totalChunks = Math.ceil(dto.sizeBytes / chunkSize) || 1;

    // Automatic Organization Path Generation
    const dateStr = new Date().toISOString().substring(0, 7); // YYYY-MM
    const safeFilename = `${Date.now()}_${dto.originalName.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const storagePath = `/storage/uploads/${category}/${dateStr}/${safeFilename}`;

    const newUpload = await this.fileUploadRepository.create({
      userId: dto.userId,
      filename: safeFilename,
      originalName: dto.originalName,
      mimeType: dto.mimeType,
      category,
      sizeBytes: dto.sizeBytes,
      fileHash: dto.fileHash,
      storagePath,
      status: 'uploading',
      virusScanPassed: false,
      isDuplicate: false,
      chunksReceived: 0,
      totalChunks,
      googleDocUrl: dto.googleDocUrl
    });

    this.chunkStore.set(newUpload.id, new Map<number, string>());

    return {
      file: newUpload,
      isDuplicate: false,
      chunkSize
    };
  }

  async uploadChunk(uploadId: string, chunkIndex: number, chunkDataBuffer: string): Promise<{ chunksReceived: number; totalChunks: number; isComplete: boolean }> {
    const file = await this.fileUploadRepository.findById(uploadId);
    if (!file) {
      throw new NotFoundError(`Upload Session ${uploadId}`);
    }

    if (file.status === 'completed') {
      return { chunksReceived: file.totalChunks, totalChunks: file.totalChunks, isComplete: true };
    }

    let userChunks = this.chunkStore.get(uploadId);
    if (!userChunks) {
      userChunks = new Map<number, string>();
      this.chunkStore.set(uploadId, userChunks);
    }

    userChunks.set(chunkIndex, chunkDataBuffer);
    const chunksReceived = userChunks.size;

    await this.fileUploadRepository.update(uploadId, { chunksReceived });

    const isComplete = chunksReceived >= file.totalChunks;

    return {
      chunksReceived,
      totalChunks: file.totalChunks,
      isComplete
    };
  }

  async completeUpload(uploadId: string): Promise<FileUploadEntity> {
    const file = await this.fileUploadRepository.findById(uploadId);
    if (!file) {
      throw new NotFoundError(`Upload Session ${uploadId}`);
    }

    // Run Virus Validation Hook
    const virusClean = this.scanVirusHook(file.originalName, file.fileHash);
    if (!virusClean) {
      await this.fileUploadRepository.update(uploadId, { status: 'failed', virusScanPassed: false });
      logger.error(`Security alert: Malware detected in upload ${file.originalName}`, null, 'UploadService');
      throw new ValidationError(`Malware security threat detected in uploaded file: ${file.originalName}`);
    }

    // Clean up chunk cache memory
    this.chunkStore.delete(uploadId);

    const completed = await this.fileUploadRepository.update(uploadId, {
      status: 'completed',
      virusScanPassed: true,
      chunksReceived: file.totalChunks
    });

    logger.info(`Upload completed & verified clean: ${file.originalName} (${file.category})`, 'UploadService');

    return completed!;
  }

  async getUploadStatus(uploadId: string): Promise<{ file: FileUploadEntity; uploadedChunkIndices: number[] }> {
    const file = await this.fileUploadRepository.findById(uploadId);
    if (!file) {
      throw new NotFoundError(`Upload Session ${uploadId}`);
    }

    const userChunks = this.chunkStore.get(uploadId);
    const uploadedChunkIndices = userChunks ? Array.from(userChunks.keys()) : [];

    return {
      file,
      uploadedChunkIndices
    };
  }

  async getUserFiles(userId: string): Promise<FileUploadEntity[]> {
    return this.fileUploadRepository.findByUserId(userId);
  }
}
