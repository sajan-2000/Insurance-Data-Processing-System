const mongoose = require('mongoose');
const Agent = require('../models/Agent');
const User = require('../models/User');
const Account = require('../models/Account');
const PolicyCategory = require('../models/PolicyCategory');
const PolicyCarrier = require('../models/PolicyCarrier');
const Policy = require('../models/Policy');

class DatabaseService {
  // Initialize database with indexes only
  async initializeDatabase() {
    try {
      console.log('Initializing database...');
      
      // Create indexes for better performance
      await this.createIndexes();
      console.log('Database indexes created successfully!');

    } catch (error) {
      console.error('Database initialization error:', error);
      throw error;
    }
  }


  // Create database indexes for better performance
  async createIndexes() {
    try {
      // User indexes
      await User.collection.createIndex({ email: 1 }, { unique: true });
      await User.collection.createIndex({ firstName: 1 });

      // Policy indexes
      await Policy.collection.createIndex({ policy_number: 1 }, { unique: true });
      await Policy.collection.createIndex({ user_id: 1 });
      await Policy.collection.createIndex({ policy_category_id: 1 });
      await Policy.collection.createIndex({ company_id: 1 });

      // Agent indexes
      await Agent.collection.createIndex({ agentName: 1 });

      // Account indexes
      await Account.collection.createIndex({ accountName: 1 });

      // PolicyCategory indexes
      await PolicyCategory.collection.createIndex({ category_name: 1 });

      // PolicyCarrier indexes
      await PolicyCarrier.collection.createIndex({ company_name: 1 });

    } catch (error) {
      console.error('Error creating indexes:', error);
      throw error;
    }
  }

  // Get database statistics
  async getDatabaseStats() {
    try {
      const stats = await Promise.all([
        Agent.countDocuments(),
        User.countDocuments(),
        Account.countDocuments(),
        PolicyCategory.countDocuments(),
        PolicyCarrier.countDocuments(),
        Policy.countDocuments()
      ]);

      return {
        agents: stats[0],
        users: stats[1],
        accounts: stats[2],
        categories: stats[3],
        carriers: stats[4],
        policies: stats[5]
      };
    } catch (error) {
      console.error('Error getting database stats:', error);
      throw error;
    }
  }

  // Clear all data (for testing purposes)
  async clearAllData() {
    try {
      await Promise.all([
        Agent.deleteMany({}),
        User.deleteMany({}),
        Account.deleteMany({}),
        PolicyCategory.deleteMany({}),
        PolicyCarrier.deleteMany({}),
        Policy.deleteMany({})
      ]);
      console.log('All data cleared successfully!');
    } catch (error) {
      console.error('Error clearing data:', error);
      throw error;
    }
  }
}

module.exports = new DatabaseService();
