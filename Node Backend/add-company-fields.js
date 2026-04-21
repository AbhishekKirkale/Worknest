require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});

async function addCompanyFields() {
  try {
    console.log('⏳ Adding contact and review fields to companies table...');

    await pool.query('ALTER TABLE companies ADD COLUMN IF NOT EXISTS contact VARCHAR(50)');
    await pool.query('ALTER TABLE companies ADD COLUMN IF NOT EXISTS review TEXT');

    console.log('✅ Companies table updated successfully!');

  } catch (err) {
    console.error('❌ Error updating companies table:', err.message);
  } finally {
    await pool.end();
  }
}

addCompanyFields();
