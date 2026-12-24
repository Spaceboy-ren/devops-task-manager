const pool = require('../config/database');

async function getTasks(_req, res, next) {
  try {
    const result = await pool.query('SELECT id, title, description, completed, created_at FROM tasks ORDER BY id');
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
}

async function getTask(req, res, next) {
  try {
    const result = await pool.query(
      'SELECT id, title, description, completed, created_at FROM tasks WHERE id = $1',
      [req.params.id],
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    return res.json(result.rows[0]);
  } catch (error) {
    return next(error);
  }
}

async function createTask(req, res, next) {
  const { title, description = '' } = req.body;
  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'A non-empty title is required' });
  }
  if (typeof description !== 'string') {
    return res.status(400).json({ error: 'Description must be a string' });
  }

  try {
    const result = await pool.query(
      'INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING id, title, description, completed, created_at',
      [title.trim(), description],
    );
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    return next(error);
  }
}

async function updateTask(req, res, next) {
  const { title, description, completed } = req.body;
  if (
    (title !== undefined && (typeof title !== 'string' || !title.trim())) ||
    (description !== undefined && typeof description !== 'string') ||
    (completed !== undefined && typeof completed !== 'boolean')
  ) {
    return res.status(400).json({ error: 'Title must be non-empty, description a string, and completed a boolean' });
  }
  if (title === undefined && description === undefined && completed === undefined) {
    return res.status(400).json({ error: 'Provide at least one field to update' });
  }

  try {
    const result = await pool.query(
      `UPDATE tasks
       SET title = COALESCE($1, title),
           description = COALESCE($2, description),
           completed = COALESCE($3, completed)
       WHERE id = $4
       RETURNING id, title, description, completed, created_at`,
      [title === undefined ? null : title.trim(), description ?? null, completed ?? null, req.params.id],
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    return res.json(result.rows[0]);
  } catch (error) {
    return next(error);
  }
}

async function deleteTask(req, res, next) {
  try {
    const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
}

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };
