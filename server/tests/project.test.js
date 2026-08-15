import test from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import User from '../models/User.js';
import Project from '../models/Project.js';

dotenv.config();

const TEST_MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskcollab_test';
const TEST_JWT_SECRET = process.env.JWT_SECRET || 'testjwtsecret';

test.describe('Projects API Integration Tests', () => {
  let ownerAgent;
  let otherAgent;
  let ownerUser;
  let otherUser;
  let testProject;
  let mongoServer;

  test.before(async () => {
    process.env.JWT_SECRET = TEST_JWT_SECRET;

    // Disconnect any existing default connection to avoid cross-suite pollution
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }

    // Always spin up local Memory Server for absolute test isolation
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);

    // Force Mongoose to construct unique indexes before running tests
    await User.init();

    // Clean databases
    await User.deleteMany({ email: /test.*@example\.com/ });
    await Project.deleteMany({});

    // Create owner
    ownerUser = await User.create({
      name: 'Project Owner',
      email: 'testowner@example.com',
      password: 'password123',
      role: 'user'
    });

    // Create other user
    otherUser = await User.create({
      name: 'Other Worker',
      email: 'testworker@example.com',
      password: 'password123',
      role: 'user'
    });

    // Setup authenticated agents (simulate JWT cookie sessions)
    ownerAgent = request.agent(app);
    otherAgent = request.agent(app);

    await ownerAgent.post('/api/auth/login').send({ email: 'testowner@example.com', password: 'password123' });
    await otherAgent.post('/api/auth/login').send({ email: 'testworker@example.com', password: 'password123' });
  });

  test.after(async () => {
    await User.deleteMany({ email: /test.*@example\.com/ });
    await Project.deleteMany({});
    await mongoose.connection.close();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  test('POST /api/projects - Should reject unauthenticated creation attempts', async () => {
    const res = await request(app)
      .post('/api/projects')
      .send({
        name: 'Unauth Project',
        dueDate: new Date(),
        status: 'Planning'
      })
      .expect(401);

    assert.strictEqual(res.body.success, false);
  });

  test('POST /api/projects - Should allow authenticated project creation', async () => {
    const res = await ownerAgent
      .post('/api/projects')
      .send({
        name: 'Workspace Design Sprints',
        description: 'Creating high-fidelity Figma dashboards.',
        status: 'Active',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days in future
        members: [otherUser._id.toString()]
      })
      .expect(201);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.project.name, 'Workspace Design Sprints');
    assert.strictEqual(res.body.project.status, 'Active');
    assert.strictEqual(res.body.project.owner, ownerUser._id.toString());
    assert.ok(res.body.project.id);
    assert.ok(res.body.project.members.includes(otherUser._id.toString()));

    testProject = res.body.project;
  });

  test('GET /api/projects - Should list projects containing user as member/owner', async () => {
    const res = await otherAgent
      .get('/api/projects')
      .expect(200);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.projects.length, 1);
    assert.strictEqual(res.body.projects[0].name, 'Workspace Design Sprints');
  });

  test('GET /api/projects - Should search projects with query strings', async () => {
    // Match search
    const resMatch = await ownerAgent
      .get('/api/projects')
      .query({ search: 'Figma' })
      .expect(200);

    assert.strictEqual(resMatch.body.projects.length, 1);

    // No match search
    const resNoMatch = await ownerAgent
      .get('/api/projects')
      .query({ search: 'NonexistentString' })
      .expect(200);

    assert.strictEqual(resNoMatch.body.projects.length, 0);
  });

  test('GET /api/projects/:id - Should fetch project detail with populated users', async () => {
    const res = await ownerAgent
      .get(`/api/projects/${testProject.id}`)
      .expect(200);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.project.name, 'Workspace Design Sprints');
    assert.strictEqual(res.body.project.owner.name, 'Project Owner');
    assert.strictEqual(res.body.project.members[0].name, 'Other Worker');
  });

  test('PUT /api/projects/:id - Should reject edits from non-owners', async () => {
    const res = await otherAgent
      .put(`/api/projects/${testProject.id}`)
      .send({
        name: 'Hijacked Sprints'
      })
      .expect(403);

    assert.strictEqual(res.body.success, false);
  });

  test('PUT /api/projects/:id - Should allow edits from project owners', async () => {
    const res = await ownerAgent
      .put(`/api/projects/${testProject.id}`)
      .send({
        name: 'Workspace Design Sprints (V2)',
        status: 'Completed'
      })
      .expect(200);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.project.name, 'Workspace Design Sprints (V2)');
    assert.strictEqual(res.body.project.status, 'Completed');
  });

  test('DELETE /api/projects/:id - Should reject deletion from non-owners', async () => {
    const res = await otherAgent
      .delete(`/api/projects/${testProject.id}`)
      .expect(403);

    assert.strictEqual(res.body.success, false);
  });

  test('DELETE /api/projects/:id - Should allow deletion from project owners', async () => {
    const res = await ownerAgent
      .delete(`/api/projects/${testProject.id}`)
      .expect(200);

    assert.strictEqual(res.body.success, true);
    assert.ok(res.body.message.includes('deleted'));

    // Verify it is gone
    await ownerAgent.get(`/api/projects/${testProject.id}`).expect(404);
  });

  test('GET /api/projects/:id - Should handle invalid project IDs gracefully', async () => {
    const res = await ownerAgent
      .get('/api/projects/invalidID123')
      .expect(400);

    assert.strictEqual(res.body.success, false);
    assert.ok(res.body.message.includes('Invalid'));
  });
});
