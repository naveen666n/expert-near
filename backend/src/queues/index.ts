/**
 * Expert Near - Premium Queue System
 * Advanced background job processing with Bull queues for scalable operations
 */

import Queue from 'bull';
import { queueRedis } from '@/config/redis';
import { logger } from '@/utils/logger';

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
export const emailQueue = new Queue('email notifications', queueOptions);

/**
 * SMS Queue - Handle SMS notifications
 */
export const smsQueue = new Queue('sms notifications', queueOptions);

/**
 * Push Notification Queue - Handle push notifications
 */
export const pushQueue = new Queue('push notifications', queueOptions);

/**
 * Analytics Queue - Process analytics events
 */
export const analyticsQueue = new Queue('analytics processing', queueOptions);

/**
 * File Processing Queue - Handle file uploads and processing
 */
export const fileQueue = new Queue('file processing', queueOptions);

/**
 * Search Index Queue - Update search indexes
 */
export const searchQueue = new Queue('search indexing', queueOptions);

/**
 * Payment Processing Queue - Handle payment operations
 */
export const paymentQueue = new Queue('payment processing', queueOptions);

/**
 * Booking Management Queue - Handle booking operations
 */
export const bookingQueue = new Queue('booking management', queueOptions);

/**
 * Expert Verification Queue - Handle expert profile verification
 */
export const expertVerificationQueue = new Queue('expert verification', queueOptions);

/**
 * Cleanup Queue - Database cleanup and maintenance
 */
export const cleanupQueue = new Queue('system cleanup', queueOptions);

// === JOB TYPE DEFINITIONS ===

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
    resize?: { width: number; height: number };
    compress?: { quality: number };
    watermark?: { text: string; position: string };
    scan?: boolean; // Virus scan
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

// === QUEUE PROCESSORS ===

/**
 * Email Queue Processors
 */
emailQueue.process('welcome_email', async (job) => {
  const { to, data } = job.data as EmailJobData;
  logger.info(`Processing welcome email for: ${to}`);
  
  // Implementation will be added when we create email service
  // await emailService.sendWelcomeEmail(to, data);
  
  return { success: true, emailSent: to };
});

emailQueue.process('verification_email', async (job) => {
  const { to, data } = job.data as EmailJobData;
  logger.info(`Processing verification email for: ${to}`);
  
  // Implementation will be added when we create email service
  // await emailService.sendVerificationEmail(to, data);
  
  return { success: true, emailSent: to };
});

emailQueue.process('booking_confirmation', async (job) => {
  const { to, data } = job.data as EmailJobData;
  logger.info(`Processing booking confirmation email for: ${to}`);
  
  // Implementation will be added when we create email service
  // await emailService.sendBookingConfirmation(to, data);
  
  return { success: true, emailSent: to };
});

/**
 * Analytics Queue Processors
 */
analyticsQueue.process('track_event', async (job) => {
  const eventData = job.data as AnalyticsJobData;
  logger.info(`Processing analytics event: ${eventData.event}`);
  
  // Implementation will be added when we integrate Elasticsearch
  // await analyticsService.trackEvent(eventData);
  
  return { success: true, eventTracked: eventData.event };
});

/**
 * File Processing Queue Processors
 */
fileQueue.process('process_image', async (job) => {
  const fileData = job.data as FileJobData;
  logger.info(`Processing image file: ${fileData.fileId}`);
  
  // Implementation will be added when we create file service
  // await fileService.processImage(fileData);
  
  return { success: true, fileProcessed: fileData.fileId };
});

/**
 * Search Index Queue Processors
 */
searchQueue.process('index_service', async (job) => {
  const searchData = job.data as SearchJobData;
  logger.info(`Indexing service: ${searchData.entityId}`);
  
  // Implementation will be added when we integrate Elasticsearch
  // await searchService.indexService(searchData);
  
  return { success: true, indexed: searchData.entityId };
});

