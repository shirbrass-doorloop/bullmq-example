import { Queue } from 'bullmq';
import { Redis } from 'ioredis';

// Create Redis connection
const connection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  maxRetriesPerRequest: null,
});

// Create a queue
const emailQueue = new Queue('email processing', { connection });

export async function addEmailJob(email: string, subject: string, body: string) {
  const job = await emailQueue.add('send email', {
    email,
    subject,
    body,
    timestamp: new Date().toISOString(),
  });

  console.log(`✅ Job added with ID: ${job.id}`);
  return job;
}

// Example usage
async function runProducer() {
  try {
    console.log('🚀 Starting email job producer...');
    
    // Add some sample jobs
    await addEmailJob('user@example.com', 'Welcome!', 'Welcome to our service!');
    await addEmailJob('admin@example.com', 'Daily Report', 'Here is your daily report...');
    await addEmailJob('support@example.com', 'New Ticket', 'A new support ticket has been created.');
    
    console.log('📧 All email jobs have been added to the queue');
  } catch (error) {
    console.error('❌ Error in producer:', error);
  }
}

// Run if this file is executed directly
if (require.main === module) {
  runProducer().then(() => {
    console.log('Producer finished');
    process.exit(0);
  });
}

export { emailQueue };
