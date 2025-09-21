import { Queue } from 'bullmq';
import { Redis } from 'ioredis';

// Create Redis connection
const connection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  maxRetriesPerRequest: null,
});

// Create multiple queues for different job types
const emailQueue = new Queue('email processing', { connection });
const imageQueue = new Queue('image processing', { connection });
const dataQueue = new Queue('data export', { connection });

// Sample data for bulk job creation
const emailTemplates = [
  { subject: 'Welcome!', body: 'Welcome to our service!' },
  { subject: 'Newsletter', body: 'Here is your weekly newsletter...' },
  { subject: 'Password Reset', body: 'Click here to reset your password...' },
  { subject: 'Order Confirmation', body: 'Your order has been confirmed...' },
  { subject: 'Account Update', body: 'Your account information has been updated...' },
  { subject: 'Promotion Alert', body: 'Special offer just for you!' },
  { subject: 'Survey Request', body: 'Please take a moment to complete our survey...' },
  { subject: 'Event Reminder', body: 'Don\'t forget about the upcoming event...' },
];

const imageTypes = ['avatar', 'thumbnail', 'banner', 'logo', 'product'];
const dataExportTypes = ['user_report', 'sales_data', 'analytics', 'inventory', 'financial'];

// Generate random email
function generateRandomEmail(): string {
  const domains = ['example.com', 'test.org', 'demo.net', 'sample.io'];
  const names = ['alice', 'bob', 'charlie', 'diana', 'eve', 'frank', 'grace', 'henry'];
  const name = names[Math.floor(Math.random() * names.length)];
  const domain = domains[Math.floor(Math.random() * domains.length)];
  return `${name}${Math.floor(Math.random() * 1000)}@${domain}`;
}

// Add bulk email jobs
async function addBulkEmailJobs(count: number) {
  console.log(`📧 Adding ${count} email jobs...`);
  const jobs = [];
  
  for (let i = 0; i < count; i++) {
    const template = emailTemplates[Math.floor(Math.random() * emailTemplates.length)];
    jobs.push({
      name: 'send email',
      data: {
        email: generateRandomEmail(),
        subject: template.subject,
        body: template.body,
        timestamp: new Date().toISOString(),
        priority: Math.floor(Math.random() * 10) + 1,
      },
      opts: {
        priority: Math.floor(Math.random() * 10) + 1,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      },
    });
  }

  await emailQueue.addBulk(jobs);
  console.log(`✅ Added ${count} email jobs to queue`);
}

// Add bulk image processing jobs
async function addBulkImageJobs(count: number) {
  console.log(`🖼️ Adding ${count} image processing jobs...`);
  const jobs = [];
  
  for (let i = 0; i < count; i++) {
    const imageType = imageTypes[Math.floor(Math.random() * imageTypes.length)];
    jobs.push({
      name: 'process image',
      data: {
        imageUrl: `https://example.com/images/${imageType}_${i}.jpg`,
        type: imageType,
        width: Math.floor(Math.random() * 1000) + 100,
        height: Math.floor(Math.random() * 1000) + 100,
        format: Math.random() > 0.5 ? 'webp' : 'jpg',
        timestamp: new Date().toISOString(),
      },
      opts: {
        priority: Math.floor(Math.random() * 5) + 1,
        attempts: 2,
      },
    });
  }

  await imageQueue.addBulk(jobs);
  console.log(`✅ Added ${count} image processing jobs to queue`);
}

// Add bulk data export jobs
async function addBulkDataJobs(count: number) {
  console.log(`📊 Adding ${count} data export jobs...`);
  const jobs = [];
  
  for (let i = 0; i < count; i++) {
    const exportType = dataExportTypes[Math.floor(Math.random() * dataExportTypes.length)];
    jobs.push({
      name: 'export data',
      data: {
        exportType,
        format: Math.random() > 0.5 ? 'csv' : 'json',
        dateRange: {
          start: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
          end: new Date().toISOString(),
        },
        userId: Math.floor(Math.random() * 10000),
        timestamp: new Date().toISOString(),
      },
      opts: {
        priority: Math.floor(Math.random() * 3) + 1,
        attempts: 3,
        delay: Math.random() * 5000, // Random delay up to 5 seconds
      },
    });
  }

  await dataQueue.addBulk(jobs);
  console.log(`✅ Added ${count} data export jobs to queue`);
}

// Main bulk producer function
async function runBulkProducer() {
  try {
    console.log('🚀 Starting bulk job producer...');
    console.log('📈 This will create high-volume jobs for scale testing');
    
    const emailCount = parseInt(process.env.EMAIL_JOBS || '100');
    const imageCount = parseInt(process.env.IMAGE_JOBS || '50');
    const dataCount = parseInt(process.env.DATA_JOBS || '25');
    
    console.log(`📊 Job counts: ${emailCount} emails, ${imageCount} images, ${dataCount} data exports`);
    
    // Add jobs in parallel for faster bulk creation
    await Promise.all([
      addBulkEmailJobs(emailCount),
      addBulkImageJobs(imageCount),
      addBulkDataJobs(dataCount),
    ]);
    
    console.log('🎉 All bulk jobs have been added to queues!');
    console.log('🔍 Check BullMQ Board dashboard at http://localhost:3000');
    
  } catch (error) {
    console.error('❌ Error in bulk producer:', error);
  }
}

// Run if this file is executed directly
if (require.main === module) {
  runBulkProducer().then(() => {
    console.log('Bulk producer finished');
    process.exit(0);
  });
}

export { runBulkProducer, emailQueue, imageQueue, dataQueue };
