const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

let mongoServer;

const connectToMemoryDB = async () => {
    try {
        console.log('🔄 Starting in-memory MongoDB server...');

        mongoServer = await MongoMemoryServer.create({
            instance: {
                port: 27017, // Use standard MongoDB port
                dbName: 'replit-clone'
            }
        });

        const mongoUri = mongoServer.getUri();
        console.log('📁 In-memory MongoDB URI:', mongoUri);

        await mongoose.connect(mongoUri, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });

        console.log('✅ Connected to in-memory MongoDB');
        return mongoUri;
    } catch (error) {
        console.error('❌ Failed to connect to in-memory MongoDB:', error);
        throw error;
    }
};

const disconnectMemoryDB = async () => {
    if (mongoServer) {
        await mongoose.disconnect();
        await mongoServer.stop();
        console.log('✅ Disconnected from in-memory MongoDB');
    }
};

// Handle app termination
process.on('SIGINT', async () => {
    await disconnectMemoryDB();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    await disconnectMemoryDB();
    process.exit(0);
});

module.exports = { connectToMemoryDB, disconnectMemoryDB };