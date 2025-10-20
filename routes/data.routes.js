const express = require('express');
const multer = require('multer');
const path = require('path');
const { uploadFile, searchUserPolicies, getAggregatedPolicies } = require('../controllers/data.controller');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.xlsx', '.xls', '.csv'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('Only Excel and CSV files are allowed'), false);
    }
  },
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB limit
  }
});

// Routes
router.post('/upload', upload.single('file'), uploadFile);
router.get('/policies/search', searchUserPolicies);
router.get('/policies/aggregated', getAggregatedPolicies);

module.exports = router;
