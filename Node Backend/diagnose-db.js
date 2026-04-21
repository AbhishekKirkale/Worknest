require('dotenv').config();
const { Pool } = require('pg');

// First try connecting without specifying a database (connect to default 'postgres' db)
const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: 'postgres',  // connect to default db first
  port: process.env.DB_PORT
});

async function diagnose() {
  try {
    // Test basic connection
    const connTest = await pool.query('SELECT 1 as connected');
    console.log('✅ PostgreSQL connection successful!');

    // Check if worknest database exists
    const dbCheck = await pool.query(
      "SELECT datname FROM pg_database WHERE datname = 'worknest'"
    );
    
    if (dbCheck.rows.length > 0) {
      console.log('✅ Database "worknest" exists');
    } else {
      console.log('❌ Database "worknest" does NOT exist. Creating it...');
      await pool.query('CREATE DATABASE worknest');
      console.log('✅ Database "worknest" created!');
    }
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await pool.end();
  }
}

diagnose();
