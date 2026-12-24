
const path = require('path');

// Load the test database configuration BEFORE importing the app.
require('dotenv').config({
  path: path.resolve(__dirname, '../../.env.test'),
});

const request = require('supertest');
const app = require('../../src/app');
const pool = require('../../src/config/database');

describe('Task API Integration Tests', () => {
  // Clean the test database before every test.
  beforeEach(async () => {
    await pool.query('DELETE FROM tasks');
  });

  afterAll(async () => {
    await pool.end();
  });

  test('creates a task and retrieves it from PostgreSQL', async () => {
    // Actually inserts a record into PostgreSQL.
    const created = await request(app)
      .post('/tasks')
      .send({
        title: 'Integration Testing',
        description: 'Using a real database',
      });

    expect(created.status).toBe(201);
    expect(created.body.title).toBe('Integration Testing');

    const taskId = created.body.id;

    // Fetch the same record from PostgreSQL.
    const fetched = await request(app).get(`/tasks/${taskId}`);

    expect(fetched.status).toBe(200);
    expect(fetched.body.id).toBe(taskId);
    expect(fetched.body.title).toBe('Integration Testing');
    expect(fetched.body.description).toBe('Using a real database');
  });
});