searchQueue.process('index_expert', async (job) => {
  const searchData = job.data as SearchJobData;
  logger.info(`Indexing expert: ${searchData.entityId}`);
  
  // Implementation will be added when we integrate Elasticsearch
  // await searchService.indexExpert(searchData);
  
  return { success: true, indexed: searchData.entityId };
});

/**
 * Booking Queue Processors
 */
bookingQueue.process('booking_reminder', async (job) => {
  const bookingData = job.data as BookingJobData;
  logger.info(`Processing booking reminder: ${bookingData.bookingId}`);
  
  // Implementation will be added when we create booking service
  // await bookingService.sendReminder(bookingData);
  
  return { success: true, reminderSent: bookingData.bookingId };
});

bookingQueue.process('booking_follow_up', async (job) => {
  const bookingData = job.data as BookingJobData;
  logger.info(`Processing booking follow-up: ${bookingData.bookingId}`);
  
  // Implementation will be added when we create booking service
  // await bookingService.sendFollowUp(bookingData);
  
  return { success: true, followUpSent: bookingData.bookingId };
});

/**
 * Cleanup Queue Processors
 */
cleanupQueue.process('cleanup_expired_sessions', async (job) => {
  const cleanupData = job.data as CleanupJobData;
  logger.info('Processing expired sessions cleanup');
  
  // Implementation will be added when we create cleanup service
  // await cleanupService.removeExpiredSessions(cleanupData);
  
  return { success: true, operation: 'expired_sessions_cleaned' };
});

// === QUEUE MANAGEMENT FUNCTIONS ===

/**
 * Add job to email queue
 */
export const addEmailJob = async (
  type: string, 
  data: EmailJobData, 
  options: any = {}
): Promise<void> => {
  try {
    const priority = data.priority || 'normal';
    const delay = options.delay || 0;
    
    await emailQueue.add(type, data, {
      priority: priority === 'critical' ? 1 : priority === 'high' ? 2 : priority === 'normal' ? 3 : 4,
      delay,
      ...options
    });
    
    logger.debug(`Email job added: ${type} for ${data.to}`);
  } catch (error) {
    logger.error(`Failed to add email job ${type}:`, error);
    throw error;
  }
};

/**
 * Add job to analytics queue
 */
export const addAnalyticsJob = async (
  data: AnalyticsJobData, 
  options: any = {}
): Promise<void> => {
  try {
    await analyticsQueue.add('track_event', data, {
      priority: 5, // Low priority for analytics
      ...options
    });
    
    logger.debug(`Analytics job added: ${data.event}`);
  } catch (error) {
    logger.error(`Failed to add analytics job:`, error);
    // Don't throw error for analytics to avoid blocking main operations
  }
};

/**
 * Add job to file processing queue
 */
export const addFileJob = async (
  type: string,
  data: FileJobData, 
  options: any = {}
): Promise<void> => {
  try {
    await fileQueue.add(type, data, {
      priority: 3,
      ...options
    });
    
    logger.debug(`File processing job added: ${type} for ${data.fileId}`);
  } catch (error) {
    logger.error(`Failed to add file processing job ${type}:`, error);
    throw error;
  }
};

/**
 * Add job to search index queue
 */
export const addSearchJob = async (
  type: string,
  data: SearchJobData, 
  options: any = {}
): Promise<void> => {
  try {
    await searchQueue.add(type, data, {
      priority: 4,
      ...options
    });
    
    logger.debug(`Search indexing job added: ${type} for ${data.entityType}:${data.entityId}`);
  } catch (error) {
    logger.error(`Failed to add search indexing job ${type}:`, error);
    // Don't throw error for search indexing to avoid blocking main operations
  }
};

/**
 * Add job to booking queue
 */
export const addBookingJob = async (
  type: string,
  data: BookingJobData, 
  options: any = {}
): Promise<void> => {
  try {
    await bookingQueue.add(type, data, {
      priority: 2, // High priority for booking operations
      ...options
    });
    
    logger.debug(`Booking job added: ${type} for booking ${data.bookingId}`);
  } catch (error) {
    logger.error(`Failed to add booking job ${type}:`, error);
    throw error;
  }
};

