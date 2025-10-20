const express = require('express');
const { 
  scheduleMessage, 
  getScheduledMessages, 
  cancelScheduledJob, 
  getSchedulerStatus 
} = require('../controllers/schedule.controller');

const router = express.Router();

// Schedule a message for a specific date and time
router.post('/schedule', scheduleMessage);

// Get all scheduled messages
router.get('/messages', getScheduledMessages);

// Cancel a scheduled job
router.delete('/cancel/:jobId', cancelScheduledJob);

// Get scheduler status
router.get('/status', getSchedulerStatus);

module.exports = router;
