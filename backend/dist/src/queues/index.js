"use strict";
/**
 * Expert Near - Premium Queue System
 * Advanced background job processing with Bull queues for scalable operations
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.closeQueues = exports.initializeQueues = exports.getQueueStats = exports.scheduleCleanupJobs = exports.addBookingJob = exports.addSearchJob = exports.addFileJob = exports.addAnalyticsJob = exports.addEmailJob = exports.cleanupQueue = exports.expertVerificationQueue = exports.bookingQueue = exports.paymentQueue = exports.searchQueue = exports.fileQueue = exports.analyticsQueue = exports.pushQueue = exports.smsQueue = exports.emailQueue = void 0;
const bull_1 = __importDefault(require("bull"));
const logger_1 = require("@/utils/logger");
// Queue Configuration
const queueOptions = {
    redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
        password: process.env.REDIS_PASSWORD || undefined,
        db: parseInt(process.env.REDIS_QUEUE_DB || '2', 10)
    },
    defaultJobOptions: {
        removeOnComplete: parseInt(process.env.QUEUE_COMPLETED_JOBS_KEEP || '100', 10),
        removeOnFail: parseInt(process.env.QUEUE_FAILED_JOBS_KEEP || '50', 10),
        attempts: parseInt(process.env.QUEUE_MAX_ATTEMPTS || '3', 10),
        backoff: {
            type: 'exponential',
            delay: 2000
        }
    }
};
// === PREMIUM QUEUES DEFINITION ===
/**
 * Email Queue - Handle all email communications
 */
exports.emailQueue = new bull_1.default('email notifications', queueOptions);
/**
 * SMS Queue - Handle SMS notifications
 */
exports.smsQueue = new bull_1.default('sms notifications', queueOptions);
/**
 * Push Notification Queue - Handle push notifications
 */
exports.pushQueue = new bull_1.default('push notifications', queueOptions);
/**
 * Analytics Queue - Process analytics events
 */
exports.analyticsQueue = new bull_1.default('analytics processing', queueOptions);
/**
 * File Processing Queue - Handle file uploads and processing
 */
exports.fileQueue = new bull_1.default('file processing', queueOptions);
/**
 * Search Index Queue - Update search indexes
 */
exports.searchQueue = new bull_1.default('search indexing', queueOptions);
/**
 * Payment Processing Queue - Handle payment operations
 */
exports.paymentQueue = new bull_1.default('payment processing', queueOptions);
/**
 * Booking Management Queue - Handle booking operations
 */
exports.bookingQueue = new bull_1.default('booking management', queueOptions);
/**
 * Expert Verification Queue - Handle expert profile verification
 */
exports.expertVerificationQueue = new bull_1.default('expert verification', queueOptions);
/**
 * Cleanup Queue - Database cleanup and maintenance
 */
exports.cleanupQueue = new bull_1.default('system cleanup', queueOptions);
// === QUEUE PROCESSORS ===
/**
 * Email Queue Processors
 */
exports.emailQueue.process('welcome_email', async (job) => {
    const { to, data } = job.data;
    logger_1.logger.info(`Processing welcome email for: ${to}`);
    // Implementation will be added when we create email service
    // await emailService.sendWelcomeEmail(to, data);
    return { success: true, emailSent: to };
});
exports.emailQueue.process('verification_email', async (job) => {
    const { to, data } = job.data;
    logger_1.logger.info(`Processing verification email for: ${to}`);
    // Implementation will be added when we create email service
    // await emailService.sendVerificationEmail(to, data);
    return { success: true, emailSent: to };
});
exports.emailQueue.process('booking_confirmation', async (job) => {
    const { to, data } = job.data;
    logger_1.logger.info(`Processing booking confirmation email for: ${to}`);
    // Implementation will be added when we create email service
    // await emailService.sendBookingConfirmation(to, data);
    return { success: true, emailSent: to };
});
/**
 * Analytics Queue Processors
 */
exports.analyticsQueue.process('track_event', async (job) => {
    const eventData = job.data;
    logger_1.logger.info(`Processing analytics event: ${eventData.event}`);
    // Implementation will be added when we integrate Elasticsearch
    // await analyticsService.trackEvent(eventData);
    return { success: true, eventTracked: eventData.event };
});
/**
 * File Processing Queue Processors
 */
exports.fileQueue.process('process_image', async (job) => {
    const fileData = job.data;
    logger_1.logger.info(`Processing image file: ${fileData.fileId}`);
    // Implementation will be added when we create file service
    // await fileService.processImage(fileData);
    return { success: true, fileProcessed: fileData.fileId };
});
/**
 * Search Index Queue Processors
 */
