# BullMQ TypeScript Example

A simple example demonstrating how to use BullMQ with TypeScript for job queue processing.

## What This Example Does

This example creates an email processing queue with:
- **Producer** (`producer.ts`): Adds email jobs to the queue
- **Worker** (`worker.ts`): Processes email jobs from the queue
- **Main** (`index.ts`): Demonstrates the complete flow

## Prerequisites

- **Docker & Docker Compose**: The easiest way to run this example
- **Node.js**: Version 16 or higher (for local development)

## Quick Start with Docker (Recommended)

### Option 1: Run Everything Together (Demo Mode)
```bash
# Build and run the complete demo
npm run docker:demo
```

### Option 2: Run Producer and Workers Separately
```bash
# Start Redis and workers (in background)
npm run docker:workers

# In another terminal, run the producer once
npm run docker:producer
```

### Option 3: Scale Testing with BullMQ Dashboard
```bash
# Start BullMQ dashboard only
npm run docker:dashboard

# Run scale test (800 jobs across 3 queue types)
npm run docker:scale

# Or run workers and dashboard, then add bulk jobs
npm run docker:scale-test
```

### Option 4: Full Control
```bash
# Build the Docker images
npm run docker:build

# Start all services
npm run docker:up

# View logs
npm run docker:logs

# Stop everything
npm run docker:down

# Clean up (remove volumes and unused images)
npm run docker:clean
```

## Local Development (without Docker)

### Prerequisites for Local Development
1. **Redis Server**: BullMQ requires Redis to be running
   ```bash
   # Install Redis (macOS with Homebrew)
   brew install redis
   
   # Start Redis
   brew services start redis
   
   # Or run Redis in the foreground
   redis-server
   ```

2. **Node.js**: Version 16 or higher

### Installation
```bash
# Install dependencies
npm install
```

### Running Locally

#### Option 1: Run the Complete Example
```bash
# This runs both producer and worker together
npm run dev
```

#### Option 2: Run Producer and Worker Separately

In one terminal (start the worker):
```bash
npm run worker
```

In another terminal (run the producer):
```bash
npm run producer
```

#### Option 3: Build and Run
```bash
# Build TypeScript to JavaScript
npm run build

# Run the built version
npm start
```

## Project Structure

```
src/
├── index.ts      # Main file that demonstrates the complete flow
├── producer.ts   # Creates and adds jobs to the queue
└── worker.ts     # Processes jobs from the queue

Docker files:
├── Dockerfile           # Container definition for the Node.js app
├── docker-compose.yml   # Multi-service setup with Redis
└── .dockerignore       # Files to exclude from Docker build
```

## Docker Services

The Docker setup includes:

- **redis**: Redis server (required for BullMQ)
- **producer**: Runs once to add basic jobs to the queue
- **bulk-producer**: Adds 800 jobs for scale testing (500 email, 200 image, 100 data)
- **worker**: Processes email jobs (3 replicas, 5 concurrency each)
- **multi-worker**: Processes all job types (4 replicas, 8 concurrency each)
- **bullboard**: Web dashboard for monitoring queues at http://localhost:3000
- **demo**: Complete example with producer and worker together

## Scale Testing Features

- **Multiple Job Types**: Email, Image Processing, Data Export
- **High Concurrency**: Up to 32 concurrent jobs per worker type
- **Priority Queues**: Jobs with different priorities and processing times
- **Bulk Operations**: Efficient bulk job creation
- **Real-time Monitoring**: BullMQ Board dashboard with live queue statistics
- **Worker Scaling**: Multiple worker replicas for horizontal scaling

## Key Concepts Demonstrated

1. **Queue Creation**: Creating a BullMQ queue with Redis connection
2. **Job Production**: Adding jobs to the queue with data
3. **Job Processing**: Worker that processes jobs concurrently
4. **Error Handling**: Basic error handling and logging
5. **Graceful Shutdown**: Proper cleanup when stopping the application

## Customization

- **Concurrency**: Adjust worker concurrency in `worker.ts`
- **Job Data**: Modify the job data structure in both producer and worker
- **Processing Logic**: Change the `sendEmail` function to do actual work
- **Redis Connection**: Update Redis connection settings as needed

## Next Steps

This example provides a foundation that you can adapt for:
- Image processing queues
- Email sending systems
- Data processing pipelines
- Background task processing
- Scheduled job execution

## Troubleshooting

- **Redis Connection Error**: Make sure Redis is running on `localhost:6379`
- **Port Issues**: Check if Redis is running on a different port
- **Permission Issues**: Ensure your user has permission to connect to Redis
