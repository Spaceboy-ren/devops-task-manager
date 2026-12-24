jest.mock('../src/config/database', () => ({ query: jest.fn() }));

const request = require('supertest');
const app = require('../src/app');
const pool = require('../src/config/database');

const task = {
  id: 1,
  title: 'Learn Express',
  description: 'Build an API',
  completed: false,
  created_at: '2026-01-01T00:00:00.000Z',
};

describe('Task Manager API', () => {
  beforeEach(() => pool.query.mockReset());

  test('GET /health reports that the API is running', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  test('GET /tasks returns the task list', async () => {
    pool.query.mockResolvedValue({ rows: [task] });
    const response = await request(app).get('/tasks');
    expect(response.status).toBe(200);
    expect(response.body).toEqual([task]);
  });

  test('GET /tasks/:id returns a task or a 404', async () => {
    pool.query.mockResolvedValueOnce({ rows: [task] });
    const found = await request(app).get('/tasks/1');
    expect(found.status).toBe(200);
    expect(found.body).toEqual(task);

    pool.query.mockResolvedValueOnce({ rows: [] });
    const missing = await request(app).get('/tasks/99');
    expect(missing.status).toBe(404);
  });

  test('POST /tasks creates a task and validates its title', async () => {
    pool.query.mockResolvedValueOnce({ rows: [task] });
    const created = await request(app).post('/tasks').send({ title: 'Learn Express', description: 'Build an API' });
    expect(created.status).toBe(201);
    expect(created.body).toEqual(task);

    const invalid = await request(app).post('/tasks').send({ title: ' ' });
    expect(invalid.status).toBe(400);
  });

  test('PATCH /tasks/:id updates a task and returns 404 when absent', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ ...task, completed: true }] });
    const updated = await request(app).patch('/tasks/1').send({ completed: true });
    expect(updated.status).toBe(200);
    expect(updated.body.completed).toBe(true);

    pool.query.mockResolvedValueOnce({ rows: [] });
    const missing = await request(app).patch('/tasks/99').send({ completed: true });
    expect(missing.status).toBe(404);
  });

  test('DELETE /tasks/:id deletes a task', async () => {
    pool.query.mockResolvedValueOnce({ rows: [{ id: 1 }] });
    const response = await request(app).delete('/tasks/1');
    expect(response.status).toBe(204);
    expect(response.text).toBe('');
  });
});
