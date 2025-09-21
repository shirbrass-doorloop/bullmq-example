import { Queue } from 'bullmq';
import { Redis } from 'ioredis';

// Create Redis connection
const connection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  maxRetriesPerRequest: null,
});

// Create queue instances for monitoring
const emailQueue = new Queue('email processing', { connection });
const imageQueue = new Queue('image processing', { connection });
const dataQueue = new Queue('data export', { connection });

interface QueueStats {
  name: string;
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
}

async function getQueueStats(queue: Queue, name: string): Promise<QueueStats> {
  const [waiting, active, completed, failed, delayed] = await Promise.all([
    queue.getWaiting(),
    queue.getActive(),
    queue.getCompleted(),
    queue.getFailed(),
    queue.getDelayed(),
  ]);

  return {
    name,
    waiting: waiting.length,
    active: active.length,
    completed: completed.length,
    failed: failed.length,
    delayed: delayed.length,
  };
}

async function displayStats() {
  try {
    console.clear();
    console.log('📊 BullMQ Queue Statistics');
    console.log('=' .repeat(80));
    console.log(`🕐 ${new Date().toLocaleString()}`);
    console.log('');

    const queues = [
      { queue: emailQueue, name: '📧 Email Processing' },
      { queue: imageQueue, name: '🖼️  Image Processing' },
      { queue: dataQueue, name: '📊 Data Export' },
    ];

    const allStats = await Promise.all(
      queues.map(({ queue, name }) => getQueueStats(queue, name))
    );

    // Display individual queue stats
    allStats.forEach(stats => {
      console.log(`${stats.name}:`);
      console.log(`  ⏳ Waiting: ${stats.waiting.toString().padStart(6)}`);
      console.log(`  🔄 Active:  ${stats.active.toString().padStart(6)}`);
      console.log(`  ✅ Done:    ${stats.completed.toString().padStart(6)}`);
      console.log(`  ❌ Failed:  ${stats.failed.toString().padStart(6)}`);
      console.log(`  ⏰ Delayed: ${stats.delayed.toString().padStart(6)}`);
      console.log('');
    });

    // Display totals
    const totals = allStats.reduce(
      (acc, stats) => ({
        waiting: acc.waiting + stats.waiting,
        active: acc.active + stats.active,
        completed: acc.completed + stats.completed,
        failed: acc.failed + stats.failed,
        delayed: acc.delayed + stats.delayed,
      }),
      { waiting: 0, active: 0, completed: 0, failed: 0, delayed: 0 }
    );

    console.log('🔢 TOTALS:');
    console.log(`  ⏳ Waiting: ${totals.waiting.toString().padStart(6)}`);
    console.log(`  🔄 Active:  ${totals.active.toString().padStart(6)}`);
    console.log(`  ✅ Done:    ${totals.completed.toString().padStart(6)}`);
    console.log(`  ❌ Failed:  ${totals.failed.toString().padStart(6)}`);
    console.log(`  ⏰ Delayed: ${totals.delayed.toString().padStart(6)}`);
    console.log('');

    // Calculate throughput
    const totalProcessed = totals.completed + totals.failed;
    console.log(`📈 Total Processed: ${totalProcessed}`);
    console.log(`🎯 Success Rate: ${totalProcessed > 0 ? ((totals.completed / totalProcessed) * 100).toFixed(1) : 0}%`);
    console.log('');
    console.log('🔍 View detailed dashboard at: http://localhost:3000');
    console.log('💡 Press Ctrl+C to stop monitoring');

  } catch (error) {
    console.error('❌ Error fetching queue stats:', error);
  }
}

async function startMonitoring() {
  console.log('🚀 Starting BullMQ monitoring...');
  console.log('📊 Refreshing every 2 seconds');
  console.log('');

  // Display stats immediately
  await displayStats();

  // Set up interval to refresh stats
  const interval = setInterval(displayStats, 2000);

  // Graceful shutdown
  process.on('SIGINT', async () => {
    console.log('\n🛑 Stopping monitor...');
    clearInterval(interval);
    await connection.quit();
    process.exit(0);
  });
}

// Run if this file is executed directly
if (require.main === module) {
  startMonitoring().catch(console.error);
}

export { getQueueStats, displayStats };
