import { addEmailJob } from './producer';
import './worker'; // This starts the worker

async function main() {
  console.log('🚀 BullMQ Example Starting...');
  console.log('📝 This example demonstrates a simple email processing queue');
  console.log('');

  try {
    // Wait a moment for the worker to initialize
    await new Promise(resolve => setTimeout(resolve, 1000));

    console.log('📧 Adding jobs to the queue...');
    
    // Add some jobs
    await addEmailJob('alice@example.com', 'Welcome Alice!', 'Welcome to our platform, Alice!');
    await addEmailJob('bob@example.com', 'Hello Bob!', 'Thanks for joining us, Bob!');
    await addEmailJob('charlie@example.com', 'Hi Charlie!', 'Great to have you here, Charlie!');
    
    console.log('');
    console.log('✨ Jobs added! The worker will process them automatically.');
    console.log('💡 Press Ctrl+C to stop the application');
    
    // Keep the process running
    process.stdin.resume();
    
  } catch (error) {
    console.error('❌ Error in main:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Goodbye!');
  process.exit(0);
});

main();
