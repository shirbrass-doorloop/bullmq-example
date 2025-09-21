import { Worker, Job } from 'bullmq';
import { Redis } from 'ioredis';

// Create Redis connection
const connection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  maxRetriesPerRequest: null,
});

// Define the job data interface
interface EmailJobData {
  email: string;
  subject: string;
  body: string;
  timestamp: string;
}

// Simulate sending an email
async function sendEmail(data: EmailJobData): Promise<void> {
  console.log(`📧 Sending email to: ${data.email}`);
  console.log(`   Subject: ${data.subject}`);
  console.log(`   Body: ${data.body}`);
  console.log(`   Timestamp: ${data.timestamp}`);
  
  // Simulate some processing time
  await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
  
  console.log(`✅ Email sent successfully to ${data.email}`);
}

// Create a worker
const emailWorker = new Worker(
  'email processing',
  async (job: Job<EmailJobData>) => {
    console.log(`🔄 Processing job ${job.id}...`);
    
    try {
      await sendEmail(job.data);
      return { success: true, processedAt: new Date().toISOString() };
    } catch (error) {
      console.error(`❌ Failed to process job ${job.id}:`, error);
      throw error;
    }
  },
  {
    connection,
    concurrency: parseInt(process.env.WORKER_CONCURRENCY || '3'), // Configurable concurrency
  }
);

// Event listeners
emailWorker.on('completed', (job) => {
  console.log(`🎉 Job ${job.id} completed successfully`);
});

emailWorker.on('failed', (job, err) => {
  console.error(`💥 Job ${job?.id} failed:`, err.message);
});

emailWorker.on('error', (err) => {
  console.error('❌ Worker error:', err);
});

console.log('👷 Email worker started and waiting for jobs...');

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down worker...');
  await emailWorker.close();
  await connection.quit();
  process.exit(0);
});

export { emailWorker };
