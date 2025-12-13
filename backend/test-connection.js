const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const testConnection = async () => {
  try {
    console.log('🔍 Testing MongoDB Connection...\n');
    console.log('Connection String:', process.env.MONGODB_URI);
    
    await mongoose.connect(process.env.MONGODB_URI);
    
    console.log('✅ MongoDB Connected Successfully!\n');
    console.log('📊 Database Name:', mongoose.connection.db.databaseName);
    console.log('📍 Host:', mongoose.connection.host);
    console.log('📡 Port:', mongoose.connection.port);
    
    console.log('\n✅ Your data will be stored in:');
    console.log(`   Database: "${mongoose.connection.db.databaseName}"`);
    console.log('   Collection: "users"');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB Connection Failed:', error.message);
    process.exit(1);
  }
};

testConnection();