/**
 * Schedule recurring cleanup jobs
 */
export const scheduleCleanupJobs = async (): Promise<void> => {
  try {
    // Clean expired sessions every hour
    await cleanupQueue.add('cleanup_expired_sessions', 
      { operation: 'expired_sessions' }, 
      { 
        repeat: { cron: '0 * * * *' },
        removeOnComplete: 5,
        removeOnFail: 5
      }
    );
    
    // Clean old files every day at 2 AM
    await cleanupQueue.add('cleanup_old_files', 
      { operation: 'old_files', olderThan: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, 
      { 
        repeat: { cron: '0 2 * * *' },
        removeOnComplete: 5,
        removeOnFail: 5
      }
    );
    
    // Clean logs every week
    await cleanupQueue.add('cleanup_logs', 
      { operation: 'logs', olderThan: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }, 
      { 
        repeat: { cron: '0 3 * * 0' },
        removeOnComplete: 5,
        removeOnFail: 5
      }
    );
    
    logger.info('✅ Recurring cleanup jobs scheduled');
  } catch (error) {
    logger.error('Failed to schedule cleanup jobs:', error);
  }
};

/**
 * Get queue statistics
 */
export const getQueueStats = async (): Promise<Record<string, any>> => {
  try {
    const queues = [
      { name: 'email', queue: emailQueue },
      { name: 'sms', queue: smsQueue },
      { name: 'push', queue: pushQueue },
      { name: 'analytics', queue: analyticsQueue },
      { name: 'file', queue: fileQueue },
      { name: 'search', queue: searchQueue },
      { name: 'payment', queue: paymentQueue },
      { name: 'booking', queue: bookingQueue },
      { name: 'verification', queue: expertVerificationQueue },
      { name: 'cleanup', queue: cleanupQueue }
    ];
    
    const stats: Record<string, any> = {};
    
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
  } catch (error) {
    logger.error('Failed to get queue statistics:', error);
    return {};
  }
};

/**
 * Initialize all queues
 */
export const initializeQueues = async (): Promise<void> => {
  try {
    logger.info('🔄 Initializing premium queue system...');
    
    // Set up error handlers for all queues
    const queues = [
      emailQueue, smsQueue, pushQueue, analyticsQueue, fileQueue,
      searchQueue, paymentQueue, bookingQueue, expertVerificationQueue, cleanupQueue
    ];
    
    queues.forEach((queue) => {
      queue.on('error', (error) => {
        logger.error(`Queue ${queue.name} error:`, error);
      });
      
      queue.on('waiting', (jobId) => {
        logger.debug(`Job ${jobId} is waiting in queue ${queue.name}`);
      });
      
      queue.on('active', (job) => {
        logger.debug(`Job ${job.id} started in queue ${queue.name}`);
      });
      
      queue.on('completed', (job, result) => {
        logger.debug(`Job ${job.id} completed in queue ${queue.name}`);
      });
      
      queue.on('failed', (job, error) => {
        logger.warn(`Job ${job.id} failed in queue ${queue.name}:`, error.message);
      });
    });
    
    // Schedule recurring jobs
    await scheduleCleanupJobs();
    
    logger.info('✅ Premium queue system initialized successfully');
    logger.info(`📋 ${queues.length} queues configured and ready`);
    
  } catch (error) {
    logger.error('❌ Failed to initialize queue system:', error);
    throw error;
  }
};

/**
 * Close all queues gracefully
 */
export const closeQueues = async (): Promise<void> => {
  try {
    const queues = [
      emailQueue, smsQueue, pushQueue, analyticsQueue, fileQueue,
      searchQueue, paymentQueue, bookingQueue, expertVerificationQueue, cleanupQueue
    ];
    
    await Promise.all(queues.map(queue => queue.close()));
    logger.info('✅ All queues closed gracefully');
  } catch (error) {
    logger.error('❌ Error closing queues:', error);
    throw error;
  }
};