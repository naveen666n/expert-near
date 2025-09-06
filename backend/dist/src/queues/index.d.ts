/**
 * Expert Near - Premium Queue System
 * Advanced background job processing with Bull queues for scalable operations
 */
import Queue from 'bull';
/**
 * Email Queue - Handle all email communications
 */
export declare const emailQueue: Queue.Queue<any>;
/**
 * SMS Queue - Handle SMS notifications
 */
export declare const smsQueue: Queue.Queue<any>;
/**
 * Push Notification Queue - Handle push notifications
 */
export declare const pushQueue: Queue.Queue<any>;
/**
 * Analytics Queue - Process analytics events
 */
export declare const analyticsQueue: Queue.Queue<any>;
/**
 * File Processing Queue - Handle file uploads and processing
 */
export declare const fileQueue: Queue.Queue<any>;
/**
 * Search Index Queue - Update search indexes
 */
export declare const searchQueue: Queue.Queue<any>;
/**
 * Payment Processing Queue - Handle payment operations
 */
export declare const paymentQueue: Queue.Queue<any>;
/**
 * Booking Management Queue - Handle booking operations
 */
export declare const bookingQueue: Queue.Queue<any>;
/**
 * Expert Verification Queue - Handle expert profile verification
 */
export declare const expertVerificationQueue: Queue.Queue<any>;
/**
 * Cleanup Queue - Database cleanup and maintenance
 */
export declare const cleanupQueue: Queue.Queue<any>;
export interface EmailJobData {
    to: string | string[];
    subject: string;
    template: string;
    data: Record<string, any>;
    priority?: 'low' | 'normal' | 'high' | 'critical';
}
export interface SMSJobData {
    phone: string;
    message: string;
    template?: string;
    data?: Record<string, any>;
}
export interface PushJobData {
    userId: number;
    title: string;
    body: string;
    data?: Record<string, any>;
    badge?: number;
}
export interface AnalyticsJobData {
    event: string;
    userId?: number;
    sessionId?: string;
    properties: Record<string, any>;
    timestamp: Date;
}
export interface FileJobData {
    fileId: string;
    userId: number;
    type: 'image' | 'document' | 'video' | 'audio';
    operations: {
        resize?: {
            width: number;
            height: number;
        };
        compress?: {
            quality: number;
        };
        watermark?: {
            text: string;
            position: string;
        };
        scan?: boolean;
    };
}
export interface SearchJobData {
    operation: 'index' | 'update' | 'delete';
    entityType: 'service' | 'expert' | 'review' | 'booking';
    entityId: number;
    data?: Record<string, any>;
}
export interface PaymentJobData {
    bookingId: number;
    userId: number;
    amount: number;
    operation: 'charge' | 'refund' | 'transfer' | 'dispute';
    metadata?: Record<string, any>;
}
export interface BookingJobData {
    bookingId: number;
    operation: 'confirm' | 'cancel' | 'complete' | 'reminder' | 'follow_up';
    data?: Record<string, any>;
}
export interface ExpertVerificationJobData {
    expertId: number;
    documents: string[];
    verificationType: 'identity' | 'credentials' | 'background';
}
export interface CleanupJobData {
    operation: 'expired_sessions' | 'old_files' | 'temp_data' | 'logs';
    olderThan?: Date;
}
/**
 * Add job to email queue
 */
export declare const addEmailJob: (type: string, data: EmailJobData, options?: any) => Promise<void>;
/**
 * Add job to analytics queue
 */
export declare const addAnalyticsJob: (data: AnalyticsJobData, options?: any) => Promise<void>;
/**
 * Add job to file processing queue
 */
export declare const addFileJob: (type: string, data: FileJobData, options?: any) => Promise<void>;
/**
 * Add job to search index queue
 */
export declare const addSearchJob: (type: string, data: SearchJobData, options?: any) => Promise<void>;
/**
 * Add job to booking queue
 */
export declare const addBookingJob: (type: string, data: BookingJobData, options?: any) => Promise<void>;
/**
 * Schedule recurring cleanup jobs
 */
export declare const scheduleCleanupJobs: () => Promise<void>;
/**
 * Get queue statistics
 */
export declare const getQueueStats: () => Promise<Record<string, any>>;
/**
 * Initialize all queues
 */
export declare const initializeQueues: () => Promise<void>;
/**
 * Close all queues gracefully
 */
export declare const closeQueues: () => Promise<void>;
