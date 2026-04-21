require('dotenv').config();
const { Pool } = require('pg');
const PasswordUtil = require('./src/modules/auth/utils/password.util');

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});

async function updatePasswords() {
  try {
    const adminsConfig = require('./src/config/admins');
    const hashedPassword = await PasswordUtil.hash(adminsConfig.ADMIN_PASSWORD);
    
    console.log(`⏳ Updating passwords to "${adminsConfig.ADMIN_PASSWORD}"...`);
    
    for (const email of adminsConfig.ADMIN_EMAILS) {
      const result = await pool.query(
        "UPDATE users SET password = $1 WHERE email = $2 RETURNING id",
        [hashedPassword, email]
      );
      
      if (result.rows.length > 0) {
        console.log(`✅ Password updated for: ${email}`);
      } else {
        console.log(`⚠️  User not found: ${email}`);
      }
    }

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await pool.end();
  }
}

updatePasswords();
