import test from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import User from '../models/User.js';

// Load environment variables for testing
dotenv.config();

const TEST_MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskcollab_test';
const TEST_JWT_SECRET = process.env.JWT_SECRET || 'testjwtsecret';

test.describe('Authentication API Integration Tests', () => {
  let agent;
  let mongoServer;

  test.before(async () => {
    // Override JWT_SECRET for test predictability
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
    
    // Clean up any test users
    await User.deleteMany({ email: /test.*@example\.com/ });

    // Setup request agent to maintain cookie sessions
    agent = request.agent(app);
  });

  test.after(async () => {
    // Clean up test users
    await User.deleteMany({ email: /test.*@example\.com/ });
    // Close database connection
    await mongoose.connection.close();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  test('POST /api/auth/register - Should register a new user successfully', async () => {
    const res = await agent
      .post('/api/auth/register')
      .send({
        name: 'Test Developer',
        email: 'testdev@example.com',
        password: 'password123'
      })
      .expect(201);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.user.name, 'Test Developer');
    assert.strictEqual(res.body.user.email, 'testdev@example.com');
    assert.strictEqual(res.body.user.role, 'user');
    assert.ok(res.body.user.id);
    assert.strictEqual(res.body.user.password, undefined);

    // Verify cookie was set
    const cookies = res.headers['set-cookie'];
    assert.ok(cookies);
    const hasTokenCookie = cookies.some(cookie => cookie.startsWith('token='));
    assert.ok(hasTokenCookie);
  });

  test('POST /api/auth/register - Should reject duplicate email addresses', async () => {
    const res = await agent
      .post('/api/auth/register')
      .send({
        name: 'Test Duplicate',
        email: 'testdev@example.com',
        password: 'password123'
      })
      .expect(400);

    assert.strictEqual(res.body.success, false);
    assert.ok(res.body.message.includes('already registered'));
  });

  test('POST /api/auth/login - Should login successfully with correct credentials', async () => {
    // Clear cookies first by using a new agent
    const loginAgent = request.agent(app);
    
    const res = await loginAgent
      .post('/api/auth/login')
      .send({
        email: 'testdev@example.com',
        password: 'password123'
      })
      .expect(200);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.user.email, 'testdev@example.com');
    
    // Verify cookie was set
    const cookies = res.headers['set-cookie'];
    assert.ok(cookies);
    const hasTokenCookie = cookies.some(cookie => cookie.startsWith('token='));
    assert.ok(hasTokenCookie);
  });

  test('POST /api/auth/login - Should reject incorrect password credentials', async () => {
    const res = await agent
      .post('/api/auth/login')
      .send({
        email: 'testdev@example.com',
        password: 'wrongpassword'
      })
      .expect(401);

    assert.strictEqual(res.body.success, false);
    assert.ok(res.body.message.includes('Invalid email or password'));
  });

  test('GET /api/auth/me - Should fetch currently logged-in user profile details', async () => {
    const res = await agent
      .get('/api/auth/me')
      .expect(200);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.user.email, 'testdev@example.com');
  });

  test('POST /api/auth/logout - Should clear authentication token and session', async () => {
    const res = await agent
      .post('/api/auth/logout')
      .expect(200);

    assert.strictEqual(res.body.success, true);
    
    // Confirm cookie clear header was set
    const cookies = res.headers['set-cookie'];
    assert.ok(cookies);
    const hasClearedToken = cookies.some(cookie => cookie.includes('token=;'));
    assert.ok(hasClearedToken);
  });

  test('GET /api/auth/me - Should reject requests once logged out', async () => {
    const res = await agent
      .get('/api/auth/me')
      .expect(401);

    assert.strictEqual(res.body.success, false);
    assert.ok(res.body.message.includes('token provided') || res.body.message.includes('expired'));
  });
});
