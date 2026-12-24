require('dotenv').config();

const fs = require('fs');
const path = require('path');
const pool = require('../src/config/database');

async function migrate() {
  try {
    const sql = fs.readFileSync(
      path.join(__dirname, '../migrations/001_create_tasks.sql'),
      'utf8'
    );

    await pool.query(sql);
    console.log('Migrations completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

migrate();
