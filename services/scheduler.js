const cron = require('node-cron');
const mongoose = require('mongoose');

// Create a simple model for scheduled messages
const scheduledMessageSchema = new mongoose.Schema({
  message: {
    type: String,
    required: true
  },
  scheduledFor: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'executed', 'failed'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const ScheduledMessage = mongoose.model('ScheduledMessage', scheduledMessageSchema);

class SchedulerService {
  constructor() {
    this.activeJobs = new Map();
  }

  // Schedule a message for a specific date and time
  scheduleMessage(message, scheduledDate) {
    const jobId = `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Calculate cron expression for the specific date/time
    const cronExpression = this.dateToCronExpression(scheduledDate);
    
    console.log(`Scheduling message for ${scheduledDate.toISOString()}`);
    console.log(`Cron expression: ${cronExpression}`);

    // Create scheduled message record
    const scheduledMessage = new ScheduledMessage({
      message: message,
      scheduledFor: scheduledDate
    });

    scheduledMessage.save()
      .then((savedMessage) => {
        console.log(`Scheduled message saved with ID: ${savedMessage._id}`);
      })
      .catch((error) => {
        console.error('Error saving scheduled message:', error);
      });

    // Schedule the cron job
    const job = cron.schedule(cronExpression, () => {
      this.executeScheduledMessage(message, jobId);
    }, {
      scheduled: true,
      timezone: 'UTC'
    });

    this.activeJobs.set(jobId, {
      job: job,
      message: message,
      scheduledFor: scheduledDate
    });

    return {
      jobId: jobId,
      message: message,
      scheduledFor: scheduledDate,
      cronExpression: cronExpression
    };
  }

  // Execute the scheduled message
  executeScheduledMessage(message, jobId) {
    console.log(`Executing scheduled message: ${message}`);
    
    // Update the scheduled message status
    ScheduledMessage.findOneAndUpdate(
      { message: message },
      { status: 'executed' },
      { new: true }
    ).then((updatedMessage) => {
      if (updatedMessage) {
        console.log(`Message executed successfully: ${updatedMessage._id}`);
      }
    }).catch((error) => {
      console.error('Error updating message status:', error);
    });

    // Remove the job from active jobs
    this.activeJobs.delete(jobId);
  }

  // Convert a specific date to cron expression
  dateToCronExpression(date) {
    const minute = date.getMinutes();
    const hour = date.getHours();
    const day = date.getDate();
    const month = date.getMonth() + 1; // JavaScript months are 0-based
    const year = date.getFullYear();

    // For one-time execution, we'll use a more specific approach
    // This creates a cron that runs once at the specified time
    return `${minute} ${hour} ${day} ${month} *`;
  }

  // Get all active jobs
  getActiveJobs() {
    const jobs = [];
    this.activeJobs.forEach((jobData, jobId) => {
      jobs.push({
        jobId: jobId,
        message: jobData.message,
        scheduledFor: jobData.scheduledFor
      });
    });
    return jobs;
  }

  // Cancel a specific job
  cancelJob(jobId) {
    const jobData = this.activeJobs.get(jobId);
    if (jobData) {
      jobData.job.destroy();
      this.activeJobs.delete(jobId);
      console.log(`Job ${jobId} cancelled`);
      return true;
    }
    return false;
  }

  // Get all scheduled messages from database
  async getScheduledMessages() {
    try {
      const messages = await ScheduledMessage.find().sort({ scheduledFor: 1 });
      return messages;
    } catch (error) {
      console.error('Error fetching scheduled messages:', error);
      throw error;
    }
  }
}

module.exports = {
  SchedulerService: new SchedulerService(),
  ScheduledMessage
};
