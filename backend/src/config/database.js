const { Pool } = require('pg');

// pg reads DATABASE_URL when it is set, or the standard PG* environment
// variables (PGHOST, PGUSER, etc.) when it is not.
const pool = new Pool(
  process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL } : undefined,
);

module.exports = pool;
