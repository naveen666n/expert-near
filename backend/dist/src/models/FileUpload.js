"use strict";
/**
 * Expert Near - Premium File Upload Model
 * Comprehensive file management system for images, documents, and media
 */
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileUpload = exports.StorageProvider = exports.FileContext = exports.FileStatus = exports.FileType = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const User_1 = require("./User");
var FileType;
(function (FileType) {
    FileType["IMAGE"] = "image";
    FileType["DOCUMENT"] = "document";
    FileType["VIDEO"] = "video";
    FileType["AUDIO"] = "audio";
    FileType["ARCHIVE"] = "archive";
    FileType["OTHER"] = "other";
})(FileType || (exports.FileType = FileType = {}));
var FileStatus;
(function (FileStatus) {
    FileStatus["UPLOADING"] = "uploading";
    FileStatus["PROCESSING"] = "processing";
    FileStatus["ACTIVE"] = "active";
    FileStatus["FAILED"] = "failed";
    FileStatus["DELETED"] = "deleted";
    FileStatus["QUARANTINED"] = "quarantined";
})(FileStatus || (exports.FileStatus = FileStatus = {}));
var FileContext;
(function (FileContext) {
    FileContext["USER_AVATAR"] = "user_avatar";
    FileContext["EXPERT_PORTFOLIO"] = "expert_portfolio";
    FileContext["SERVICE_IMAGE"] = "service_image";
    FileContext["BOOKING_PHOTO"] = "booking_photo";
    FileContext["REVIEW_PHOTO"] = "review_photo";
    FileContext["CERTIFICATION"] = "certification";
    FileContext["IDENTITY_DOCUMENT"] = "identity_document";
    FileContext["INSURANCE_DOCUMENT"] = "insurance_document";
    FileContext["BUSINESS_LICENSE"] = "business_license";
    FileContext["CHAT_ATTACHMENT"] = "chat_attachment";
    FileContext["SYSTEM_ASSET"] = "system_asset";
})(FileContext || (exports.FileContext = FileContext = {}));
var StorageProvider;
(function (StorageProvider) {
    StorageProvider["LOCAL"] = "local";
    StorageProvider["AWS_S3"] = "aws_s3";
    StorageProvider["GOOGLE_CLOUD"] = "google_cloud";
    StorageProvider["AZURE_BLOB"] = "azure_blob";
    StorageProvider["CLOUDINARY"] = "cloudinary";
    StorageProvider["CDN"] = "cdn";
})(StorageProvider || (exports.StorageProvider = StorageProvider = {}));
let FileUpload = class FileUpload {
    id;
    // === RELATIONSHIPS ===
    user_id; // User who uploaded the file
    user;
    // === FILE IDENTIFICATION ===
    file_key; // Unique identifier for the file
    original_filename;
    filename; // Stored filename (may be different from original)
    display_name; // Human-friendly name for display
    // === FILE CLASSIFICATION ===
    file_type;
    file_context;
    status;
    mime_type; // image/jpeg, application/pdf, etc.
    file_extension; // jpg, pdf, docx, etc.
    // === FILE PROPERTIES ===
    file_size_bytes;
    file_hash; // SHA-256 hash for duplicate detection
    checksum; // MD5 checksum for integrity verification
    // === STORAGE INFORMATION ===
    storage_provider;
    storage_path; // Path/key in storage system
    storage_bucket; // S3 bucket, GCS bucket, etc.
    storage_region; // Storage region/zone
    // === ACCESS CONTROL ===
    is_public; // Whether file is publicly accessible
    is_temporary; // Whether file should be deleted after expiry
    expires_at; // When temporary file expires
    access_permissions;
    // === URLS ===
    public_url; // Public access URL
    secure_url; // Authenticated access URL
    cdn_url; // CDN URL for faster access
    thumbnail_url; // Thumbnail for images/videos
    // === IMAGE/VIDEO METADATA ===
    media_metadata;
    // === PROCESSING INFORMATION ===
    processing_options;
    processing_results;
    // === VARIANTS & DERIVATIVES ===
    parent_file_id; // Reference to original file if this is a variant
    variants;
    // === USAGE TRACKING ===
    view_count;
    download_count;
    last_accessed_at;
    last_accessed_by_user_id;
    // === METADATA ===
    upload_metadata;
    description;
    tags; // Searchable tags
    custom_metadata; // Custom fields per context
    // === COMPLIANCE & LEGAL ===
    contains_personal_data; // GDPR compliance
    requires_consent; // Whether consent is required to process
    data_classification; // 'public', 'internal', 'confidential', 'restricted'
    retention_until; // When file should be deleted for compliance
    // === ERROR HANDLING ===
    error_message; // Error message if processing failed
    error_code;
    retry_count;
    last_retry_at;
    // === TIMESTAMPS ===
    created_at; // Upload started
    updated_at;
    uploaded_at; // Upload completed
    processed_at; // Processing completed
    deleted_at; // Soft delete
    // === COMPUTED PROPERTIES ===
    get file_size_mb() {
        return Math.round((this.file_size_bytes / (1024 * 1024)) * 100) / 100;
    }
    get file_size_display() {
        const bytes = this.file_size_bytes;
        if (bytes < 1024)
            return `${bytes} B`;
        if (bytes < 1024 * 1024)
            return `${Math.round(bytes / 1024 * 10) / 10} KB`;
        if (bytes < 1024 * 1024 * 1024)
            return `${Math.round(bytes / (1024 * 1024) * 10) / 10} MB`;
        return `${Math.round(bytes / (1024 * 1024 * 1024) * 10) / 10} GB`;
    }
    get is_image() {
        return this.file_type === FileType.IMAGE;
    }
    get is_document() {
        return this.file_type === FileType.DOCUMENT;
    }
    get is_video() {
        return this.file_type === FileType.VIDEO;
    }
    get is_expired() {
        return this.expires_at ? new Date() > this.expires_at : false;
    }
    get is_active() {
        return this.status === FileStatus.ACTIVE && !this.is_expired;
    }
    get download_url() {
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
    get display_url() {
        if (this.is_image) {
            return this.thumbnail_url || this.download_url;
        }
        return this.download_url;
    }
    get file_type_icon() {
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
    get age_display() {
        const now = new Date();
        const diffMs = now.getTime() - this.created_at.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        if (diffDays === 0)
            return 'Today';
        if (diffDays === 1)
            return 'Yesterday';
        if (diffDays < 7)
            return `${diffDays} days ago`;
        if (diffDays < 30)
            return `${Math.floor(diffDays / 7)} weeks ago`;
        if (diffDays < 365)
            return `${Math.floor(diffDays / 30)} months ago`;
        return `${Math.floor(diffDays / 365)} years ago`;
    }
    // === METHODS ===
    /**
     * Generate unique file key
     */
    generateFileKey() {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 9);
        this.file_key = `${timestamp}-${random}`;
    }
    /**
     * Mark file as uploaded successfully
     */
    markUploaded() {
        this.status = FileStatus.ACTIVE;
        this.uploaded_at = new Date();
    }
    /**
     * Mark file upload as failed
     */
    markFailed(error, code) {
        this.status = FileStatus.FAILED;
        this.error_message = error;
        if (code)
            this.error_code = code;
    }
    /**
     * Increment view count
     */
    incrementViewCount(userId) {
        this.view_count += 1;
        this.last_accessed_at = new Date();
        if (userId)
            this.last_accessed_by_user_id = userId;
    }
    /**
     * Increment download count
     */
    incrementDownloadCount(userId) {
        this.download_count += 1;
        this.last_accessed_at = new Date();
        if (userId)
            this.last_accessed_by_user_id = userId;
    }
    /**
     * Check if user has access to file
     */
    hasAccess(userId, userRole) {
        if (this.is_public)
            return true;
        if (!userId)
            return false;
        if (this.user_id === userId)
            return true;
        if (this.access_permissions) {
            if (this.access_permissions.allowed_users?.includes(userId))
                return true;
            if (userRole && this.access_permissions.allowed_roles?.includes(userRole))
                return true;
        }
        return false;
    }
    /**
     * Get image dimensions if available
     */
    getImageDimensions() {
        if (!this.is_image || !this.media_metadata)
            return null;
        const { width, height } = this.media_metadata;
        if (width && height) {
            return { width, height };
        }
        return null;
    }
    /**
     * Add custom metadata
     */
    addMetadata(key, value) {
        if (!this.custom_metadata) {
            this.custom_metadata = {};
        }
        this.custom_metadata[key] = value;
    }
    /**
     * Get frontend-compatible file data
     */
    toFrontendCard() {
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
    toJSON() {
        const { storage_path, access_permissions, upload_metadata, error_message, deleted_at, ...publicData } = this;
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
};
exports.FileUpload = FileUpload;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], FileUpload.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], FileUpload.prototype, "user_id", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => User_1.User, { nullable: true }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", User_1.User)
], FileUpload.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, unique: true }),
    __metadata("design:type", String)
], FileUpload.prototype, "file_key", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], FileUpload.prototype, "original_filename", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], FileUpload.prototype, "filename", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], FileUpload.prototype, "display_name", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: FileType
    }),
    (0, class_validator_1.IsEnum)(FileType, { message: 'Invalid file type' }),
    __metadata("design:type", String)
], FileUpload.prototype, "file_type", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: FileContext
    }),
    (0, class_validator_1.IsEnum)(FileContext, { message: 'Invalid file context' }),
    __metadata("design:type", String)
], FileUpload.prototype, "file_context", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: FileStatus,
        default: FileStatus.UPLOADING
    }),
    (0, class_validator_1.IsEnum)(FileStatus, { message: 'Invalid file status' }),
    __metadata("design:type", String)
], FileUpload.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], FileUpload.prototype, "mime_type", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], FileUpload.prototype, "file_extension", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'bigint' }),
    (0, class_validator_1.IsNumber)({}, { message: 'Invalid file size' }),
    (0, class_validator_1.Min)(0, { message: 'File size must be positive' }),
    __metadata("design:type", Number)
], FileUpload.prototype, "file_size_bytes", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 64, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], FileUpload.prototype, "file_hash", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 32, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], FileUpload.prototype, "checksum", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: StorageProvider,
        default: StorageProvider.LOCAL
    }),
    (0, class_validator_1.IsEnum)(StorageProvider, { message: 'Invalid storage provider' }),
    __metadata("design:type", String)
], FileUpload.prototype, "storage_provider", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], FileUpload.prototype, "storage_path", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 200, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], FileUpload.prototype, "storage_bucket", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], FileUpload.prototype, "storage_region", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], FileUpload.prototype, "is_public", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], FileUpload.prototype, "is_temporary", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], FileUpload.prototype, "expires_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], FileUpload.prototype, "access_permissions", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 1000, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({}, { message: 'Invalid public URL' }),
    __metadata("design:type", String)
], FileUpload.prototype, "public_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 1000, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({}, { message: 'Invalid secure URL' }),
    __metadata("design:type", String)
], FileUpload.prototype, "secure_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 1000, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({}, { message: 'Invalid CDN URL' }),
    __metadata("design:type", String)
], FileUpload.prototype, "cdn_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 1000, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({}, { message: 'Invalid thumbnail URL' }),
    __metadata("design:type", String)
], FileUpload.prototype, "thumbnail_url", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], FileUpload.prototype, "media_metadata", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], FileUpload.prototype, "processing_options", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], FileUpload.prototype, "processing_results", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], FileUpload.prototype, "parent_file_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], FileUpload.prototype, "variants", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'View count must be positive' }),
    __metadata("design:type", Number)
], FileUpload.prototype, "view_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Download count must be positive' }),
    __metadata("design:type", Number)
], FileUpload.prototype, "download_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], FileUpload.prototype, "last_accessed_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', nullable: true }),
    __metadata("design:type", Number)
], FileUpload.prototype, "last_accessed_by_user_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], FileUpload.prototype, "upload_metadata", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], FileUpload.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)('text', { array: true, default: '{}' }),
    __metadata("design:type", Array)
], FileUpload.prototype, "tags", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'jsonb', nullable: true }),
    __metadata("design:type", Object)
], FileUpload.prototype, "custom_metadata", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], FileUpload.prototype, "contains_personal_data", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'boolean', default: false }),
    __metadata("design:type", Boolean)
], FileUpload.prototype, "requires_consent", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], FileUpload.prototype, "data_classification", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], FileUpload.prototype, "retention_until", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], FileUpload.prototype, "error_message", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], FileUpload.prototype, "error_code", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'integer', default: 0 }),
    (0, class_validator_1.Min)(0, { message: 'Retry count must be positive' }),
    __metadata("design:type", Number)
], FileUpload.prototype, "retry_count", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], FileUpload.prototype, "last_retry_at", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], FileUpload.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], FileUpload.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], FileUpload.prototype, "uploaded_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], FileUpload.prototype, "processed_at", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], FileUpload.prototype, "deleted_at", void 0);
exports.FileUpload = FileUpload = __decorate([
    (0, typeorm_1.Entity)('file_uploads'),
    (0, typeorm_1.Index)(['user_id']),
    (0, typeorm_1.Index)(['file_type']),
    (0, typeorm_1.Index)(['file_context']),
    (0, typeorm_1.Index)(['status']),
    (0, typeorm_1.Index)(['storage_provider']),
    (0, typeorm_1.Index)(['is_public']),
    (0, typeorm_1.Index)(['created_at']),
    (0, typeorm_1.Index)(['mime_type'])
], FileUpload);
//# sourceMappingURL=FileUpload.js.map