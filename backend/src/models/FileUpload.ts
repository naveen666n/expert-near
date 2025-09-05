/**
 * Expert Near - Premium File Upload Model
 * Comprehensive file management system for images, documents, and media
 */

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { IsOptional, IsEnum, IsNumber, Min, Max, IsUrl } from 'class-validator';
import { User } from './User';

export enum FileType {
  IMAGE = 'image',
  DOCUMENT = 'document',
  VIDEO = 'video',
  AUDIO = 'audio',
  ARCHIVE = 'archive',
  OTHER = 'other'
}

export enum FileStatus {
  UPLOADING = 'uploading',
  PROCESSING = 'processing',
  ACTIVE = 'active',
  FAILED = 'failed',
  DELETED = 'deleted',
  QUARANTINED = 'quarantined'
}

export enum FileContext {
  USER_AVATAR = 'user_avatar',
  EXPERT_PORTFOLIO = 'expert_portfolio',
  SERVICE_IMAGE = 'service_image',
  BOOKING_PHOTO = 'booking_photo',
  REVIEW_PHOTO = 'review_photo',
  CERTIFICATION = 'certification',
  IDENTITY_DOCUMENT = 'identity_document',
  INSURANCE_DOCUMENT = 'insurance_document',
  BUSINESS_LICENSE = 'business_license',
  CHAT_ATTACHMENT = 'chat_attachment',
  SYSTEM_ASSET = 'system_asset'
}

export enum StorageProvider {
  LOCAL = 'local',
  AWS_S3 = 'aws_s3',
  GOOGLE_CLOUD = 'google_cloud',
  AZURE_BLOB = 'azure_blob',
  CLOUDINARY = 'cloudinary',
  CDN = 'cdn'
}

@Entity('file_uploads')
@Index(['user_id'])
@Index(['file_type'])
@Index(['file_context'])
@Index(['status'])
@Index(['storage_provider'])
@Index(['is_public'])
@Index(['created_at'])
@Index(['mime_type'])
export class FileUpload {
  @PrimaryGeneratedColumn()
  id!: number;

  // === RELATIONSHIPS ===
  @Column({ type: 'integer', nullable: true })
  user_id?: number; // User who uploaded the file

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  // === FILE IDENTIFICATION ===
  @Column({ type: 'varchar', length: 100, unique: true })
  file_key!: string; // Unique identifier for the file

  @Column({ type: 'varchar', length: 255 })
  original_filename!: string;

  @Column({ type: 'varchar', length: 255 })
  filename!: string; // Stored filename (may be different from original)

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  display_name?: string; // Human-friendly name for display

  // === FILE CLASSIFICATION ===
  @Column({
    type: 'enum',
    enum: FileType
  })
  @IsEnum(FileType, { message: 'Invalid file type' })
  file_type!: FileType;

  @Column({
    type: 'enum',
    enum: FileContext
  })
  @IsEnum(FileContext, { message: 'Invalid file context' })
  file_context!: FileContext;

  @Column({
    type: 'enum',
    enum: FileStatus,
    default: FileStatus.UPLOADING
  })
  @IsEnum(FileStatus, { message: 'Invalid file status' })
  status!: FileStatus;

  @Column({ type: 'varchar', length: 100 })
  mime_type!: string; // image/jpeg, application/pdf, etc.

  @Column({ type: 'varchar', length: 20, nullable: true })
  @IsOptional()
  file_extension?: string; // jpg, pdf, docx, etc.

  // === FILE PROPERTIES ===
  @Column({ type: 'bigint' })
  @IsNumber({}, { message: 'Invalid file size' })
  @Min(0, { message: 'File size must be positive' })
  file_size_bytes!: number;

  @Column({ type: 'varchar', length: 64, nullable: true })
  @IsOptional()
  file_hash?: string; // SHA-256 hash for duplicate detection

  @Column({ type: 'varchar', length: 32, nullable: true })
  @IsOptional()
  checksum?: string; // MD5 checksum for integrity verification

