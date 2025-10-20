# Insurance Data Processor

A comprehensive backend system for processing insurance data with advanced server management features.

## Features

### Data Processing API
- Upload CSV/XLSX files for processing
- Background processing using Node.js worker threads
- 6 MongoDB collections: Agent, User, Account, PolicyCategory, PolicyCarrier, Policy
- Search API for user policies
- Aggregation API for policy summaries

### Advanced Services
- Real-time CPU monitoring with auto-restart (70% threshold)
- Task scheduling with node-cron
- Server health monitoring

## Technology Stack

- **Backend**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **ODM**: Mongoose
- **File Upload**: multer
- **Spreadsheet Parsing**: xlsx
- **Task Scheduling**: node-cron
- **CPU Monitoring**: os-utils

## Project Structure

```
insurance-data-processor/
├── config/
│   └── db.js                 # MongoDB connection
├── controllers/
│   ├── data.controller.js    # Data processing logic
│   └── schedule.controller.js # Scheduler logic
├── models/
│   ├── Agent.js
│   ├── User.js
│   ├── Account.js
│   ├── PolicyCategory.js
│   ├── PolicyCarrier.js
│   └── Policy.js
├── routes/
│   ├── data.routes.js        # Data processing routes
│   └── schedule.routes.js    # Scheduler routes
├── services/
│   ├── cpuMonitor.js         # CPU monitoring service
│   └── scheduler.js          # Task scheduling service
├── workers/
│   └── uploadWorker.js       # Background file processing
├── uploads/                  # Temporary file storage
├── .env                      # Environment variables
├── .gitignore
├── package.json
└── server.js                 # Main application
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (running locally or cloud instance)

### Quick Setup

1. **Run setup script:**
   ```bash
   npm run setup
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start MongoDB:**
   Make sure MongoDB is running on your system.

4. **Start the application:**
   ```bash
   npm start
   ```

   For development with auto-restart:
   ```bash
   npm run dev
   ```

### Manual Setup (Alternative)

If you prefer manual setup:

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create environment file:**
   Create a `.env` file in the root directory:
   ```
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/insurance_data_processor
   CPU_THRESHOLD=0.7
   CPU_CHECK_INTERVAL=5000
   MAX_FILE_SIZE=10485760
   ```

3. **Start MongoDB and run the application**

## API Endpoints

### Data Processing

#### Upload File
- **POST** `/api/data/upload`
- **Body**: Form-data with file field
- **Description**: Upload CSV/XLSX file for processing

#### Search User Policies
- **GET** `/api/data/policies/search?username=John`
- **Description**: Find policies for a specific user

#### Get Aggregated Policies
- **GET** `/api/data/policies/aggregated`
- **Description**: Get policy summary grouped by user

### Scheduler

#### Schedule Message
- **POST** `/api/schedule/schedule`
- **Body**: 
  ```json
  {
    "message": "Your message here",
    "day": "2024-12-25",
    "time": "14:30:00"
  }
  ```

#### Get Scheduled Messages
- **GET** `/api/schedule/messages`
- **Description**: Get all scheduled messages

#### Cancel Scheduled Job
- **DELETE** `/api/schedule/cancel/:jobId`
- **Description**: Cancel a specific scheduled job

#### Get Scheduler Status
- **GET** `/api/schedule/status`
- **Description**: Get scheduler status and statistics

### Health Check
- **GET** `/health`
- **Description**: Server health and system information

## Usage Examples

### Upload and Process File
```bash
curl -X POST http://localhost:3000/api/data/upload \
  -F "file=@insurance_data.xlsx"
```

### Search User Policies
```bash
curl "http://localhost:3000/api/data/policies/search?username=John"
```

### Schedule a Message
```bash
curl -X POST http://localhost:3000/api/schedule/schedule \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Policy renewal reminder",
    "day": "2024-12-25",
    "time": "09:00:00"
  }'
```

## Features in Detail

### CPU Monitoring
- Monitors CPU usage every 5 seconds
- Automatically restarts server if CPU exceeds 70%
- Configurable threshold and monitoring interval

### Background Processing
- File uploads are processed in worker threads
- Non-blocking main server thread
- Progress logging and error handling

### Data Models
- **Agent**: Insurance agent information
- **User**: Customer details with unique email
- **Account**: Account information
- **PolicyCategory**: Policy type categories
- **PolicyCarrier**: Insurance company details
- **Policy**: Policy information with foreign key relationships

### Error Handling
- Comprehensive error handling throughout the application
- Graceful shutdown on SIGTERM/SIGINT
- File validation and size limits
- Database connection error handling

## Development

The application includes:
- CORS support for cross-origin requests
- File upload validation (Excel/CSV only)
- 10MB file size limit
- Comprehensive logging
- Health monitoring endpoints

## New Features & Improvements

### 🎯 **Better Architecture**
- **Clean Controllers**: Controllers only handle HTTP requests/responses
- **Service Layer**: All business logic moved to service files
- **Centralized Routing**: Main routes file with sub-route mounting
- **Environment Configuration**: All settings in `.env` file

### 🚀 **Easy Setup**
- **Clean Database**: No automatic sample data creation
- **Index Creation**: Automatic database indexes for optimal performance
- **Health Monitoring**: Enhanced health check with database statistics

### 📊 **Database Management**
- **Auto-Migration**: Like RDBMS migrations, MongoDB collections are auto-initialized
- **Performance Indexes**: Automatic index creation for faster queries
- **Database Stats**: Real-time database statistics in health endpoint

## Notes

- Uploaded files are stored temporarily in the `uploads/` directory
- CPU monitoring starts automatically with the server
- Scheduled messages are stored in MongoDB
- All timestamps are in UTC
- The application supports both CSV and Excel file formats
- **Clean database**: No sample data is created automatically
- **Environment variables**: All configuration is externalized for easy deployment
