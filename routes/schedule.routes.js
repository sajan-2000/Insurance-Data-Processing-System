const express = require('express');
const { scheduleMessage } = require('../controllers/schedule.controller');

const router = express.Router();

// Schedule a message to be inserted into DB at a specific date and time
router.post('/message', scheduleMessage);

module.exports = router;
