const { SchedulerService, ScheduledMessage } = require('../services/scheduler');

// Schedule a message for a specific date and time
const scheduleMessage = async (req, res) => {
  try {
    const { message, day, time } = req.body;

    if (!message || !day || !time) {
      return res.status(400).json({ 
        error: 'Message, day, and time are required' 
      });
    }

    // Parse the date and time
    const scheduledDate = new Date(`${day}T${time}`);
    
    // Validate the date
    if (isNaN(scheduledDate.getTime())) {
      return res.status(400).json({ 
        error: 'Invalid date or time format' 
      });
    }

    // Check if the date is in the future
    if (scheduledDate <= new Date()) {
      return res.status(400).json({ 
        error: 'Scheduled time must be in the future' 
      });
    }

    // Schedule the message
    const result = SchedulerService.scheduleMessage(message, scheduledDate);

    res.json({
      success: true,
      message: 'Message scheduled successfully',
      jobId: result.jobId,
      scheduledFor: result.scheduledFor,
      cronExpression: result.cronExpression
    });

  } catch (error) {
    console.error('Schedule error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get all scheduled messages
const getScheduledMessages = async (req, res) => {
  try {
    const messages = await SchedulerService.getScheduledMessages();
    const activeJobs = SchedulerService.getActiveJobs();

    res.json({
      scheduledMessages: messages,
      activeJobs: activeJobs,
      totalScheduled: messages.length,
      totalActive: activeJobs.length
    });

  } catch (error) {
    console.error('Get scheduled messages error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Cancel a scheduled job
const cancelScheduledJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const cancelled = SchedulerService.cancelJob(jobId);

    if (cancelled) {
      res.json({
        success: true,
        message: 'Job cancelled successfully'
      });
    } else {
      res.status(404).json({
        error: 'Job not found or already executed'
      });
    }

  } catch (error) {
    console.error('Cancel job error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get scheduler status
const getSchedulerStatus = async (req, res) => {
  try {
    const activeJobs = SchedulerService.getActiveJobs();
    const messages = await SchedulerService.getScheduledMessages();

    res.json({
      status: 'active',
      activeJobs: activeJobs.length,
      totalScheduled: messages.length,
      pendingMessages: messages.filter(msg => msg.status === 'pending').length,
      executedMessages: messages.filter(msg => msg.status === 'executed').length
    });

  } catch (error) {
    console.error('Get status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  scheduleMessage,
  getScheduledMessages,
  cancelScheduledJob,
  getSchedulerStatus
};