  // === STORAGE INFORMATION ===
  @Column({
    type: 'enum',
    enum: StorageProvider,
    default: StorageProvider.LOCAL
  })
  @IsEnum(StorageProvider, { message: 'Invalid storage provider' })
  storage_provider!: StorageProvider;

  @Column({ type: 'varchar', length: 500 })
  storage_path!: string; // Path/key in storage system

  @Column({ type: 'varchar', length: 200, nullable: true })
  @IsOptional()
  storage_bucket?: string; // S3 bucket, GCS bucket, etc.

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  storage_region?: string; // Storage region/zone

  // === ACCESS CONTROL ===
  @Column({ type: 'boolean', default: false })
  is_public!: boolean; // Whether file is publicly accessible

  @Column({ type: 'boolean', default: false })
  is_temporary!: boolean; // Whether file should be deleted after expiry

  @Column({ type: 'timestamp', nullable: true })
  expires_at?: Date; // When temporary file expires

  @Column({ type: 'jsonb', nullable: true })
  access_permissions?: {
    allowed_users?: number[]; // User IDs with access
    allowed_roles?: string[]; // Roles with access
    require_authentication?: boolean;
    download_limit?: number; // Max number of downloads
    view_limit?: number; // Max number of views
  };

  // === URLS ===
  @Column({ type: 'varchar', length: 1000, nullable: true })
  @IsOptional()
  @IsUrl({}, { message: 'Invalid public URL' })
  public_url?: string; // Public access URL

  @Column({ type: 'varchar', length: 1000, nullable: true })
  @IsOptional()
  @IsUrl({}, { message: 'Invalid secure URL' })
  secure_url?: string; // Authenticated access URL

  @Column({ type: 'varchar', length: 1000, nullable: true })
  @IsOptional()
  @IsUrl({}, { message: 'Invalid CDN URL' })
  cdn_url?: string; // CDN URL for faster access

  @Column({ type: 'varchar', length: 1000, nullable: true })
  @IsOptional()
  @IsUrl({}, { message: 'Invalid thumbnail URL' })
  thumbnail_url?: string; // Thumbnail for images/videos

  // === IMAGE/VIDEO METADATA ===
  @Column({ type: 'jsonb', nullable: true })
  media_metadata?: {
    // Image properties
    width?: number;
    height?: number;
    aspect_ratio?: number;
    color_space?: string;
    has_transparency?: boolean;
    
    // Video properties
    duration_seconds?: number;
    frame_rate?: number;
    bitrate?: number;
    codec?: string;
    
    // Audio properties
    sample_rate?: number;
    channels?: number;
    
    // Camera/device info
    camera_make?: string;
    camera_model?: string;
    gps_latitude?: number;
    gps_longitude?: number;
    taken_at?: string;
  };

  // === PROCESSING INFORMATION ===
  @Column({ type: 'jsonb', nullable: true })
  processing_options?: {
    // Image processing
    resize?: { width: number; height: number; maintain_aspect_ratio?: boolean };
    crop?: { x: number; y: number; width: number; height: number };
    quality?: number; // 1-100 for compression
    format?: string; // Convert to different format
    watermark?: { text?: string; image?: string; position?: string; opacity?: number };
    
    // Document processing
    extract_text?: boolean;
    generate_preview?: boolean;
    password_protected?: boolean;
    
    // Security processing
    virus_scan?: boolean;
    content_moderation?: boolean;
    adult_content_check?: boolean;
  };

  @Column({ type: 'jsonb', nullable: true })
  processing_results?: {
    // Processing status
    resize_completed?: boolean;
    watermark_applied?: boolean;
    text_extracted?: boolean;
    preview_generated?: boolean;
    
    // Security results
    virus_scan_result?: 'clean' | 'infected' | 'suspicious' | 'failed';
    content_moderation_result?: 'approved' | 'rejected' | 'flagged';
    adult_content_score?: number; // 0-100
    
    // Analysis results
    extracted_text?: string;
    detected_objects?: string[];
    colors?: string[];
    tags?: string[];
  };

