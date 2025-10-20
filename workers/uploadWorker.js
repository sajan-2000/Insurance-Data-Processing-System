const { parentPort, workerData } = require('worker_threads');
const XLSX = require('xlsx');
const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Agent = require('../models/Agent');
const User = require('../models/User');
const Account = require('../models/Account');
const PolicyCategory = require('../models/PolicyCategory');
const PolicyCarrier = require('../models/PolicyCarrier');
const Policy = require('../models/Policy');

// Main function to connect to DB and process the file
async function run() {
  try {
    // Ensure DB connection is established before starting
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/insurance_data_processor');
    console.log('MongoDB connection successful.');
    await processFile(workerData.filePath);
  } catch (error) {
    console.error('An error occurred during execution:', error);
    parentPort.postMessage({ success: false, error: error.message });
  } finally {
    // Ensure the connection is closed
    await mongoose.connection.close();
    console.log('MongoDB connection closed.');
  }
}

async function processFile(filePath) {
  try {
    console.log('Starting file processing...');
    
    const workbook = XLSX.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const data = XLSX.utils.sheet_to_json(worksheet);

    console.log(`Found ${data.length} rows to process...`);

    for (let i = 0; i < data.length; i++) {
      const row = data[i];
      const rowNum = i + 2; // Assuming header is on row 1

      try {
        // 1. Skip row if the policy number is missing
        if (!row.policy_number) {
          console.warn(`Row ${rowNum}: SKIPPED - Missing 'policy_number'.`);
          continue;
        }

        // 2. Look up all related documents. We will NOT create them if they don't exist.
        const user = await User.findOne({ email: row.email });
        const account = await Account.findOne({ accountName: row.account_name });
        const policyCategory = await PolicyCategory.findOne({ category_name: row.category_name });
        const policyCarrier = await PolicyCarrier.findOne({ company_name: row.company_name });
        // Optional: Look up agent if needed. The 'agent' column exists in your file.
        // const agent = await Agent.findOne({ agentName: row.agent });

        // 3. Validate that all required related documents were found in the database.
        if (!user || !account || !policyCategory || !policyCarrier) {
          console.warn(`Row ${rowNum}: SKIPPED - One or more related items were not found in the DB. User: ${!!user}, Account: ${!!account}, Category: ${!!policyCategory}, Carrier: ${!!policyCarrier}`);
          continue;
        }

        // 4. Prepare the policy data for creation or update
        const policyData = {
          policy_number: String(row.policy_number).trim(),
          policy_start_date: row.policy_start_date ? new Date(row.policy_start_date) : undefined,
          policy_end_date: row.policy_end_date ? new Date(row.policy_end_date) : undefined,
          policy_category_id: policyCategory._id,
          company_id: policyCarrier._id,
          user_id: user._id
          // If you want to link the agent, add the field to your Policy model
          // and uncomment the agent lookup above, then add:
          // agent_id: agent ? agent._id : undefined
        };

        // 5. Use findOneAndUpdate with "upsert" to update existing or insert new
        await Policy.findOneAndUpdate(
          { policy_number: policyData.policy_number }, // Find a policy with this number
          { $set: policyData },                        // Update it with this data
          { 
            upsert: true,        // If it doesn't exist, create it
            new: true,           // Return the new/updated document
            runValidators: true  // Run model schema validations
          }
        );

        console.log(`Row ${rowNum}: Successfully processed policy ${policyData.policy_number}`);

      } catch (rowError) {
        console.error(`Row ${rowNum}: FAILED - ${rowError.message}`);
        // Continue processing other rows
      }
    }

    console.log('File processing completed.');
    parentPort.postMessage({ success: true, message: 'File processed successfully' });
    
  } catch (error) {
    console.error('A critical error occurred while processing the file:', error);
    throw error; 
  }
}

// Start the process
run();