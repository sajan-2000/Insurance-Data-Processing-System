const express = require('express');
const dataRoutes = require('./data.routes');
const scheduleRoutes = require('./schedule.routes');
const databaseService = require('../services/databaseService');

const router = express.Router();

// Mount sub-routes
router.use('/data', dataRoutes);
router.use('/schedule', scheduleRoutes);

// Health check endpoint
router.get('/health', async (req, res) => {
  try {
    const dbStats = await databaseService.getDatabaseStats();
    res.json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      cpu: process.cpuUsage(),
      database: dbStats
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      error: 'Database connection failed'
    });
  }
});

// API documentation endpoint
router.get('/', (req, res) => {
  res.json({
    message: 'Insurance Data Processor API',
    version: '1.0.0',
    endpoints: {
      data: {
        upload: 'POST /api/data/upload',
        search: 'GET /api/data/policies/search?username=',
        aggregated: 'GET /api/data/policies/aggregated'
      },
      schedule: {
        schedule: 'POST /api/schedule/schedule',
        messages: 'GET /api/schedule/messages',
        cancel: 'DELETE /api/schedule/cancel/:jobId',
        status: 'GET /api/schedule/status'
      },
      health: 'GET /api/health'
    }
  });
});

module.exports = router;
