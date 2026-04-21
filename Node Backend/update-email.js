require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});

async function updateEmail() {
  try {
    const result = await pool.query(
      "UPDATE users SET email = 'abhikirkale@gmail.com' WHERE email = 'superadmin@worknest.com' RETURNING id, name, email, role"
    );
    if (result.rows.length > 0) {
      console.log('✅ Email updated successfully!');
      console.log('Updated user:', JSON.stringify(result.rows[0], null, 2));
    } else {
      console.log('⚠️  No user found with email superadmin@worknest.com');
    }
  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await pool.end();
  }
}

updateEmail();
