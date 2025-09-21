import { Worker, Job } from 'bullmq';
import { Redis } from 'ioredis';

// Create Redis connection
const connection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  maxRetriesPerRequest: null,
});

// Job data interfaces
interface EmailJobData {
  email: string;
  subject: string;
  body: string;
  timestamp: string;
  priority: number;
}

interface ImageJobData {
  imageUrl: string;
  type: string;
  width: number;
  height: number;
  format: string;
  timestamp: string;
}

interface DataJobData {
  exportType: string;
  format: string;
  dateRange: {
    start: string;
    end: string;
  };
  userId: number;
  timestamp: string;
}

// Simulate sending an email
async function sendEmail(data: EmailJobData): Promise<void> {
  console.log(`📧 [${process.pid}] Sending email to: ${data.email}`);
  console.log(`   Subject: ${data.subject} (Priority: ${data.priority})`);
  
  // Simulate processing time based on priority (higher priority = faster)
  const baseTime = 500;
  const priorityMultiplier = (11 - data.priority) * 100; // Lower priority = more time
  const processingTime = baseTime + priorityMultiplier + Math.random() * 1000;
  
  await new Promise(resolve => setTimeout(resolve, processingTime));
  console.log(`✅ [${process.pid}] Email sent successfully to ${data.email}`);
}

// Simulate image processing
async function processImage(data: ImageJobData): Promise<void> {
  console.log(`🖼️ [${process.pid}] Processing ${data.type} image: ${data.imageUrl}`);
  console.log(`   Dimensions: ${data.width}x${data.height}, Format: ${data.format}`);
  
  // Simulate processing time based on image size
  const pixelCount = data.width * data.height;
  const processingTime = Math.min(3000, (pixelCount / 10000) + Math.random() * 2000);
  
  await new Promise(resolve => setTimeout(resolve, processingTime));
  console.log(`✅ [${process.pid}] Image processed: ${data.imageUrl}`);
}

// Simulate data export
async function exportData(data: DataJobData): Promise<void> {
  console.log(`📊 [${process.pid}] Exporting ${data.exportType} data for user ${data.userId}`);
  console.log(`   Format: ${data.format}, Range: ${data.dateRange.start} to ${data.dateRange.end}`);
  
  // Simulate processing time based on export type
  const exportTimes = {
    user_report: 1000,
    sales_data: 2000,
    analytics: 3000,
    inventory: 1500,
    financial: 4000,
  };
  
  const baseTime = exportTimes[data.exportType as keyof typeof exportTimes] || 2000;
  const processingTime = baseTime + Math.random() * 2000;
  
  await new Promise(resolve => setTimeout(resolve, processingTime));
  console.log(`✅ [${process.pid}] Data export completed: ${data.exportType}`);
}

// Create workers for different job types
const concurrency = parseInt(process.env.WORKER_CONCURRENCY || '3');

// Email worker
const emailWorker = new Worker(
  'email processing',
  async (job: Job<EmailJobData>) => {
    console.log(`🔄 [${process.pid}] Processing email job ${job.id}...`);
    
    try {
      await sendEmail(job.data);
      return { success: true, processedAt: new Date().toISOString(), worker: process.pid };
    } catch (error) {
      console.error(`❌ [${process.pid}] Failed to process email job ${job.id}:`, error);
      throw error;
    }
  },
  {
    connection,
    concurrency,
  }
);

// Image worker
const imageWorker = new Worker(
  'image processing',
  async (job: Job<ImageJobData>) => {
    console.log(`🔄 [${process.pid}] Processing image job ${job.id}...`);
    
    try {
      await processImage(job.data);
      return { success: true, processedAt: new Date().toISOString(), worker: process.pid };
    } catch (error) {
      console.error(`❌ [${process.pid}] Failed to process image job ${job.id}:`, error);
      throw error;
    }
  },
  {
    connection,
    concurrency: Math.max(1, Math.floor(concurrency / 2)), // Lower concurrency for heavy tasks
  }
);

// Data export worker
const dataWorker = new Worker(
  'data export',
  async (job: Job<DataJobData>) => {
    console.log(`🔄 [${process.pid}] Processing data export job ${job.id}...`);
    
    try {
      await exportData(job.data);
      return { success: true, processedAt: new Date().toISOString(), worker: process.pid };
    } catch (error) {
      console.error(`❌ [${process.pid}] Failed to process data export job ${job.id}:`, error);
      throw error;
    }
  },
  {
    connection,
    concurrency: Math.max(1, Math.floor(concurrency / 3)), // Even lower concurrency for heavy tasks
  }
);

// Event listeners for all workers
const workers = [
  { worker: emailWorker, name: 'Email' },
  { worker: imageWorker, name: 'Image' },
  { worker: dataWorker, name: 'Data' },
];

workers.forEach(({ worker, name }) => {
  worker.on('completed', (job) => {
    console.log(`🎉 [${process.pid}] ${name} job ${job.id} completed successfully`);
  });

  worker.on('failed', (job, err) => {
    console.error(`💥 [${process.pid}] ${name} job ${job?.id} failed:`, err.message);
  });

  worker.on('error', (err) => {
    console.error(`❌ [${process.pid}] ${name} worker error:`, err);
  });
});

console.log(`👷 [${process.pid}] Multi-worker started with concurrency ${concurrency}`);
console.log(`📧 Email worker: ${concurrency} concurrent jobs`);
console.log(`🖼️ Image worker: ${Math.max(1, Math.floor(concurrency / 2))} concurrent jobs`);
console.log(`📊 Data worker: ${Math.max(1, Math.floor(concurrency / 3))} concurrent jobs`);

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log(`\n🛑 [${process.pid}] Shutting down workers...`);
  await Promise.all(workers.map(({ worker }) => worker.close()));
  await connection.quit();
  process.exit(0);
});

export { emailWorker, imageWorker, dataWorker };
