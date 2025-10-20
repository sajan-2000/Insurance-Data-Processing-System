const dataService = require('../services/dataService');

// Upload file and process in background
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    
    // Start background processing (non-blocking)
    dataService.processFileUpload(filePath).catch(error => {
      console.error('Background processing error:', error);
    });

    // Return immediate response
    res.json({ 
      message: 'File uploaded successfully. Processing started in background.',
      fileId: req.file.filename 
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Search user's policies by username
const searchUserPolicies = async (req, res) => {
  try {
    const { username } = req.query;
    const result = await dataService.searchUserPolicies(username);
    res.json(result);
  } catch (error) {
    if (error.message === 'Username is required') {
      return res.status(400).json({ error: error.message });
    }
    if (error.message === 'User not found') {
      return res.status(404).json({ error: error.message });
    }
    console.error('Search error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get aggregated policy summary by user
const getAggregatedPolicies = async (req, res) => {
  try {
    const result = await dataService.getAggregatedPolicies();
    res.json(result);
  } catch (error) {
    console.error('Aggregation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  uploadFile,
  searchUserPolicies,
  getAggregatedPolicies
};
