/**
 * Expert Near - Premium File Upload Model
 * Comprehensive file management system for images, documents, and media
 */
import { User } from './User';
export declare enum FileType {
    IMAGE = "image",
    DOCUMENT = "document",
    VIDEO = "video",
    AUDIO = "audio",
    ARCHIVE = "archive",
    OTHER = "other"
}
export declare enum FileStatus {
    UPLOADING = "uploading",
    PROCESSING = "processing",
    ACTIVE = "active",
    FAILED = "failed",
    DELETED = "deleted",
    QUARANTINED = "quarantined"
}
export declare enum FileContext {
    USER_AVATAR = "user_avatar",
    EXPERT_PORTFOLIO = "expert_portfolio",
    SERVICE_IMAGE = "service_image",
    BOOKING_PHOTO = "booking_photo",
    REVIEW_PHOTO = "review_photo",
    CERTIFICATION = "certification",
    IDENTITY_DOCUMENT = "identity_document",
    INSURANCE_DOCUMENT = "insurance_document",
    BUSINESS_LICENSE = "business_license",
    CHAT_ATTACHMENT = "chat_attachment",
    SYSTEM_ASSET = "system_asset"
}
export declare enum StorageProvider {
    LOCAL = "local",
    AWS_S3 = "aws_s3",
    GOOGLE_CLOUD = "google_cloud",
    AZURE_BLOB = "azure_blob",
    CLOUDINARY = "cloudinary",
    CDN = "cdn"
}
export declare class FileUpload {
    id: number;
    user_id?: number;
    user?: User;
    file_key: string;
    original_filename: string;
    filename: string;
    display_name?: string;
    file_type: FileType;
    file_context: FileContext;
    status: FileStatus;
    mime_type: string;
    file_extension?: string;
    file_size_bytes: number;
    file_hash?: string;
    checksum?: string;
    storage_provider: StorageProvider;
    storage_path: string;
    storage_bucket?: string;
    storage_region?: string;
    is_public: boolean;
    is_temporary: boolean;
    expires_at?: Date;
    access_permissions?: {
        allowed_users?: number[];
        allowed_roles?: string[];
        require_authentication?: boolean;
        download_limit?: number;
        view_limit?: number;
    };
    public_url?: string;
    secure_url?: string;
    cdn_url?: string;
    thumbnail_url?: string;
    media_metadata?: {
        width?: number;
        height?: number;
        aspect_ratio?: number;
        color_space?: string;
        has_transparency?: boolean;
        duration_seconds?: number;
        frame_rate?: number;
        bitrate?: number;
        codec?: string;
        sample_rate?: number;
        channels?: number;
        camera_make?: string;
        camera_model?: string;
        gps_latitude?: number;
        gps_longitude?: number;
        taken_at?: string;
    };
    processing_options?: {
        resize?: {
            width: number;
            height: number;
            maintain_aspect_ratio?: boolean;
        };
        crop?: {
            x: number;
            y: number;
            width: number;
            height: number;
        };
        quality?: number;
        format?: string;
        watermark?: {
            text?: string;
            image?: string;
            position?: string;
            opacity?: number;
        };
        extract_text?: boolean;
        generate_preview?: boolean;
        password_protected?: boolean;
        virus_scan?: boolean;
        content_moderation?: boolean;
        adult_content_check?: boolean;
    };
    processing_results?: {
        resize_completed?: boolean;
        watermark_applied?: boolean;
        text_extracted?: boolean;
        preview_generated?: boolean;
        virus_scan_result?: 'clean' | 'infected' | 'suspicious' | 'failed';
        content_moderation_result?: 'approved' | 'rejected' | 'flagged';
        adult_content_score?: number;
        extracted_text?: string;
        detected_objects?: string[];
        colors?: string[];
        tags?: string[];
    };
    parent_file_id?: number;
    variants?: {
        thumbnail?: {
            file_id: number;
            url: string;
            size: string;
        };
        small?: {
            file_id: number;
            url: string;
            size: string;
        };
        medium?: {
            file_id: number;
            url: string;
            size: string;
        };
        large?: {
            file_id: number;
            url: string;
            size: string;
        };
        webp?: {
            file_id: number;
            url: string;
        };
        compressed?: {
            file_id: number;
            url: string;
            quality: number;
        };
    };
    view_count: number;
    download_count: number;
    last_accessed_at?: Date;
    last_accessed_by_user_id?: number;
    upload_metadata?: {
        ip_address?: string;
        user_agent?: string;
        upload_method?: 'direct' | 'multipart' | 'resumable';
        chunk_size?: number;
        total_chunks?: number;
        upload_session_id?: string;
    };
    description?: string;
    tags: string[];
    custom_metadata?: Record<string, any>;
    contains_personal_data: boolean;
    requires_consent: boolean;
    data_classification?: string;
    retention_until?: Date;
    error_message?: string;
    error_code?: string;
    retry_count: number;
    last_retry_at?: Date;
    created_at: Date;
    updated_at: Date;
    uploaded_at?: Date;
    processed_at?: Date;
    deleted_at?: Date;
    get file_size_mb(): number;
    get file_size_display(): string;
    get is_image(): boolean;
    get is_document(): boolean;
    get is_video(): boolean;
    get is_expired(): boolean;
    get is_active(): boolean;
    get download_url(): string;
    get display_url(): string;
    get file_type_icon(): string;
    get age_display(): string;
    /**
     * Generate unique file key
     */
    generateFileKey(): void;
    /**
     * Mark file as uploaded successfully
     */
    markUploaded(): void;
    /**
     * Mark file upload as failed
     */
    markFailed(error: string, code?: string): void;
    /**
     * Increment view count
     */
    incrementViewCount(userId?: number): void;
    /**
     * Increment download count
     */
    incrementDownloadCount(userId?: number): void;
    /**
     * Check if user has access to file
     */
    hasAccess(userId?: number, userRole?: string): boolean;
    /**
     * Get image dimensions if available
     */
    getImageDimensions(): {
        width: number;
        height: number;
    } | null;
    /**
     * Add custom metadata
     */
    addMetadata(key: string, value: any): void;
    /**
     * Get frontend-compatible file data
     */
    toFrontendCard(): any;
    /**
     * Convert to JSON (exclude sensitive fields)
     */
    toJSON(): Partial<FileUpload>;
}
