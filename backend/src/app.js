const express = require('express');
const path = require('path');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

app.use(express.json());
app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/tasks', taskRoutes);
app.use(express.static(path.join(__dirname, '../public')));

// Keep errors in a predictable JSON shape, including malformed JSON requests.
app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ error: 'Request body must be valid JSON' });
  }
  console.error(error);
  return res.status(500).json({ error: 'Internal server error' });
});

module.exports = app;