  // === VARIANTS & DERIVATIVES ===
  @Column({ type: 'integer', nullable: true })
  parent_file_id?: number; // Reference to original file if this is a variant

  @Column({ type: 'jsonb', nullable: true })
  variants?: {
    thumbnail?: { file_id: number; url: string; size: string };
    small?: { file_id: number; url: string; size: string };
    medium?: { file_id: number; url: string; size: string };
    large?: { file_id: number; url: string; size: string };
    webp?: { file_id: number; url: string };
    compressed?: { file_id: number; url: string; quality: number };
  };

  // === USAGE TRACKING ===
  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'View count must be positive' })
  view_count!: number;

  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Download count must be positive' })
  download_count!: number;

  @Column({ type: 'timestamp', nullable: true })
  last_accessed_at?: Date;

  @Column({ type: 'integer', nullable: true })
  last_accessed_by_user_id?: number;

  // === METADATA ===
  @Column({ type: 'jsonb', nullable: true })
  upload_metadata?: {
    ip_address?: string;
    user_agent?: string;
    upload_method?: 'direct' | 'multipart' | 'resumable';
    chunk_size?: number;
    total_chunks?: number;
    upload_session_id?: string;
  };

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  description?: string;

  @Column('text', { array: true, default: '{}' })
  tags!: string[]; // Searchable tags

  @Column({ type: 'jsonb', nullable: true })
  custom_metadata?: Record<string, any>; // Custom fields per context

  // === COMPLIANCE & LEGAL ===
  @Column({ type: 'boolean', default: false })
  contains_personal_data!: boolean; // GDPR compliance

  @Column({ type: 'boolean', default: false })
  requires_consent!: boolean; // Whether consent is required to process

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  data_classification?: string; // 'public', 'internal', 'confidential', 'restricted'

  @Column({ type: 'timestamp', nullable: true })
  retention_until?: Date; // When file should be deleted for compliance

  // === ERROR HANDLING ===
  @Column({ type: 'text', nullable: true })
  @IsOptional()
  error_message?: string; // Error message if processing failed

  @Column({ type: 'varchar', length: 100, nullable: true })
  @IsOptional()
  error_code?: string;

  @Column({ type: 'integer', default: 0 })
  @Min(0, { message: 'Retry count must be positive' })
  retry_count!: number;

  @Column({ type: 'timestamp', nullable: true })
  last_retry_at?: Date;

  // === TIMESTAMPS ===
  @CreateDateColumn()
  created_at!: Date; // Upload started

  @UpdateDateColumn()
  updated_at!: Date;

  @Column({ type: 'timestamp', nullable: true })
  uploaded_at?: Date; // Upload completed

  @Column({ type: 'timestamp', nullable: true })
  processed_at?: Date; // Processing completed

  @Column({ type: 'timestamp', nullable: true })
  deleted_at?: Date; // Soft delete

  // === COMPUTED PROPERTIES ===
  get file_size_mb(): number {
    return Math.round((this.file_size_bytes / (1024 * 1024)) * 100) / 100;
  }

  get file_size_display(): string {
    const bytes = this.file_size_bytes;
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024 * 10) / 10} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${Math.round(bytes / (1024 * 1024) * 10) / 10} MB`;
    return `${Math.round(bytes / (1024 * 1024 * 1024) * 10) / 10} GB`;
  }

  get is_image(): boolean {
    return this.file_type === FileType.IMAGE;
  }

  get is_document(): boolean {
    return this.file_type === FileType.DOCUMENT;
  }

  get is_video(): boolean {
    return this.file_type === FileType.VIDEO;
  }

  get is_expired(): boolean {
    return this.expires_at ? new Date() > this.expires_at : false;
  }

  get is_active(): boolean {
    return this.status === FileStatus.ACTIVE && !this.is_expired;
  }

  get download_url(): string {
    if (this.is_public && this.public_url) {
      return this.public_url;
    }
    if (this.cdn_url) {
      return this.cdn_url;
    }
    if (this.secure_url) {
      return this.secure_url;
    }
    return `/api/v1/files/${this.file_key}/download`;
  }

  get display_url(): string {
    if (this.is_image) {
      return this.thumbnail_url || this.download_url;
    }
    return this.download_url;
  }

  get file_type_icon(): string {
    switch (this.file_type) {
      case FileType.IMAGE:
        return '🖼️';
      case FileType.DOCUMENT:
        return '📄';
      case FileType.VIDEO:
        return '🎥';
      case FileType.AUDIO:
        return '🎵';
      case FileType.ARCHIVE:
        return '📦';
      default:
        return '📁';
    }
  }

  get age_display(): string {
    const now = new Date();
    const diffMs = now.getTime() - this.created_at.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
    return `${Math.floor(diffDays / 365)} years ago`;
  }

  // === METHODS ===

  /**
   * Generate unique file key
   */
  generateFileKey(): void {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 9);
    this.file_key = `${timestamp}-${random}`;
  }

  /**
   * Mark file as uploaded successfully
   */
  markUploaded(): void {
    this.status = FileStatus.ACTIVE;
    this.uploaded_at = new Date();
  }

  /**
   * Mark file upload as failed
   */
  markFailed(error: string, code?: string): void {
    this.status = FileStatus.FAILED;
    this.error_message = error;
    if (code) this.error_code = code;
  }

  /**
   * Increment view count
   */
  incrementViewCount(userId?: number): void {
    this.view_count += 1;
    this.last_accessed_at = new Date();
    if (userId) this.last_accessed_by_user_id = userId;
  }

  /**
   * Increment download count
   */
  incrementDownloadCount(userId?: number): void {
    this.download_count += 1;
    this.last_accessed_at = new Date();
    if (userId) this.last_accessed_by_user_id = userId;
  }

  /**
   * Check if user has access to file
   */
  hasAccess(userId?: number, userRole?: string): boolean {
    if (this.is_public) return true;
    if (!userId) return false;
    if (this.user_id === userId) return true;
    
    if (this.access_permissions) {
      if (this.access_permissions.allowed_users?.includes(userId)) return true;
      if (userRole && this.access_permissions.allowed_roles?.includes(userRole)) return true;
    }
    
    return false;
  }

  /**
   * Get image dimensions if available
   */
  getImageDimensions(): { width: number; height: number } | null {
    if (!this.is_image || !this.media_metadata) return null;
    
    const { width, height } = this.media_metadata;
    if (width && height) {
      return { width, height };
    }
    
    return null;
  }

  /**
   * Add custom metadata
   */
  addMetadata(key: string, value: any): void {
    if (!this.custom_metadata) {
      this.custom_metadata = {};
    }
    this.custom_metadata[key] = value;
  }

  /**
   * Get frontend-compatible file data
   */
  toFrontendCard(): any {
    return {
      id: this.id,
      file_key: this.file_key,
      filename: this.display_name || this.original_filename,
      file_type: this.file_type,
      file_type_icon: this.file_type_icon,
      mime_type: this.mime_type,
      file_size: this.file_size_display,
      status: this.status,
      is_image: this.is_image,
      is_active: this.is_active,
      download_url: this.download_url,
      display_url: this.display_url,
      thumbnail_url: this.thumbnail_url,
      created_at: this.created_at,
      age_display: this.age_display,
      view_count: this.view_count,
      download_count: this.download_count,
      dimensions: this.getImageDimensions(),
      tags: this.tags,
      description: this.description
    };
  }

  /**
   * Convert to JSON (exclude sensitive fields)
   */
  toJSON(): Partial<FileUpload> {
    const { 
      storage_path, 
      access_permissions, 
      upload_metadata, 
      error_message,
      deleted_at,
      ...publicData 
    } = this;
    
    return {
      ...publicData,
      file_size_display: this.file_size_display,
      file_type_icon: this.file_type_icon,
      age_display: this.age_display,
      download_url: this.download_url,
      display_url: this.display_url,
      dimensions: this.getImageDimensions()
    };
  }
}