exports.searchQueue.process('index_service', async (job) => {
    const searchData = job.data;
    logger_1.logger.info(`Indexing service: ${searchData.entityId}`);
    // Implementation will be added when we integrate Elasticsearch
    // await searchService.indexService(searchData);
    return { success: true, indexed: searchData.entityId };
});
exports.searchQueue.process('index_expert', async (job) => {
    const searchData = job.data;
    logger_1.logger.info(`Indexing expert: ${searchData.entityId}`);
    // Implementation will be added when we integrate Elasticsearch
    // await searchService.indexExpert(searchData);
    return { success: true, indexed: searchData.entityId };
});
/**
 * Booking Queue Processors
 */
exports.bookingQueue.process('booking_reminder', async (job) => {
    const bookingData = job.data;
    logger_1.logger.info(`Processing booking reminder: ${bookingData.bookingId}`);
    // Implementation will be added when we create booking service
    // await bookingService.sendReminder(bookingData);
    return { success: true, reminderSent: bookingData.bookingId };
});
exports.bookingQueue.process('booking_follow_up', async (job) => {
    const bookingData = job.data;
    logger_1.logger.info(`Processing booking follow-up: ${bookingData.bookingId}`);
    // Implementation will be added when we create booking service
    // await bookingService.sendFollowUp(bookingData);
    return { success: true, followUpSent: bookingData.bookingId };
});
/**
 * Cleanup Queue Processors
 */
exports.cleanupQueue.process('cleanup_expired_sessions', async (job) => {
    const cleanupData = job.data;
    logger_1.logger.info('Processing expired sessions cleanup');
    // Implementation will be added when we create cleanup service
    // await cleanupService.removeExpiredSessions(cleanupData);
    return { success: true, operation: 'expired_sessions_cleaned' };
});
// === QUEUE MANAGEMENT FUNCTIONS ===
/**
 * Add job to email queue
 */
const addEmailJob = async (type, data, options = {}) => {
    try {
        const priority = data.priority || 'normal';
        const delay = options.delay || 0;
        await exports.emailQueue.add(type, data, {
            priority: priority === 'critical' ? 1 : priority === 'high' ? 2 : priority === 'normal' ? 3 : 4,
            delay,
            ...options
        });
        logger_1.logger.debug(`Email job added: ${type} for ${data.to}`);
    }
    catch (error) {
        logger_1.logger.error(`Failed to add email job ${type}:`, error);
        throw error;
    }
};
exports.addEmailJob = addEmailJob;
/**
 * Add job to analytics queue
 */
const addAnalyticsJob = async (data, options = {}) => {
    try {
        await exports.analyticsQueue.add('track_event', data, {
            priority: 5, // Low priority for analytics
            ...options
        });
        logger_1.logger.debug(`Analytics job added: ${data.event}`);
    }
    catch (error) {
        logger_1.logger.error(`Failed to add analytics job:`, error);
        // Don't throw error for analytics to avoid blocking main operations
    }
};
exports.addAnalyticsJob = addAnalyticsJob;
/**
 * Add job to file processing queue
 */
const addFileJob = async (type, data, options = {}) => {
    try {
        await exports.fileQueue.add(type, data, {
            priority: 3,
            ...options
        });
        logger_1.logger.debug(`File processing job added: ${type} for ${data.fileId}`);
    }
    catch (error) {
        logger_1.logger.error(`Failed to add file processing job ${type}:`, error);
        throw error;
    }
};
exports.addFileJob = addFileJob;
/**
 * Add job to search index queue
 */
const addSearchJob = async (type, data, options = {}) => {
    try {
        await exports.searchQueue.add(type, data, {
            priority: 4,
            ...options
        });
        logger_1.logger.debug(`Search indexing job added: ${type} for ${data.entityType}:${data.entityId}`);
    }
    catch (error) {
        logger_1.logger.error(`Failed to add search indexing job ${type}:`, error);
        // Don't throw error for search indexing to avoid blocking main operations
    }
};
exports.addSearchJob = addSearchJob;
/**
 * Add job to booking queue
 */
const addBookingJob = async (type, data, options = {}) => {
    try {
        await exports.bookingQueue.add(type, data, {
            priority: 2, // High priority for booking operations
            ...options
        });
        logger_1.logger.debug(`Booking job added: ${type} for booking ${data.bookingId}`);
    }
    catch (error) {
        logger_1.logger.error(`Failed to add booking job ${type}:`, error);
        throw error;
    }
};
exports.addBookingJob = addBookingJob;
/**
 * Schedule recurring cleanup jobs
 */
