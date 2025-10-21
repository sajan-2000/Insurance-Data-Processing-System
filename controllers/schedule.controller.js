const schedulerService = require('../services/scheduler');

// Save a message to DB with scheduling information
const scheduleMessage = async (req, res) => {
  try {
    const { message, day, time } = req.body;

    if (!message || !day || !time) {
      return res.status(400).json({ 
        error: 'Message, day, and time are required' 
      });
    }

    // Save the message to database
    const result = await schedulerService.scheduleMessage(message, day, time);

    res.json({
      success: true,
      message: result.message,
      scheduledFor: result.scheduledFor
    });

  } catch (error) {
    if (error.message === 'Invalid date or time format') {
      return res.status(400).json({ error: error.message });
    }
    console.error('Schedule error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  scheduleMessage
};
