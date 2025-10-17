// Global test setup
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-for-testing-only-long-enough-secret-key';
process.env.JWT_EXPIRES_IN = '1h';
process.env.MONGO_URI = 'mongodb://localhost:27017/test-replit-clone';

// Increase timeout for MongoDB operations
jest.setTimeout(30000);

// Suppress MongoDB deprecation warnings
mongoose.set('strictQuery', true);