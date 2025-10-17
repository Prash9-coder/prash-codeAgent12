const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// Import app after environment variables are set
const app = require('../server');
const User = require('../models/User');

let mongoServer;

beforeAll(async () => {
    // Start in-memory MongoDB
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    await mongoose.connect(mongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

beforeEach(async () => {
    // Clear database before each test
    await User.deleteMany({});
});

describe('Authentication API', () => {
    test('should register a new user', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                email: 'test@example.com',
                password: 'password123',
                username: 'testuser'
            })
            .expect(201);

        expect(response.body.status).toBe('success');
        expect(response.body.data.user.email).toBe('test@example.com');
        expect(response.body.data.user.username).toBe('testuser');
        expect(response.body.data.user.password).toBeUndefined();
    });

    test('should login existing user', async () => {
        // First register
        await request(app)
            .post('/api/auth/register')
            .send({
                email: 'test@example.com',
                password: 'password123',
                username: 'testuser'
            });

        // Then login
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'test@example.com',
                password: 'password123'
            })
            .expect(200);

        expect(response.body.status).toBe('success');
        expect(response.body.data.user.email).toBe('test@example.com');
        expect(response.body.token).toBeDefined();
    });
});