const scheduleCleanupJobs = async () => {
    try {
        // Clean expired sessions every hour
        await exports.cleanupQueue.add('cleanup_expired_sessions', { operation: 'expired_sessions' }, {
            repeat: { cron: '0 * * * *' },
            removeOnComplete: 5,
            removeOnFail: 5
        });
        // Clean old files every day at 2 AM
        await exports.cleanupQueue.add('cleanup_old_files', { operation: 'old_files', olderThan: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, {
            repeat: { cron: '0 2 * * *' },
            removeOnComplete: 5,
            removeOnFail: 5
        });
        // Clean logs every week
        await exports.cleanupQueue.add('cleanup_logs', { operation: 'logs', olderThan: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, {
            repeat: { cron: '0 3 * * 0' },
            removeOnComplete: 5,
            removeOnFail: 5
        });
        logger_1.logger.info('✅ Recurring cleanup jobs scheduled');
    }
    catch (error) {
        logger_1.logger.error('Failed to schedule cleanup jobs:', error);
    }
};
exports.scheduleCleanupJobs = scheduleCleanupJobs;
/**
 * Get queue statistics
 */
const getQueueStats = async () => {
    try {
        const queues = [
            { name: 'email', queue: exports.emailQueue },
            { name: 'sms', queue: exports.smsQueue },
            { name: 'push', queue: exports.pushQueue },
            { name: 'analytics', queue: exports.analyticsQueue },
            { name: 'file', queue: exports.fileQueue },
            { name: 'search', queue: exports.searchQueue },
            { name: 'payment', queue: exports.paymentQueue },
            { name: 'booking', queue: exports.bookingQueue },
            { name: 'verification', queue: exports.expertVerificationQueue },
            { name: 'cleanup', queue: exports.cleanupQueue }
        ];
        const stats = {};
        for (const { name, queue } of queues) {
            const [waiting, active, completed, failed, delayed] = await Promise.all([
                queue.getWaiting(),
                queue.getActive(),
                queue.getCompleted(),
                queue.getFailed(),
                queue.getDelayed()
            ]);
            stats[name] = {
                waiting: waiting.length,
                active: active.length,
                completed: completed.length,
                failed: failed.length,
                delayed: delayed.length,
                total: waiting.length + active.length + completed.length + failed.length + delayed.length
            };
        }
        return stats;
    }
    catch (error) {
        logger_1.logger.error('Failed to get queue statistics:', error);
        return {};
    }
};
exports.getQueueStats = getQueueStats;
/**
 * Initialize all queues
 */
const initializeQueues = async () => {
    try {
        logger_1.logger.info('🔄 Initializing premium queue system...');
        // Set up error handlers for all queues
        const queues = [
            exports.emailQueue, exports.smsQueue, exports.pushQueue, exports.analyticsQueue, exports.fileQueue,
            exports.searchQueue, exports.paymentQueue, exports.bookingQueue, exports.expertVerificationQueue, exports.cleanupQueue
        ];
        queues.forEach((queue) => {
            queue.on('error', (error) => {
                logger_1.logger.error(`Queue ${queue.name} error:`, error);
            });
            queue.on('waiting', (jobId) => {
                logger_1.logger.debug(`Job ${jobId} is waiting in queue ${queue.name}`);
            });
            queue.on('active', (job) => {
                logger_1.logger.debug(`Job ${job.id} started in queue ${queue.name}`);
            });
            queue.on('completed', (job, result) => {
                logger_1.logger.debug(`Job ${job.id} completed in queue ${queue.name}`);
            });
            queue.on('failed', (job, error) => {
                logger_1.logger.warn(`Job ${job.id} failed in queue ${queue.name}:`, error.message);
            });
        });
        // Schedule recurring jobs
        await (0, exports.scheduleCleanupJobs)();
        logger_1.logger.info('✅ Premium queue system initialized successfully');
        logger_1.logger.info(`📋 ${queues.length} queues configured and ready`);
    }
    catch (error) {
        logger_1.logger.error('❌ Failed to initialize queue system:', error);
        throw error;
    }
};
exports.initializeQueues = initializeQueues;
/**
 * Close all queues gracefully
 */
const closeQueues = async () => {
    try {
        const queues = [
            exports.emailQueue, exports.smsQueue, exports.pushQueue, exports.analyticsQueue, exports.fileQueue,
            exports.searchQueue, exports.paymentQueue, exports.bookingQueue, exports.expertVerificationQueue, exports.cleanupQueue
        ];
        await Promise.all(queues.map(queue => queue.close()));
        logger_1.logger.info('✅ All queues closed gracefully');
    }
    catch (error) {
        logger_1.logger.error('❌ Error closing queues:', error);
        throw error;
    }
};
exports.closeQueues = closeQueues;
//# sourceMappingURL=index.js.map