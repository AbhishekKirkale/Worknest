require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT
});

async function runSchema() {
  try {
    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    console.log('⏳ Running schema.sql...');
    await pool.query(schemaSql);
    console.log('✅ Tables and initial data created successfully!');
    
    // Create the two users specifically requested
    const PasswordUtil = require('./src/modules/auth/utils/password.util');
    const userRepository = require('./src/modules/user/user.repository');
    const systemRepository = require('./src/modules/system/system.repository');
    const adminsConfig = require('./src/config/admins');
    const hashedPassword = await PasswordUtil.hash(adminsConfig.ADMIN_PASSWORD);
    
    for (const email of adminsConfig.ADMIN_EMAILS) {
      const existing = await userRepository.findByEmail(email);
      if (!existing) {
        const name = email.split('@')[0].split('.').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
        await userRepository.create({
          name: name,
          email: email,
          password: hashedPassword,
          role: adminsConfig.ADMIN_ROLE,
          status: adminsConfig.ADMIN_STATUS
        });
        console.log(`✅ User created: ${email}`);
      } else {
        // Optionally update password even if user exists to ensure they match "code" definition
        await pool.query(
          "UPDATE users SET password = $1 WHERE email = $2",
          [hashedPassword, email]
        );
        console.log(`ℹ️  User updated (password synced): ${email}`);
      }
    }
    
    // Mark setup as completed so the frontend doesn't redirect to setup
    await systemRepository.markSetupCompleted();
    console.log('✅ System setup marked as completed.');

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    await pool.end();
  }
}

runSchema();
