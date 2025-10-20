const { Worker } = require('worker_threads');
const path = require('path');
const User = require('../models/User');
const Policy = require('../models/Policy');

class DataService {
  // Process file upload and start background worker
  async processFileUpload(filePath) {
    return new Promise((resolve, reject) => {
      const worker = new Worker(path.join(__dirname, '../workers/uploadWorker.js'), {
        workerData: { filePath }
      });

      worker.on('message', (result) => {
        if (result.success) {
          console.log('File processing completed:', result.message);
          resolve(result);
        } else {
          console.error('File processing failed:', result.error);
          reject(new Error(result.error));
        }
      });

      worker.on('error', (error) => {
        console.error('Worker error:', error);
        reject(error);
      });
    });
  }

  // Search user policies by username
  async searchUserPolicies(username) {
    if (!username) {
      throw new Error('Username is required');
    }

    // Find user by firstName
    const user = await User.findOne({ firstName: username });
    
    if (!user) {
      throw new Error('User not found');
    }

    // Find all policies for this user with populated references
    const policies = await Policy.find({ user_id: user._id })
      .populate('policy_category_id', 'category_name')
      .populate('company_id', 'company_name')
      .populate('user_id', 'firstName email phone');

    return {
      user: {
        id: user._id,
        firstName: user.firstName,
        email: user.email,
        phone: user.phone
      },
      policies: policies
    };
  }

  // Get aggregated policy summary
  async getAggregatedPolicies() {
    const aggregation = await Policy.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'user_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      {
        $lookup: {
          from: 'policycategories',
          localField: 'policy_category_id',
          foreignField: '_id',
          as: 'category'
        }
      },
      {
        $lookup: {
          from: 'policycarriers',
          localField: 'company_id',
          foreignField: '_id',
          as: 'carrier'
        }
      },
      {
        $unwind: '$user'
      },
      {
        $unwind: '$category'
      },
      {
        $unwind: '$carrier'
      },
      {
        $group: {
          _id: '$user_id',
          userInfo: {
            $first: {
              firstName: '$user.firstName',
              email: '$user.email',
              phone: '$user.phone'
            }
          },
          totalPolicies: { $sum: 1 },
          policies: {
            $push: {
              policyNumber: '$policy_number',
              startDate: '$policy_start_date',
              endDate: '$policy_end_date',
              category: '$category.category_name',
              carrier: '$carrier.company_name'
            }
          }
        }
      },
      {
        $sort: { 'userInfo.firstName': 1 }
      }
    ]);

    return {
      summary: {
        totalUsers: aggregation.length,
        totalPolicies: aggregation.reduce((sum, user) => sum + user.totalPolicies, 0)
      },
      users: aggregation
    };
  }
}

module.exports = new DataService();
