const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Reward = require('../models/Reward');

// Load environment variables
dotenv.config();

/**
 * Seed script for default redeemable rewards
 * Run with: node backend/scripts/seedRewards.js
 */
const seedRewards = async () => {
  try {
    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/mern-auth';
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Default redeemable rewards
    const defaultRewards = [
      {
        title: 'Premium Study Guide',
        description: 'Access to exclusive premium study materials and guides',
        category: 'other',
        pointsRequired: 500,
      },
      {
        title: 'One-on-One Mentoring Session',
        description: '30-minute personalized mentoring session with an expert',
        category: 'other',
        pointsRequired: 1000,
      },
      {
        title: 'College Application Review',
        description: 'Professional review of your college application materials',
        category: 'other',
        pointsRequired: 750,
      },
      {
        title: 'Scholarship Finder Tool Access',
        description: 'Premium access to advanced scholarship finder tool',
        category: 'other',
        pointsRequired: 300,
      },
      {
        title: 'Resume Template Pack',
        description: 'Professional resume templates and cover letter examples',
        category: 'other',
        pointsRequired: 200,
      },
      {
        title: 'Interview Prep Course',
        description: 'Complete interview preparation course with mock interviews',
        category: 'other',
        pointsRequired: 800,
      },
      {
        title: 'Essay Writing Workshop',
        description: 'Access to exclusive essay writing workshop and feedback',
        category: 'other',
        pointsRequired: 400,
      },
      {
        title: 'Test Prep Materials',
        description: 'Premium SAT/ACT test preparation materials',
        category: 'other',
        pointsRequired: 600,
      },
    ];

    // Clear existing rewards (optional - comment out if you want to keep existing)
    // await Reward.deleteMany({});
    // console.log('🗑️  Cleared existing rewards');

    // Insert rewards
    const insertedRewards = [];
    for (const reward of defaultRewards) {
      // Check if reward already exists
      const existing = await Reward.findOne({ title: reward.title });
      if (!existing) {
        const newReward = await Reward.create(reward);
        insertedRewards.push(newReward);
        console.log(`✅ Created reward: ${reward.title}`);
      } else {
        console.log(`⏭️  Skipped existing reward: ${reward.title}`);
      }
    }

    console.log(`\n🎉 Seed completed! Created ${insertedRewards.length} new rewards.`);
    console.log(`📊 Total rewards in database: ${await Reward.countDocuments()}`);

    // Close connection
    await mongoose.connection.close();
    console.log('👋 Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding rewards:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
};

// Run seed
seedRewards();

