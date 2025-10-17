const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../server');
const User = require('../models/User');
const Project = require('../models/Project');

let mongoServer;
let authToken;
let userId;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    await mongoose.connect(mongoUri, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    });

    // Create a test user and get auth token
    const userResponse = await request(app)
        .post('/api/auth/register')
        .send({
            email: 'test@example.com',
            password: 'password123',
            username: 'testuser'
        });

    authToken = userResponse.body.token;
    userId = userResponse.body.data.user.id;
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

beforeEach(async () => {
    await Project.deleteMany({});
});

describe('Projects API', () => {
    test('should create a new project', async () => {
        const response = await request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                name: 'Test Project',
                description: 'A test project',
                template: 'blank'
            })
            .expect(201);

        expect(response.body.status).toBe('success');
        expect(response.body.data.project.name).toBe('Test Project');
        expect(response.body.data.project.owner).toBe(userId);
        expect(response.body.data.project.files).toHaveLength(1); // Blank template has README.md
    });

    test('should get all projects for user', async () => {
        // Create a project first
        await request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                name: 'Test Project',
                description: 'A test project',
                template: 'blank'
            });

        const response = await request(app)
            .get('/api/projects')
            .set('Authorization', `Bearer ${authToken}`)
            .expect(200);

        expect(response.body.status).toBe('success');
        expect(response.body.data.projects).toHaveLength(1);
        expect(response.body.data.projects[0].name).toBe('Test Project');
    });

    test('should require authentication for projects', async () => {
        const response = await request(app)
            .get('/api/projects')
            .expect(401);

        expect(response.body.status).toBe('fail');
        expect(response.body.message).toContain('not logged in');
    });

    test('should get single project', async () => {
        // Create a project
        const createResponse = await request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                name: 'Test Project',
                description: 'A test project',
                template: 'blank'
            });

        const projectId = createResponse.body.data.project._id;

        const response = await request(app)
            .get(`/api/projects/${projectId}`)
            .set('Authorization', `Bearer ${authToken}`)
            .expect(200);

        expect(response.body.status).toBe('success');
        expect(response.body.data.project.name).toBe('Test Project');
    });

    test('should update project', async () => {
        // Create a project
        const createResponse = await request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                name: 'Test Project',
                description: 'A test project',
                template: 'blank'
            });

        const projectId = createResponse.body.data.project._id;

        const response = await request(app)
            .patch(`/api/projects/${projectId}`)
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                name: 'Updated Project Name'
            })
            .expect(200);

        expect(response.body.status).toBe('success');
        expect(response.body.data.project.name).toBe('Updated Project Name');
    });

    test('should delete project', async () => {
        // Create a project
        const createResponse = await request(app)
            .post('/api/projects')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                name: 'Test Project',
                description: 'A test project',
                template: 'blank'
            });

        const projectId = createResponse.body.data.project._id;

        await request(app)
            .delete(`/api/projects/${projectId}`)
            .set('Authorization', `Bearer ${authToken}`)
            .expect(200);

        // Verify project is deleted
        const getResponse = await request(app)
            .get(`/api/projects/${projectId}`)
            .set('Authorization', `Bearer ${authToken}`)
            .expect(404);

        expect(getResponse.body.status).toBe('fail');
    });
});