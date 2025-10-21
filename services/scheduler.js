const mongoose = require('mongoose');

// Simple model for scheduled messages
const scheduledMessageSchema = new mongoose.Schema({
  message: {
    type: String,
    required: true
  },
  day: {
    type: String,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  scheduledFor: {
    type: Date,
    required: true
  }
}, {
  timestamps: true
});

const ScheduledMessage = mongoose.model('ScheduledMessage', scheduledMessageSchema);

class SchedulerService {
  // Insert a message into DB with scheduling information
  async scheduleMessage(message, day, time) {
    try {
      // Combine day and time into a Date object for validation
      const scheduledDate = new Date(`${day}T${time}`);
      
      // Validate the date
      if (isNaN(scheduledDate.getTime())) {
        throw new Error('Invalid date or time format');
      }

      // Insert the message into the database immediately with scheduling info
      const scheduledMessage = new ScheduledMessage({
        message: message,
        day: day,
        time: time,
        scheduledFor: scheduledDate
      });
      
      await scheduledMessage.save();
      console.log(`Message saved to DB: "${message}" scheduled for ${scheduledDate.toISOString()}`);

      return {
        message: 'Message scheduled and saved to database successfully',
        scheduledFor: scheduledDate
      };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new SchedulerService();