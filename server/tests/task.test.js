import test from 'node:test';
import assert from 'node:assert';
import request from 'supertest';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import TaskComment from '../models/TaskComment.js';

dotenv.config();

const TEST_MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskcollab_test';
const TEST_JWT_SECRET = process.env.JWT_SECRET || 'testjwtsecret';

test.describe('Tasks API Integration Tests', () => {
  let ownerAgent;
  let otherAgent;
  let ownerUser;
  let otherUser;
  let testProject;
  let testTask;
  let testComment;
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
    await Task.deleteMany({});
    await TaskComment.deleteMany({});

    // Create users
    ownerUser = await User.create({
      name: 'Project Owner',
      email: 'testowner@example.com',
      password: 'password123',
      role: 'user'
    });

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

    // Create test project
    testProject = await Project.create({
      name: 'Test Project Workspace',
      description: 'Tasks testing playground.',
      status: 'active',
      dueDate: new Date(),
      owner: ownerUser._id,
      members: [otherUser._id]
    });
  });

  test.after(async () => {
    await User.deleteMany({ email: /test.*@example\.com/ });
    await Project.deleteMany({});
    await Task.deleteMany({});
    await TaskComment.deleteMany({});
    await mongoose.connection.close();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  test('POST /api/tasks - Should reject unauthenticated creation attempts', async () => {
    const res = await request(app)
      .post('/api/tasks')
      .send({
        title: 'Unauth Task',
        projectId: testProject._id.toString()
      })
      .expect(401);

    assert.strictEqual(res.body.success, false);
  });

  test('POST /api/tasks - Should allow authenticated task creation in project', async () => {
    const res = await ownerAgent
      .post('/api/tasks')
      .send({
        title: 'Implement database validations',
        description: 'Ensure Mongoose schemas validate all properties.',
        projectId: testProject._id.toString(),
        assigneeId: otherUser._id.toString(),
        priority: 'high',
        status: 'todo',
        tags: ['backend', 'security'],
        subtasks: [
          { title: 'Write Task schema tests', completed: false },
          { title: 'Check index query execution', completed: false }
        ]
      })
      .expect(201);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.task.title, 'Implement database validations');
    assert.strictEqual(res.body.task.priority, 'High'); // Serialized output converts to PascalCase
    assert.strictEqual(res.body.task.status, 'Todo');
    assert.strictEqual(res.body.task.projectId, testProject._id.toString());
    assert.strictEqual(res.body.task.assigneeId, otherUser._id.toString());
    assert.strictEqual(res.body.task.creatorId, ownerUser._id.toString());
    assert.strictEqual(res.body.task.subtasks.length, 2);
    assert.ok(res.body.task.id);

    testTask = res.body.task;
  });

  test('GET /api/tasks - Should list tasks matching project query', async () => {
    const res = await otherAgent
      .get('/api/tasks')
      .query({ project: testProject._id.toString() })
      .expect(200);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.tasks.length, 1);
    assert.strictEqual(res.body.tasks[0].title, 'Implement database validations');
  });

  test('GET /api/tasks - Should search tasks with text query', async () => {
    const resMatch = await ownerAgent
      .get('/api/tasks')
      .query({ search: 'validation' })
      .expect(200);

    assert.strictEqual(resMatch.body.tasks.length, 1);

    const resNoMatch = await ownerAgent
      .get('/api/tasks')
      .query({ search: 'nonexistentTaskName' })
      .expect(200);

    assert.strictEqual(resNoMatch.body.tasks.length, 0);
  });

  test('GET /api/tasks - Should filter tasks by status and priority', async () => {
    const resStatusMatch = await ownerAgent
      .get('/api/tasks')
      .query({ status: 'Todo' })
      .expect(200);

    assert.strictEqual(resStatusMatch.body.tasks.length, 1);

    const resPriorityMatch = await ownerAgent
      .get('/api/tasks')
      .query({ priority: 'High' })
      .expect(200);

    assert.strictEqual(resPriorityMatch.body.tasks.length, 1);
  });

  test('GET /api/tasks/:id - Should retrieve task details with populated users', async () => {
    const res = await ownerAgent
      .get(`/api/tasks/${testTask.id}`)
      .expect(200);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.task.title, 'Implement database validations');
    assert.strictEqual(res.body.task.assignee.name, 'Other Worker');
    assert.strictEqual(res.body.task.creator.name, 'Project Owner');
  });

  test('PUT /api/tasks/:id - Should reject updates from non-owners/non-creators', async () => {
    // otherUser is a member of the project but not the owner of the project and not the task creator.
    // So otherUser should be rejected.
    const res = await otherAgent
      .put(`/api/tasks/${testTask.id}`)
      .send({
        title: 'Hijacked Task Title'
      })
      .expect(403);

    assert.strictEqual(res.body.success, false);
  });

  test('PUT /api/tasks/:id - Should allow updates from creators/project-owners', async () => {
    const res = await ownerAgent
      .put(`/api/tasks/${testTask.id}`)
      .send({
        title: 'Implement database validations (Updated)',
        status: 'In Progress'
      })
      .expect(200);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.task.title, 'Implement database validations (Updated)');
    assert.strictEqual(res.body.task.status, 'In Progress');
  });

  test('PATCH /api/tasks/:id/status - Should update status directly', async () => {
    const res = await otherAgent
      .patch(`/api/tasks/${testTask.id}/status`)
      .send({ status: 'Completed' })
      .expect(200);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.task.status, 'Completed');
  });

  test('PATCH /api/tasks/:id/priority - Should update priority directly', async () => {
    const res = await otherAgent
      .patch(`/api/tasks/${testTask.id}/priority`)
      .send({ priority: 'low' })
      .expect(200);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.task.priority, 'Low');
  });

  test('PATCH /api/tasks/:id/subtasks/:subtaskId - Should toggle subtask completed status', async () => {
    // Find the subtask ID
    const taskDetails = await ownerAgent.get(`/api/tasks/${testTask.id}`);
    const subtask = taskDetails.body.task.subtasks[0];
    assert.ok(subtask.id);

    const res = await otherAgent
      .patch(`/api/tasks/${testTask.id}/subtasks/${subtask.id}`)
      .send({ completed: true })
      .expect(200);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.task.subtasks[0].completed, true);
  });

  test('POST /api/tasks/:id/comments - Should post a task comment', async () => {
    const res = await ownerAgent
      .post(`/api/tasks/${testTask.id}/comments`)
      .send({ content: 'I have started implementing the tests.' })
      .expect(201);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.comment.text, 'I have started implementing the tests.');
    assert.strictEqual(res.body.comment.userId, ownerUser._id.toString());
    assert.ok(res.body.comment.id);

    testComment = res.body.comment;
  });

  test('GET /api/tasks/:id/comments - Should retrieve task comments timeline', async () => {
    const res = await otherAgent
      .get(`/api/tasks/${testTask.id}/comments`)
      .expect(200);

    assert.strictEqual(res.body.success, true);
    assert.strictEqual(res.body.comments.length, 1);
    assert.strictEqual(res.body.comments[0].text, 'I have started implementing the tests.');
  });

  test('DELETE /api/tasks/:id/comments/:commentId - Should reject deletion from non-author', async () => {
    const res = await otherAgent
      .delete(`/api/tasks/${testTask.id}/comments/${testComment.id}`)
      .expect(403);

    assert.strictEqual(res.body.success, false);
  });

  test('DELETE /api/tasks/:id/comments/:commentId - Should delete comment if author', async () => {
    const res = await ownerAgent
      .delete(`/api/tasks/${testTask.id}/comments/${testComment.id}`)
      .expect(200);

    assert.strictEqual(res.body.success, true);
  });

  test('DELETE /api/tasks/:id - Should reject task deletion from non-authorized users', async () => {
    const res = await otherAgent
      .delete(`/api/tasks/${testTask.id}`)
      .expect(403);

    assert.strictEqual(res.body.success, false);
  });

  test('DELETE /api/tasks/:id - Should delete task if creator or project owner', async () => {
    const res = await ownerAgent
      .delete(`/api/tasks/${testTask.id}`)
      .expect(200);

    assert.strictEqual(res.body.success, true);

    // Verify task is gone
    await ownerAgent.get(`/api/tasks/${testTask.id}`).expect(404);
  });
});
