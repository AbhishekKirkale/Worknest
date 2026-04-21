require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});

async function addMissingTable() {
  try {
    console.log('⏳ Adding refresh_tokens table...');
    
    await pool.query(`
      CREATE TABLE IF NOT EXISTS refresh_tokens (
          id SERIAL PRIMARY KEY,
          token TEXT NOT NULL,
          user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
          device_info TEXT,
          created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    
    console.log('✅ Table "refresh_tokens" created successfully!');

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await pool.end();
  }
}

addMissingTable();
