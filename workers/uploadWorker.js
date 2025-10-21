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

        // 2. Create or find User (only if email is provided)
        let user = null;
        if (row.email) {
          user = await User.findOne({ email: row.email });
          if (!user) {
            user = new User({
              firstName: row.firstname,
              dob: row.dob ? new Date(row.dob) : undefined,
              address: row.address,
              phone: row.phone,
              state: row.state,
              zip: row.zip,
              email: row.email,
              gender: row.gender,
              userType: row.userType
            });
            await user.save();
          }
        }

        // 3. Create or find Account (only if account_name is provided)
        let account = null;
        if (row.account_name) {
          account = await Account.findOne({ accountName: row.account_name });
          if (!account) {
            account = new Account({ accountName: row.account_name });
            await account.save();
          }
        }

        // 4. Create or find PolicyCategory (only if category_name is provided)
        let policyCategory = null;
        if (row.category_name) {
          policyCategory = await PolicyCategory.findOne({ category_name: row.category_name });
          if (!policyCategory) {
            policyCategory = new PolicyCategory({ category_name: row.category_name });
            await policyCategory.save();
          }
        }

        // 5. Create or find PolicyCarrier (only if company_name is provided)
        let policyCarrier = null;
        if (row.company_name) {
          policyCarrier = await PolicyCarrier.findOne({ company_name: row.company_name });
          if (!policyCarrier) {
            policyCarrier = new PolicyCarrier({ company_name: row.company_name });
            await policyCarrier.save();
          }
        }

        // 6. Create or find Agent (only if agent is provided)
        let agent = null;
        if (row.agent) {
          agent = await Agent.findOne({ agentName: row.agent });
          if (!agent) {
            agent = new Agent({ agentName: row.agent });
            await agent.save();
          }
        }

        // 7. Prepare the policy data for creation or update
        const policyData = {
          policy_number: String(row.policy_number).trim(),
          policy_start_date: row.policy_start_date ? new Date(row.policy_start_date) : undefined,
          policy_end_date: row.policy_end_date ? new Date(row.policy_end_date) : undefined,
          policy_category_id: policyCategory ? policyCategory._id : undefined,
          company_id: policyCarrier ? policyCarrier._id : undefined,
          user_id: user ? user._id : undefined
        };

        // 8. Use findOneAndUpdate with "upsert" to update existing or insert new
        await Policy.findOneAndUpdate(
          { policy_number: policyData.policy_number },
          { $set: policyData },
          { 
            upsert: true,
            new: true,
            runValidators: true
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